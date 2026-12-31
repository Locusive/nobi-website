// Render page metadata and the real React page bodies at build time without
// Chromium. Client-side React still mounts normally to enable interactions.
// Keep metadata entries aligned with each page's useSEO call.

import { readFileSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { renderPage, writePageFiles } from "./page-html.js";
import { loadPageRenderer } from "./page-renderer.js";
import { CANONICAL_DESCRIPTION, LINKEDIN_URL } from "../src/constants/positioning.js";
import { ShopNobiPageHead } from "../src/utils/shopNobiPage.js";
import { AboutSeo } from "../src/content/about.js";
import { SwitchSeo } from "../src/content/switch.js";
import { ProductSchemaSummary, ProductSeo } from "../src/content/product.js";
import { FEATURES, buildFeaturePath } from "../src/content/features.js";
import { FEATURE_PAGES } from "../src/content/featurePages.js";
import { PRICING_OFFER, PRICING_SEO_DESCRIPTION, STARTING_OFFER } from "../src/constants/pricing.js";
import { CoveCubbySeo } from "../src/content/coveCubbyComparison.js";
import { MarleySpoonSeo } from "../src/content/marleySpoonCost.js";
import { isUtilityUrl } from "./shop-nobi-indexnow.js";
import { buildUtilityRevision, UtilityRevisionFile } from "./utility-content-revision.js";

import { BaseusScreenSeo } from "../src/content/baseusScreens.js";
import { DuvetSizeSeo } from "../src/utils/duvetSize.js";
import { UsbCPowerSeo } from "../src/utils/usbCPower.js";
import { PhoneCaseSeo } from "../src/utils/phoneCaseChecklist.js";
import { GiftBudgetSeo } from "../src/utils/giftBudget.js";
import { SearchFromLinkSeo } from "../src/utils/searchFromLink.js";
import { FaaPowerBankSeo } from "../src/utils/shopNobiFaaPowerBank.js";
import { ChromebookUpdatesSeo } from "../src/utils/shopNobiChromebookUpdates.js";
import { SamsungStorefrontSeo } from "../src/utils/shopNobiSamsungStorefront.js";
import { PuzzleRentOrBuySeo } from "../src/utils/shopNobiPuzzleRentOrBuy.js";
import { DormFridgeSeo } from "../src/utils/shopNobiDormFridgePolicy.js";
import { ConditionCompareSeo } from "../src/utils/shopNobiConditionCompare.js";
import { LandscapeEnergySeo } from "../src/utils/shopNobiLandscapeEnergy.js";
import { PackingListSeo } from "../src/utils/shopNobiPackingList.js";
import { HolidayReturnsSeo } from "../src/utils/shopNobiHolidayReturns.js";
import { LocalPickupSeo } from "../src/utils/shopNobiLocalPickup.js";
import { RetailerCartSeo } from "../src/utils/shopNobiRetailerCart.js";
import { SpanishCatalogSeo } from "../src/utils/shopNobiSpanishCatalog.js";
import { ShippingCountrySeo } from "../src/utils/shopNobiShippingCountry.js";
import { PeerChoiceSeo } from "../src/utils/shopNobiPeerChoice.js";
import { DreoFilterMatchSeo } from "../src/utils/shopNobiDreoFilterMatch.js";
import { GiftGuidesSeo } from "../src/content/giftGuides.js";
import { GiftChooserSeo } from "../src/content/giftChooserProducts.js";

import { MindTheColorSeo } from "../src/content/mindTheColor.js";
import { ElectionNightSeo } from "../src/content/electionNight.js";
import { ShopNobiMcpSeo } from "../src/content/shopNobiMcp.js";
import { CUSTOMER_STORY_PAGES } from "../src/content/customerStories.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST = join(__dirname, "..", "dist");
const SHELL = join(DIST, "index.html");
const BASE = "https://nobi.ai";
const OG_IMAGE = `${BASE}/og-image.png`;

const ORG = { "@context": "https://schema.org", "@type": "Organization", name: "Nobi", url: BASE, logo: OG_IMAGE, sameAs: [LINKEDIN_URL] };
const SITE = { "@context": "https://schema.org", "@type": "WebSite", name: "Nobi", url: BASE };
const product = (name, description, path) => ({
  "@context": "https://schema.org", "@type": "Product", name, description,
  brand: { "@type": "Brand", name: "Nobi" }, url: `${BASE}${path}`,
  offers: STARTING_OFFER,
});

const PAGES = [
  AboutSeo,
  SwitchSeo,
  DuvetSizeSeo,
  UsbCPowerSeo,
  PhoneCaseSeo,
  GiftBudgetSeo,
  SearchFromLinkSeo,
  FaaPowerBankSeo,
  ChromebookUpdatesSeo,
  SamsungStorefrontSeo,
  PuzzleRentOrBuySeo,
  DormFridgeSeo,
  ConditionCompareSeo,
  LandscapeEnergySeo,
  PackingListSeo,
  HolidayReturnsSeo,
  LocalPickupSeo,
  RetailerCartSeo,
  SpanishCatalogSeo,
  ShippingCountrySeo,
  PeerChoiceSeo,
  DreoFilterMatchSeo,
  GiftGuidesSeo,
  {
    path: "/", title: "Nobi: A Modern Search and Support Agent That Converts",
    description: CANONICAL_DESCRIPTION,
    schema: [ORG, SITE, {
      "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Nobi",
      applicationCategory: "BusinessApplication", operatingSystem: "Web",
      description: CANONICAL_DESCRIPTION, url: BASE,
      offers: STARTING_OFFER,
    }],
  },
  {
    path: "/pricing", title: "Pricing | Nobi",
    description: PRICING_SEO_DESCRIPTION,
    schema: [{
      "@context": "https://schema.org", "@type": "Product", name: "Nobi",
      description: "Site search and an AI assistant for any website.",
      brand: { "@type": "Brand", name: "Nobi" },
      offers: PRICING_OFFER,
    }],
  },
  { ...ProductSeo, schema: [product("Nobi", ProductSchemaSummary, "/product")] },
  ...FEATURES.map((feature) => {
    const path = buildFeaturePath(feature.slug);
    const { seoTitle, seoDescription } = FEATURE_PAGES[feature.slug];
    return { path, title: seoTitle, description: seoDescription, schema: [product(`Nobi ${feature.name}`, seoDescription, path)] };
  }),
  ShopNobiPageHead,
  ShopNobiMcpSeo,
  CoveCubbySeo,
  MarleySpoonSeo,
  BaseusScreenSeo,
  GiftChooserSeo,
  MindTheColorSeo,
  ElectionNightSeo,
  // The customer stories carry their own title, summary and picture, so a shared link shows the story and not the home page.
  ...CUSTOMER_STORY_PAGES,
  // Legal pages carry their full text in the HTML, so app directories and crawlers that run no JavaScript can read them.
  {
    path: "/privacy", title: "Privacy Policy | Nobi",
    description: "How Nobi collects, uses, and protects your data. Read our privacy policy for full details.",
    schema: [ORG],
  },
  {
    path: "/terms", title: "Terms of Service | Nobi",
    description: "Nobi's terms of service governing use of our AI assistant products and Shop Nobi.",
    schema: [ORG],
  },
  {
    path: "/blog", title: "Blog | Nobi",
    description: "Insights on AI, conversion, and helping visitors find what they're looking for — for any business that wants more from its website.",
    schema: [ORG],
  },
  {
    path: "/faqs", title: "Frequently Asked Questions | Nobi",
    description: "Common questions about Nobi's AI search, setup time, A/B testing, platform compatibility, and pricing.",
    schema: [ORG],
  },
  {
    path: "/bot", title: "NobiBot | Nobi",
    description: "What NobiBot is, which address it reads from, and how to allow or block it.",
    schema: [ORG],
  },
];

// The old standalone capability pages now 301-redirect to their feature pages under /product (see public/_redirects).
// Don't re-add the old addresses here; their prerendered meta would compete with the feature pages.

/** Write both Cloudflare URL forms with complete page content. */
async function main() {
  if (!existsSync(SHELL)) {
    throw new Error("prerender-pages: dist/index.html not found; run vite build first.");
  }
  const shell = readFileSync(SHELL, "utf8");
  const { renderPageBody } = await loadPageRenderer();
  const utilityRevisions = {};
  let count = 0;
  for (const page of PAGES) {
    const html = renderPage(page, shell, renderPageBody(page.path));
    if (isUtilityUrl(`${BASE}${page.path}`)) utilityRevisions[`${BASE}${page.path}`] = buildUtilityRevision(html, DIST);
    if (page.path === "/") {
      // Keep the SPA fallback empty so unrelated routes never inherit home content.
      writeFileSync(join(DIST, "homepage.html"), html);
      writeFileSync(SHELL, renderPage(page, shell, ""));
    } else {
      writePageFiles(DIST, page.path, html);
    }
    count++;
  }
  writeFileSync(join(DIST, UtilityRevisionFile), `${JSON.stringify({ version: 1, revisions: utilityRevisions }, null, 2)}\n`);
  console.log(`prerender-pages: rendered page content + metadata for ${count} page(s)`);
}

await main();
