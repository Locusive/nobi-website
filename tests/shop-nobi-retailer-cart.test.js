import assert from 'node:assert/strict';
import test from 'node:test';
import { isRetailerCartArrival, matchRetailerCart, recordRetailerCartEvent, readRetailerCart, readRetailerCartCatalog, retailerCartItemPath, verifyRetailerCartItems } from '../src/utils/shopNobiRetailerCart.js';

const id = 'c891187c-e10c-42d1-b0f4-23a48f094a94';
const variant = '48144681074995';
const url = `https://www.seattlecoffeegear.com/products/melitta-basket-coffee-filters?variant=${variant}`;
const offer = { productVariantId: id, url, name: 'Coffee filters', price: 3.99, currency: 'USD', isInStock: true };
const candidate = { id, retailerVariant: variant, quantity: 2 };
const exactCard = { name: 'Coffee filters', store: 'Seattle Coffee Gear', price: 4.09, currency: 'USD', inStock: true,
  url: 'https://api.nobi.ai/v1/shop/go/example' };

test('reads only exact supported permalink lines and ignores private query values', () => {
  assert.deepEqual(readRetailerCart(`https://www.seattlecoffeegear.com/cart/${variant}:1,${variant}:2?checkout[email]=example%40example.com`), [
    { variant, quantity: 3 },
  ]);
  for (const input of [
    `https://www.seattlecoffeegear.com.other.example/cart/${variant}:1`,
    `https://www.seattlecoffeegear.com@other.example/cart/${variant}:1`,
    `https://seattlecoffeegear.com:8443/cart/${variant}:1`,
    `https://seattlecoffeegear.com/cart/${variant}:0`,
    `https://seattlecoffeegear.com/cart/${variant}:9999999999999999999`,
    'https://seattlecoffeegear.com/cart?checkout%5Bemail%5D=example%40example.com',
  ]) assert.equal(readRetailerCart(input), null, input);
});

test('matches only unambiguous, listed and available exact retailer variants', () => {
  const lines = [{ variant, quantity: 2 }, { variant: '1234', quantity: 1 }];
  assert.deepEqual(matchRetailerCart(lines, [[offer, { ...offer, url: url.replace('www.seattlecoffeegear.com','other.example') }]]), [candidate]);
  assert.deepEqual(matchRetailerCart(lines, [[{ ...offer, isInStock: false }]]), []);
  assert.deepEqual(matchRetailerCart(lines, [[offer, { ...offer, productVariantId: 'd37e1105-b9de-4be3-8781-3a2b90c86cbf' }]]), []);
});

test('verifies current exact card and never fetches a retailer cart URL', async () => {
  const requested = [];
  const result = await verifyRetailerCartItems([candidate], async (requestedUrl, options) => {
    requested.push(requestedUrl);
    assert.equal(options.credentials, 'omit');
    return { ok: true, json: async () => ({ variantId: id, product: exactCard, destinationUrl: url }) };
  });
  assert.deepEqual(requested, [`https://api.nobi.ai/v1/shop/products/${id}`]);
  assert.deepEqual(result, { items: [{ id, name: 'Coffee filters', price: 4.09, quantity: 2 }], incomplete: false });
  for (const payload of [{ product: { ...exactCard, inStock: false }, destinationUrl: url },
    { product: exactCard, destinationUrl: url.replace(variant, '123') }]) {
    const result = await verifyRetailerCartItems([candidate], async () => ({ ok: true, json: async () => ({ variantId: id, ...payload }) }));
    assert.deepEqual(result, { items: [], incomplete: false });
  }
});

test('keeps partial catalog results and isolates exact campaign tags', async () => {
  const result = await readRetailerCartCatalog(async url => url.endsWith('ground-coffee')
    ? { ok: false } : { ok: true, json: async () => ({ products: [offer] }) });
  assert.equal(result.incomplete, true);
  assert.equal(result.catalog.length, 3);
  const tagged = new URL(retailerCartItemPath(id), 'https://nobi.ai');
  assert.equal(isRetailerCartArrival(tagged.searchParams), true);
  tagged.searchParams.append('utm_source', 'other');
  assert.equal(isRetailerCartArrival(tagged.searchParams), false);
});


test('does not send a retailer referrer containing private query values', () => {
  const events = [];
  const browser = {
    location: new URL('https://nobi.ai/tools/cart-lookup'),
    document: { referrer: `https://www.seattlecoffeegear.com/cart/${variant}:1?checkout[email]=example%40example.com` },
    navigator: { userAgent: 'Mozilla/5.0', sendBeacon: (_, data) => { events.push(JSON.parse(data)); return true; } },
  };
  recordRetailerCartEvent('Shop Nobi Retailer Cart Entry From External Referrer', undefined, browser);
  assert.deepEqual(events, [{ name: 'Shop Nobi Retailer Cart Entry From External Referrer', source: 'assistant',
    details: { pageUrl: 'https://nobi.ai/tools/cart-lookup' } }]);
});
