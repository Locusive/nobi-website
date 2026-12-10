// Head values for the page for brands switching AI shopping assistants. The page and scripts/prerender-pages.js both
// read them from here, so the tags a crawler reads match the ones the page sets once React mounts.

const BaseUrl = "https://nobi.ai";

export const SwitchSeo = Object.freeze({
  path: "/switch",
  title: "Switch to Nobi: How It Compares to What You Use Today | Nobi",
  description:
    "Switching search or AI shopping assistants? Pick the tool you use today to see what changes with Nobi, and what moving over takes.",
  schema: [{
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Switch to Nobi from your current search or shopping assistant",
    url: `${BaseUrl}/switch`,
    about: { "@type": "SoftwareApplication", name: "Nobi", applicationCategory: "BusinessApplication", url: BaseUrl },
  }],
});
