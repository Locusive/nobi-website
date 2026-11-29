import { readPageVisitId, sendShopNobiEvent } from "./shopNobiOutboundClick.js";
import { focusSearchInput } from "./shopNobiLandingExperiment.js";

export const RootSearchExperimentId = "shop-root-search-nudge-v1";
const VariantKey = "shopNobiRootSearchNudgeV1";
const ExposureKey = "shopNobiRootSearchNudgeExposureV1";

export function rootSearchVariant(browser = globalThis) {
  try {
    const saved = browser.localStorage.getItem(VariantKey);
    if (saved === "nudge" || saved === "control") return saved;
    const variant = Math.random() < 0.5 ? "nudge" : "control";
    browser.localStorage.setItem(VariantKey, variant);
    return variant;
  } catch {
    return Math.random() < 0.5 ? "nudge" : "control";
  }
}

function details(variant, browser) {
  return {
    experimentId: RootSearchExperimentId,
    experimentVariant: variant,
    landingVisitId: readPageVisitId(browser),
  };
}

/** Both cohorts get the same exposure and outcome events; only the nudge gets a visible CTA. */
export function watchRootSearch(variant, browser = globalThis) {
  if (!browser[ExposureKey]) {
    browser[ExposureKey] = true;
    sendShopNobiEvent("Shop Nobi Root Search Exposure", details(variant, browser), browser);
  }
  const onAnalytics = ({ detail }) => {
    if (detail?.source !== "nobi" || detail.data?.entryPoint !== "AI Search Bar") return;
    const outcome = detail.event === "Send Message" ? "typed-search"
      : detail.event === "Displayed Product Collection" ? "results-shown"
      : detail.event === "Click On Search Result" ? "product-click" : null;
    if (!outcome) return;
    sendShopNobiEvent("Shop Nobi Root Search Outcome", {
      ...details(variant, browser), outcome,
      outcomeConversationId: detail.data.conversationId,
      outcomeTimestamp: detail.timestamp,
    }, browser);
  };
  browser.addEventListener("nobi-analytics", onAnalytics);
  return () => browser.removeEventListener("nobi-analytics", onAnalytics);
}

/** Deliberately focuses the existing input; it does not fill or submit a query. */
export function focusRootSearch(event, variant, browser = globalThis) {
  if (!focusSearchInput(event, browser)) return;
  sendShopNobiEvent("Shop Nobi Root Search CTA Click", details(variant, browser), browser);
}
