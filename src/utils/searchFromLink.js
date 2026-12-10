import { readPageVisitId, sendShopNobiEvent } from "./shopNobiOutboundClick.js";

export const SearchFromLinkSeo = {
  path: "/tools/search-from-link",
  title: "Search from a product link | Shop Nobi",
  description: "Paste a product URL, edit the suggested search words, and explore alternatives across stores with Shop Nobi.",
  schema: { "@context": "https://schema.org", "@type": "WebApplication", name: "Search from a product link", url: "https://nobi.ai/tools/search-from-link", applicationCategory: "ShoppingApplication", operatingSystem: "Web" },
};
export const SearchFromLinkExperimentId = "shop-search-from-link-v1";
export const DesktopProductShortcut =
  "javascript:(()=>{const u=location;const m=/^\\/products?\\/([a-z0-9]+(?:-[a-z0-9]+)+)\\/?$/i.exec(u.pathname);" +
  "if(!/^https?:$/.test(u.protocol))return;const slug=m&&m[1].length<=80?m[1].toLowerCase():'';" +
  "const a=document.createElement('a');a.href='https://nobi.ai/tools/search-from-link?utm_source=desktop_bookmark&utm_medium=shortcut&utm_campaign=product_link_return_20261210'+(slug?'#shop-nobi-product='+slug:'');" +
  "a.target='_self';a.referrerPolicy='no-referrer';a.rel='noreferrer';a.hidden=true;document.body.append(a);a.click();a.remove();})();";
const TrafficTags = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
const GenericSegments = new Set(["product", "products", "item", "items", "p", "dp", "shop", "buy", "us", "en"]);

/** Read only a public URL pathname. Never fetch the retailer URL or copy its query, fragment or credentials. */
export function suggestSearchFromLink(input) {
  let url;
  try { url = new URL(String(input).trim()); } catch { return { query: "", error: "Enter a complete product link starting with https://." }; }
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || !url.hostname.includes(".")) {
    return { query: "", error: "Enter a public http or https product link without sign-in details." };
  }
  const parts = url.pathname.split("/").filter(Boolean).reverse();
  for (const part of parts) {
    let words;
    try { words = decodeURIComponent(part); } catch { continue; }
    words = words.replace(/\.(html?|aspx?|php)$/i, "").replace(/[-_+]+/g, " ").replace(/[^\p{L}\p{N} ]/gu, " ").replace(/\s+/g, " ").trim();
    if (!words || /^\d+$/.test(words) || (/^[a-z0-9]{10,}$/i.test(words) && /\d/.test(words)) || GenericSegments.has(words.toLowerCase())) continue;
    if (words.length < 5 || words.length > 100) continue;
    return { query: words, error: "" };
  }
  return { query: "", error: "This link does not contain readable product words. Type a short product description instead." };
}

/** Preserve acquisition tags and identify a deliberate tool search without passing the source URL. */
export function searchFromLinkPath(query, pageUrl) {
  const path = new URL("/shop", "https://nobi.ai");
  path.searchParams.set("q", query.trim());
  path.searchParams.set("nobi_tool", "search_from_link");
  const source = new URL(pageUrl);
  for (const key of TrafficTags) {
    const value = source.searchParams.get(key);
    if (value && value.length <= 128 && !/[\u0000-\u001f]/.test(value)) path.searchParams.set(key, value);
  }
  return `${path.pathname}${path.search}`;
}

export function recordSearchFromLink(eventName, browser = globalThis, extra = {}) {
  sendShopNobiEvent(eventName, {
    experimentId: SearchFromLinkExperimentId,
    landingVisitId: readPageVisitId(browser),
    ...extra,
  }, browser);
}

/** Search and store-click outcomes are distinct from the tool submit and from page previews. */
export function watchSearchFromLinkOutcomes(browser = globalThis) {
  const onAnalytics = ({ detail }) => {
    if (detail?.source !== "nobi") return;
    const outcome = detail.event === "Send Message" ? "search-sent"
      : detail.event === "Displayed Product Collection" ? "results-shown"
      : detail.event === "Click On Search Result" ? "store-click" : null;
    if (outcome) recordSearchFromLink("Shop Nobi Link Search Outcome", browser, { outcome, entryPoint: detail.data?.entryPoint || null });
  };
  browser.addEventListener("nobi-analytics", onAnalytics);
  return () => browser.removeEventListener("nobi-analytics", onAnalytics);
}
