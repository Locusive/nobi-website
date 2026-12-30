import { BUNDLE_RANGE, KEEP_GOING_RULE, TRIAL_LIMIT_RULE, TRIAL_SUMMARY } from "./pricing.js";

const FAQ_ITEMS = [
  {
    q: "What can I do with Nobi?",
    a: "Nobi combines modern site search, automated support, and lead capture in one conversational website assistant. You can use it as your main search engine, a sales assistant for visitors, a product or page Q&A layer, and a way to collect high-intent leads from conversations.",
    category: "Product",
    topics: ["search"],
  },
  {
    q: "Is Nobi only for ecommerce?",
    a: "No. Ecommerce is Nobi's strongest current use case because product catalogs make search impact easy to measure, but Nobi works beyond ecommerce for businesses that need better website search, automated support, and lead generation from site visitors.",
    category: "Product",
  },
  {
    q: "Does Nobi replace my current search?",
    a: "Up to you. Nobi can become your default search bar experience, or you can use other elements like our suggestion pills or button to prompt shoppers to use Nobi outside of search.",
    category: "Product",
    topics: ["search"],
  },
  {
    q: "Why do you call it “modern” search?",
    a: "We call it modern search because Nobi combines retrieval search with LLM reasoning. Instead of only matching keywords, Nobi searches across your products and site content using techniques like semantic search and RAG, which is better for finding more relevant information. We also use AI to let your customers filter with natural language, rather than clicking lots of different filters. On top of all that, Nobi can optimize for engagement and provide natural language summaries (similar to Google's AI snippets).",
    category: "Product",
    topics: ["search"],
  },
  {
    q: "How does Nobi help with support?",
    a: "Nobi connects to your knowledge base, website content, documents, policies, and other approved sources. When visitors ask support questions, Nobi answers from those sources before the question becomes a helpdesk ticket.",
    category: "Product",
  },
  {
    q: "How does Nobi capture leads?",
    a: "Nobi can detect high-intent moments in a conversation, ask for the fields you configure, and send the lead with the conversation summary. That gives your team the visitor's contact information plus the context behind the request.",
    category: "Product",
  },
  {
    q: "How does Nobi handle accessibility?",
    a: "Nobi is built with accessibility in mind, following best practices to ensure it is usable by all shoppers, including those using assistive technologies. You can read more <a href='https://docs.nobi.ai/nobi-ux/accessibility/'>here</a>.",
    category: "Product",
  },
  {
    q: "Can Nobi be customized to match my brand?",
    a: "Yes! Nobi offers various customization options to align with your brand's look and feel, including colors, fonts, and messaging.",
    category: "Product",
  },
  {
    q: "What happens if someone asks a question Nobi can't answer?",
    a: "Nobi is designed to only use the content of your site or product catalog to answer questions. If a shopper asks something outside of that scope, Nobi is instructed to let visitors know it doesn't have enough information to help. While we can't guarantee there won't ever be hallucinations, we've found that this approach minimizes them significantly.",
    category: "Product",
  },
  {
    q: "Can Nobi handle multiple languages?",
    a: "Yes! Nobi supports multiple languages and can be configured to understand and respond in the languages your shoppers use.",
    category: "Product"
  },
  {
    q: "Is there a limit to the number of products Nobi can handle?",
    a: "Nobi can handle product catalogs of varying sizes, from small boutiques to large enterprises with hundreds of thousands of products. For very large catalogs, we recommend reaching out to our team to discuss the best setup for your needs.",
    category: "Product"
  },
  {
    q: "Do you have merchandising capabilities?",
    a: "Yes! Nobi includes merchandising features that allow you to boost, bury, slot or filter specific products.",
    category: "Product",
    topics: ["search"],
  },
  {
    q: "What kind of reporting do you have?",
    a: "Nobi provides performance metrics on search usage, conversion rates, and other key indicators to help you understand how Nobi is impacting your store's performance. In addition, we provide deep insights, analytics, trends, topic analytics, search feature breakdowns, and acquisition channel reporting that shows which traffic sources (organic search, paid ads, social, direct, etc.) drive the most searches, clicks, and revenue through Nobi.",
    category: "Product"
  },
  {
    q: "Can shoppers add products to their cart through Nobi?",
    a: "Yes! Nobi has a 'quick add' feature that allows shoppers to add products directly to their cart from the Nobi interface.",
    category: "Product",
    topics: ["search"],
  },
  {
    q: "Does Nobi collect PII?",
    a: "No. Nobi does not collect any personally identifiable information unless you explicitly instruct it to do so.",
    category: "Product",
  },
  {
    q: "Can we A/B test it?",
    a: "Yes. Nobi easily hooks into your A/B testing solution, and we also offer A/B testing as a service to help you optimize your setup.",
    category: "Product"
  },
  {
    q: "Does Nobi remove zero-result searches?",
    a: "Yes! Nobi uses semantic search, which allows us to always return results, even if there are no exact matches.",
    category: "Product",
    topics: ["search"],
  },
  {
    q: "Does Nobi personalize search results?",
    a: "Yes. Since December 2026, Nobi reorders the top search results for each shopper based on what they viewed, carted and bought on your store before, and on which products shoppers click for that search. Match quality is the strongest input, and only the top 20 are reordered, so personalization chooses among good matches rather than pulling in weak ones. A shopper with no history sees the normal results. It uses an anonymous shopper ID, not personal details, and there's nothing to set up.",
    category: "Product",
    topics: ["search"],
  },
  {
    q: "How hard is it to integrate my product catalog?",
    a: "If you're on Shopify, it's either automatic (for stores with fewer than 25K products), or 2 minutes to set up Nobi with custom Shopify permissions. We'll handle the rest.",
    category: "Setup",
  },
  {
    q: "How long does install take?",
    a: "It takes a couple of minutes to add the base Nobi code and the event tracking code to your site, and then a few more minutes to add the Nobi element that you want to enable.",
    category: "Setup",
  },
  {
    q: "Why isn't Nobi in the Shopify app store?",
    a: "Nobi supports Shopify integrations without being in the Shopify app store. There's no Nobi Shopify app because you can simply install it with a couple of lines of Javascript in your theme and creating an app would add extra complexity.",
    category: "Setup",
  },
  {
    q: "Can I try Nobi for free?",
    a: `Yes. Every account gets 100 free messages every month to try the full Nobi experience in your dashboard, no credit card needed. When you're ready to go live on your site, start a 30-day free trial. You get ${TRIAL_SUMMARY}`,
    category: "Pricing",
  },
  {
    q: "What counts as a message?",
    a: "Everything a shopper types into Nobi counts as one message: a search, a chat question, a click on a suggestion, a question on a product page, or a question in the filter panel. There is no separate search allowance. Showing more results for the same search is free.",
    category: "Pricing",
  },
  {
    q: "What happens if I go over my bundle?",
    a: `You choose one of two settings for your store. Keep going: ${KEEP_GOING_RULE} Stop and hide Nobi: Nobi stops at your limit and hides from your store until next month. ${TRIAL_LIMIT_RULE}`,
    category: "Pricing",
  },
  {
      q: "Can my site’s visitors filter or update their searches?",
      a: "Yes, two ways. Visitors can chat — \"show me the waterproof ones under $150\" — and Nobi auto-applies the right filters. Or they can use the filter dropdowns Nobi shows above the product grid. Nobi builds that row automatically from your catalog's variants, metafields, and tags, so there's no faceting schema to maintain. Dropdown values adapt to whatever the shopper is browsing, and you control which attributes appear from the Filters tab in your dashboard.",
      category: "Product",
      topics: ["search"],
  },
  {
      q: "I have X sessions per month and Y percent of my customers use search. How much would Nobi cost for me?",
      a: `Every search and every chat question counts as one message. Add up your monthly searches and chat questions, then pick the smallest bundle that holds them. Bundles go ${BUNDLE_RANGE}. Above 100,000 messages a month, talk to sales for custom pricing.`,
      category: "Product",
  },
  {
    q: "What kind of support do you offer?",
    a: "We provide email support, live chat support for enterprise customers, and a comprehensive knowledge base to help you with any questions or issues you may have. For enterprise customers, we also offer dedicated account management and priority support.",
    category: "Support",
  },
  {
    q: "How is Nobi's search better than traditional search?",
    a: "Nobi's searches tend to be more relevant (because we use a hybrid of semantic and keyword search), shoppers can narrow results however they prefer — chat or dropdowns — and Nobi offers lots of UX optimizations, including the ability for your customers to add items to their carts in one click.",
    category: "Product",
    topics: ["search"],
  },
  {
    q: "Do you use ChatGPT? Did you build your own model?",
    a: "Nobi uses a dynamic combination of existing LLMs, including ChatGPT, along with various other models. For some features, like product recommendations, we will combine our own models with these LLMs to deliver the best results.",
    category: "Product",
  },
  {
    q: "Can you also pull in reviews and other external data? If so, how do you do it? Do you scrape the web?",
    a: "We can definitely pull in external data like reviews, but we don't scrape the web. Instead, we rely on APIs or data feeds that you provide to us to ensure that we're using accurate and up-to-date information.",
    category: "Product",
  },
  {
    q: "Can I use Nobi on a headless storefront?",
    a: "Yes! Nobi is designed to work seamlessly with any website. All you have to do is drop in our JavaScript snippet and import your product catalog.",
    category: "Product",
  },
  {
    q: "Does Nobi work with my platform?",
    a: "Nobi is designed to work on any site. For product search, you can point Nobi to your product feed, or if you're on Shopify, Nobi will pick up your feed automatically. For general Q&A or sales associate capabilities without a product catalog, Nobi will work with whatever information you have available to ensure your site's visitors get accurate information. You can also add custom actions and overrides to ensure Nobi works with your visitor's requests.",
    category: "Product",
  },
  {
    q: "Can I see a live demo?",
    a: "Yes! If you want to see Nobi's search in action, you can try it out on <a href='https://www.lucchese.com' target='_blank' rel='noopener noreferrer'>lucchese.com</a>. For our automated support, just use the floating chat bar on this page!",
    category: "Product",
  }
];

export default FAQ_ITEMS;
