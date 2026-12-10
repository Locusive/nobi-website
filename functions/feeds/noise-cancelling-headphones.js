import { HeadphoneFeedCategory, HeadphoneFeedPath, HeadphoneFeedVariants, headphoneFeedItemPath } from '../../src/utils/shopNobiHeadphoneFeed.js';

const Site = 'https://nobi.ai';
const JsonCatalog = 'https://api.nobi.ai/v1/shop/products/';
const Escape = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };

function xml(value) {
  return String(value).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"']/g, character => Escape[character]);
}

async function currentOffer(variantId, load) {
  const abort = new AbortController();
  const deadline = setTimeout(() => abort.abort(), 5500);
  try {
    const response = await load(`${JsonCatalog}${variantId}`, { signal: abort.signal, headers: { Accept: 'application/json' } });
    if (!response.ok) return null;
    const { variantId: actualId, product } = await response.json();
    if (actualId !== variantId || !product?.name || !product.store || typeof product.inStock !== 'boolean' ||
      product.currency !== 'USD' || !Number.isFinite(product.price) || product.price <= 0) return null;
    return { variantId, name: product.name, store: product.store, currentPrice: product.price.toFixed(2), inStock: product.inStock };
  } catch {
    return null;
  } finally {
    clearTimeout(deadline);
  }
}

function renderItem(offer) {
  const { variantId, name, store, currentPrice, inStock } = offer;
  const status = inStock ? 'Listed in stock' : 'Listed unavailable';
  const listedPrice = inStock ? `$${currentPrice} USD` : 'Unavailable';
  const state = inStock ? `available-${currentPrice}` : 'unavailable';
  return `<item><title>${xml(name)} · ${xml(listedPrice)}</title><link>${xml(Site + headphoneFeedItemPath(variantId))}</link><description>${xml(`${status} at ${store}. Check the retailer for current price and availability.`)}</description><guid isPermaLink="false">${xml(`urn:nobi:offer:${variantId}:${state}`)}</guid></item>`;
}

export async function onRequest(context, load = fetch, cache = globalThis.caches?.default) {
  const { request } = context;
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  const cacheKey = new URL(HeadphoneFeedPath, request.url).href;
  const cached = await cache?.match(cacheKey);
  if (cached) return request.method === 'HEAD' ? new Response(null, { headers: cached.headers }) : cached;

  const current = (await Promise.all(HeadphoneFeedVariants.map(id => currentOffer(id, load)))).filter(Boolean);
  if (current.length === 0) return new Response(request.method === 'HEAD' ? null : 'Current listings are temporarily unavailable.', {
    status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '300' },
  });
  const about = 'Current Shop Nobi catalog price and availability for two JBL noise-cancelling headphone listings.';
  const description = current.length < HeadphoneFeedVariants.length ? `${about} A listing could not be checked.` : about;
  const body = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Shop Nobi JBL headphone offers</title><link>${Site}/shop/s/${HeadphoneFeedCategory}</link><description>${xml(description)}</description><atom:link href="${xml(Site + HeadphoneFeedPath)}" rel="self" type="application/rss+xml"/><ttl>15</ttl>${current.map(renderItem).join('')}</channel></rss>`;
  const complete = current.length === HeadphoneFeedVariants.length;
  const headers = { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': `public, max-age=${complete ? 900 : 60}`, 'X-Content-Type-Options': 'nosniff' };
  if (cache && context.waitUntil && complete) {
    context.waitUntil(cache.put(cacheKey, new Response(body, { headers })));
  }
  return new Response(request.method === 'HEAD' ? null : body, { headers });
}
