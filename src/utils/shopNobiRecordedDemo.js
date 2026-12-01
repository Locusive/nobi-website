import { readPageVisitId, readTrafficTags, sendShopNobiEvent } from "./shopNobiOutboundClick.js";

export const RecordedDemoId = "shop-serum-recorded-demo-20261130";
export const RecordedDemoQueryValue = "serum-search-20261130";
const MarkerKey = "shopNobiRecordedDemoVisit";
const MaxAgeMs = 30 * 60 * 1000;

/** The demo is confined to an explicitly tagged /shop landing, not the normal search experience. */
export function isRecordedDemoLanding(pathname, search) {
  const params = new URLSearchParams(search);
  return pathname.replace(/\/$/, "") === "/shop"
    && params.get("demo") === RecordedDemoQueryValue
    && !params.has("q");
}

function readMarker(browser) {
  try {
    const marker = JSON.parse(browser.sessionStorage?.getItem(MarkerKey) || "null");
    if (marker?.experimentId === RecordedDemoId && Date.now() - marker.startedAt < MaxAgeMs) return marker;
  } catch { /* Storage may be unavailable. */ }
  const fallback = browser[MarkerKey];
  return fallback?.experimentId === RecordedDemoId && Date.now() - fallback.startedAt < MaxAgeMs ? fallback : null;
}

function saveMarker(browser, marker) {
  browser[MarkerKey] = marker;
  try { browser.sessionStorage?.setItem(MarkerKey, JSON.stringify(marker)); } catch { /* In-memory visit still works. */ }
}

function eventDetails(marker) {
  return {
    experimentId: RecordedDemoId,
    landingVisitId: marker.landingVisitId,
    ...marker.trafficTags,
  };
}

/** Start one visit on the tagged landing. The event transport already excludes bots, localhost and smoke tests. */
export function startRecordedDemo(browser = globalThis) {
  let marker = readMarker(browser);
  if (marker) return marker;
  marker = {
    experimentId: RecordedDemoId,
    startedAt: Date.now(),
    landingVisitId: readPageVisitId(browser),
    trafficTags: readTrafficTags(browser.location.href),
    played: false,
    typedQuery: "",
    searched: false,
    clicked: false,
  };
  saveMarker(browser, marker);
  sendShopNobiEvent("Shop Nobi Recorded Demo Landing", eventDetails(marker), browser);
  return marker;
}

/** Count a deliberate play once per landing visit, not play/resume loops. */
export function recordRecordedDemoPlay(browser = globalThis) {
  const marker = readMarker(browser);
  if (!marker || marker.played) return;
  marker.played = true;
  saveMarker(browser, marker);
  sendShopNobiEvent("Shop Nobi Recorded Demo Play", eventDetails(marker), browser);
}

/**
 * Follow a shopper-entered query through a possible /shop?q= navigation in the same tab.
 * A Buy-dialog opening is separate from a direct seller-link click. Neither proves an order.
 */
export function watchRecordedDemoOutcomes(browser = globalThis) {
  if (!readMarker(browser)) return () => {};
  const onInput = event => {
    if (!event.target?.closest?.('#shop-nobi-live-search [data-testid="message-input"]')) return;
    const marker = readMarker(browser);
    if (!marker) return;
    marker.typedQuery = normalizeQuery(event.target.value ?? event.target.textContent ?? "");
    saveMarker(browser, marker);
  };
  const onAnalytics = ({ detail }) => {
    if (detail?.source !== "nobi" || detail.data?.entryPoint !== "AI Search Bar") return;
    const marker = readMarker(browser);
    if (!marker) return;
    let outcome = null;
    if (detail.event === "Send Message" && marker.typedQuery
      && marker.typedQuery === normalizeQuery(detail.data?.query) && !marker.searched) {
      marker.searched = true;
      marker.typedQuery = "";
      outcome = "shopper-entered-search";
    } else if (detail.event === "Click On Search Result" && marker.searched) {
      if (detail.data?.checkoutVariantInternalId) outcome = "buy-dialog-opened";
      else if (!marker.clicked) {
        marker.clicked = true;
        outcome = "merchant-click-intent";
      }
    }
    if (!outcome) return;
    saveMarker(browser, marker);
    sendShopNobiEvent("Shop Nobi Recorded Demo Outcome", {
      ...eventDetails(marker), outcome,
      outcomeConversationId: detail.data?.conversationId || null,
      outcomeTimestamp: detail.timestamp || null,
    }, browser);
  };
  browser.document.addEventListener("input", onInput, true);
  browser.addEventListener("nobi-analytics", onAnalytics);
  return () => {
    browser.document.removeEventListener("input", onInput, true);
    browser.removeEventListener("nobi-analytics", onAnalytics);
  };
}

function normalizeQuery(value) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").toLowerCase() : "";
}
