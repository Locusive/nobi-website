export const SamsungApplianceResellers = [
  { name: 'BrandsMart USA', domain: 'brandsmartusa.com' },
  { name: 'Best Buy', domain: 'bestbuy.com' },
  { name: 'The Home Depot', domain: 'homedepot.com' },
  { name: 'Lowe’s', domain: 'lowes.com' },
];

export function checkSamsungStorefront(input) {
  if (typeof input !== 'string') return null;
  const text = input.trim();
  if (!text || text.length > 2000 || /[\s\\]/.test(text)) return null;
  // Permit a bare domain and path. Explicit protocols must be HTTPS.
  let url;
  try {
    url = new URL(text.includes('://') ? text : 'https://' + text);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port || !url.hostname.includes('.')) return null;
  const hostname = url.hostname.replace(/^www\./, '');
  return SamsungApplianceResellers.find(storefront => storefront.domain === hostname) ?? null;
}

export const SamsungStorefrontDirectory = 'https://www.samsung.com/us/shop/authorized-resellers-HA/';
export const SamsungStorefrontPath = '/tools/samsung-appliance-seller-check';
export const SamsungStorefrontCategory = 'washer-dryer-combos';
export const SamsungStorefrontTags = {
  utm_source: 'samsung_storefront_check',
  utm_medium: 'manufacturer_directory',
  utm_campaign: 'samsung_appliance_storefront_20261210',
};
export const SamsungStorefrontEntry = SamsungStorefrontPath + '?' + new URLSearchParams({
  ...SamsungStorefrontTags, utm_source: 'shop_nobi', utm_medium: 'appliance_category',
});
export const SamsungStorefrontReturn = '/shop/s/' + SamsungStorefrontCategory + '?' + new URLSearchParams(SamsungStorefrontTags);
export const SamsungStorefrontOffers = [
  { model: 'WD90F53AVB', label: 'Samsung 5.3 cu. ft. laundry combo, brushed black', variantId: 'bac5ab2e-77db-43de-8e82-0ae570a25c75' },
  { model: 'WD90F53AVS', label: 'Samsung 5.3 cu. ft. laundry combo, dark steel', variantId: '71764eb4-b4cb-4f8e-94f6-903d49c7b94e' },
];

export function samsungStorefrontItemPath(variantId) {
  return '/shop/item/' + variantId + '?' + new URLSearchParams(SamsungStorefrontTags);
}

export const SamsungStorefrontSeo = {
  path: SamsungStorefrontPath,
  title: 'Check a Samsung appliance seller’s storefront | Shop Nobi',
  description: 'Check four U.S. storefront domains against Samsung’s authorized home appliance reseller directory and find exact appliance listings.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Samsung appliance storefront check',
    url: 'https://nobi.ai' + SamsungStorefrontPath, operatingSystem: 'Web', applicationCategory: 'ShoppingApplication',
  },
};
