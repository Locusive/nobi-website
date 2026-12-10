export const LocalPickupPath = '/tools/local-pickup';
export const LocalPickupInventoryPath = '/tools/local-pickup-status';
export const LocalPickupCampaign = 'kitchen_kapers_local_pickup_20261210';
export const LocalPickupPolicy = 'https://www.kitchenkapers.com/pages/order-online-for-curbside-pickup';
export const LocalPickupSeo = {
  path: LocalPickupPath,
  title: 'Local pickup for SodaStream Terra and pink carbonators | Shop Nobi',
  description: 'Check pickup-only Kitchen Kapers offers in Philadelphia, PA, and Cherry Hill, NJ, before making a trip.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Shop Nobi local pickup',
    url: 'https://nobi.ai' + LocalPickupPath, operatingSystem: 'Web', applicationCategory: 'ShoppingApplication',
  },
};

const merchantOrigin = 'https://www.kitchenkapers.com';
const offers = [
  { handle: 'sodastream-terra-starter-kit', variantId: 41279963922628, name: 'SodaStream Terra starter kit, black' },
  { handle: 'sodastream-pink-60l-carbonator', variantId: 41279963955396, name: 'SodaStream 60L pink spare carbonator' },
];

function pickupOfferUrl(offer) {
  const listing = new URL('/products/' + offer.handle, merchantOrigin);
  listing.search = new URLSearchParams({
    variant: String(offer.variantId), utm_source: 'shop_nobi', utm_medium: 'local_pickup', utm_campaign: LocalPickupCampaign,
  }).toString();
  return listing.href;
}

/** Use these exact product links when the live retailer check cannot confirm a price or availability. */
export const LocalPickupListings = offers.map(offer => ({
  variantId: offer.variantId,
  name: offer.name,
  url: pickupOfferUrl(offer),
}));

/** Check the merchant’s current listing without treating online availability as branch inventory. */
export async function fetchLocalPickupOffers(fetchOffer = fetch) {
  const results = await Promise.all(offers.map(async offer => {
    try {
      const listing = new URL('/products/' + offer.handle, merchantOrigin);
      const response = await fetchOffer(listing.href + '.js', {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(3500),
        redirect: 'error',
      });
      if (!response.ok) return null;
      const product = await response.json();
      if (product.handle !== offer.handle || typeof product.description !== 'string'
          || !/pick[ -]?up (?:orders )?only/i.test(product.description)
          || !/shipping is not available/i.test(product.description)
          || !Array.isArray(product.variants)) return null;
      const variant = product.variants.find(entry => entry?.id === offer.variantId);
      if (variant?.available !== true || !Number.isSafeInteger(variant.price) || variant.price <= 0) return null;
      return { variantId: offer.variantId, usdCents: variant.price };
    } catch {
      return null;
    }
  }));
  return results.filter(Boolean);
}
