const ProductIdPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const SlugPattern = /^[a-z0-9-]+$/;
const PublicSite = "https://nobi.ai";
const VariantKey = "shopNobiProductShareVariantV1";
const InvitationsKey = "shopNobiProductShareInvitationsV1";

export const ProductShareCampaign = "prebuilt_product_share_v1";

export function isProductShareId(id) {
  return typeof id === "string" && ProductIdPattern.test(id);
}

/** Include no entered query or shopper data. The random invitation ID joins referral events. */
export function buildProductShareUrl(slug, productId, invitationId) {
  if (typeof slug !== "string" || !SlugPattern.test(slug)
      || !isProductShareId(productId) || !isProductShareId(invitationId)) return null;
  const url = new URL(`/shop/s/${slug}`, PublicSite);
  url.search = new URLSearchParams({
    shared_product: productId.toLowerCase(),
    share_id: invitationId.toLowerCase(),
    utm_source: "shared_link",
    utm_medium: "referral",
    utm_campaign: ProductShareCampaign,
  });
  return url.href;
}

/** Only the exact published campaign may change the recipient's product presentation. */
export function readSharedProduct(url, slug) {
  const address = new URL(url, PublicSite);
  if (address.pathname.replace(/\/$/, "") !== `/shop/s/${slug}`
      || address.searchParams.get("utm_source") !== "shared_link"
      || address.searchParams.get("utm_medium") !== "referral"
      || address.searchParams.get("utm_campaign") !== ProductShareCampaign) return null;
  const products = address.searchParams.getAll("shared_product");
  const invitations = address.searchParams.getAll("share_id");
  if (products.length !== 1 || invitations.length !== 1
      || !isProductShareId(products[0]) || !isProductShareId(invitations[0])) return null;
  return { productId: products[0].toLowerCase(), invitationId: invitations[0].toLowerCase() };
}

/** Keep a browser in one arm. If storage is blocked, leave the normal catalog in place. */
export function productShareVariant(browser) {
  try {
    const saved = browser.localStorage.getItem(VariantKey);
    if (saved === "share" || saved === "control") return saved;
    const variant = browser.crypto.getRandomValues(new Uint8Array(1))[0] % 2 === 0 ? "share" : "control";
    browser.localStorage.setItem(VariantKey, variant);
    return variant;
  } catch {
    return "unassigned";
  }
}

/** A browser that generated the same link must not count as its own recipient. */
export function rememberProductInvitation(browser, invitationId) {
  if (!isProductShareId(invitationId)) return false;
  try {
    const previous = JSON.parse(browser.localStorage.getItem(InvitationsKey) ?? "[]");
    browser.localStorage.setItem(InvitationsKey, JSON.stringify([
      invitationId, ...previous.filter(id => id !== invitationId && isProductShareId(id)).slice(0, 99),
    ]));
    return true;
  } catch {
    return false;
  }
}

export function productShareRelationship(browser, invitationId) {
  try {
    const previous = JSON.parse(browser.localStorage.getItem(InvitationsKey) ?? "[]");
    if (!Array.isArray(previous)) return "unknown";
    return previous.includes(invitationId) ? "self" : "recipient_candidate";
  } catch {
    return "unknown";
  }
}
