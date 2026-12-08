// Builds one Shop search page's full HTML when it is visited, with the same code the build uses for its page files.
// scripts/build-shop-page-renderer.js bundles this file into the Cloudflare Pages Function for /shop/s/{slug}.

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import ShopPage from "../src/pages/ShopPage.jsx";
import { PrebuiltContentKind } from "../src/utils/shopNobiPrebuiltContent.js";
import { searchPagePath } from "../src/utils/shopNobiSearchPage.js";
import { buildVisitedSearchPage } from "./shop-nobi-search-page-view.js";
import { withAuthoredSearchPageCopy } from "./shop-nobi-editorial-copy.js";
import { applyPageLinks } from "./shop-nobi-visited-page-links.js";
import { renderPrebuiltPage } from "./shop-nobi-prebuilt-page-html.js";

/**
 * Builds one search page's HTML.
 *
 * @param {{page: object, livePages: object[], pageLinks: Object<string, object>, shell: string}} input The page from
 *     GET /v1/shop/page/{slug}, every live page from GET /v1/shop/page-slugs, the build's links file, and index.html.
 * @returns {string|null} The page's HTML, or null when the page cannot be built.
 */
export function renderShopSearchPage({ page, livePages, pageLinks, shell }) {
  const pageData = buildVisitedSearchPage(page, livePages);
  if (!pageData) {
    return null;
  }
  const linkedPage = applyPageLinks(pageData, pageLinks[pageData.slug]);
  const content = {
    kind: PrebuiltContentKind.SearchPage,
    path: searchPagePath(pageData.slug),
    data: withAuthoredSearchPageCopy(linkedPage),
  };
  const body = renderToStaticMarkup(
    <StaticRouter location={content.path}>
      <ShopPage prebuiltContent={content} />
    </StaticRouter>
  );
  return renderPrebuiltPage(content, shell, body);
}
