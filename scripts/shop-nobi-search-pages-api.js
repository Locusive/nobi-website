// Fetches the Shop Nobi search page data from the API, shaped as
// {generatedAt, pages: [...], retired: [...]}.

import { BannedTopLevel, readTopLevel } from "../src/utils/shopNobiPinBoard.js";

const DefaultApiBaseUrl = "https://api.nobi.ai";
const SearchPagesRoute = "/v1/shop/pages";
// A cold API response rebuild can take longer than a minute for the full page export.
// Stay well inside Cloudflare Pages' 20-minute build limit.
const FetchTimeoutMs = 180000;

/**
 * Returns the API base address. SHOP_PAGES_API_URL overrides it, for tests and local builds.
 *
 * @param {Record<string, string | undefined>} env The environment variables.
 * @returns {string} The API base address, such as "https://api.nobi.ai".
 */
export function readApiBaseUrl(env) {
  return env.SHOP_PAGES_API_URL || DefaultApiBaseUrl;
}

/**
 * Fetches the page data as the API has it. The website takes whatever the API answers, however long ago the API read
 * its pages, so a deploy never fails because the API was busy.
 *
 * @param {string} apiBaseUrl The API base address.
 * @param {{timeoutMs?: number}} options A timeout override for local tests.
 * @returns {Promise<{generatedAt: unknown, pages: object[], retired: object[]}>} When the API read the data, the live
 *     pages and the retired slugs.
 */
export async function fetchSearchPagesData(apiBaseUrl, { timeoutMs = FetchTimeoutMs } = {}) {
  const routeUrl = `${apiBaseUrl.replace(/\/+$/, "")}${SearchPagesRoute}`;
  const data = await readPageData(routeUrl, AbortSignal.timeout(timeoutMs));
  return { generatedAt: data.generatedAt, pages: keepAllowedPages(data.pages), retired: data.retired };
}

/** Reads one response, preserving HTTP and shape failures instead of retrying them. */
async function readPageData(routeUrl, signal) {
  const response = await fetch(routeUrl, { signal });
  if (response.status < 200 || response.status >= 300) {
    throw new Error(`Fetching ${routeUrl} returned status ${response.status}.`);
  }

  const data = await response.json();
  if (!Array.isArray(data?.pages) || !Array.isArray(data?.retired)) {
    throw new Error(`${routeUrl} has no "pages" and "retired" lists.`);
  }
  return data;
}

/**
 * Drops pages in the banned top-level category, so no page, sitemap or feed ever shows them.
 *
 * @param {object[]} pages The pages from the API.
 * @returns {object[]} The pages outside the banned category, in their original order.
 */
export function keepAllowedPages(pages) {
  return pages.filter((page) => readTopLevel(page?.categoryPath) !== BannedTopLevel);
}
