import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { getSignupUrl } from "../src/utils/signupUrl.js";
import { FEATURES, buildFeaturePath } from "../src/content/features.js";
import { FEATURE_PAGES } from "../src/content/featurePages.js";

const Dist = new URL("../dist/", import.meta.url);

/** Read built HTML as a crawler would, without executing JavaScript. */
function readPage(path) {
  return readFileSync(new URL(path, Dist), "utf8");
}

/** Extract text while excluding metadata, JavaScript, and styles. */
function bodyText(html) {
  return html.split("<body>")[1]
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
}

// Copy changes often, so this checks that each page's main heading is rendered, not what it says.
for (const path of ["homepage.html", "pricing.html", "product.html", "switch.html"]) {
  test(`${path} serves real content, metadata, and valid bundled assets without JavaScript`, () => {
    const html = readPage(path);
    const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/);
    assert.ok(heading && bodyText(`<body>${heading[1]}`).trim().length > 0, "Main heading is empty");
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
    assert.equal((html.match(/id="page-schema"/g) || []).length, 1);
    assert.ok(html.includes('href="https://dashboard.nobi.ai/signup"'));
    for (const [, asset] of html.matchAll(/(?:src|href)="\/assets\/([^\"]+)"/g)) {
      assert.ok(existsSync(new URL(`assets/${asset}`, Dist)), `Missing asset: ${asset}`);
    }
    if (path !== "homepage.html") {
      assert.equal(html, readPage(path.replace(".html", "/index.html")));
    }
  });
}

/** Replace each block marked as a picture with its label, the way the Nobi assistant reads a page. */
function readPicturesAsLabels(html) {
  const pictureStart = /<div role="img" aria-label="/;
  let result = html;
  let start = result.search(pictureStart);
  while (start !== -1) {
    const label = result.slice(start).match(/aria-label="([^"]*)"/)[1];
    const divTag = /<\/?div\b[^>]*>/g;
    divTag.lastIndex = start;
    let depth = 0;
    let end = start;
    for (let match = divTag.exec(result); match; match = divTag.exec(result)) {
      depth += match[0].startsWith("</") ? -1 : 1;
      if (depth === 0) {
        end = divTag.lastIndex;
        break;
      }
    }
    result = result.slice(0, start) + label + result.slice(end);
    start = result.search(pictureStart);
  }
  return result;
}

for (const [path, label, sampleTexts] of [
  ["homepage.html", "Example of Nobi search results on a sample clothing store", [
    "red dress under $200", "Understood red", "Search anything on your site", "Results ordering", "What is your return window?",
    "a waterproof jacket for a rainy hike",
  ]],
  ["product/lead-capture.html", "Example of the leads Nobi captured on a sample car dealership", ["Jordan Fuller", "New leads", "Service team"]],
]) {
  test(`${path} marks its product demos as labeled pictures, so their sample text is not read as page content`, () => {
    const html = readPage(path);
    const text = bodyText(readPicturesAsLabels(html));
    assert.ok(text.includes(label), `Missing picture label: ${label}`);
    for (const sampleText of sampleTexts) {
      assert.ok(bodyText(html).includes(sampleText), `Demo text should still be on the page: ${sampleText}`);
      assert.ok(!text.includes(sampleText), `Demo text outside a picture: ${sampleText}`);
    }
  });
}

test("every feature has its own prerendered page with its own title, description and one main heading", () => {
  for (const feature of FEATURES) {
    const html = readPage(`${buildFeaturePath(feature.slug).slice(1)}.html`);
    const page = FEATURE_PAGES[feature.slug];
    assert.ok(html.includes(`<title>${page.seoTitle.replace("&", "&amp;")}</title>`), `Wrong title: ${feature.slug}`);
    assert.ok(html.includes(`<link rel="canonical" href="https://nobi.ai${buildFeaturePath(feature.slug)}"`), `Wrong canonical: ${feature.slug}`);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, `One h1 expected: ${feature.slug}`);
    assert.ok(bodyText(html).includes(page.steps[0].title), `Missing page body: ${feature.slug}`);
  }
});

test("the All features page links to every feature page, so crawlers can reach each one", () => {
  const html = readPage("product.html");
  for (const feature of FEATURES) {
    assert.ok(html.includes(`href="${buildFeaturePath(feature.slug)}"`), `Missing link: ${feature.slug}`);
  }
});

test("the old capability addresses redirect to pages that exist", () => {
  const redirects = readFileSync(new URL("../public/_redirects", import.meta.url), "utf8");
  for (const [, from, to] of redirects.matchAll(/^(\/why-nobi\/\S+|\/lead-capture|\/custom-actions)\s+(\S+)\s+301$/gm)) {
    assert.ok(existsSync(new URL(`${to.slice(1)}.html`, Dist)), `${from} redirects to a missing page: ${to}`);
  }
});

test("the Shop Nobi page shares its own link preview picture, and the other pages keep Nobi's", () => {
  const shopHtml = readPage("shop.html");
  assert.ok(shopHtml.includes('<meta property="og:image" content="https://nobi.ai/shop-nobi-og-search-20261114.png">'));
  assert.ok(shopHtml.includes('<meta name="twitter:image" content="https://nobi.ai/shop-nobi-og-search-20261114.png">'));
  assert.ok(existsSync(new URL("shop-nobi-og-search-20261114.png", Dist)), "The picture must be published with the site");
  assert.ok(readPage("homepage.html").includes('<meta property="og:image" content="https://nobi.ai/og-image.png">'));
});

test("pricing shows the bundle slider, bundle table, message rules, trial terms, and FAQ answers, with no calculator", () => {
  const text = bodyText(readPage("pricing.html")).replaceAll("&#x27;", "'");
  for (const fact of [
    "Message bundles", "500 messages a month", "$0.058 per message", "See all bundles", "Price per message",
    "100,000", "$3,749", "$0.037", "Custom pricing",
    "Have more than 20,000 products, or need dedicated support? We'll set up a custom plan.",
    "What counts as a message", "There is no separate search allowance.", "Showing more results for the same search is free.",
    "If you go over your bundle", "Keep going", "Stop and hide Nobi", "Each message over your bundle costs your bundle's per-message price.",
    "plus each extra message at that bundle's per-message price",
    "A payment method is required to start the 30-day free trial", "100 free messages",
  ]) assert.ok(text.includes(fact), `Missing pricing fact: ${fact}`);
  const trialSummary = "100,000 free messages during your 30-day trial.";
  assert.equal(text.split(trialSummary).length - 1, 2, "The hero and the free-trial FAQ answer both state the trial messages");
  const trialLimit = "During your 30-day free trial, you get 100,000 free messages, whatever bundle you picked. Nobi stops at 100,000 during the trial. After the trial, the bundle you picked applies.";
  assert.equal(text.split(trialLimit).length - 1, 2, "The going-over card and its FAQ answer both state the trial limit");
  for (const oldFact of [
    "2,500 searches", "$0.10", "$0.01", "extra search", "pause until the next billing cycle",
    "Find your price", "Estimate my bill", "What would you like to use Nobi for?",
    "Nobi stops at your bundle's limit", "Volume discounts",
    "$25 for 500", "$1,599", "$2,999", "3 cents for each", "4 cents for each", "bundle that fits",
  ]) assert.ok(!text.includes(oldFact), `Old pricing, calculator, or enterprise card still shown: ${oldFact}`);
});

test("pricing metadata offers every bundle", () => {
  const html = readPage("pricing.html");
  assert.ok(html.includes("Monthly message bundles from $29 for 500 messages."));
  for (const offer of ['"lowPrice":"29"', '"highPrice":"3749"', '"offerCount":11', '"name":"100,000 messages a month"'])
    assert.ok(html.includes(offer), `Missing offer data: ${offer}`);
});

test("the homepage and product page offers state the smallest bundle's price", () => {
  for (const page of ["homepage.html", "product.html"]) {
    const html = readPage(page);
    assert.ok(html.includes('"price":"29"'), `Missing starting price on ${page}`);
    assert.ok(!html.includes('"price":"25"'), `Old starting price on ${page}`);
  }
});

test("blog and glossary output retain their own content without the homepage", () => {
  for (const directory of ["blog", "glossary"]) {
    const file = readdirSync(new URL(`${directory}/`, Dist)).find(name => name.endsWith(".html"));
    assert.ok(file, `No ${directory} output`);
    const html = readPage(join(directory, file));
    assert.ok(html.includes('class="prerendered-article"'));
    assert.ok(!bodyText(html).includes("Modern site search"));
  }
});

test("signup links render without a browser and still preserve browser attribution", () => {
  assert.equal(getSignupUrl(), "https://dashboard.nobi.ai/signup");
  assert.equal(getSignupUrl({ path: "" }), "https://dashboard.nobi.ai");
  globalThis.window = { location: { search: "?utm_source=test&utm_campaign=summer&gclid=123&unrelated=secret" } };
  try {
    assert.equal(getSignupUrl(), "https://dashboard.nobi.ai/signup?utm_source=test&utm_campaign=summer&gclid=123");
  } finally {
    delete globalThis.window;
  }
});

test("the homepage rewrite preserves an empty fallback for other client routes", () => {
  assert.ok(readPage("index.html").includes('<div id="root"></div>'));
  assert.match(readPage("_redirects"), /^\/ \/homepage 200$/m);
});

test("the Shop Nobi page serves its own metadata, the site nav, and the production bundle", () => {
  const html = readPage("shop.html");
  const text = bodyText(html);
  assert.ok(html.includes("<title>Shop Nobi | Nobi</title>"));
  assert.ok(html.includes('rel="canonical" href="https://nobi.ai/shop"'));
  assert.equal((html.match(/id="page-schema"/g) || []).length, 1);
  const navStart = html.indexOf('class="nb-nav"');
  assert.ok(html.includes("<header") && navStart > 0, "The page carries the site's header");
  const headerWrapperStyle = html.slice(Math.max(0, navStart - 400), navStart);
  assert.ok(headerWrapperStyle.includes("position:static") && !headerWrapperStyle.includes("position:fixed"), "The header scrolls away with the page");
  for (const link of ["Product", "Pricing", "Shop Nobi", "Book A Demo", "Log in", "Start Free"]) {
    assert.ok(text.includes(link), `Missing header link: ${link}`);
  }
  assert.ok(!text.includes("Summarize With Nobi"), "The old Shop Nobi header is gone");
  const homeHtml = readPage("homepage.html");
  const homeNavStart = homeHtml.indexOf('class="nb-nav"');
  assert.ok(homeHtml.slice(Math.max(0, homeNavStart - 400), homeNavStart).includes("position:fixed"), "The home page keeps its pinned header");
  assert.ok(html.includes("Shop Nobi is a search engine: you buy directly from the store."), "The page description says Shop Nobi is a search engine");
  assert.ok(html.includes('<meta name="robots" content="index, follow, max-image-preview:large">'), "Crawlers may index the page and follow its links to our own pages");
  assert.ok(html.includes('<link rel="alternate" type="application/rss+xml" title="Shop Nobi searches" href="https://nobi.ai/shop/pins.xml">'));
  assert.ok(!text.includes("Modern site search"));
  assert.ok(html.includes('src="https://assistant-script.nobi.ai/nobi.bundle.js"'));
  assert.ok(!html.includes("localhost"));
  assert.equal(html, readPage("shop/index.html"));
});

test("the sitemap index points to the site's own pages and to the Shop Nobi sitemap", () => {
  const sitemapIndex = readPage("sitemap.xml");
  assert.ok(sitemapIndex.includes("<sitemapindex"));
  assert.ok(sitemapIndex.includes("<loc>https://nobi.ai/sitemap-pages.xml</loc>"));
  assert.ok(sitemapIndex.includes("<loc>https://nobi.ai/sitemap-shop-1.xml</loc>"), "The Shop Nobi sitemap is split into numbered files");
  assert.ok(readPage("sitemap-pages.xml").includes("<loc>https://nobi.ai/pricing</loc>"));
});

test("the site header and footer leave out Shop Nobi, whose own footer links to the agent setup page", () => {
  const [header, footer] = readPage("homepage.html").split("<footer");
  assert.doesNotMatch(header, /<a href="\/shop[^"]*"/);
  assert.doesNotMatch(footer, /<a href="\/shop[^"]*"/);
  const shopFooter = readPage("shop/index.html").split("<footer")[1];
  assert.match(shopFooter, /<a href="\/shop\/mcp"[^>]*>Use Shop Nobi with AI agents<\/a>/);
});

test("the privacy policy and terms carry their full text in the HTML, for readers that run no JavaScript", () => {
  const privacy = readPage("privacy.html");
  const terms = readPage("terms.html");
  assert.ok(privacy.includes("<title>Privacy Policy | Nobi</title>"));
  assert.ok(privacy.includes("We do not sell personal information."), "The policy text is in the page");
  assert.ok(terms.includes("<title>Terms of Service | Nobi</title>"));
  assert.ok(terms.includes("Shop Nobi"), "The terms text is in the page");
});

test("the terms let agents search through our connector and forbid keeping the results or building another product from them", () => {
  const terms = bodyText(readPage("terms.html"));
  assert.ok(terms.includes("through a connection we publish for that purpose"), "the connector stays a permitted way in");
  assert.ok(terms.includes("What you may not build from Shop Nobi"), "the restrictions have their own heading");
  for (const restriction of [
    "Store, cache, index or otherwise keep Shop Nobi",
    "Build or add to a database, catalog, product feed, index",
    "as material for another product",
    "Train, fine-tune, evaluate, benchmark or otherwise develop any machine learning",
    "Carry out text or data mining on Shop Nobi",
  ]) {
    assert.ok(terms.includes(restriction), `The terms say: ${restriction}`);
  }
});

test("the terms and privacy policy let us keep data and train models on it after a customer leaves, unless a signed Order says otherwise", () => {
  const terms = bodyText(readPage("terms.html"));
  const privacy = bodyText(readPage("privacy.html"));
  for (const clause of [
    "perpetual and irrevocable license",
    "train, fine-tune, evaluate and benchmark our own machine learning",
    "after you stop paying",
    "after your account is closed or deleted",
    "Usage Data includes the searches and messages that shoppers and other visitors send to a Nobi assistant on your site",
    "Customer Content and its license in Section 5",
    "If an Order conflicts with these Terms, the Order controls",
  ]) {
    assert.ok(terms.includes(clause), `The terms say: ${clause}`);
  }
  for (const clause of [
    "Messages that visitors send to a Nobi assistant are Commerce &amp; Usage Data, not Customer Content",
    "Develop, train, fine-tune, evaluate and benchmark our own machine learning",
    "does not by itself delete Customer Content or Commerce &amp; Usage Data",
    "we may keep and use the de-identified version",
    "Changes to This Policy",
  ]) {
    assert.ok(privacy.includes(clause), `The privacy policy says: ${clause}`);
  }
  assert.ok(!privacy.includes("end‑user inputs"), "shopper messages are no longer called Customer Content");
});

test("the terms allow an agent only for a person looking for a product, and let us block anyone for any reason", () => {
  const terms = bodyText(readPage("terms.html"));
  for (const rule of [
    "must serve a specific person who is looking for a product",
    "Build, fill or check your own catalog",
    "Find, match or identify products for your own app",
    "Test, measure, monitor, probe, survey or research the Service",
    "Send junk, nonsense or repeated searches",
    "for any reason or for no reason, with or without notice. We do not have to explain why",
  ]) {
    assert.ok(terms.includes(rule), `The terms say: ${rule}`);
  }
});

test("the terms hold an agent to identifying itself, claim our usage data for model training, and let us block abuse", () => {
  const terms = bodyText(readPage("terms.html"));
  for (const clause of [
    "Identify itself in every request, naming itself in the request",
    "Answer truthfully when asked whether it is a person",
    "Usage Data is ours",
    "fine-tune, evaluate and benchmark machine learning and artificial intelligence models",
    "This covers everything we collect through Shop Nobi",
    "slow, suspend or block your access",
  ]) {
    assert.ok(terms.includes(clause), `The terms say: ${clause}`);
  }
});

test("the terms number their sections in order and every entry in the contents has a target", () => {
  const html = readPage("terms.html");
  const numbers = [...html.matchAll(/<h2[^>]*>(\d+)\)/g)].map((match) => Number(match[1]));
  assert.ok(numbers.length > 20, "every section carries its number");
  assert.deepEqual(numbers, numbers.map((_, index) => index + 1), "the numbers run in order with no gap or repeat");
  const contentsStart = html.indexOf("Contents");
  const contents = html.slice(contentsStart, html.indexOf("</nav>", contentsStart));
  const anchors = [...contents.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
  assert.equal(anchors.length, numbers.length, "the contents list every section");
  for (const anchor of anchors) {
    assert.ok(html.includes(`id="${anchor}"`), `The contents link #${anchor} points at a section`);
  }
});

test("the privacy policy tells shoppers we train models on what Shop Nobi collects", () => {
  const privacy = bodyText(readPage("privacy.html"));
  assert.ok(privacy.includes("To train, evaluate and improve our own machine learning models"), "the training purpose is disclosed");
});

test("the homepage store demo sits between the customer logos and the features, starts on Lucchese and is ready to search", () => {
  const html = readPage("homepage.html");
  const sectionStart = html.indexOf('id="store-demo"');
  assert.ok(sectionStart > html.indexOf("Trusted by modern teams"), "The demo comes after the customer logos");
  assert.ok(bodyText(html).includes("See Nobi on a real store"));
  const section = html.slice(sectionStart, html.indexOf("</section>", sectionStart));
  assert.ok(section.includes('placeholder="Search Lucchese the way its shoppers would"'));
  assert.ok(section.includes("Try another store"));
  assert.ok(section.includes(">Black leather boots for men</button>"), "Lucchese's hand-picked searches show before anything is picked");
  assert.ok(section.includes(">Try it on your own store</button>"), "store owners can try the demo on their own store");
});

test("faqs serves every question and answer without JavaScript", async () => {
  const { default: FaqItems } = await import("../src/constants/faqs.js");
  const html = readPage("faqs/index.html");
  const text = bodyText(html)
    .replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  assert.match(html, /<title>Frequently Asked Questions \| Nobi<\/title>/);
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
  const personalization = FaqItems.find((item) => /personalize search results/i.test(item.q));
  assert.ok(personalization, "The personalization question is missing from the FAQ list");
  for (const item of FaqItems) {
    assert.ok(text.includes(bodyText(`<body>${item.q}`).trim()), `Missing question: ${item.q}`);
  }
});

test("blog index links to every post without JavaScript", async () => {
  const html = readPage("blog/index.html");
  assert.match(html, /<title>Blog \| Nobi<\/title>/);
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
  const postFolders = readdirSync(new URL("blog/", Dist), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  assert.ok(postFolders.length > 0, "No blog posts were rendered");
  for (const slug of postFolders) {
    assert.ok(html.includes(`href="/blog/${slug}"`), `Blog index does not link to ${slug}`);
  }
});

test("the old pricing ideas page is a server redirect to pricing", () => {
  const redirects = readFileSync(new URL("../public/_redirects", import.meta.url), "utf8");
  assert.match(redirects, /^\/pricing\/ideas\s+\/pricing\s+301$/m);
});
