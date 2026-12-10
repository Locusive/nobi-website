// The tools a brand might be switching from, for the /switch page, and how each compares with Nobi.
//
// Keep every cell consistent with Nobi's published comparison posts (src/content/posts), which each tool's `blog`
// slug links to. Shopify search is described from Shopify's help pages, which say its storefront search now includes
// semantic matching, and Envive from envive.ai/product. Where a source doesn't say, the cell is "unknown"; never infer a
// "no" from silence. Re-check prices when the posts are updated.
//
// A cell's `v` is yes, partial, no or unknown; `note` is the short text shown in the table.

export const COMPARISON_ROWS = [
  { key: "semantic", label: "Understands plain-language searches" },
  { key: "answers", label: "Answers shopper questions" },
  { key: "assistant", label: "Shopping assistant chat" },
  { key: "merch", label: "Merchandising controls" },
  { key: "pricing", label: "Published pricing" },
  { key: "trial", label: "Free trial" },
  { key: "setup", label: "Setup" },
];

export const NOBI_CELLS = {
  semantic: { v: "yes", note: "Semantic and keyword search together, plus filters set from plain language" },
  answers: { v: "yes", note: "From your products, pages and policies, with a citation on every answer" },
  assistant: { v: "yes", note: "On search, product pages and the cart" },
  merch: { v: "yes", note: "Hide, boost, bury and slot products" },
  pricing: { v: "yes", note: "From $29 a month for 500 messages, with no revenue share" },
  trial: { v: "yes", note: "30 days with 100,000 messages" },
  setup: { v: "yes", note: "A snippet in your theme; Shopify catalogs sync on their own" },
};

const UNKNOWN = { v: "unknown", note: "Not stated publicly" };

export const SWITCH_TOOLS = [
  {
    id: "shopify",
    name: "Shopify search",
    logo: { src: "/media/logos/switch/shopify.svg", height: 30 },
    cells: {
      semantic: { v: "yes", note: "Semantic matching is built in" },
      answers: { v: "unknown", note: "Not covered in Shopify's search docs" },
      assistant: { v: "unknown", note: "Not covered in Shopify's search docs" },
      merch: { v: "partial", note: "Boost up to 10 products per search term" },
      pricing: { v: "yes", note: "Free with your Shopify plan" },
      trial: { v: "yes", note: "Included free" },
      setup: { v: "yes", note: "Built in" },
    },
    betterFit: "It's free and built in, and the Search & Discovery app adds related and complementary products.",
    proof: { value: "+21.7%", text: "conversions for Kilte in an A/B test against Shopify search", to: "/customers/kilte" },
  },
  {
    id: "algolia",
    name: "Algolia",
    logo: { src: "/media/logos/switch/algolia.svg", height: 28 },
    blog: "nobi-vs-algolia",
    cells: {
      semantic: { v: "partial", note: "Keyword by default; NeuralSearch on the Elevate plan only" },
      answers: { v: "no", note: "No native answer layer" },
      assistant: { v: "no", note: "Search infrastructure; chat is a separate build" },
      merch: { v: "yes", note: "Pins, boost and bury rules in Merchandising Studio" },
      pricing: { v: "yes", note: "$0.50 per 1K searches plus $0.40 per 1K records" },
      trial: { v: "yes", note: "Free Build plan, for development" },
      setup: { v: "no", note: "An engineering build, weeks to months" },
    },
    betterFit: "You want full API control over ranking and a custom frontend, or its larger integration marketplace.",
  },
  {
    id: "klevu",
    name: "Klevu",
    logo: { src: "/media/logos/switch/klevu.png", height: 34 },
    blog: "best-klevu-alternatives-for-shopify",
    cells: {
      semantic: { v: "yes", note: "AI matching for long, descriptive searches" },
      answers: { v: "no", note: "Returns a results page; Q&A needs a second tool" },
      assistant: { v: "no", note: "Needs a second tool" },
      merch: { v: "yes", note: "Pinning, boosting and zero-result redirects" },
      pricing: { v: "no", note: "Quote-only for most plans" },
      trial: UNKNOWN,
      setup: { v: "yes", note: "Shopify App Store install, live in days" },
    },
    betterFit: "You need its personalization (Expert tier) or merchandising on category pages.",
  },
  {
    id: "searchspring",
    name: "Searchspring",
    logo: { src: "/media/logos/switch/searchspring.svg", height: 34 },
    blog: "searchspring-alternatives-ecommerce",
    cells: {
      semantic: { v: "partial", note: "Mostly rule-based matching" },
      answers: { v: "no", note: "No pre-purchase Q&A layer" },
      assistant: { v: "no", note: "Needs a separate assistant" },
      merch: { v: "yes", note: "Pins, boosts, redirects and category rules" },
      pricing: { v: "no", note: "Quote-only" },
      trial: UNKNOWN,
      setup: { v: "yes", note: "Days on a standard Shopify store" },
    },
    betterFit: "You merchandise category and collection pages with rules you can audit one by one.",
  },
  {
    id: "constructor",
    name: "Constructor",
    logo: { src: "/media/logos/switch/constructor.svg", height: 24 },
    blog: "constructor-alternatives-ecommerce",
    cells: {
      semantic: { v: "yes", note: "Semantic search plus in-session signals" },
      answers: { v: "no", note: "Returns results pages; answers need another integration" },
      assistant: UNKNOWN,
      merch: { v: "yes", note: "Collections, category order and product-page recommendations" },
      pricing: { v: "no", note: "Revenue share tied to your GMV" },
      trial: UNKNOWN,
      setup: { v: "no", note: "Weeks to months, with a data team" },
    },
    betterFit: "You want results reranked for each shopper across search, browse and category pages.",
  },
  {
    id: "boost",
    name: "Boost Commerce",
    logo: { src: "/media/logos/switch/boost.svg", height: 40 },
    blog: "boost-commerce-alternatives-ecommerce",
    cells: {
      semantic: { v: "no", note: "Keyword matching on titles, tags and metafields" },
      answers: { v: "no", note: "No answers to pre-purchase questions" },
      assistant: { v: "no", note: "No conversational layer" },
      merch: UNKNOWN,
      pricing: { v: "partial", note: "Plans on the Shopify App Store" },
      trial: UNKNOWN,
      setup: { v: "yes", note: "Shopify App Store install" },
    },
    betterFit: "Keyword search and filters are all you need, and you want recommendation widgets in the same app.",
  },
  {
    id: "rep",
    name: "Rep AI",
    logo: { src: "/media/logos/switch/rep.svg", height: 26 },
    blog: "rep-ai-alternatives-ecommerce",
    cells: {
      semantic: { v: "no", note: "No standalone site search" },
      answers: { v: "yes", note: "AI support replies" },
      assistant: { v: "yes", note: "Proactive sales chat and scripted flows" },
      merch: { v: "no", note: "Not a search or merchandising tool" },
      pricing: { v: "yes", note: "From $19 a month, priced by sessions" },
      trial: { v: "yes", note: "14 days" },
      setup: { v: "partial", note: "Same-day install; flows take more work" },
    },
    betterFit: "You need email, Instagram, Messenger or WhatsApp, live-agent drop-in, or post-order tasks in chat.",
  },
  {
    id: "envive",
    name: "Envive",
    logo: { src: "/media/logos/switch/envive.svg", height: 24 },
    cells: {
      semantic: { v: "yes", note: "Search Agent understands natural language" },
      answers: { v: "yes", note: "Answers fit, material and delivery questions" },
      assistant: { v: "yes", note: "On-site Sales Agent" },
      merch: { v: "unknown", note: "Not listed on envive.ai" },
      pricing: { v: "no", note: "Not published; book a demo" },
      trial: { v: "unknown", note: "Not listed on envive.ai" },
      setup: { v: "unknown", note: "No timeline published" },
    },
    betterFit: "You want a model trained for your brand, or its catalog enrichment and SEO content.",
  },
  {
    id: "other",
    name: "Something else",
  },
];

// The questions a brand asks before switching. Answers follow the site FAQ (src/constants/faqs.js) and the posts.
export const SWITCH_FAQS = [
  {
    q: "How long does switching take?",
    a: "Adding Nobi's code to your site takes a couple of minutes, and turning on the parts you want takes a few more. On Shopify, your catalog syncs automatically for stores with fewer than 25,000 products. Most of the rest is testing Nobi against what you have.",
  },
  {
    q: "Can I test Nobi before I turn off my current tool?",
    a: "Yes. Nobi plugs into your A/B testing tool, and we also run A/B tests as a service. During the test, Nobi can be your search bar for part of your traffic, or sit beside your current search as suggestion pills or a button.",
  },
  {
    q: "Do I have to rebuild my synonyms and rules?",
    a: "Mostly not. Nobi's semantic search understands different wordings without synonym lists. For the products you want to control, you can hide, boost, bury or slot them.",
  },
  {
    q: "Does Nobi work with my platform?",
    a: "Nobi works on any site, including headless storefronts: add the snippet and import your catalog. On Shopify, Nobi picks up your catalog automatically. On any other platform, point Nobi to your product feed.",
  },
  {
    q: "How is Nobi priced?",
    a: "Monthly bundles of messages, from $29 for 500 messages. Every search and every chat question counts as one message, and there's no revenue share. Above 100,000 messages a month, talk to us for custom pricing.",
  },
  {
    q: "Will Nobi make things up?",
    a: "Nobi answers only from your products and content, and every answer cites its source. If a shopper asks something your content doesn't cover, Nobi says it doesn't have enough information.",
  },
  {
    q: "Can it match my brand?",
    a: "Yes. You can set Nobi's colors, fonts and messaging to match your site.",
  },
  {
    q: "What doesn't Nobi do?",
    a: "Nobi curates the search results page, not category or collection pages. It doesn't yet rerank results based on each shopper's behavior: personalization today covers placeholder text and starter messages. And it runs on your website, not in email, SMS or social channels.",
  },
];
