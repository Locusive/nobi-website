import assert from "node:assert/strict";
import test from "node:test";
import { buildShopPageRenderer } from "../scripts/build-shop-page-renderer.js";

await buildShopPageRenderer();
const { onRequest, secondsUntilNextRefresh } = await import("../functions/shop/s/[slug].js");

const Shell = `<!doctype html><html><head><title>Nobi</title>
<meta name="description" content="Nobi home"></head><body><div id="root"></div></body></html>`;
const Morning = new Date("2026-12-08T08:00:00Z");

const Page = {
  slug: "boots", query: "boots", title: "Boots", description: "Compare boots from top stores.", guide: [], faq: [],
  categoryPath: null, breadcrumbs: [], relatedSlugs: ["tall-boots"], refreshedAt: "2026-12-08T09:10:00Z",
  products: [{ name: "Roper Boot", storeName: "Lucchese", url: "https://lucchese.com/products/roper?variant=1",
    imageUrl: "https://cdn.shopify.com/roper.jpg", price: 425, currency: "USD", isInStock: true, paidLink: false }],
  publicationFilteredProducts: false,
  linkedPages: [{ slug: "tall-boots", query: "tall boots", title: "Tall Boots" }],
};

/** Stands in for Cloudflare's cache. */
function memoryCache() {
  const copies = new Map();
  return {
    copies,
    async match(key) { return copies.get(String(key))?.clone() ?? null; },
    async put(key, response) { copies.set(String(key), response.clone()); },
  };
}

/** A visit to a Shop page, with the build's files served by ASSETS. */
function visit(path = "/shop/s/boots", method = "GET", origin = "https://nobi.ai") {
  const pending = [];
  return {
    params: { slug: path.split("/").at(-1) },
    request: new Request(`${origin}${path}`, { method }),
    env: { ASSETS: { fetch: async (request) => new URL(request.url).pathname === "/shop-nobi-page-shell.txt"
      ? new Response(Shell) : Response.json({}) } },
    next: async () => new Response("build file"),
    waitUntil: (promise) => pending.push(promise),
    settle: () => Promise.all(pending),
  };
}

/** An API that answers each path from a table, recording the paths asked. */
function api(answers) {
  const asked = [];
  const apiFetch = async (url) => {
    const path = new URL(url).pathname;
    asked.push(path);
    const answer = answers[path];
    if (!answer) throw new Error("no answer");
    return Response.json(answer.body, { status: answer.status });
  };
  return { apiFetch, asked };
}

const LiveApi = {
  "/v1/shop/page/boots": { status: 200, body: Page },
};

test("a first visit builds the page from the API and keeps it until 11:00 UTC", async () => {
  const cache = memoryCache();
  const context = visit();
  const { apiFetch, asked } = api(LiveApi);

  const response = await onRequest(context, apiFetch, () => Morning, cache);
  await context.settle();

  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /<h1[^>]*>Boots<\/h1>/);
  assert.match(html, /Roper Boot/);
  assert.match(html, /<a href="\/shop\/s\/tall-boots"/, "a linked live page is linked");
  assert.deepEqual(asked, ["/v1/shop/page/boots"], "only the one page is read from the API");
  assert.equal(cache.copies.get("https://nobi.ai/shop/s/boots").headers.get("Cache-Control"), "public, max-age=10800");
  assert.ok(cache.copies.has("https://nobi.ai/shop/s/boots?last-good-copy"));
});

test("a later visit is served from the cache without asking the API", async () => {
  const cache = memoryCache();
  const firstVisit = visit();
  await onRequest(firstVisit, api(LiveApi).apiFetch, () => Morning, cache);
  await firstVisit.settle();
  const { apiFetch, asked } = api({});

  const response = await onRequest(visit(), apiFetch, () => Morning, cache);

  assert.equal(response.status, 200);
  assert.match(await response.text(), /Roper Boot/);
  assert.deepEqual(asked, []);
});

test("shopping request categories bypass old edge copies and reuse the new layout for tagged visits", async () => {
  const cache = memoryCache();
  for (const [slug, layout] of [["coffee-grinders", "grinder-fit-v1"], ["laptop-stands", "shopping-request-v1"]]) {
    const path = `/shop/s/${slug}`;
    const key = `https://nobi.ai${path}`;
    await cache.put(key, new Response("old category without request controls"));
    const context = visit(path);
    const live = api({ [`/v1/shop/page/${slug}`]: {
      status: 200, body: { ...Page, slug },
    } });
    const response = await onRequest(context, live.apiFetch, () => Morning, cache);
    await context.settle();
    assert.match(await response.text(), /Ask a friend to find an option/);
    assert.deepEqual(live.asked, [`/v1/shop/page/${slug}`]);
    assert.ok(cache.copies.has(`${key}?layout=${layout}`));
    assert.ok(cache.copies.has(`${key}?last-good-copy`));

    const tagged = visit(path);
    tagged.request = new Request(`${key}?utm_source=shopping_request`);
    const unused = api({});
    const cached = await onRequest(tagged, unused.apiFetch, () => Morning, cache);
    assert.match(await cached.text(), /Ask a friend to find an option/);
    assert.deepEqual(unused.asked, []);
  }
});

test("cable management refreshes its campaign landing when the deployment changes", async () => {
  const cache = memoryCache();
  const slug = "cable-management";
  const path = `/shop/s/${slug}`;
  const canonicalUrl = `https://nobi.ai${path}`;
  const apiPath = `/v1/shop/page/${slug}`;
  await cache.put(canonicalUrl, new Response("old unversioned HTML"));
  await cache.put(`${canonicalUrl}?last-good-copy`, new Response("old unversioned fallback"));

  function campaignVisit(module) {
    const context = visit(path);
    context.request = new Request(`${canonicalUrl}?utm_source=hometalk&utm_medium=workshop_project`);
    context.env.ASSETS.fetch = async (request) => new URL(request.url).pathname === "/shop-nobi-page-shell.txt"
      ? new Response(Shell.replace("</head>", `<script type="module" src="/assets/${module}"></script></head>`))
      : Response.json({});
    return context;
  }

  const live = api({ [apiPath]: {
    status: 200, body: { ...Page, slug, title: "Cable Management" },
  } });
  const previousBuild = campaignVisit("index-first.js");
  await onRequest(previousBuild, live.apiFetch, () => Morning, cache);
  await previousBuild.settle();

  const unavailable = api({});
  const earlyCurrentBuild = campaignVisit("index-second.js");
  assert.equal(await (await onRequest(earlyCurrentBuild, unavailable.apiFetch, () => Morning, cache)).text(), "build file");

  const currentBuild = campaignVisit("index-second.js");
  assert.match(await (await onRequest(currentBuild, live.apiFetch, () => Morning, cache)).text(), /index-second\.js/);
  await currentBuild.settle();

  const cached = await onRequest(campaignVisit("index-second.js"), unavailable.apiFetch, () => Morning, cache);
  const html = await cached.text();
  assert.match(html, /index-second\.js/);
  assert.match(html, /Cable Management/);
  assert.doesNotMatch(html, /index-first\.js/);
  assert.deepEqual(live.asked, [apiPath, apiPath]);
  assert.deepEqual(unavailable.asked, [apiPath]);
});

test("the backpack handoff serves a current shell and shares one cache key across campaign URLs", async () => {
  const cache = memoryCache();
  const path = "/shop/s/laptop-backpacks";
  const url = `https://nobi.ai${path}`;
  await cache.put(url, new Response("old backpack shell"));
  await cache.put("https://nobi.ai/shop/s/boots", new Response("other category shell"));
  const context = visit(path);
  const live = api({ "/v1/shop/page/laptop-backpacks": {
    status: 200, body: { ...Page, slug: "laptop-backpacks", title: "Laptop Backpacks" },
  } });
  const response = await onRequest(context, live.apiFetch, () => Morning, cache);
  await context.settle();
  assert.match(await response.text(), /Laptop Backpacks/);
  assert.deepEqual(live.asked, ["/v1/shop/page/laptop-backpacks"]);
  assert.ok(cache.copies.has(`${url}?layout=messenger-bag-fit-v1`));

  const tagged = visit(path);
  tagged.request = new Request(`${url}?utm_source=facebook&utm_medium=messenger_handoff&utm_campaign=bag_fit_messenger_20261210`);
  const unused = api({});
  assert.match(await (await onRequest(tagged, unused.apiFetch, () => Morning, cache)).text(), /Laptop Backpacks/);
  assert.equal(await (await onRequest(visit(), unused.apiFetch, () => Morning, cache)).text(), "other category shell");
  assert.deepEqual(unused.asked, []);
});

test("the left-handed shears section replaces an old unversioned edge copy", async () => {
  const cache = memoryCache();
  const slug = "craft-office-scissors";
  const path = `/shop/s/${slug}`;
  const url = `https://nobi.ai${path}`;
  await cache.put(url, new Response("old scissors page"));
  const live = api({ [`/v1/shop/page/${slug}`]: {
    status: 200, body: { ...Page, slug, title: "Craft & Office Scissors" },
  } });
  const first = visit(path);
  const response = await onRequest(first, live.apiFetch, () => Morning, cache);
  await first.settle();
  assert.match(await response.text(), /id="verified-left-hand-blades"/);
  assert.deepEqual(live.asked, [`/v1/shop/page/${slug}`]);
  assert.ok(cache.copies.has(`${url}?layout=left-hand-shears-v1`));

  const tagged = visit(path);
  tagged.request = new Request(`${url}?utm_source=shop_nobi&utm_medium=hobbies_category&utm_campaign=verified_left_hand_blades_20261211`);
  const unused = api({});
  const cached = await onRequest(tagged, unused.apiFetch, () => Morning, cache);
  assert.match(await cached.text(), /id="verified-left-hand-blades"/);
  assert.deepEqual(unused.asked, []);
});

test("a preview uses its own page and fallback cache entries", async () => {
  const cache = memoryCache();
  const production = visit();
  await onRequest(production, api(LiveApi).apiFetch, () => Morning, cache);
  await production.settle();

  const previewOrigin = "https://preview.nobi-website.pages.dev";
  const preview = visit("/shop/s/boots", "GET", previewOrigin);
  const previewApi = api({
    ...LiveApi,
    "/v1/shop/page/boots": { status: 200, body: { ...Page, products: [{ ...Page.products[0], name: "Preview Boot" }] } },
  });
  const response = await onRequest(preview, previewApi.apiFetch, () => Morning, cache);
  await preview.settle();

  assert.match(await response.text(), /Preview Boot/);
  assert.deepEqual(previewApi.asked, ["/v1/shop/page/boots"]);
  assert.ok(cache.copies.has(`${previewOrigin}/shop/s/boots?last-good-copy`));
  assert.match(await cache.copies.get("https://nobi.ai/shop/s/boots").text(), /Roper Boot/);
});

test("when the API cannot answer, the last good copy is served, else the build's page file", async () => {
  const cache = memoryCache();
  const firstVisit = visit();
  await onRequest(firstVisit, api(LiveApi).apiFetch, () => Morning, cache);
  await firstVisit.settle();
  cache.copies.delete("https://nobi.ai/shop/s/boots");
  const downApi = api({ "/v1/shop/page/boots": { status: 503, body: { error: "pages_unavailable" } } });

  const staleResponse = await onRequest(visit(), downApi.apiFetch, () => Morning, cache);
  const noCopyResponse = await onRequest(visit(), downApi.apiFetch, () => Morning, memoryCache());

  assert.match(await staleResponse.text(), /Roper Boot/);
  assert.equal(await noCopyResponse.text(), "build file");
});

test("a retired page redirects to where it moved and an unknown page falls through", async () => {
  const { apiFetch } = api({
    "/v1/shop/page/neon-boots": { status: 410, body: { slug: "neon-boots", redirectTo: "/shop/s/boots" } },
    "/v1/shop/page/no-such-page": { status: 404, body: { error: "page_not_found" } },
  });

  const retired = await onRequest(visit("/shop/s/neon-boots"), apiFetch, () => Morning, memoryCache());
  const unknown = await onRequest(visit("/shop/s/no-such-page"), apiFetch, () => Morning, memoryCache());

  assert.equal(retired.status, 301);
  assert.equal(retired.headers.get("Location"), "https://nobi.ai/shop/s/boots");
  assert.equal(await unknown.text(), "build file");
});

test("a page answer without linked pages is served but not kept", async () => {
  const cache = memoryCache();
  const context = visit();
  const { linkedPages, ...pageWithoutLinks } = Page;
  const { apiFetch } = api({ "/v1/shop/page/boots": { status: 200, body: pageWithoutLinks } });

  const response = await onRequest(context, apiFetch, () => Morning, cache);
  await context.settle();

  assert.match(await response.text(), /Roper Boot/);
  assert.equal(cache.copies.size, 0);
});

test("a shell that cannot be drawn into serves the build's page file, not an error", async () => {
  const context = visit();
  context.env.ASSETS.fetch = async (request) => new URL(request.url).pathname === "/shop-nobi-page-shell.txt"
    ? new Response("<html><head><title>Nobi</title></head><body><div id=\"root\"><p>Home</p></div></body></html>")
    : Response.json({});

  const response = await onRequest(context, api(LiveApi).apiFetch, () => Morning, memoryCache());

  assert.equal(await response.text(), "build file");
});

test("an unsafe address never reaches the API", async () => {
  const { apiFetch, asked } = api(LiveApi);

  const response = await onRequest(visit("/shop/s/Boots%2F.."), apiFetch, () => Morning, memoryCache());

  assert.equal(await response.text(), "build file");
  assert.deepEqual(asked, []);
});

test("copies expire at the next 11:00 UTC", () => {
  assert.equal(secondsUntilNextRefresh(new Date("2026-12-08T10:59:00Z")), 60);
  assert.equal(secondsUntilNextRefresh(new Date("2026-12-08T11:00:00Z")), 24 * 60 * 60);
  assert.equal(secondsUntilNextRefresh(new Date("2026-12-08T23:00:00Z")), 12 * 60 * 60);
});
