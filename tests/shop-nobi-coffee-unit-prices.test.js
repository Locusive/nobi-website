import assert from 'node:assert/strict';
import test from 'node:test';
import { coffeeUnitPriceRows, coffeeUnitPriceSharePath, isCoffeeUnitPriceArrival } from '../src/utils/shopNobiCoffeeUnitPrices.js';

const caseOffer = {
  url: 'https://seattlecoffeegear.com/products/lavazza-il-filtro-classico-filter-coffee-ground-2-5-oz-18ct?variant=47157330739507',
  price: 31.49,
  currency: 'USD',
  isInStock: true,
};
const bagOffer = {
  url: 'https://dibruno.com/products/wild-tiger-organic-coffee-12-ounce-bag?variant=55647791939752',
  price: 19.99,
  currency: 'USD',
  isInStock: true,
};

test('compares the entire 18-pouch case rather than one pouch', () => {
  const rows = coffeeUnitPriceRows([bagOffer, caseOffer]);
  assert.deepEqual(rows.map(({ product }) => product), [caseOffer, bagOffer]);
  assert.equal(rows[0].pricePerOunce.toFixed(2), '0.70');
  assert.equal(rows[1].pricePerOunce.toFixed(2), '1.67');
});

test('accepts only listed, available US offers with matching pack identities', () => {
  const rows = coffeeUnitPriceRows([
    { ...caseOffer, url: caseOffer.url.replace('47157330739507', '1') },
    { ...caseOffer, isInStock: false },
    { ...caseOffer, currency: 'CAD' },
    { ...caseOffer, price: Infinity },
    bagOffer,
  ]);
  assert.deepEqual(rows.map(({ product }) => product), [bagOffer]);
});

test('links back to the comparison and rejects incomplete or conflicting attribution', () => {
  const shared = new URL(coffeeUnitPriceSharePath(), 'https://nobi.ai');
  assert.equal(shared.pathname, '/shop/s/ground-coffee');
  assert.equal(shared.hash, '#coffee-price-per-ounce');
  assert.equal(isCoffeeUnitPriceArrival(shared.search), true);
  shared.searchParams.append('utm_source', 'unrelated');
  assert.equal(isCoffeeUnitPriceArrival(shared.search), false);
  shared.searchParams.delete('utm_source');
  assert.equal(isCoffeeUnitPriceArrival(shared.search), false);
});
