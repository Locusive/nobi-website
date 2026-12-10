import { sendShopNobiEvent } from './shopNobiOutboundClick.js';

const storageKey = 'nobi-saved-product-pilot-v1';
const campaign = 'remember_exact_boot_20261210';
const dayMs = 24 * 60 * 60 * 1000;
const tags = new URLSearchParams({ utm_source: 'shop_nobi', utm_medium: 'saved_item', utm_campaign: campaign });
const products = {
  '1604b610-a056-4bd1-b77e-b3a8a9062d58': 'Men’s Waterproof Hiking Boots',
  '826daf5e-e5ca-4499-b316-4b0c6302e6a8': 'Men’s MudTrek Waterproof Hiking Boots',
};

export function isRememberProductVariant(variantId) {
  return Object.hasOwn(products, variantId);
}

export function readRememberedProduct(browser = window) {
  try {
    const saved = JSON.parse(browser.localStorage.getItem(storageKey));
    if (!saved || !isRememberProductVariant(saved.variantId) || !Number.isFinite(saved.savedAt)) return null;
    const age = Date.now() - saved.savedAt;
    if (age < 0 || age >= 7 * dayMs) return null;
    return { variantId: saved.variantId, name: products[saved.variantId], delayed: age >= dayMs, expiresAt: saved.savedAt + 7 * dayMs };
  } catch {
    return null;
  }
}

export function changeRememberedProduct(variantId, browser = window) {
  try {
    if (variantId === null) {
      browser.localStorage.removeItem(storageKey);
    } else {
      if (!isRememberProductVariant(variantId)) return false;
      browser.localStorage.setItem(storageKey, JSON.stringify({ variantId, savedAt: Date.now() }));
    }
    return true;
  } catch {
    return false;
  }
}

export function rememberedProductPath(variantId) {
  return `/shop/item/${variantId}?${tags}`;
}

export function isRememberedProductArrival(variantId, params) {
  return isRememberProductVariant(variantId) && [...tags].every(([key, value]) => params.get(key) === value);
}

export function recordRememberProduct(action, variantId) {
  sendShopNobiEvent('Shop Nobi Remember Product', { action, variantId, rememberCampaign: campaign });
}
