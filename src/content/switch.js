// Head values for the page for brands switching AI shopping assistants. The page and scripts/prerender-pages.js both
// read them from here, so the tags a crawler reads match the ones the page sets once React mounts.

const BaseUrl = "https://nobi.ai";

export const SwitchSeo = Object.freeze({
  path: "/switch",
  title: "Switching AI Shopping Assistants? Test Nobi Against Yours | Nobi",
  description:
    "For brands switching AI shopping assistants: run Nobi side by side with your current tool in an A/B test, and keep whichever sells more.",
  schema: [{
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Test Nobi against your current AI shopping assistant",
    url: `${BaseUrl}/switch`,
    about: { "@type": "SoftwareApplication", name: "Nobi", applicationCategory: "BusinessApplication", url: BaseUrl },
  }],
});
