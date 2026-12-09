// The links a Shop search page gets from the rest of the build: the category page above it, its web story and its
// product comparison. The build splits them over a few small files, and a page built when visited reads only its own
// file, so it stays within Cloudflare's processing time for each visit.

/** The folder the build writes the links files to, served at the same path. */
export const PageLinksFolder = "shop-nobi-page-links";

/** How many files the links are split over; each holds about 1 in 64 pages. */
export const PageLinksFileCount = 64;

/**
 * Returns which links file holds a page's links: an FNV-1a hash of its slug, so the build and the page agree.
 *
 * @param {string} slug The page's slug.
 * @returns {number} The file number, from 0 to 63.
 */
export function pageLinksFileNumber(slug) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < slug.length; index += 1) {
    hash = Math.imul(hash ^ slug.charCodeAt(index), 0x01000193) >>> 0;
  }
  return hash % PageLinksFileCount;
}

/**
 * Returns the path of the links file that holds a page's links.
 *
 * @param {string} slug The page's slug.
 * @returns {string} The path, such as "/shop-nobi-page-links/7.json".
 */
export function pageLinksPath(slug) {
  return `/${PageLinksFolder}/${pageLinksFileNumber(slug)}.json`;
}

/**
 * Splits every page's links into the links files, by file number. Every file is listed, even one with no pages.
 *
 * @param {Object<string, object>} linksBySlug Each page's links, by slug.
 * @returns {Object<string, object>[]} Each file's links by slug, in file number order.
 */
export function splitPageLinks(linksBySlug) {
  const files = Array.from({ length: PageLinksFileCount }, () => ({}));
  for (const [slug, links] of Object.entries(linksBySlug)) {
    files[pageLinksFileNumber(slug)][slug] = links;
  }
  return files;
}

/** Where the build writes the page shell its Shop pages are drawn into; /index.html is served as the drawn homepage. */
export const PageShellFile = "shop-nobi-page-shell.txt";

/**
 * Lists each built search page's links from the rest of the build.
 *
 * @param {object[]} unlinkedPages The search pages before category and story links were added.
 * @param {object[]} linkedPages The same pages with those links.
 * @returns {Object<string, object>} Each page's links, by slug.
 */
export function buildPageLinks(unlinkedPages, linkedPages) {
  const unlinkedBySlug = new Map(unlinkedPages.map((page) => [page.slug, page]));
  const linksBySlug = {};
  for (const page of linkedPages) {
    const unlinkedCrumbCount = unlinkedBySlug.get(page.slug)?.breadcrumbs.length ?? page.breadcrumbs.length;
    linksBySlug[page.slug] = {
      leadingCrumb: page.breadcrumbs.length > unlinkedCrumbCount ? page.breadcrumbs[0] : null,
      categoryPageSlug: page.categoryPageSlug ?? null,
      storyPath: page.storyPath ?? null,
      ...(page.productComparisonPath ? { productComparisonPath: page.productComparisonPath } : {}),
    };
  }
  return linksBySlug;
}

/**
 * Adds the build's links to a page built when visited. A page the build did not know gets none.
 *
 * @param {object} page The page data.
 * @param {object|undefined} links The page's links from the build.
 * @returns {object} The page data with its links.
 */
export function applyPageLinks(page, links) {
  return {
    ...page,
    breadcrumbs: links?.leadingCrumb ? [links.leadingCrumb, ...page.breadcrumbs] : page.breadcrumbs,
    categoryPageSlug: links?.categoryPageSlug ?? null,
    storyPath: links?.storyPath ?? null,
    ...(links?.productComparisonPath ? { productComparisonPath: links.productComparisonPath } : {}),
  };
}
