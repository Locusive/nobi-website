// The links a Shop search page gets from the rest of the build: the category page above it, its web story and its
// product comparison. The build writes them to one small file, and a page built when visited reads them from it.

/** Where the build writes the links, served at the same path. */
export const PageLinksFile = "shop-nobi-page-links.json";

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
