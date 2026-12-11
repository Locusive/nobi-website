import { SamsungStorefrontOffers, SamsungStorefrontTags } from "./shopNobiSamsungStorefront.js";
import { DormFridgeExamples, DormFridgeTags } from "./shopNobiDormFridgePolicy.js";
import { LandscapeBulbs, LandscapeEnergyTags } from "./shopNobiLandscapeEnergy.js";
import { sendShopNobiEvent } from './shopNobiOutboundClick.js';

const VariantIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const Base62VariantIdPattern = /^[0-9A-Za-z]{22}$/;
const Base62Digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const MaxUuid = (1n << 128n) - 1n;

/** Decode the lossless Base62 variant IDs returned by Shop Nobi MCP search. */
export function canonicalVariantId(variantId) {
  if (VariantIdPattern.test(variantId || '')) return variantId;
  if (!Base62VariantIdPattern.test(variantId || '')) return null;
  let value = 0n;
  for (const character of variantId) {
    value = value * 62n + BigInt(Base62Digits.indexOf(character));
  }
  if (value > MaxUuid) return null;
  const hex = value.toString(16).padStart(32, '0');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** A shareable exact catalog item. The page never starts a search. */
export function exactProductPath(variantId) {
  return canonicalVariantId(variantId) ? `/shop/item/${variantId}` : null;
}

export function exactProductApiUrl(variantId) {
  const canonicalId = canonicalVariantId(variantId);
  return canonicalId ? `https://api.nobi.ai/v1/shop/products/${canonicalId}` : null;
}

/** Accept only the requested, currently eligible variant and its Nobi click redirect. */
export function readExactProductCard(payload, variantId) {
  if (payload?.variantId !== canonicalVariantId(variantId) || !payload.product?.inStock) return null;
  const product = payload.product;
  if (!product.name || !product.store || !Number.isFinite(product.price) || product.price <= 0) return null;
  try {
    const url = new URL(product.url);
    if (url.origin !== 'https://api.nobi.ai' || !url.pathname.startsWith('/v1/shop/go/')) return null;
  } catch { return null; }
  return { ...product, paidLink: Boolean(product.paidLink) };
}

const exactPlacements = new Map([
  ...SamsungStorefrontOffers.map(item => [item.variantId, {
    source: SamsungStorefrontTags.utm_source, medium: SamsungStorefrontTags.utm_medium,
    campaign: SamsungStorefrontTags.utm_campaign, event: 'Shop Nobi Samsung Storefront Retailer Click',
  }]),
  ...DormFridgeExamples.map(item => [item.variantId, {
    source: DormFridgeTags.utm_source, medium: DormFridgeTags.utm_medium,
    campaign: DormFridgeTags.utm_campaign, event: 'Shop Nobi Dorm Fridge Retailer Click',
  }]),
  ...LandscapeBulbs.map(bulb => [bulb.variantId, {
    source: LandscapeEnergyTags.utm_source, medium: LandscapeEnergyTags.utm_medium,
    campaign: LandscapeEnergyTags.utm_campaign, event: 'Shop Nobi Landscape Energy Retailer Click',
  }]),
  ['766fed37-a1e0-41c8-8b01-eb20c18630e0', {
    source: 'friendica', medium: 'native_topic', campaign: 'bikepacking_bar_bag_fit_20261210',
    event: 'Shop Nobi Friendica Bikepacking Retailer Click',
  }],
  ['9da53083-b072-4387-929e-3872f18be538', {
    source: 'threads', medium: 'place_feed', campaign: 'metlife_clear_bag_20261210',
    event: 'Shop Nobi Threads MetLife Retailer Click',
  }],
  ['deaacae1-b01d-45be-b77b-9394a6405310', {
    source: 'facebook', medium: 'public_group_file', campaign: 'desk_grommet_facebook_resource_20261211',
    event: 'Shop Nobi Facebook Woodworking Files Retailer Click',
  }],
]);

/** Measure a matched placement's direct card click independently of search clicks. */
export function recordExactPlacementRetailerClick(variantId, browser = globalThis) {
  const placement = exactPlacements.get(variantId);
  if (!placement) return;
  const tags = new URLSearchParams(browser.location.search);
  if (tags.has('nobi_operator_check') || tags.get('utm_source') !== placement.source || tags.get('utm_medium') !== placement.medium
      || tags.get('utm_campaign') !== placement.campaign) return;
  // The campaign-specific name can be read without scanning the raw details JSON.
  sendShopNobiEvent(placement.event, { variantId }, browser);
}
