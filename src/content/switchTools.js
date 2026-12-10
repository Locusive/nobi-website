// The tools a brand might be switching from, for the /switch page. Every statement about another tool comes from
// Nobi's own published comparison posts (src/content/posts), or for Envive from envive.ai. Keep them to what those
// sources say, and keep the "stay if" lines honest: they say where the other tool is the better fit.

// How moving over works for most tools. A tool can replace this with its own list.
export const DEFAULT_MOVE = [
  "Add one snippet to your site",
  "Shopify catalogs sync on their own; other stores connect a product feed",
  "Run both side by side, then switch",
];

export const SWITCH_TOOLS = [
  {
    id: "shopify",
    name: "Shopify search",
    have: "Shopify's built-in keyword search.",
    get: [
      "Search that understands what shoppers mean, not just the words in your titles",
      "Answers to product questions, with the page they came from",
      "Pin, boost, bury and hide results",
    ],
    proof: { value: "+21.7%", text: "conversions for Kilte in an A/B test against Shopify search", to: "/customers/kilte" },
  },
  {
    id: "algolia",
    name: "Algolia",
    have: "A search API your developers build on.",
    get: [
      "Semantic search on every plan, with no engineering to tune it",
      "Answers to shopper questions, not just a results page",
      "Usage-based pricing from $29 a month, no per-record fees",
    ],
    move: [
      "Add one snippet; there's no search UI to build",
      "Shopify catalogs sync on their own; other stores connect a product feed",
      "Rebuild only the merchandising rules you still need",
    ],
    stay: "Stay on Algolia if you want an API-first platform your developers build on.",
  },
  {
    id: "klevu",
    name: "Klevu",
    have: "AI search and merchandising for Shopify, now part of Athos Commerce.",
    get: [
      "Answers to shopper questions in the same search bar",
      "A simple merchandising dashboard: pin, boost, bury, hide",
      "Published, usage-based pricing from $29 a month",
    ],
    move: [
      "Add one snippet to your site",
      "Shopify catalogs sync on their own; other stores connect a product feed",
      "Rebuild only the rules you still need; there are no synonym lists to carry over",
    ],
    stay: "Stay on Klevu if you rely on its personalization today.",
  },
  {
    id: "searchspring",
    name: "Searchspring",
    have: "Rule-based search and merchandising, now part of Athos Commerce.",
    get: [
      "Search that handles long, plain-language queries without a rule for each",
      "Answers to shopper questions, with their sources",
      "Published, usage-based pricing from $29 a month",
    ],
    move: [
      "Add one snippet to your site",
      "Shopify catalogs sync on their own; other stores connect a product feed",
      "Keep the few rules that matter; semantic search covers most of the rest",
    ],
    stay: "Stay on Searchspring if you merchandise category pages with rules. Nobi curates search results, not collection pages.",
  },
  {
    id: "constructor",
    name: "Constructor",
    have: "Enterprise product discovery, priced as a share of your revenue.",
    get: [
      "Usage-based pricing from $29 a month, with no revenue share",
      "Live in hours instead of an enterprise rollout",
      "Merchandising you run yourself, without a data team",
    ],
    stay: "Stay on Constructor if per-shopper personalization across category pages is your priority.",
  },
  {
    id: "boost",
    name: "Boost Commerce",
    have: "A Shopify search and filter app built on keyword matching.",
    get: [
      "Search that understands meaning, so “beach bag” finds the canvas tote",
      "Answers to shopper questions in the search bar",
      "No synonym lists to keep up",
    ],
    stay: "Stay on Boost if keyword search and filters are all you need.",
  },
  {
    id: "rep",
    name: "Rep AI",
    have: "Proactive AI chat for Shopify stores.",
    get: [
      "Search and chat in one tool, grounded in your catalog",
      "Answers that show the source they came from",
      "Filters set from plain language: “waterproof, under $180”",
    ],
    move: [
      "Add one snippet to your site",
      "Point Nobi at your products, pages, FAQs and policies",
      "Run both side by side, then switch",
    ],
    stay: "Stay on Rep AI if you need email, SMS or social channels, or live-agent handoff in chat. Nobi is web only.",
  },
  {
    id: "envive",
    name: "Envive",
    have: "AI sales and search agents for your store.",
    get: [
      "Search, answers, recommendations and cart help in one install",
      "Published pricing from $29 a month, and you can start free",
      "Merchandising you control: pin, boost, bury, hide",
    ],
    stay: "Stay on Envive if you want a model custom-trained for your business.",
  },
  {
    id: "other",
    name: "Something else",
    have: "Another search, chat or shopping assistant.",
    get: [
      "Search that understands what shoppers mean",
      "Answers to product questions, with their sources",
      "Recommendations and cart suggestions in the same install",
    ],
  },
];
