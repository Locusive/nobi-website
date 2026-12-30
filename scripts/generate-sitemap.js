// Writes public/sitemap-pages.xml and the two indexes over it: public/sitemap.xml for crawlers,
// which also lists sitemap-shop.xml, and public/sitemap-kb.xml for Nobi's own knowledge base.
import { readFileSync, writeFileSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { CoveCubbyPath } from "../src/content/coveCubbyComparison.js";
import { MarleySpoonPath } from "../src/content/marleySpoonCost.js";
import { isUtilityUrl } from "./shop-nobi-indexnow.js";

import { MindTheColorPath } from "../src/content/mindTheColor.js";
import { BaseusScreenPath } from "../src/content/baseusScreens.js";
import { ElectionNightPath } from "../src/content/electionNight.js";
import { ShopNobiMcpPath } from "../src/content/shopNobiMcp.js";
import { AboutSeo } from "../src/content/about.js";
import { SwitchSeo } from "../src/content/switch.js";
import { SpanishCatalogSeo } from "../src/utils/shopNobiSpanishCatalog.js";
import { ShippingCountrySeo } from "../src/utils/shopNobiShippingCountry.js";
import { PeerChoiceSeo } from "../src/utils/shopNobiPeerChoice.js";
import { DreoFilterMatchSeo } from "../src/utils/shopNobiDreoFilterMatch.js";
import { FEATURES, buildFeaturePath } from "../src/content/features.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT       = join(__dirname, "..");
const today      = new Date().toISOString().slice(0, 10);
const BASE_URL   = "https://nobi.ai";
const SITEMAP_FILES = ["sitemap-pages.xml", "sitemap-shop.xml"];
// The index Nobi's own knowledge base reads: the site's pages plus the product docs on their own
// subdomain, never the shop pages. A crawler ignores an off-host entry, so robots.txt omits it.
const KNOWLEDGE_BASE_SITEMAP_URLS = [
  `${BASE_URL}/sitemap-pages.xml`,
  "https://docs.nobi.ai/sitemap.xml",
];

// Static routes, with priority and changefreq per page type
const STATIC_PAGES = [
  { path: AboutSeo.path, priority: "0.3", changefreq: "monthly" },
  { path: "/tools/duvet-cover-size", priority: "0.6", changefreq: "monthly" },
  { path: "/tools/usb-c-power-check", priority: "0.6", changefreq: "monthly" },
  { path: "/tools/phone-case-check", priority: "0.6", changefreq: "monthly" },
  { path: "/tools/gift-budget", priority: "0.6", changefreq: "monthly" },
  { path: "/gift-guides", priority: "0.7", changefreq: "monthly" },
  { path: "/tools/gift-chooser",       priority: "0.6", changefreq: "monthly" },
  { path: "/tools/search-from-link", priority: "0.6", changefreq: "monthly" },
  { path: "/tools/power-bank-carry-on-rating", priority: "0.6", changefreq: "monthly" },
  { path: "/tools/chromebook-update-support", priority: "0.6", changefreq: "monthly" },
  { path: "/tools/samsung-appliance-seller-check", priority: "0.6", changefreq: "monthly" },
  { path: "/tools/wooden-puzzle-rent-or-buy", priority: "0.6", changefreq: "monthly" },
  { path: "/tools/dorm-fridge-capacity", priority: "0.6", changefreq: "monthly" },
  { path: "/tools/bose-new-vs-refurbished", priority: "0.6", changefreq: "monthly" },
  { path: "/tools/landscape-lighting-cost", priority: "0.6", changefreq: "monthly" },
  { path: "/tools/travel-packing-list", priority: "0.6", changefreq: "monthly" },
  { path: "/tools/holiday-return-dates", priority: "0.6", changefreq: "monthly" },
  { path: "/tools/local-pickup", priority: "0.6", changefreq: "monthly" },
  { path: "/tools/cart-lookup", priority: "0.6", changefreq: "monthly" },
  { path: SpanishCatalogSeo.path, priority: "0.6", changefreq: "monthly" },
  { path: ShippingCountrySeo.path, priority: "0.6", changefreq: "monthly" },
  { path: PeerChoiceSeo.path, priority: "0.6", changefreq: "monthly" },
  { path: DreoFilterMatchSeo.path, priority: "0.6", changefreq: "monthly" },
  { path: "/",                       priority: "1.0", changefreq: "weekly"  },
  { path: "/product",                priority: "0.9", changefreq: "monthly" },
  ...FEATURES.map((feature) => ({ path: buildFeaturePath(feature.slug), priority: "0.8", changefreq: "monthly" })),
  { path: "/pricing",                priority: "0.8", changefreq: "monthly" },
  { path: "/faqs",                   priority: "0.8", changefreq: "monthly" },
  { path: SwitchSeo.path,            priority: "0.8", changefreq: "monthly" },
  { path: "/customers",              priority: "0.8", changefreq: "monthly" },
  { path: "/customers/lucchese",     priority: "0.8", changefreq: "monthly" },
  { path: "/customers/untuckit",     priority: "0.8", changefreq: "monthly" },
  { path: "/customers/kilte",        priority: "0.8", changefreq: "monthly" },
  { path: "/shop",                   priority: "0.9", changefreq: "weekly"  },
  { path: ShopNobiMcpPath,            priority: "0.6", changefreq: "monthly" },
  { path: CoveCubbyPath,             priority: "0.6", changefreq: "monthly" },
  { path: MarleySpoonPath,           priority: "0.6", changefreq: "monthly" },
  { path: BaseusScreenPath,           priority: "0.6", changefreq: "monthly" },
  { path: MindTheColorPath,           priority: "0.6", changefreq: "monthly" },
  { path: ElectionNightPath,          priority: "0.6", changefreq: "monthly" },
  { path: "/blog",                   priority: "0.7", changefreq: "daily"   },
  { path: "/glossary",               priority: "0.7", changefreq: "weekly"  },
  { path: "/terms",                  priority: "0.3", changefreq: "yearly"  },
  { path: "/privacy",                priority: "0.3", changefreq: "yearly"  },
  { path: "/bot",                    priority: "0.3", changefreq: "yearly"  },
];

function getGlossaryEntries() {
  const dir = join(ROOT, "src/content/glossary");
  let files = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".mdx"));
  } catch {
    return [];
  }
  const entries = [];
  for (const file of files) {
    const content = readFileSync(join(dir, file), "utf8");
    if (/\bdraft:\s*true/.test(content)) continue;
    const slugMatch = content.match(/\bslug:\s*["']([^"']+)["']/);
    entries.push({ slug: slugMatch?.[1] ?? file.replace(/\.mdx$/, "") });
  }
  return entries;
}

function getBlogEntries() {
  const postsDir = join(ROOT, "src/content/posts");
  const files    = readdirSync(postsDir).filter((f) => f.endsWith(".mdx"));
  const entries  = [];

  for (const file of files) {
    const content = readFileSync(join(postsDir, file), "utf8");

    const draftMatch = content.match(/\bdraft:\s*(true)/);
    if (draftMatch) continue;

    const slugMatch       = content.match(/\bslug:\s*["']([^"']+)["']/);
    const dateMatch       = content.match(/\bdate:\s*["']([^"']+)["']/);
    const publishedAtMatch = content.match(/\bpublishedAt:\s*["']([^"']+)["']/);
    const lastUpdatedMatch = content.match(/\blastUpdated:\s*["']([^"']+)["']/);

    const slug        = slugMatch?.[1]        ?? file.replace(/\.mdx$/, "");
    const date        = dateMatch?.[1]        ?? today;
    const publishDate = publishedAtMatch?.[1] ?? date;

    // Skip future-dated posts
    if (publishDate > today) continue;

    // A re-edited post's lastUpdated is its last change, so search engines see the edit.
    entries.push({ slug, date: lastUpdatedMatch?.[1] ?? date });
  }

  return entries;
}

function urlEntry({ loc, lastmod, changefreq, priority }) {
  const modification = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : "";
  return `  <url>\n    <loc>${loc}</loc>${modification}\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

function generateSitemap() {
  const blogEntries = getBlogEntries();
  const glossaryEntries = getGlossaryEntries();

  const urls = [
    ...STATIC_PAGES.map(({ path, priority, changefreq }) =>
      urlEntry({ loc: `${BASE_URL}${path}`, lastmod: isUtilityUrl(`${BASE_URL}${path}`) ? null : today, changefreq, priority })
    ),
    ...blogEntries.map(({ slug, date }) =>
      urlEntry({ loc: `${BASE_URL}/blog/${slug}`, lastmod: date, changefreq: "monthly", priority: "0.6" })
    ),
    ...glossaryEntries.map(({ slug }) =>
      urlEntry({ loc: `${BASE_URL}/glossary/${slug}`, lastmod: today, changefreq: "monthly", priority: "0.6" })
    ),
  ];

  const xml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n") + "\n";

  writeFileSync(join(ROOT, "public/sitemap-pages.xml"), xml);
  writeFileSync(
    join(ROOT, "public/sitemap.xml"),
    buildSitemapIndex(SITEMAP_FILES.map((file) => `${BASE_URL}/${file}`))
  );
  writeFileSync(join(ROOT, "public/sitemap-kb.xml"), buildSitemapIndex(KNOWLEDGE_BASE_SITEMAP_URLS));
  console.log(`✓ sitemap-pages.xml: ${STATIC_PAGES.length} static + ${blogEntries.length} blog + ${glossaryEntries.length} glossary (${urls.length} total)`);
}

/** Builds a sitemap index that points a crawler at each of the given sitemap URLs. */
function buildSitemapIndex(sitemapUrls) {
  const entries = sitemapUrls.map(
    (url) => `  <sitemap>\n    <loc>${url}</loc>\n    <lastmod>${today}</lastmod>\n  </sitemap>`
  );
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...entries,
    `</sitemapindex>`,
  ].join("\n") + "\n";
}

generateSitemap();
