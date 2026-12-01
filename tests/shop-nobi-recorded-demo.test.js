import assert from "node:assert/strict";
import test from "node:test";
import { makeBrowser } from "./fixtures/shop-nobi-click-browser.js";
import {
  isRecordedDemoLanding, recordRecordedDemoPlay, startRecordedDemo, watchRecordedDemoOutcomes,
} from "../src/utils/shopNobiRecordedDemo.js";

function demoBrowser(options = {}) {
  const browser = makeBrowser({
    pageUrl: "https://nobi.ai/shop?demo=serum-search-20261130&utm_source=partner&utm_medium=referral&utm_campaign=serum_demo_20261130",
    ...options,
  });
  const events = new EventTarget();
  for (const method of ["addEventListener", "removeEventListener", "dispatchEvent"]) browser[method] = events[method].bind(events);
  const inputListeners = new Set();
  browser.document.addEventListener = (_, listener) => inputListeners.add(listener);
  browser.document.removeEventListener = (_, listener) => inputListeners.delete(listener);
  browser.enterInput = value => {
    for (const listener of inputListeners) listener({ target: { value, closest: selector => selector.includes("message-input") } });
  };
  browser.bundleEvent = (event, data = {}) => browser.dispatchEvent(new CustomEvent("nobi-analytics", {
    detail: { source: "nobi", event, timestamp: "2026-11-30T12:00:00Z", data: {
      entryPoint: "AI Search Bar", conversationId: "search-1", ...data,
    } },
  }));
  return browser;
}

test("dated demo is confined to the explicit /shop route", () => {
  assert.equal(isRecordedDemoLanding("/shop", "?demo=serum-search-20261130"), true);
  assert.equal(isRecordedDemoLanding("/shop/s/serum", "?demo=serum-search-20261130"), false);
  assert.equal(isRecordedDemoLanding("/shop", "?demo=serum-search-20261130&q=serum"), false);
});

test("tagged landing, one play and an entered query join the later store-click intent", () => {
  const browser = demoBrowser();
  startRecordedDemo(browser);
  const stop = watchRecordedDemoOutcomes(browser);
  recordRecordedDemoPlay(browser);
  recordRecordedDemoPlay(browser);
  browser.bundleEvent("Send Message"); // a suggestion without observed typing is not a shopper-entered query
  browser.enterInput("first draft");
  browser.enterInput("");
  browser.bundleEvent("Send Message", { query: "suggested serum" }); // clearing then choosing a suggestion does not qualify
  browser.enterInput("EpiLynx firming serum");
  browser.bundleEvent("Send Message", { query: "different suggestion" }); // a typed draft is not enough
  browser.bundleEvent("Send Message", { query: "EpiLynx firming serum" });
  browser.location = { href: "https://nobi.ai/shop?q=serum", hostname: "nobi.ai" }; // assistant navigation loses campaign tags
  browser.bundleEvent("Click On Search Result", { checkoutVariantInternalId: "variant-1" });
  browser.bundleEvent("Click On Search Result");
  browser.bundleEvent("Click On Search Result");
  stop();
  assert.deepEqual(browser.beacons.map(({ event }) => event.name), [
    "Shop Nobi Recorded Demo Landing", "Shop Nobi Recorded Demo Play",
    "Shop Nobi Recorded Demo Outcome", "Shop Nobi Recorded Demo Outcome", "Shop Nobi Recorded Demo Outcome",
  ]);
  assert.deepEqual(browser.beacons.slice(2).map(({ event }) => event.details.outcome), [
    "shopper-entered-search", "buy-dialog-opened", "merchant-click-intent",
  ]);
  const visits = new Set(browser.beacons.map(({ event }) => event.details.landingVisitId));
  assert.equal(visits.size, 1);
  assert.ok(browser.beacons.every(({ event }) => event.details.utm_campaign === "serum_demo_20261130"));
});

test("local and automated visits emit no first-party demo events", () => {
  for (const options of [{ pageUrl: "http://localhost:5173/shop?demo=serum-search-20261130" }, { webdriver: true }]) {
    const browser = demoBrowser(options);
    startRecordedDemo(browser);
    recordRecordedDemoPlay(browser);
    assert.equal(browser.beacons.length, 0);
  }
});
