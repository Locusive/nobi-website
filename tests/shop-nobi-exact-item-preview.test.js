import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { onRequest } from '../functions/shop/item/[variantId].js';

const id = 'e99b9400-8a29-4924-944e-4e3b1739c11c';
const shell = `<!doctype html><html><head><title>Nobi corporate</title>
<link rel="canonical" href="https://nobi.ai/">
<meta name="description" content="Corporate"><meta property="og:url" content="https://nobi.ai">
<meta property="og:title" content="Corporate"><meta property="og:image" content="https://nobi.ai/og-image.png">
<meta name="twitter:title" content="Corporate"></head><body><div id="root"></div><script src="/assets/app.js"></script></body></html>`;

test('Pages invokes the function only for the exact-item route and its existing product middleware', () => {
  const routes = JSON.parse(readFileSync(new URL('../public/_routes.json', import.meta.url)));
  for (const route of ['/shop/p/*', '/shop/item/*', '/shop/s/*']) assert.ok(routes.include.includes(route), route);
  assert.ok(!routes.include.includes('/*'), 'Functions must not run for every page.');
});

function context(path = `/shop/item/${id}`, method = 'GET') {
  let assetCalls = 0;
  const value = {
    params: { variantId: path.split('/').at(-1) },
    request: new Request(`https://nobi.ai${path}?utm_source=facebook&utm_campaign=buyer`, {
      method, headers: { 'User-Agent': 'facebookexternalhit/1.1' },
    }),
    env: { ASSETS: { fetch: async () => { assetCalls++; return new Response(shell); } } },
    next: async () => new Response('next'),
    get assetCalls() { return assetCalls; },
  };
  return value;
}

const product = { variantId: id, product: {
  name: 'Brooks & Ghost <Max> "4"', store: 'Confluence Running', price: 164.99,
  currency: 'USD', inStock: true, imageUrl: 'https://cdn.shopify.com/ghost.webp?a=1&b=2',
  url: 'https://api.nobi.ai/v1/shop/go/signed',
} };

test('exact item HTML gives crawlers truthful metadata and preserves the SPA', async () => {
  const ctx = context();
  const calls = [];
  const response = await onRequest(ctx, async (url, options) => {
    calls.push({ url, options }); return Response.json(product);
  });
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(ctx.assetCalls, 1);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, `https://api.nobi.ai/v1/shop/products/${id}`);
  assert.equal(calls[0].options.method, 'GET');
  assert.match(html, /<title>Brooks &amp; Ghost &lt;Max&gt; &quot;4&quot; \| Shop Nobi<\/title>/);
  assert.match(html, new RegExp(`<meta property="og:url" content="https://nobi.ai/shop/item/${id}">`));
  assert.match(html, /<meta property="og:image" content="https:\/\/cdn.shopify.com\/ghost.webp\?a=1&amp;b=2">/);
  assert.doesNotMatch(html, /<meta name="robots"/);
  assert.doesNotMatch(html, /Corporate|og:url" content="https:\/\/nobi.ai"/);
  assert.match(html, /<div id="root"><\/div><script src="\/assets\/app.js"><\/script>/);
  assert.doesNotMatch(html, /utm_source=facebook/); // Query tags stay on the address, not the canonical.
});

test('unavailable item has generic metadata and never exposes a stale product', async () => {
  const response = await onRequest(context(), async () => Response.json({ ...product,
    product: { ...product.product, inStock: false } }));
  const html = await response.text();
  assert.match(html, /<title>Product on Shop Nobi<\/title>/);
  assert.doesNotMatch(html, /Brooks|Corporate/);
  assert.match(html, /<div id="root"><\/div>/);
  assert.match(html, /<meta property="og:type" content="website">/);
});

test('a mismatched API response or failed product fetch remains a generic SPA page', async () => {
  const mismatch = await onRequest(context(), async () => Response.json({
    ...product, variantId: '95bf918d-a549-4cdd-ab7d-5e0ab118521d',
  }));
  assert.doesNotMatch(await mismatch.text(), /Brooks/);
  const failed = await onRequest(context(), async () => { throw new Error('upstream unavailable'); });
  assert.match(await failed.text(), /<title>Product on Shop Nobi<\/title>/);
});

test('invalid paths and methods cannot call the product API', async () => {
  let productCalls = 0;
  const fetchProduct = async () => { productCalls++; throw new Error('unexpected'); };
  const invalid = context('/shop/item/not-a-uuid');
  assert.equal(await (await onRequest(invalid, fetchProduct)).text(), 'next');
  assert.equal(invalid.assetCalls, 0);
  const post = await onRequest(context(`/shop/item/${id}`, 'POST'), fetchProduct);
  assert.equal(post.status, 405);
  assert.equal(productCalls, 0);
});
