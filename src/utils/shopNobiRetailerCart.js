import { exactProductApiUrl, readExactProductCard } from './shopNobiExactProduct.js';
import { sendShopNobiEvent } from './shopNobiOutboundClick.js';

const SeattleCoffeeGearHosts = new Set(['seattlecoffeegear.com', 'www.seattlecoffeegear.com']);
const CatalogSections = ['french-presses', 'ground-coffee', 'coffee-filters', 'coffee-mugs'];
const VariantId = /^[1-9]\d*$/;
const NobiVariantId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const RetailerCartEntry = '/tools/cart-lookup';
export const RetailerCartSeo = {
  path: RetailerCartEntry,
  title: 'Look up items from a shared cart | Shop Nobi',
  description: 'Paste a Seattle Coffee Gear shared cart link to find matching coffee gear on Shop Nobi.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Shop Nobi cart lookup',
    url: 'https://nobi.ai/tools/cart-lookup', applicationCategory: 'ShoppingApplication', operatingSystem: 'Web',
  },
};

export function recordRetailerCartEvent(name, data, browser = globalThis) {
  sendShopNobiEvent(name, data, browser, { includeReferrer: false });
}

const CartTags = { utm_source: 'retailer_cart', utm_medium: 'shared_permalink', utm_campaign: 'coffee_cart_lookup_20261210' };

export function retailerCartItemPath(id) {
  return `/shop/item/${id}?${new URLSearchParams(CartTags)}`;
}

export function isRetailerCartArrival(tags) {
  return Object.entries(CartTags).every(([key, value]) => {
    const values = tags.getAll(key);
    return values.length === 1 && values[0] === value;
  });
}

export function readRetailerCart(value) {
  let source, path;
  try {
    source = new URL(value.trim());
    path = decodeURIComponent(source.pathname);
  } catch {
    return null;
  }
  if (source.protocol !== 'https:' || source.username || source.password || source.port ||
      !SeattleCoffeeGearHosts.has(source.hostname) || !path.startsWith('/cart/')) return null;

  const entries = path.slice('/cart/'.length).split(',');
  if (entries.length > 500) return null;
  const counts = new Map();
  for (const entry of entries) {
    const match = /^([1-9]\d*):([1-9]\d*)$/.exec(entry);
    if (!match) return null;
    const [, variant, amount] = match;
    const quantity = (counts.get(variant) ?? 0) + Number(amount);
    if (!Number.isSafeInteger(quantity)) return null;
    counts.set(variant, quantity);
  }
  return [...counts].map(([variant, quantity]) => ({ variant, quantity }));
}

function retailerVariant(product) {
  try {
    const url = new URL(product?.url);
    const variants = url.searchParams.getAll('variant');
    if (url.protocol === 'https:' && SeattleCoffeeGearHosts.has(url.hostname) &&
        url.pathname.startsWith('/products/') && variants.length === 1 && VariantId.test(variants[0])) return variants[0];
  } catch {
    return undefined;
  }
}

export function matchRetailerCart(lines, catalog) {
  const matchesByVariant = new Map();
  for (const product of catalog.flat()) {
    const variant = retailerVariant(product);
    if (!variant || !NobiVariantId.test(product.productVariantId) || product.isInStock !== true ||
        product.currency !== 'USD' || typeof product.name !== 'string' || !product.name ||
        !Number.isFinite(product.price) || product.price <= 0) continue;
    if (!matchesByVariant.has(variant)) matchesByVariant.set(variant, new Map());
    matchesByVariant.get(variant).set(product.productVariantId, product);
  }
  return lines.flatMap(({ variant, quantity }) => {
    const matches = matchesByVariant.get(variant);
    if (matches?.size !== 1) return [];
    const [offer] = matches.values();
    return [{ id: offer.productVariantId, retailerVariant: variant, quantity }];
  });
}

export async function readRetailerCartCatalog(load = globalThis.fetch) {
  const sections = await Promise.allSettled(CatalogSections.map(async slug => {
    const result = await load(`https://api.nobi.ai/v1/shop/page/${slug}`, { credentials: 'omit' });
    if (!result.ok) throw new Error('Catalog section unavailable');
    const { products } = await result.json();
    if (!Array.isArray(products)) throw new Error('Invalid catalog response');
    return products;
  }));
  return {
    catalog: sections.filter(result => result.status === 'fulfilled').map(result => result.value),
    incomplete: sections.some(result => result.status === 'rejected'),
  };
}

export async function verifyRetailerCartItems(candidates, load = globalThis.fetch) {
  const checked = await Promise.allSettled(candidates.map(async ({ id, retailerVariant: expectedVariant, quantity }) => {
    const response = await load(exactProductApiUrl(id), { credentials: 'omit', cache: 'no-store' });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('Exact product unavailable');
    const payload = await response.json();
    const card = readExactProductCard(payload, id);
    if (!card || card.currency !== 'USD' || retailerVariant({ url: payload.destinationUrl }) !== expectedVariant) return null;
    return { id, name: card.name, price: card.price, quantity };
  }));
  return {
    items: checked.flatMap(result => result.status === 'fulfilled' && result.value ? [result.value] : []),
    incomplete: checked.some(result => result.status === 'rejected'),
  };
}
