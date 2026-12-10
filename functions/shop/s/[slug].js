import { renderShopSearchPage } from '../../../generated/shop-search-page-renderer.mjs';

const Origin = 'https://nobi.ai';
const ApiOrigin = 'https://api.nobi.ai';
const SlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ApiTimeoutMs = 4000;
/** The nightly page job runs at 09:00 UTC and is done by 10:00; copies are kept until 11:00 UTC. */
const RefreshHourUtc = 11;
/** How long the last good copy is kept for when the API cannot answer. */
const StaleCopySeconds = 30 * 24 * 60 * 60;
const PageLinksPath = '/shop-nobi-page-links.json';
const PageShellPath = '/shop-nobi-page-shell.txt';
const BrowserCacheControl = 'public, max-age=300';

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

/** Every live page's slug, title and search, cached until the next refresh; null when the API cannot answer. */
async function readLivePages(apiFetch, cache, cacheOrigin, now, waitUntil) {
  const cacheKey = `${cacheOrigin}/__shop-nobi-page-slugs`;
  const cached = await cache.match(cacheKey);
  if (cached) return (await cached.json()).pages;
  const answer = await readApi('/v1/shop/page-slugs', apiFetch);
  if (answer.status !== 200 || !Array.isArray(answer.body?.pages)) return null;
  const copy = Response.json({ pages: answer.body.pages }, {
    headers: { 'Cache-Control': `public, max-age=${secondsUntilNextRefresh(now)}` },
  });
  waitUntil(cache.put(cacheKey, copy));
  return answer.body.pages;
}

/** The build's category, story and comparison links for each page; none when the file is missing. */
async function readPageLinks(assets, requestUrl) {
  const response = await assets.fetch(new Request(new URL(PageLinksPath, requestUrl)));
  return response.ok ? response.json().catch(() => ({})) : {};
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
  const freshKey = `${url.origin}/shop/s/${slug}`;
  const staleKey = `${freshKey}?last-good-copy`;
  const fresh = await cache.match(freshKey);
  if (fresh) return serveCopy(fresh, request.method);

  const answer = await readApi(`/v1/shop/page/${slug}`, apiFetch);
  if (answer.status === 410) return Response.redirect(new URL(retiredPageTarget(answer), Origin).href, 301);
  if (answer.status === 404) return context.next();
  const stale = answer.status === 200 ? null : await cache.match(staleKey);
  if (stale) return serveCopy(stale, request.method);
  if (answer.status !== 200) return context.next();

  const currentTime = now();
  const waitUntil = (promise) => context.waitUntil?.(promise);
  const livePages = await readLivePages(apiFetch, cache, url.origin, currentTime, waitUntil);
  const [pageLinks, shellResponse] = await Promise.all([
    readPageLinks(context.env.ASSETS, request.url),
    context.env.ASSETS.fetch(new Request(new URL(PageShellPath, request.url))),
  ]);
  const shell = shellResponse.ok ? await shellResponse.text() : null;
  const html = shell ? drawPage(answer.body, livePages ?? [answer.body], pageLinks, shell) : null;
  if (!html) return context.next();

  const headers = { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff' };
  // A page built without the page list has fewer links, so it is served but not kept.
  if (livePages) {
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
