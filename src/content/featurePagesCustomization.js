// Page copy for the Customization features. Every claim was checked against the Nobi dashboard and chat code; check again before changing one.
// theme names a color in PanelTheme. benefits is "why it matters"; subFeatures is "what's included", and an item's link points to its docs or a related page.
// screens are real screenshots of the chat, shown with a caption each.

const DOCS = "https://docs.nobi.ai";

export const CUSTOMIZATION_FEATURE_PAGES = {
  "look-and-layout": {
    seoTitle: "Chat Look and Layout | Nobi",
    seoDescription: "Choose a centered window or side panel, write the welcome screen, chat box text and AI disclaimer, guide suggestion pills, show your logo and restyle Nobi with CSS.",
    theme: "Magenta",
    headline: "Make the chat look like your store",
    headlineMaxCh: 14,
    intro: "Choose how the chat opens, what visitors see first, and the words around it. Show your logo, hide ours on paid plans, and restyle anything with your own CSS.",
    benefits: [
      { title: "Feels like your site", body: "Your logo, your wording and your styles, so shoppers see your brand instead of a generic widget." },
      { title: "A first screen that fits the page", body: "Product and collection pages get their own welcome, so the first thing a shopper sees is about what they're looking at." },
      { title: "Settings, not tickets", body: "Layout, welcome screen, wording and pills are switches and text boxes in your dashboard." },
    ],
    screens: {
      heading: "Two layouts, one chat",
      body: "The same conversation on nobi.ai, in each layout. Pick one under Website UX, then Chat window.",
      items: [
        { src: "/media/customization/side-panel.webp", width: 1920, height: 1200, label: "Side panel", caption: "Slides in from the right and pushes the page over, so visitors keep browsing while they ask.", alt: "Nobi's chat in a side panel on nobi.ai, beside the page, answering a request for black leather cowboy boots" },
        { src: "/media/customization/centered-window.webp", width: 1920, height: 1200, label: "Centered window", caption: "Opens in a large window over the page, with room for a full row of products.", alt: "Nobi's chat in a centered window over nobi.ai, answering a request for black leather cowboy boots" },
      ],
    },
    subFeatures: [
      { title: "Centered window or side panel", body: "Open the chat in a large window over the page, or in a side panel that pushes the page over. Pick a narrow, standard or wide panel. Phones always use the full screen." },
      { title: "Welcome screen", body: "Write the title, message and three suggested questions. On product pages Nobi adds a short note with the product's photos, name and price. On collection pages it shows four products." },
      { title: "Chat box and AI disclaimer", body: "Replace the chat box text with your own. Write your own disclaimer, with links, or turn it off." },
      { title: "Suggestion pills", body: "Nobi writes clickable next questions from the page, your catalog and the chat so far. Tell it what to suggest or avoid, or turn pills off." },
      { title: "Your logo, not ours", body: "Your logo sits beside every answer and, with your store name, at the top of the side panel. Paid plans can hide the Powered by Nobi label." },
      { title: "Restyle it with CSS", body: "Colors, fonts, sizes and spacing come from your own stylesheet, through Nobi's CSS variables and stable nobi- class names.", link: { label: "See the styling options", href: `${DOCS}/implementation/website-ux-elements/chat-window/` } },
    ],
    steps: [
      { title: "Pick a layout", body: "In Website UX, open Chat window and choose a centered window or a side panel." },
      { title: "Write what visitors see", body: "Set the welcome screen, the chat box text, the disclaimer and your guidance for suggestion pills." },
      { title: "Match your brand", body: "Add your logo to your company profile, then restyle anything else with CSS on your own site." },
    ],
    worksFor: [
      { vertical: "Retail", body: "A side panel on collection pages keeps the products in view while a shopper asks which fabric is warmer." },
      { vertical: "Auto dealers", body: "The welcome screen opens with “What's in stock?” and “Can I book a test drive?” so buyers start with one tap." },
    ],
    faq: [
      { question: "Can I change colors and fonts in the dashboard?", answer: "No. Colors and fonts are set with CSS. Nobi exposes CSS variables and stable nobi- class names, so your own stylesheet controls them. The docs list each one." },
      { question: "Can I remove the Powered by Nobi label?", answer: "Yes, on paid plans. It's a switch under Chat window, in Website UX." },
      { question: "What happens on phones?", answer: "On phones the chat always opens full screen, whichever layout you pick for computers." },
    ],
  },
  "where-nobi-appears": {
    seoTitle: "Where Nobi Appears on Your Site | Nobi",
    seoDescription: "Put Nobi in your search bar, behind an Ask AI button, or in a floating bar, compact button or sticky tab, and choose when and on which pages each one shows.",
    theme: "Navy",
    headline: "Show Nobi where it helps",
    headlineMaxCh: 13,
    intro: "Put Nobi in your search bar, behind an Ask AI button, or in a bar, button or tab that appears when you choose. Then pick the pages each one shows on.",
    benefits: [
      { title: "Fits your design", body: "Use the launcher that suits your site, from a quiet tab on the edge of the page to a bar every visitor sees." },
      { title: "Shows up at the right moment", body: "On page load, after time on the page, on scroll, on exit intent or when a visitor goes idle." },
      { title: "Stays off the wrong pages", body: "Show Nobi on product pages only, or everywhere except checkout." },
    ],
    subFeatures: [
      { title: "Inside your own pages", body: "Connect Nobi to your search bar, add an Ask AI button with one line of HTML, or add a row of suggestion pills to product and collection pages.", link: { label: "See every launch element", href: `${DOCS}/implementation/website-ux-elements/` } },
      { title: "Floating bar, compact button or sticky tab", body: "A full-width bar, a small button, or a tab on the left or right edge that opens the chat. The sticky tab can use your own icon." },
      { title: "Start minimized", body: "The floating bar can start small, as a button or a side or bottom tab, with your own label." },
      { title: "Triggers", body: "Show an element on page load, after time on page, on scroll depth, on exit intent, when idle, to returning visitors, or to visitors from a search engine or an AI assistant." },
      { title: "Page rules", body: "Show an element on every page or only on the pages you list, like /products/*, and hide it on others, like /checkout." },
      { title: "Your words on every launcher", body: "Set the button label, the minimized label, and the message and button text on outreach cards and popups.", link: { label: "See proactive outreach", href: "/product/proactive-prompts" } },
    ],
    steps: [
      { title: "Install Nobi once", body: "Add the Nobi script to your site. Everything else is set from your dashboard." },
      { title: "Pick your elements", body: "Choose a floating bar, compact button or sticky tab, or place Nobi in your search bar and pages. Preview each one in the component playground." },
      { title: "Set when and where", body: "Choose the moment each element shows, and the pages it shows on or stays off." },
    ],
    worksFor: [
      { vertical: "Retail", body: "A floating bar on every collection page, hidden on /checkout so nothing gets in the way of payment." },
      { vertical: "Auto dealers", body: "An Ask AI button next to each vehicle, and a sticky tab on every other page of the site." },
    ],
    faq: [
      { question: "Do I need a developer?", answer: "Not for the floating bar, compact button or sticky tab. Once the script is installed, you set them in the dashboard. Elements inside your pages, like the Ask AI button, go into your HTML, usually as one line." },
      { question: "Can I keep Nobi off some pages?", answer: "Yes. Add those paths under Hide on pages. They override the pages you allow." },
      { question: "Can I preview an element before it goes live?", answer: "Yes. The component playground in Website UX shows each element, with the code to copy for the ones that go into your pages." },
    ],
  },
  training: {
    seoTitle: "Train Nobi on Your Business | Nobi",
    seoDescription: "Give Nobi your business context, brand voice, sales playbook, glossary and knowledge base, and set exact answers for the questions you choose.",
    theme: "Violet",
    headline: "Train it on your business",
    headlineMaxCh: 13,
    intro: "Tell Nobi who you are, how you sell and how you spell things. Give it your pages and files. Then set exact answers for the questions that matter most.",
    benefits: [
      { title: "Sounds like you", body: "Your industry and brand voice shape how Nobi talks to every visitor." },
      { title: "Sells the way you sell", body: "A sales playbook tells Nobi how to handle shoppers who are ready to buy." },
      { title: "Says what you'd say", body: "For the questions you choose, Nobi gives your exact answer or sends visitors to your page." },
    ],
    subFeatures: [
      { title: "Business context", body: "Pick your industry and describe your brand voice, like “friendly and knowledgeable, like talking to a trusted advisor.”" },
      { title: "Sales playbook", body: "Write how Nobi should handle sales conversations, or load your industry's default playbook and edit it." },
      { title: "Fact checking", body: "Always on. Nobi checks answers against your business, product and page information, and corrects claims it can't support." },
      { title: "Glossary", body: "Your spelling of the words that matter, like Hermès instead of Hermes. Shoppers see your spelling in product names and chat answers." },
      { title: "Knowledge base", body: "Import your sitemap, add pages by link, or upload PDF, DOCX and TXT files. Nobi re-reads your sitemap and adds new pages on its own.", link: { label: "How the knowledge base works", href: `${DOCS}/knowledge-base/` } },
      { title: "Query overrides", body: "Pick trigger words, then choose what happens: send visitors to a page, reply with a fixed answer, rewrite the search, or guide the AI.", link: { label: "How query overrides work", href: `${DOCS}/query-override-rules/` } },
    ],
    steps: [
      { title: "Describe your business", body: "Set your industry, brand voice and sales playbook under Training, then General Context." },
      { title: "Add what you know", body: "Import your sitemap and upload your guides and policies into the knowledge base." },
      { title: "Set the exceptions", body: "Add your spellings to the glossary, and exact answers for the questions you choose." },
    ],
    worksFor: [
      { vertical: "Retail", body: "A skincare brand uploads its ingredient guide, so “is this safe for sensitive skin?” is answered from the guide." },
      { vertical: "Auto dealers", body: "A dealer loads the automotive sales playbook and sets a fixed answer for “do you take trade-ins?”" },
    ],
    faq: [
      { question: "Will Nobi make things up?", answer: "Nobi answers from your content and your product data, and fact checking corrects claims your information doesn't support. When it can't answer, it says so." },
      { question: "How do new pages get in?", answer: "Import your sitemap once. Nobi re-reads it, adds new pages on its own, and skips pages that haven't changed." },
      { question: "Does the glossary change my links or search?", answer: "No. It changes how words are spelled in product names and chat answers. Links and what shoppers type stay the same." },
    ],
  },
  "product-rules": {
    seoTitle: "Product Catalog Rules | Nobi",
    seoDescription: "Sync your product catalog to Nobi, choose the filters shoppers see, add synonyms, and decide which details similar items must share.",
    theme: "Teal",
    headline: "Decide how Nobi treats your products",
    headlineMaxCh: 14,
    intro: "Connect your catalog, choose the filters shoppers see, teach Nobi the words your shoppers use, and decide what “more like this” means for your products.",
    benefits: [
      { title: "Always your current catalog", body: "Nobi syncs your products from your store or feed, so it recommends what you actually sell." },
      { title: "Your shoppers' words", body: "Synonyms point the way shoppers talk to the right products in your catalog." },
      { title: "Similar means similar", body: "You choose the details a similar item has to share, like color or material." },
    ],
    subFeatures: [
      { title: "Product catalog", body: "Sync from Shopify, WooCommerce, a CSV, JSON or FTP feed, an inventory sitemap, or the Nobi API. Start a sync any time." },
      { title: "Filters", body: "Choose which product attributes shoppers can filter by in the chat, and hide the ones they don't need." },
      { title: "Synonyms", body: "Map a shopper's term to the products it means, by an attribute that equals, contains or falls between values you set." },
      { title: "Similarity rules", body: "Tick the details similar items must match. Shoppers can still change one by asking, like “same but in black.”", link: { label: "How similarity rules work", href: `${DOCS}/merchandising/similarity-rules/` } },
      { title: "Out-of-stock products", body: "Choose whether unavailable products appear in results, with your own message for shoppers." },
      { title: "Merchandising", body: "Pin, boost, bury and hide products in search results, for every search or the ones you pick.", link: { label: "See merchandising", href: "/product/merchandising" } },
    ],
    steps: [
      { title: "Connect your catalog", body: "Pick your store or feed under Products, and Nobi imports your products." },
      { title: "Shape what shoppers see", body: "Choose filters, add synonyms, and tick the details similar items must share." },
      { title: "Nobi follows your rules", body: "Search, answers and “more like this” use your catalog and your rules." },
    ],
    worksFor: [
      { vertical: "Retail", body: "Similar items keep the same material, so “more like this” on a linen shirt shows other linen shirts." },
      { vertical: "Auto dealers", body: "A synonym sends “truck” to the pickup body style, so that search shows pickups only." },
    ],
    faq: [
      { question: "Can I sync my catalog by hand?", answer: "Yes. Start a sync from the Catalog tab under Products at any time. Nobi also refreshes your catalog on its own." },
      { question: "What if I tick nothing in similarity rules?", answer: "Then Nobi doesn't offer “more like this” on product pages." },
      { question: "Where do pinning and boosting live?", answer: "In Merchandising, on the same Products page. Rules there pin, boost, bury or hide products in search results." },
    ],
  },
};
