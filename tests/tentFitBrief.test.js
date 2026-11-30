import test from "node:test";
import assert from "node:assert/strict";
import { calculateTentFitBrief, TentGuideShopUrl } from "../src/utils/tentFitBrief.js";

test("pad widths must match sleepers and cannot silently treat a missing width as zero", () => {
  const result = calculateTentFitBrief({ partySize: "2", padWidths: "20,", gearInside: "yes", distanceMiles: "5" });
  assert.ok(result.errors.padWidths);
});

test("brief adds the shopper's widths without claiming a tent fits", () => {
  const result = calculateTentFitBrief({ partySize: "2", padWidths: "20, 25", gearInside: "yes", distanceMiles: "5" });
  assert.equal(result.combinedWidth, 45);
  assert.match(result.brief, /Allow additional floor room for gear/);
  assert.match(result.brief, /Check the usable floor width/);
  assert.doesNotMatch(result.brief, /will fit|guaranteed/i);
});

test("Shop link leaves the query blank for a visitor-entered search", () => {
  const url = new URL(TentGuideShopUrl);
  assert.equal(url.pathname, "/shop");
  assert.equal(url.searchParams.get("q"), null);
  assert.equal(url.searchParams.get("utm_campaign"), "tent_capacity_20261130");
});
