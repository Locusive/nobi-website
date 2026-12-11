import { renderShopSearchPage } from '../../../generated/shop-search-page-renderer.mjs';
import { pageLinksPath } from '../../../scripts/shop-nobi-visited-page-links.js';
import { shoppingRequestTopic } from '../../../src/utils/shopNobiShoppingRequest.js';
import { GiftSplitSlug } from '../../../src/utils/shopNobiGiftSplit.js';
import { CoffeeUnitPricesSlug } from '../../../src/utils/shopNobiCoffeeUnitPrices.js';
import { MessengerBagFitSlug } from '../../../src/utils/shopNobiMessengerBagFit.js';
import { LandscapeEnergyEntrySlug } from "../../../src/utils/shopNobiLandscapeEnergy.js";
import { GrinderFitCategory } from '../../../src/utils/shopNobiGrinderFit.js';
import { SamsungStorefrontCategory } from "../../../src/utils/shopNobiSamsungStorefront.js";
import { DehumidifierRecallSlug } from '../../../src/utils/shopNobiDehumidifierRecall.js';
import { PuzzleRentOrBuyCategory } from "../../../src/utils/shopNobiPuzzleRentOrBuy.js";
import { DormFridgeCategory } from "../../../src/utils/shopNobiDormFridgePolicy.js";
import { HeadphoneFeedCategory } from '../../../src/utils/shopNobiHeadphoneFeed.js';
import { LeftHandShearsSlug } from '../../../src/utils/shopNobiLeftHandShears.js';

const Origin = 'https://nobi.ai';
const ApiOrigin = 'https://api.nobi.ai';
const SlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ApiTimeoutMs = 4000;
/** The nightly page job runs at 09:00 UTC and is done by 10:00; copies are kept until 11:00 UTC. */
const RefreshHourUtc = 11;
/** How long the last good copy is kept for when the API cannot answer. */
const StaleCopySeconds = 30 * 24 * 60 * 60;
const PageShellPath = '/shop-nobi-page-shell.txt';
const CableManagementSlug = 'cable-management';
const BuildModuleSource = /<script\b[^>]*\bsrc=["'](\/assets\/[^"'<>]+\.js)["']/i;
const BrowserCacheControl = 'public, max-age=300';
const LayoutVersions = new Map([
  [CoffeeUnitPricesSlug, 'coffee-unit-price-v1'],
  [LeftHandShearsSlug, 'left-hand-shears-v1'],
  [GiftSplitSlug, 'gift-split-v1'],
  [MessengerBagFitSlug, 'messenger-bag-fit-v1'],
  [HeadphoneFeedCategory, 'headphone-rss-condition-compare-v2'],
  [LandscapeEnergyEntrySlug, "landscape-energy-v1"],
  [GrinderFitCategory, 'grinder-fit-v1'],
  [DormFridgeCategory, 'dorm-fridge-policy-v1'],
  [DehumidifierRecallSlug, 'cpsc-dehumidifier-recall-v1'],
  [SamsungStorefrontCategory, 'samsung-storefront-v1'],
  [PuzzleRentOrBuyCategory, 'puzzle-rent-or-buy-v1'],
]);

/**
 * Seconds until the next 11:00 UTC, when every cached page is built again on its next visit.
 *
 * @param {Date} now The current time.
 * @returns {number} The seconds, at least one minute.
 */
export function secondsUntilNextRefresh(now) {
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), RefreshHourUtc));
  if (next <= now) next.setUTCDate(next.getUTCDate() + 1);
  return Math.max(60, Math.ceil((next.getTime() - now.getTime()) / 1000));
}

/** Reads JSON from the API, giving up after a few seconds; status 0 means no answer. */
async function readApi(path, apiFetch) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ApiTimeoutMs);
  try {
    const response = await apiFetch(`${ApiOrigin}${path}`, {
      method: 'GET', signal: controller.signal, redirect: 'manual', headers: { Accept: 'application/json' },
    });
    return { status: response.status, body: await response.json().catch(() => null) };
  } catch {
    return { status: 0, body: null };
  } finally {
    clearTimeout(timeout);
  }
}

/** The build's category, story and comparison links for the pages in this page's links file; none when it is missing. */
async function readPageLinks(assets, requestUrl, slug) {
  const response = await assets.fetch(new Request(new URL(pageLinksPath(slug), requestUrl)));
  return response.ok ? response.json().catch(() => ({})) : {};
}

/** The page and the live pages it links to, from the API's answer; null when the answer has no linked pages. */
function readLinkedPages(page) {
  return Array.isArray(page.linkedPages) ? [page, ...page.linkedPages] : null;
}

async function readPageShell(assets, request) {
  const response = await assets.fetch(request);
  return response.ok ? response.text() : null;
}

/** A cached copy, with the browser's caching rule, and no body for a HEAD request. */
function serveCopy(copy, method) {
  const headers = new Headers(copy.headers);
  headers.set('Cache-Control', BrowserCacheControl);
  return new Response(method === 'HEAD' ? null : copy.body, { status: 200, headers });
}

/** Draws the page, or returns null so the build's page file is served when drawing fails. */
function drawPage(page, livePages, pageLinks, shell) {
  try {
    return renderShopSearchPage({ page, livePages, pageLinks, shell });
  } catch (error) {
    console.error(`shop page ${page?.slug} could not be drawn: ${error?.message}`);
    return null;
  }
}

/** Where a retired page moved, kept on this site; the Shop home when it has nowhere to go. */
function retiredPageTarget(answer) {
  const target = answer.body?.redirectTo;
  return typeof target === 'string' && /^\/shop(?:\/|$)/.test(target) ? target : '/shop';
}

/**
 * Builds a Shop search page on each visit from the API's live-checked page, keeping it until the next 11:00 UTC.
 * When the API cannot answer, it serves the last good copy, else the build's page file.
 */
export async function onRequest(context, apiFetch = fetch, now = () => new Date(), cache = caches.default) {
  const { request } = context;
  const url = new URL(request.url);
  const slug = context.params?.slug;
  if (!SlugPattern.test(slug || '') || url.pathname !== `/shop/s/${slug}`) return context.next();
  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  // Preview deployments must not read or populate the production host's cache.
  const canonicalKey = `${url.origin}/shop/s/${slug}`;
  // Existing edge copies can predate the new controls on these pages.
  const layout = LayoutVersions.get(slug) ?? (shoppingRequestTopic(slug) ? 'shopping-request-v1' : null);
  // The cable-management grid needs the deployed JavaScript chunks. A cached HTML copy from
  // another build can reference removed chunks, leaving only the assistant greeting.
  const needsCurrentShell = slug === CableManagementSlug;
  const shellRequest = new Request(new URL(PageShellPath, request.url));
  const currentShell = needsCurrentShell ? await readPageShell(context.env.ASSETS, shellRequest) : null;
  const buildModule = currentShell?.match(BuildModuleSource)?.[1];
  const canCache = !needsCurrentShell || Boolean(buildModule);
  const buildKey = buildModule ? `build=${encodeURIComponent(buildModule)}` : '';
  const revision = [layout && `layout=${layout}`, buildKey].filter(Boolean).join('&');
  const freshKey = revision ? `${canonicalKey}?${revision}` : canonicalKey;
  const staleKey = `${canonicalKey}?last-good-copy${buildKey ? `&${buildKey}` : ''}`;
  const fresh = canCache ? await cache.match(freshKey) : null;
  if (fresh) return serveCopy(fresh, request.method);

  const answer = await readApi(`/v1/shop/page/${slug}`, apiFetch);
  if (answer.status === 410) return Response.redirect(new URL(retiredPageTarget(answer), Origin).href, 301);
  if (answer.status === 404) return context.next();
  const stale = answer.status === 200 || !canCache ? null : await cache.match(staleKey);
  if (stale) return serveCopy(stale, request.method);
  if (answer.status !== 200) return context.next();

  const currentTime = now();
  const waitUntil = (promise) => context.waitUntil?.(promise);
  const livePages = readLinkedPages(answer.body);
  const [pageLinks, shell] = await Promise.all([
    readPageLinks(context.env.ASSETS, request.url, slug),
    needsCurrentShell ? currentShell : readPageShell(context.env.ASSETS, shellRequest),
  ]);
  const html = shell ? drawPage(answer.body, livePages ?? [answer.body], pageLinks, shell) : null;
  if (!html) return context.next();

  const headers = { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff' };
  // A page built without its linked pages has fewer links, so it is served but not kept.
  if (livePages && canCache) {
    waitUntil(cache.put(freshKey, new Response(html, {
      headers: { ...headers, 'Cache-Control': `public, max-age=${secondsUntilNextRefresh(currentTime)}` },
    })));
    waitUntil(cache.put(staleKey, new Response(html, {
      headers: { ...headers, 'Cache-Control': `public, max-age=${StaleCopySeconds}` },
    })));
  }
  return new Response(request.method === 'HEAD' ? null : html, {
    status: 200, headers: { ...headers, 'Cache-Control': BrowserCacheControl },
  });
}
