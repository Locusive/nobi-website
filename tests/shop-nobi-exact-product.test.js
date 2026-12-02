import assert from 'node:assert/strict';
import test from 'node:test';
import { canonicalVariantId, exactProductApiUrl, exactProductPath, readExactProductCard } from '../src/utils/shopNobiExactProduct.js';

const id = '95bf918d-a549-4cdd-ab7d-5e0ab118521d';
const card = { variantId: id, product: { name: "Printworks Recipe Book Today's Special", store: 'Saint Bernard', price: 50,
  currency: 'USD', inStock: true, url: 'https://api.nobi.ai/v1/shop/go/signed', paidLink: false } };

test('builds only a canonical exact product link and a model-free GET', () => {
  assert.equal(exactProductPath(id), `/shop/item/${id}`);
  assert.equal(exactProductApiUrl(id), `https://api.nobi.ai/v1/shop/products/${id}`);
  assert.equal(exactProductApiUrl('red-books'), null);
});

test('rejects stale, mismatched or non-Nobi click targets', () => {
  assert.equal(readExactProductCard(card, id)?.name, card.product.name);
  assert.equal(readExactProductCard({ ...card, variantId: crypto.randomUUID() }, id), null);
  assert.equal(readExactProductCard({ ...card, product: { ...card.product, inStock: false } }, id), null);
  assert.equal(readExactProductCard({ ...card, product: { ...card.product, url: 'https://elsewhere.example/buy' } }, id), null);
});

test('resolves the Base62 variant IDs returned by Shop Nobi search without starting another search', () => {
  const shortId = '72Fn3NNUdPSCoM8X2S7Y7i';
  const uuid = 'e7315f91-740b-4be0-8902-8d05ede244ee';
  assert.equal(canonicalVariantId(shortId), uuid);
  assert.equal(exactProductPath(shortId), `/shop/item/${shortId}`);
  assert.equal(exactProductApiUrl(shortId), `https://api.nobi.ai/v1/shop/products/${uuid}`);
  assert.equal(readExactProductCard({ ...card, variantId: uuid }, shortId)?.name, card.product.name);
  assert.equal(canonicalVariantId('zzzzzzzzzzzzzzzzzzzzzz'), null);
  assert.equal(canonicalVariantId('not-a-variant-id'), null);
});
