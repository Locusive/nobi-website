import assert from "node:assert/strict";
import test from "node:test";
import { loadPageRenderer } from "../scripts/page-renderer.js";
import { buildSearchPages, selectUsablePages } from "../scripts/shop-nobi-search-page-view.js";
import { linkCategoryPages, buildCategoryPages } from "../scripts/shop-nobi-category-page-view.js";
import { linkWebStories } from "../scripts/shop-nobi-web-story-plan.js";
import { withAuthoredSearchPageCopy } from "../scripts/shop-nobi-editorial-copy.js";
import { renderPrebuiltPage } from "../scripts/shop-nobi-prebuilt-page-html.js";
import { buildPageLinks, pageLinksFileNumber, pageLinksPath, splitPageLinks } from "../scripts/shop-nobi-visited-page-links.js";
import { PrebuiltContentKind } from "../src/utils/shopNobiPrebuiltContent.js";
import { searchPagePath } from "../src/utils/shopNobiSearchPage.js";
import { buildShopPageRenderer } from "../scripts/build-shop-page-renderer.js";
import { buildShopNobiSitemap } from "../scripts/shop-nobi-search-page-listings.js";

const Shell = `<!doctype html><html><head><title>Nobi</title>
<meta name="description" content="Nobi home"></head><body><div id="root"></div><script src="/assets/app.js"></script></body></html>`;

const Product = (name, index) => ({
  name, brand: "Roper", storeName: "Lucchese", url: `https://lucchese.com/products/${index}?variant=${index}`,
  imageUrl: `https://cdn.shopify.com/${index}.jpg`, price: 100 + index, currency: "USD", isInStock: true,
  paidLink: false, productVariantId: `00000000-0000-4000-8000-00000000000${index}`,
  owningMerchantId: "11111111-1111-4111-8111-111111111111",
});

function apiPage(slug, title, relatedSlugs) {
  return {
    slug, query: title.toLowerCase(), title, description: `Compare ${title.toLowerCase()} from top stores.`,
    guide: ["Look for a Goodyear welt."], faq: [{ question: "How should boots fit?", answer: "Snug at the instep." }],
    categoryPath: "apparel_accessories.shoes.boots",
    breadcrumbs: [{ name: "Shoes", slug: null }, { name: "Boots", slug: "boots" }],
    relatedSlugs, refreshedAt: "2026-12-07T09:12:00Z",
    products: [1, 2, 3, 4, 5, 6].map((index) => Product(`${title} ${index}`, index)),
    publicationFilteredProducts: false,
  };
}

const ApiPages = [
  apiPage("boots", "Boots", ["leather-boots", "tall-boots"]),
  apiPage("leather-boots", "Leather Boots", ["boots"]),
  apiPage("tall-boots", "Tall Boots", ["boots", "leather-boots"]),
  apiPage("gold-maxi-dresses", "Gold Maxi Dresses", []),
];

/** Renders every page the way the build writes its page files today. */
async function renderAsTheBuildDoes() {
  const { renderPrebuiltPageBody } = await loadPageRenderer();
  const { pages: unlinkedPages } = buildSearchPages(selectUsablePages(ApiPages), ApiPages.length);
  const categoryPages = buildCategoryPages(unlinkedPages, 0);
  const linkedPages = linkWebStories(linkCategoryPages(unlinkedPages, categoryPages), []);
  const htmlBySlug = new Map(linkedPages.map((page) => {
    const content = { kind: PrebuiltContentKind.SearchPage, path: searchPagePath(page.slug), data: withAuthoredSearchPageCopy(page) };
    return [page.slug, renderPrebuiltPage(content, Shell, renderPrebuiltPageBody(content))];
  }));
  return { htmlBySlug, pageLinks: buildPageLinks(unlinkedPages, linkedPages) };
}

test("a page built when visited is the same HTML the build writes for it", async () => {
  const { htmlBySlug, pageLinks } = await renderAsTheBuildDoes();
  const { renderShopSearchPage } = await import(await buildShopPageRenderer());
  const livePages = ApiPages.map(({ slug, query, title }) => ({ slug, query, title }));

  for (const page of ApiPages) {
    const html = renderShopSearchPage({ page, livePages, pageLinks, shell: Shell });
    assert.equal(html, htmlBySlug.get(page.slug), `${page.slug} differs`);
  }
  assert.match(htmlBySlug.get("boots"), /<a href="\/shop\/s\/leather-boots"/, "related pages link to each other");
  const image = "/media/shop/maxi-dress-shoulder-to-hem.webp";
  assert.ok(htmlBySlug.get("gold-maxi-dresses").includes(`src="${image}"`));
  assert.ok(!htmlBySlug.get("boots").includes(image));
  const { pages } = buildSearchPages(selectUsablePages(ApiPages), ApiPages.length);
  const sitemap = buildShopNobiSitemap([], pages.map(withAuthoredSearchPageCopy), [], "2026-12-10");
  const entries = sitemap.split("</url>");
  const goldEntry = entries.find(entry => entry.includes("/shop/s/gold-maxi-dresses</loc>"));
  assert.ok(goldEntry.includes(image));
  assert.ok(goldEntry.includes("<lastmod>2026-12-10T08:23:58Z</lastmod>"));
  assert.ok(entries.filter(entry => entry.includes(image)).length === 1);
});

test("a page built from only the live pages it links to is the same HTML as from every live page", async () => {
  const { htmlBySlug, pageLinks } = await renderAsTheBuildDoes();
  const { renderShopSearchPage } = await import(await buildShopPageRenderer());
  const page = ApiPages[0];
  const linkedPages = ApiPages.filter(({ slug }) => page.relatedSlugs.includes(slug))
    .map(({ slug, query, title }) => ({ slug, query, title }));
  const fileLinks = splitPageLinks(pageLinks)[pageLinksFileNumber(page.slug)];

  const html = renderShopSearchPage({ page, livePages: [page, ...linkedPages], pageLinks: fileLinks, shell: Shell });

  assert.equal(html, htmlBySlug.get(page.slug));
});

test("a page whose address is too long for a file name is not built", () => {
  const longSlug = Array.from({ length: 40 }, (_, index) => `word${index}`).join("-");

  assert.ok(longSlug.length > 200);
  assert.equal(selectUsablePages([{ ...ApiPages[0], slug: longSlug }, ApiPages[1]]).length, 1);
});

test("every page's links land in exactly one of the 64 links files", () => {
  const linksBySlug = Object.fromEntries(["boots", "tall-boots", "leather-boots"].map((slug) => [slug, { slug }]));

  const files = splitPageLinks(linksBySlug);

  assert.equal(files.length, 64);
  for (const slug of Object.keys(linksBySlug)) {
    assert.deepEqual(files[pageLinksFileNumber(slug)][slug], { slug });
    assert.equal(pageLinksPath(slug), `/shop-nobi-page-links/${pageLinksFileNumber(slug)}.json`);
  }
  assert.equal(files.reduce((count, file) => count + Object.keys(file).length, 0), 3);
});

test("a page with an unsafe slug is not built", async () => {
  const { renderShopSearchPage } = await import(await buildShopPageRenderer());

  const html = renderShopSearchPage({ page: { ...ApiPages[0], slug: "../boots" }, livePages: [], pageLinks: {}, shell: Shell });

  assert.equal(html, null);
});
