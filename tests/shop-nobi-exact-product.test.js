import assert from 'node:assert/strict';
import test from 'node:test';
import { canonicalVariantId, exactProductApiUrl, exactProductPath, readExactProductCard, recordFriendicaBikepackingRetailerClick } from '../src/utils/shopNobiExactProduct.js';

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

test('records tagged exact product retailer clicks separately from search results', () => {
  const campaignVariant = '766fed37-a1e0-41c8-8b01-eb20c18630e0';
  const location = new URL('https://nobi.ai/shop/item/' + campaignVariant
    + '?utm_source=friendica&utm_medium=native_topic&utm_campaign=bikepacking_bar_bag_fit_20261210');
  const calls = [];
  const browser = {
    location,
    document: { referrer: 'https://friendica.world/' },
    localStorage: { getItem() { return null; } },
    navigator: {
      userAgent: 'Mozilla/5.0 Firefox/146.0',
      sendBeacon(url, body) {
        calls.push({ url, event: JSON.parse(body) });
        return true;
      },
    },
  };
  recordFriendicaBikepackingRetailerClick(campaignVariant, browser);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].event.name, 'Shop Nobi Friendica Bikepacking Retailer Click');
  assert.deepEqual(calls[0].event.details, {
    variantId: campaignVariant, pageUrl: location.href, referrer: 'https://friendica.world/',
    utm_source: 'friendica', utm_medium: 'native_topic', utm_campaign: 'bikepacking_bar_bag_fit_20261210',
  });
  recordFriendicaBikepackingRetailerClick(id, browser);
  recordFriendicaBikepackingRetailerClick(campaignVariant, { ...browser, location: new URL(location.pathname, location.origin) });
  recordFriendicaBikepackingRetailerClick(campaignVariant, { ...browser, navigator: { ...browser.navigator, webdriver: true } });
  assert.equal(calls.length, 1);
});
