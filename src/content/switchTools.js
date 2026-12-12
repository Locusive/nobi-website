// The tools a brand might be switching from, for the /switch page, and how each compares with Nobi.
//
// Keep every cell consistent with Nobi's published comparison posts (src/content/posts), which each tool's `blog`
// slug links to, and with its switching guide, which its `guide` slug links to: each guide's table copies this tool's
// cells and extraRows word for word, so change the guide when you change a cell. Shopify search is described from
// Shopify's help pages, which say its storefront search now includes semantic matching, and Envive from
// envive.ai/product. Where a source doesn't say, the cell is "unknown"; never infer a "no" from silence. Re-check
// prices when the posts and guides are updated.
//
// A cell's `v` is yes, partial, no, unknown or info (plain text, no mark); `note` is the short text shown in the table.
// Each tool's `extraRows` are the features the posts say it does better; they're ordinary rows in its table, with
// Nobi's honest answer beside each. `wins` is the summary under the table: where Nobi is stronger and where the tool
// is. Each point must match a row of the table.

export const COMPARISON_ROWS = [
  { key: "semantic", label: "Understands plain-language searches" },
  { key: "answers", label: "Answers shopper questions" },
  { key: "assistant", label: "Shopping assistant chat" },
  { key: "merch", label: "Merchandising controls" },
  { key: "pricing", label: "Pricing" },
  { key: "trial", label: "Free trial" },
  { key: "setup", label: "Setup" },
];

export const NOBI_CELLS = {
  semantic: { v: "yes", note: "Semantic and keyword search together, plus filters set from plain language" },
  answers: { v: "yes", note: "From your products, pages and policies, with a citation on every answer" },
  assistant: { v: "yes", note: "On search, product pages and the cart" },
  merch: { v: "yes", note: "Hide, boost, bury and slot products" },
  pricing: { v: "info", note: "From $29 a month for 500 messages, with no revenue share" },
  trial: { v: "yes", note: "30 days with 100,000 messages" },
  setup: { v: "yes", note: "A snippet in your theme; Shopify catalogs sync on their own" },
};

const UNKNOWN = { v: "unknown", note: "Not stated publicly" };

// Nobi's side of the rows where another tool is stronger, in the words the posts use for Nobi's gaps.
const NOBI_ON = {
  recs: { v: "yes", note: "On product pages and in the cart (Enterprise)" },
  personalization: { v: "partial", note: "Placeholder text and starter messages only; no behavioral reranking yet" },
  categoryPages: { v: "no", note: "Curates the search results page only" },
  api: { v: "no", note: "Not an API-first platform" },
  integrations: { v: "partial", note: "A smaller integration marketplace" },
  channels: { v: "no", note: "Your website only" },
  liveAgent: { v: "no", note: "No live-agent drop-in" },
  orderTasks: { v: "no", note: "Doesn't act on orders in chat" },
  customModel: { v: "no", note: "Existing models, grounded in your content" },
  enrichment: { v: "no", note: "No catalog feeds or SEO content" },
};

export const SWITCH_TOOLS = [
  {
    id: "shopify",
    guide: "switch-from-shopify-search-to-nobi",
    wins: {
      nobi: ["Answers shopper questions, with a citation on every answer", "A shopping assistant on search, product pages and the cart", "Full merchandising: hide, boost, bury and slot"],
      them: ["Free and built into your Shopify plan", "Related and complementary product recommendations, free"],
    },
    name: "Shopify search",
    logo: { src: "/media/logos/switch/shopify.svg", height: 30 },
    cells: {
      semantic: { v: "yes", note: "Semantic matching is built in" },
      answers: { v: "unknown", note: "Not covered in Shopify's search docs" },
      assistant: { v: "unknown", note: "Not covered in Shopify's search docs" },
      merch: { v: "partial", note: "Boost up to 10 products per search term" },
      pricing: { v: "info", note: "Free with your Shopify plan" },
      trial: { v: "yes", note: "Included free" },
      setup: { v: "yes", note: "Built in" },
    },
    extraRows: [
      { label: "Product recommendations", them: { v: "yes", note: "Related and complementary products, free" }, nobi: NOBI_ON.recs },
    ],
    move: { title: "Add Nobi to your Shopify store in minutes", text: "Shopify search stays on while you test. Your catalog syncs on its own." },
    faqs: [
      { q: "Why pay for Nobi when Shopify search is free?", a: "Shopify search returns results. Nobi also answers shoppers' questions from your products and policies, with a citation on every answer, and adds a shopping assistant. In an A/B test against Shopify search, Kilte saw 21.7% more conversions with Nobi." },
    ],
    proof: { value: "+21.7%", text: "conversions for Kilte in an A/B test against Shopify search", to: "/customers/kilte" },
  },
  {
    id: "algolia",
    guide: "switch-from-algolia-to-nobi",
    wins: {
      nobi: ["Semantic search on every plan, not just Elevate", "Answers shopper questions, with citations", "A shopping assistant built in", "Live with a snippet, not an engineering build"],
      them: ["Full API control over ranking and your frontend", "A larger integration marketplace", "Per-shopper personalization"],
    },
    name: "Algolia",
    logo: { src: "/media/logos/switch/algolia.svg", height: 28 },
    move: { title: "Algolia takes weeks to months. Nobi takes a snippet.", text: "Algolia is an engineering build. Nobi comes with its own search UI, so there's nothing to build." },
    faqs: [
      { q: "Do I need engineers to switch from Algolia?", a: "No. Nobi installs with a snippet and brings its own search UI, so there's no frontend to build and no ranking to tune. If you want full API control over ranking and a custom frontend, Algolia is the better fit." },
    ],
    blog: "nobi-vs-algolia",
    cells: {
      semantic: { v: "partial", note: "Keyword by default; NeuralSearch on the Elevate plan only" },
      answers: { v: "no", note: "No native answer layer" },
      assistant: { v: "no", note: "Search infrastructure; chat is a separate build" },
      merch: { v: "yes", note: "Pins, boost and bury rules in Merchandising Studio" },
      pricing: { v: "info", note: "$0.50 per 1K searches plus $0.40 per 1K records" },
      trial: { v: "yes", note: "Free Build plan, for development" },
      setup: { v: "no", note: "An engineering build, weeks to months" },
    },
    extraRows: [
      { label: "API for a custom search UI", them: { v: "yes", note: "Full API control over ranking and frontend" }, nobi: NOBI_ON.api },
      { label: "Integrations", them: { v: "yes", note: "A larger integration marketplace" }, nobi: NOBI_ON.integrations },
      { label: "Per-shopper personalization", them: { v: "yes", note: "Advanced Personalization on Grow Plus and Elevate" }, nobi: NOBI_ON.personalization },
    ],
  },
  {
    id: "klevu",
    guide: "switch-from-klevu-to-nobi",
    wins: {
      nobi: ["Answers shopper questions in the same search bar", "A shopping assistant built in", "Published pricing, from $29 a month"],
      them: ["Per-shopper personalization, on the Expert tier", "Merchandising on category and collection pages"],
    },
    name: "Klevu",
    logo: { src: "/media/logos/switch/klevu.png", height: 34 },
    move: { title: "Klevu takes days to go live. Nobi takes a snippet.", text: "Add Nobi beside Klevu and compare them on the same traffic." },
    faqs: [
      { q: "What changed with Klevu?", a: "Klevu is now a division of Athos Commerce, alongside Searchspring. Its pricing is quote-only for most plans, and personalization is on the Expert tier." },
    ],
    blog: "best-klevu-alternatives-for-shopify",
    cells: {
      semantic: { v: "yes", note: "AI matching for long, descriptive searches" },
      answers: { v: "no", note: "Returns a results page; Q&A needs a second tool" },
      assistant: { v: "no", note: "Needs a second tool" },
      merch: { v: "yes", note: "Pinning, boosting and zero-result redirects" },
      pricing: { v: "info", note: "Quote-only for most plans" },
      trial: UNKNOWN,
      setup: { v: "yes", note: "Shopify App Store install, live in days" },
    },
    extraRows: [
      { label: "Per-shopper personalization", them: { v: "yes", note: "On the Expert tier" }, nobi: NOBI_ON.personalization },
      { label: "Category and collection pages", them: { v: "yes", note: "Smart Category Merchandising" }, nobi: NOBI_ON.categoryPages },
    ],
  },
  {
    id: "searchspring",
    guide: "switch-from-searchspring-to-nobi",
    wins: {
      nobi: ["Understands plain-language searches without a rule for each", "Answers shopper questions, with citations", "A shopping assistant built in", "Published pricing, from $29 a month"],
      them: ["Merchandising on category and collection pages", "Every result traces to a rule you can audit"],
    },
    name: "Searchspring",
    logo: { src: "/media/logos/switch/searchspring.svg", height: 34 },
    move: { title: "Searchspring takes days to go live. Nobi takes a snippet.", text: "Add Nobi beside Searchspring and compare them on the same traffic." },
    faqs: [
      { q: "What happens to my Searchspring rules?", a: "Keep the few that matter: Nobi lets you hide, boost, bury and slot products. Semantic search covers most of the rest, so you don't keep a rule for every wording. Category and collection page rules stay with your current tool, since Nobi curates search results only." },
    ],
    blog: "searchspring-alternatives-ecommerce",
    cells: {
      semantic: { v: "partial", note: "Mostly rule-based matching" },
      answers: { v: "no", note: "No pre-purchase Q&A layer" },
      assistant: { v: "no", note: "Needs a separate assistant" },
      merch: { v: "yes", note: "Pins, boosts, redirects and category rules" },
      pricing: { v: "info", note: "Quote-only" },
      trial: UNKNOWN,
      setup: { v: "yes", note: "Days on a standard Shopify store" },
    },
    extraRows: [
      { label: "Category and collection pages", them: { v: "yes", note: "Rules for category and collection pages" }, nobi: NOBI_ON.categoryPages },
      { label: "Rule-by-rule control", them: { v: "yes", note: "Every result traces to a rule you can audit" }, nobi: { v: "partial", note: "Semantic ranking, with hide, boost, bury and slot on top" } },
    ],
  },
  {
    id: "constructor",
    guide: "switch-from-constructor-to-nobi",
    wins: {
      nobi: ["Answers shopper questions, with citations", "Usage-based pricing, with no revenue share", "Live with a snippet, without a data team"],
      them: ["Results reranked for each shopper in real time", "Search, browse, category and collection pages on one model"],
    },
    name: "Constructor",
    logo: { src: "/media/logos/switch/constructor.svg", height: 24 },
    move: { title: "Constructor takes weeks to months. Nobi takes a snippet.", text: "No data team and no enterprise rollout. Add Nobi and test it on your traffic." },
    faqs: [
      { q: "How does Nobi's pricing compare with Constructor's?", a: "Constructor charges a revenue share tied to your GMV, so its cost grows with your sales. Nobi charges for messages: from $29 a month for 500, with no revenue share." },
    ],
    blog: "constructor-alternatives-ecommerce",
    cells: {
      semantic: { v: "yes", note: "Semantic search plus in-session signals" },
      answers: { v: "no", note: "Returns results pages; answers need another integration" },
      assistant: UNKNOWN,
      merch: { v: "yes", note: "Collections, category order and product-page recommendations" },
      pricing: { v: "info", note: "Revenue share tied to your GMV" },
      trial: UNKNOWN,
      setup: { v: "no", note: "Weeks to months, with a data team" },
    },
    extraRows: [
      { label: "Per-shopper personalization", them: { v: "yes", note: "Reranks results for each shopper in real time" }, nobi: NOBI_ON.personalization },
      { label: "Category and collection pages", them: { v: "yes", note: "Search, browse, category and collection pages" }, nobi: NOBI_ON.categoryPages },
    ],
  },
  {
    id: "boost",
    guide: "switch-from-boost-commerce-to-nobi",
    wins: {
      nobi: ["Search that understands meaning, not just keywords", "Answers shopper questions, with citations", "A shopping assistant built in"],
      them: ["Recommendation widgets included in the app", "A Shopify App Store install"],
    },
    name: "Boost Commerce",
    logo: { src: "/media/logos/switch/boost.svg", height: 40 },
    move: { title: "Move from Boost to Nobi in minutes", text: "Add the snippet, keep Boost running, and compare them on the same traffic." },
    faqs: [
      { q: "Will Nobi find what Boost misses?", a: "Boost matches the words in your titles, tags and metafields, so a search for \u201cbeach bag\u201d misses a listing called \u201ccanvas tote\u201d. Nobi's semantic search matches on meaning, and it answers questions like fit and care that a results page can't." },
    ],
    blog: "boost-commerce-alternatives-ecommerce",
    cells: {
      semantic: { v: "no", note: "Keyword matching on titles, tags and metafields" },
      answers: { v: "no", note: "No answers to pre-purchase questions" },
      assistant: { v: "no", note: "No conversational layer" },
      merch: UNKNOWN,
      pricing: { v: "info", note: "Plans on the Shopify App Store" },
      trial: UNKNOWN,
      setup: { v: "yes", note: "Shopify App Store install" },
    },
    extraRows: [
      { label: "Product recommendations", them: { v: "yes", note: "Recommendation widgets included" }, nobi: NOBI_ON.recs },
    ],
  },
  {
    id: "rep",
    guide: "switch-from-rep-ai-to-nobi",
    wins: {
      nobi: ["Storefront search, with merchandising controls", "Answers that cite their source", "Search and chat in one tool"],
      them: ["Email, Instagram, Messenger and WhatsApp", "Live agents can join the chat", "Post-order tasks in chat"],
    },
    name: "Rep AI",
    logo: { src: "/media/logos/switch/rep.svg", height: 26 },
    move: { title: "Add Nobi next to Rep AI in minutes", text: "Nobi adds storefront search and catalog-grounded answers. Keep Rep AI for the channels Nobi doesn't cover." },
    faqs: [
      { q: "Can Nobi replace Rep AI's email and social replies?", a: "No. Nobi runs on your website only. If you rely on email, Instagram, Messenger or WhatsApp, or on live agents joining the chat, keep Rep AI for those and add Nobi for search and product questions." },
    ],
    noSynonyms: true,
    blog: "rep-ai-alternatives-ecommerce",
    cells: {
      semantic: { v: "no", note: "No standalone site search" },
      answers: { v: "yes", note: "AI support replies" },
      assistant: { v: "yes", note: "Proactive sales chat and scripted flows" },
      merch: { v: "no", note: "Not a search or merchandising tool" },
      pricing: { v: "info", note: "From $19 a month, priced by sessions" },
      trial: { v: "yes", note: "14 days" },
      setup: { v: "partial", note: "Same-day install; flows take more work" },
    },
    extraRows: [
      { label: "Email, SMS and social", them: { v: "yes", note: "Email, Instagram, Messenger and WhatsApp" }, nobi: NOBI_ON.channels },
      { label: "Live agents in chat", them: { v: "yes", note: "Live-agent drop-in" }, nobi: NOBI_ON.liveAgent },
      { label: "Order tasks in chat", them: { v: "yes", note: "Handles post-order tasks" }, nobi: NOBI_ON.orderTasks },
    ],
  },
  {
    id: "envive",
    guide: "switch-from-envive-to-nobi",
    wins: {
      nobi: ["Published pricing, from $29 a month", "A free trial you start yourself, with no demo call"],
      them: ["A model trained for your brand", "Catalog enrichment and SEO content"],
    },
    name: "Envive",
    move: { title: "Move from Envive in minutes", text: "Envive doesn't publish a setup timeline. Nobi goes in with a snippet, and your catalog syncs on its own on Shopify." },
    faqs: [
      { q: "How does Nobi's pricing compare with Envive's?", a: "Envive doesn't publish its pricing. Nobi's is public: monthly bundles from $29 for 500 messages, with a free 30-day trial." },
    ],
    noSynonyms: true,
    logo: { src: "/media/logos/switch/envive.svg", height: 24 },
    cells: {
      semantic: { v: "yes", note: "Search Agent understands natural language" },
      answers: { v: "yes", note: "Answers fit, material and delivery questions" },
      assistant: { v: "yes", note: "On-site Sales Agent" },
      merch: { v: "unknown", note: "Not listed on envive.ai" },
      pricing: { v: "info", note: "Not published; book a demo" },
      trial: { v: "unknown", note: "Not listed on envive.ai" },
      setup: { v: "unknown", note: "No timeline published" },
    },
    extraRows: [
      { label: "A model trained for your brand", them: { v: "yes", note: "Custom-trained for each brand" }, nobi: NOBI_ON.customModel },
      { label: "Catalog enrichment and SEO content", them: { v: "yes", note: "Enriches product data and writes SEO content" }, nobi: NOBI_ON.enrichment },
    ],
  },
  {
    id: "other",
    name: "Something else",
  },
];

// The questions a brand asks before switching from the picked tool: its own questions first, then the shared ones.
// Answers follow the site FAQ (src/constants/faqs.js) and the posts.
export function switchFaqs(tool) {
  const current = tool.cells ? tool.name : "your current tool";
  return [
    ...(tool.faqs ?? []),
    {
      q: "How long does switching take?",
      a: "Adding Nobi's code to your site takes a couple of minutes, and turning on the parts you want takes a few more. On Shopify, your catalog syncs automatically for stores with fewer than 25,000 products. Most of the rest is testing Nobi against what you have.",
    },
    {
      q: `Can I test Nobi before I turn off ${current}?`,
      a: `Yes. Nobi plugs into your A/B testing tool, and we also run A/B tests as a service. During the test, Nobi can be your search bar for part of your traffic, or sit beside ${current} as suggestion pills or a button.`,
    },
    ...(tool.noSynonyms ? [] : [{
      q: "Do I have to rebuild my synonyms and rules?",
      a: "Mostly not. Nobi's semantic search understands different wordings without synonym lists. For the products you want to control, you can hide, boost, bury or slot them.",
    }]),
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
  ];
}
