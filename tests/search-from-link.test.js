import test from "node:test";
import assert from "node:assert/strict";
import { searchFromLinkPath, suggestSearchFromLink, watchSearchFromLinkOutcomes } from "../src/utils/searchFromLink.js";
import { makeBrowser } from "./fixtures/shop-nobi-click-browser.js";

test("suggests editable words from the pathname only", () => {
  assert.deepEqual(suggestSearchFromLink("https://store.example/products/black-sunglasses.html?email=private#fragment"), {
    query: "black sunglasses", error: "",
  });
  assert.equal(suggestSearchFromLink("https://store.example/dp/B0C1234567").query, "");
  assert.equal(suggestSearchFromLink("https://store.example/").query, "");
  assert.equal(suggestSearchFromLink("javascript:alert(1)").query, "");
  assert.equal(suggestSearchFromLink("https://user:secret@store.example/products/red-coat").query, "");
});

test("search path retains campaign tags but never the retailer URL", () => {
  const path = searchFromLinkPath("  black sunglasses ", "https://nobi.ai/tools/search-from-link?utm_source=threads&utm_campaign=link_to_search_pilot&private=secret");
  const url = new URL(path, "https://nobi.ai");
  assert.equal(url.pathname, "/shop");
  assert.equal(url.searchParams.get("q"), "black sunglasses");
  assert.equal(url.searchParams.get("nobi_tool"), "search_from_link");
  assert.equal(url.searchParams.get("utm_source"), "threads");
  assert.equal(url.searchParams.get("utm_campaign"), "link_to_search_pilot");
  assert.equal(url.searchParams.has("private"), false);
  const tooLong = searchFromLinkPath("camera", `https://nobi.ai/tools/search-from-link?utm_source=${"x".repeat(500)}`);
  assert.equal(new URL(tooLong, "https://nobi.ai").searchParams.has("utm_source"), false);
});

test("real shop analytics event shapes yield search, result and store-click outcomes", () => {
  const browser = makeBrowser({ pageUrl: "https://nobi.ai/shop?q=camera&nobi_tool=search_from_link&utm_source=threads" });
  const events = new EventTarget();
  for (const method of ["addEventListener", "removeEventListener", "dispatchEvent"]) browser[method] = events[method].bind(events);
  const stop = watchSearchFromLinkOutcomes(browser);
  for (const event of ["Send Message", "Displayed Product Collection", "Click On Search Result"]) {
    browser.dispatchEvent(new CustomEvent("nobi-analytics", { detail: {
      event, source: "nobi", timestamp: "2026-11-30T00:00:00Z",
      data: { entryPoint: "AI Search Bar", conversationId: "real-search" },
    } }));
  }
  browser.dispatchEvent(new CustomEvent("nobi-analytics", { detail: { event: "Send Message", source: "other" } }));
  stop();
  assert.deepEqual(browser.beacons.map(({ event }) => event.details.outcome), ["search-sent", "results-shown", "store-click"]);
  assert.ok(browser.beacons.every(({ event }) => event.details.utm_source === "threads" && event.details.entryPoint === "AI Search Bar"));
});
