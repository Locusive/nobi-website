import assert from "node:assert/strict";
import test from "node:test";
import {
  buildProductShareUrl, productShareRelationship, productShareVariant, readSharedProduct, rememberProductInvitation,
} from "../src/utils/shopNobiProductShare.js";

const ProductId = "21b3048e-f85a-4a9e-a6c0-df60cd7b0cf3";
const InvitationId = "7195150e-0434-4bc3-a9b1-47779fa08f12";
const Slug = "board-games";

test("share URLs contain only the public card ID and referral tags", () => {
  const url = buildProductShareUrl(Slug, ProductId.toUpperCase(), InvitationId);
  const { origin, pathname, searchParams } = new URL(url);
  assert.equal(origin, "https://nobi.ai");
  assert.equal(pathname, "/shop/s/board-games");
  assert.deepEqual(Object.fromEntries(searchParams), {
    shared_product: ProductId,
    share_id: InvitationId,
    utm_source: "shared_link",
    utm_medium: "referral",
    utm_campaign: "prebuilt_product_share_v1",
  });
  assert.deepEqual(readSharedProduct(url, Slug), { productId: ProductId, invitationId: InvitationId });
});

test("an untagged, ambiguous or different-page URL does not highlight a card", () => {
  const url = buildProductShareUrl(Slug, ProductId, InvitationId);
  assert.equal(readSharedProduct(url, "headphones"), null);
  assert.equal(readSharedProduct(`${url}&shared_product=${ProductId}`, Slug), null);
  assert.equal(readSharedProduct(`${url}&share_id=${InvitationId}`, Slug), null);
  assert.equal(readSharedProduct(url.replace("shared_link", "facebook"), Slug), null);
  assert.equal(readSharedProduct(`https://nobi.ai/shop/s/${Slug}?shared_product=${ProductId}`, Slug), null);
  assert.equal(buildProductShareUrl(undefined, ProductId, InvitationId), null);
  assert.equal(buildProductShareUrl("../shop?q=private-search", ProductId, InvitationId), null);
  assert.equal(buildProductShareUrl(Slug, "private-search", InvitationId), null);
  assert.equal(buildProductShareUrl(Slug, ProductId, "session-or-email"), null);
});

test("variant is stable and unavailable storage leaves the catalog unassigned", () => {
  const storage = new Map();
  const browser = {
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    crypto: { getRandomValues: () => Uint8Array.of(1) },
  };
  assert.equal(productShareVariant(browser), "control");
  browser.crypto.getRandomValues = () => Uint8Array.of(0);
  assert.equal(productShareVariant(browser), "control");
  storage.clear();
  assert.equal(productShareVariant(browser), "share");
  browser.localStorage.setItem = () => { throw new Error("Storage unavailable"); };
  storage.clear();
  assert.equal(productShareVariant(browser), "unassigned");
});

test("a Share never classifies the sending browser as a new recipient", () => {
  const storage = new Map();
  const sender = { localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) } };
  const otherBrowser = { localStorage: { getItem: () => null } };
  const blockedBrowser = { localStorage: { getItem: () => { throw new Error("Storage blocked"); } } };
  assert.equal(rememberProductInvitation(sender, InvitationId), true);
  assert.equal(productShareRelationship(sender, InvitationId), "self");
  assert.equal(productShareRelationship(otherBrowser, InvitationId), "recipient_candidate");
  assert.equal(productShareRelationship(blockedBrowser, InvitationId), "unknown");
  assert.equal(rememberProductInvitation(blockedBrowser, InvitationId), false);
});
