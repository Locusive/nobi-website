import assert from 'node:assert/strict';
import test from 'node:test';
import { giftSplitItems, giftSplitLink, giftSplitPrice, readGiftSplit } from '../src/utils/shopNobiGiftSplit.js';

const item = {
  url: 'https://example.com/products/game?variant=9',
  price: 21.99,
  currency: 'USD',
  isInStock: true,
};

test('splits the full price exactly across participants', () => {
  assert.deepEqual(giftSplitPrice(item.price, 3), { baseCents: 733, extraCentPeople: 0 });
  const result = giftSplitPrice(item.price, 5);
  assert.equal(5 * result.baseCents + result.extraCentPeople, 2199);
  assert.equal(giftSplitPrice(item.price, 13), null);
  assert.equal(giftSplitPrice(NaN, 3), null);
});

test('only current eligible catalog listings can be selected', () => {
  assert.deepEqual(giftSplitItems([
    item, item, { ...item, isInStock: false }, { ...item, currency: 'CAD' },
    { ...item, url: 'https://user@host.invalid' }, { ...item, url: 'javascript:alert(1)' },
  ]), [item]);
});

test('a shared link reuses the exact listing and the current catalog price', () => {
  const url = new URL(giftSplitLink(item, 5), 'https://nobi.ai');
  const refreshed = { ...item, price: 23.99 };
  assert.equal(url.pathname, '/shop/s/board-games');
  assert.equal(url.searchParams.has('price'), false);
  assert.deepEqual(readGiftSplit(url.search, [refreshed]), { item: refreshed, people: 5 });
  assert.deepEqual(readGiftSplit(url.search, []), { item: null, people: 5 });
  url.searchParams.append('people', '8');
  assert.deepEqual(readGiftSplit(url.search, [item]), { item: null, people: null });
  url.searchParams.set('utm_campaign', 'unrelated');
  assert.equal(readGiftSplit(url.search, [item]), null);
});
