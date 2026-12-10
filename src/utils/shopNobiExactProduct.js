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

/** Measure the bikepacking placement independently from ordinary search clicks. */
export function recordFriendicaBikepackingRetailerClick(variantId, browser = globalThis) {
  if (variantId !== '766fed37-a1e0-41c8-8b01-eb20c18630e0') return;
  const tags = new URLSearchParams(browser.location.search);
  if (tags.get('utm_source') !== 'friendica' || tags.get('utm_medium') !== 'native_topic'
      || tags.get('utm_campaign') !== 'bikepacking_bar_bag_fit_20261210') return;
  // The campaign-specific name can be read without scanning the raw details JSON.
  sendShopNobiEvent('Shop Nobi Friendica Bikepacking Retailer Click', { variantId }, browser);
}
