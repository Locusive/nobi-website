// Head values for the page for brands switching AI shopping assistants. The page and scripts/prerender-pages.js both
// read them from here, so the tags a crawler reads match the ones the page sets once React mounts.

const BaseUrl = "https://nobi.ai";

export const SwitchSeo = Object.freeze({
  path: "/switch",
  title: "Switching AI Shopping Assistants? Why Brands Choose Nobi | Nobi",
  description:
    "Moving off your current AI shopping assistant or site search? Nobi brings search, product answers, recommendations and cart help in one install, proven in A/B tests against the tool you run today.",
  schema: [{
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Switching AI shopping assistants? Why brands choose Nobi",
    url: `${BaseUrl}/switch`,
    about: { "@type": "SoftwareApplication", name: "Nobi", applicationCategory: "BusinessApplication", url: BaseUrl },
  }],
});
