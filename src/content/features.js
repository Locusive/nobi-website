import { AppWindow, BarChart3, Boxes, Filter, GraduationCap, Keyboard, LifeBuoy, Lightbulb, MessageCircle, Paintbrush, Plug, Search, ShoppingCart, SlidersHorizontal, Sparkles, UserPlus, Workflow, Zap } from "lucide-react";

// Every Nobi feature the website shows. The Product menu, feature pages, All features page and prerender build read it.
// Every claim was checked against the Nobi code; check again before changing one.

export const FeatureGroupId = {
  Search: "search",
  Support: "support",
  Ecommerce: "ecommerce",
  Engagement: "engagement",
  Connectors: "connectors",
  Insights: "insights",
  Customization: "customization",
};

/** The groups the Product menu and the All features page use, in display order.
 *  closing is the footer copy for the group's feature pages; without it they use the site's search footer. */
export const FEATURE_GROUPS = [
  {
    id: FeatureGroupId.Search,
    name: "Search",
    summary: "Search that understands what people mean, answers their questions, and shows what you choose.",
    closing: { heading: "Give your visitors search that gets them.", body: "Replace keyword search with AI that understands what people are looking for, and watch more of them convert." },
  },
  {
    id: FeatureGroupId.Support,
    name: "Automated support",
    summary: "Answer every question, on every page, from your own content.",
    closing: { heading: "Answer every visitor.", body: "Give visitors answers any time, and a way to reach your team when they need one." },
  },
  {
    id: FeatureGroupId.Ecommerce,
    name: "Ecommerce",
    summary: "Help shoppers find the right product and add more to the cart, from the collection page to checkout.",
    closing: { heading: "Help shoppers buy with confidence.", body: "Guide shoppers to the right product and the right next one, from the collection page to the cart." },
  },
  {
    id: FeatureGroupId.Engagement,
    name: "Leads & engagement",
    summary: "Start the conversation at the right moment, and turn it into a lead.",
    closing: { heading: "Turn visitors into conversations.", body: "Reach out at the right moment, answer what they ask, and send every lead to the right team." },
  },
  {
    id: FeatureGroupId.Connectors,
    name: "AI connectors",
    summary: "Put your store inside ChatGPT and Claude, under your own name.",
    closing: { heading: "Be the store the assistant recommends.", body: "Shoppers are asking ChatGPT and Claude what to buy. Make sure the answer is yours." },
  },
  {
    id: FeatureGroupId.Insights,
    name: "Insights",
    summary: "See what your customers search for, click and buy.",
    closing: { heading: "Know what your customers want.", body: "See what they search for and what converts, and act on it." },
  },
  {
    id: FeatureGroupId.Customization,
    name: "Customization",
    summary: "Make Nobi look, sound and act like your brand.",
    closing: { heading: "Make Nobi yours.", body: "Set how it looks, where it appears, what it knows and which products it shows, from your dashboard." },
  },
];

/** The address of the page that lists every feature. */
export const ALL_FEATURES_PATH = "/product";

/** The address of one feature's own page. */
export function buildFeaturePath(slug) {
  return `${ALL_FEATURES_PATH}/${slug}`;
}

/** The features, in menu order within each group. menuLine is the line under the name in the menu.
 *  menuHint is the shorter line the Product menu shows. icon is the lucide glyph beside the name; enterprise marks features the Nobi team sets up for a store. */
export const FEATURES = [
  { slug: "ai-search", group: FeatureGroupId.Search, name: "AI search", icon: Search, menuHint: "Gets what people mean", menuLine: "Results that match what people mean" },
  { slug: "search-as-you-type", group: FeatureGroupId.Search, name: "Typeahead search", icon: Keyboard, menuHint: "Results as they type", menuLine: "Suggestions and products as they type" },
  { slug: "smart-answers", group: FeatureGroupId.Search, name: "AI answers", icon: Sparkles, menuHint: "Answers inside search", menuLine: "An answer, products and pages in one" },
  { slug: "merchandising", group: FeatureGroupId.Search, name: "Merchandising", icon: SlidersHorizontal, menuHint: "Pin, boost and hide results", menuLine: "Pin, boost, bury and hide results" },
  { slug: "automated-support", group: FeatureGroupId.Support, name: "Support agent", icon: LifeBuoy, menuHint: "Answers from your content", menuLine: "Resolves questions and hands off to your team" },
  { slug: "product-page-qa", group: FeatureGroupId.Support, name: "Product Q&A", icon: MessageCircle, menuHint: "Q&A on every product", menuLine: "Searchable shopper questions on each product", enterprise: true },
  { slug: "product-recommendations", group: FeatureGroupId.Ecommerce, name: "Product recommendations", icon: Lightbulb, menuHint: "Suggests related products", menuLine: "Related products on product pages and in the cart", enterprise: true },
  { slug: "cart-assistant", group: FeatureGroupId.Ecommerce, name: "Cart assistant", icon: ShoppingCart, menuHint: "Add-ons in the cart", menuLine: "A message and suggestions in the cart", enterprise: true },
  { slug: "ask-ai-filters", group: FeatureGroupId.Ecommerce, name: "AI filters", icon: Filter, menuHint: "Filters from plain words", menuLine: "Shoppers describe it, Nobi narrows the page" },
  { slug: "lead-capture", group: FeatureGroupId.Engagement, name: "Lead capture", icon: UserPlus, menuHint: "Collects and routes leads", menuLine: "Collects contact details and routes every lead" },
  { slug: "proactive-prompts", group: FeatureGroupId.Engagement, name: "Proactive outreach", icon: Zap, menuHint: "Reaches out at the right time", menuLine: "Reaches out at the right moment" },
  { slug: "custom-actions", group: FeatureGroupId.Engagement, name: "Custom actions", icon: Workflow, menuHint: "Books test drives and more", menuLine: "Runs real actions, like booking a test drive" },
  { slug: "ai-connectors", group: FeatureGroupId.Connectors, name: "ChatGPT & Claude connectors", icon: Plug, menuHint: "Your store in AI chats", menuLine: "Your store, inside ChatGPT and Claude", enterprise: true },
  { slug: "insights", group: FeatureGroupId.Insights, name: "Insights", icon: BarChart3, menuHint: "What customers search and buy", menuLine: "What customers search for, click and buy" },
  { slug: "look-and-layout", group: FeatureGroupId.Customization, name: "Look and layout", icon: Paintbrush, menuHint: "Your chat, your style", menuLine: "Layout, welcome screen, wording and your own CSS" },
  { slug: "where-nobi-appears", group: FeatureGroupId.Customization, name: "Where Nobi appears", icon: AppWindow, menuHint: "Launchers and page rules", menuLine: "Bars, tabs, buttons and the pages they show on" },
  { slug: "training", group: FeatureGroupId.Customization, name: "Training", icon: GraduationCap, menuHint: "Teach it your business", menuLine: "Your voice, playbook, glossary and knowledge" },
  { slug: "product-rules", group: FeatureGroupId.Customization, name: "Product rules", icon: Boxes, menuHint: "Catalog, filters and synonyms", menuLine: "Catalog sync, filters, synonyms and similar items" },
];

/** Lists the features in one group, in menu order. */
export function listFeaturesInGroup(groupId) {
  return FEATURES.filter((feature) => feature.group === groupId);
}

/** Finds one feature by its page address slug, or undefined when no feature has that slug. */
export function findFeature(slug) {
  return FEATURES.find((feature) => feature.slug === slug);
}
