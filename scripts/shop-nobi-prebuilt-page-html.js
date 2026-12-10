// Turns a prebuilt Shop Nobi page's content and rendered body into its full HTML. Shared by the build and the
// /shop/s/{slug} Pages Function, so it imports nothing that reads or writes files.

import { renderPage, toScriptJson } from "./page-html.js";
import { ShopNobiPinFeed } from "../src/utils/shopNobiPage.js";
import { buildPrebuiltContentSeo, PrebuiltContentElementId } from "../src/utils/shopNobiPrebuiltContent.js";
import { IndexableRobots } from "../src/utils/previewImage.js";

/**
 * Builds one page's HTML. The embedded content goes first in the head so the assistant bundle's start-up code,
 * which reads a search page's search from it, always finds it.
 */
export function renderPrebuiltPage(content, shell, body) {
  const seo = buildPrebuiltContentSeo(content);
  const head = { ...seo, robots: seo.noindex ? "noindex, nofollow" : IndexableRobots, feed: ShopNobiPinFeed };
  const html = renderPage(head, shell, body);
  const contentElement = `<script type="application/json" id="${PrebuiltContentElementId}">${toScriptJson(content)}</script>`;
  return html.replace("<head>", () => `<head>\n    ${contentElement}`);
}
