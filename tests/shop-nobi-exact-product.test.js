import assert from 'node:assert/strict';
import test from 'node:test';
import { canonicalVariantId, exactProductApiUrl, exactProductPath, readExactProductCard, recordExactPlacementRetailerClick } from '../src/utils/shopNobiExactProduct.js';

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
  recordExactPlacementRetailerClick(campaignVariant, browser);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].event.name, 'Shop Nobi Friendica Bikepacking Retailer Click');
  assert.deepEqual(calls[0].event.details, {
    variantId: campaignVariant, pageUrl: location.href, referrer: 'https://friendica.world/',
    utm_source: 'friendica', utm_medium: 'native_topic', utm_campaign: 'bikepacking_bar_bag_fit_20261210',
  });
  recordExactPlacementRetailerClick(id, browser);
  recordExactPlacementRetailerClick(campaignVariant, { ...browser, location: new URL(location.pathname, location.origin) });
  recordExactPlacementRetailerClick(campaignVariant, { ...browser, navigator: { ...browser.navigator, webdriver: true } });
  assert.equal(calls.length, 1);
});

test('records a Threads venue retailer click only for the exact item and campaign', () => {
  const variantId = '9da53083-b072-4387-929e-3872f18be538';
  const location = new URL(`https://nobi.ai/shop/item/${variantId}`);
  location.search = 'utm_source=threads&utm_medium=place_feed&utm_campaign=metlife_clear_bag_20261210';
  const calls = [];
  const browser = {
    location,
    document: { referrer: 'https://www.threads.com/' },
    localStorage: { getItem() { return null; } },
    navigator: { userAgent: 'Mozilla/5.0 Firefox/146.0', sendBeacon(_, body) {
      calls.push(JSON.parse(body));
      return true;
    } },
  };
  recordExactPlacementRetailerClick(id, browser);
  const otherCampaign = new URL(location);
  otherCampaign.searchParams.set('utm_campaign', 'another_campaign');
  recordExactPlacementRetailerClick(variantId, { ...browser, location: otherCampaign });
  assert.equal(calls.length, 0);
  recordExactPlacementRetailerClick(variantId, browser);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].name, 'Shop Nobi Threads MetLife Retailer Click');
  assert.equal(calls[0].details.variantId, variantId);
  assert.equal(calls[0].details.utm_medium, 'place_feed');
});

test('attributes a woodworking file retailer click only to its exact campaign and variant', () => {
  const variantId = 'deaacae1-b01d-45be-b77b-9394a6405310';
  const location = new URL(`https://nobi.ai/shop/item/${variantId}`);
  location.search = 'utm_source=facebook&utm_medium=public_group_file&utm_campaign=desk_grommet_facebook_resource_20261211';
  const eventList = [];
  const browser = {
    location,
    document: { referrer: 'https://www.facebook.com/' },
    localStorage: { getItem() { return null; } },
    navigator: { userAgent: 'Mozilla/5.0 Firefox/146.0', sendBeacon(url, body) {
      eventList.push(JSON.parse(body));
      return true;
    } },
  };
  const operatorLocation = new URL(location);
  operatorLocation.searchParams.set('nobi_operator_check', '1');
  const otherCampaignLocation = new URL(location);
  otherCampaignLocation.searchParams.set('utm_campaign', 'hometalk_desk_grommet_gauge_20261211');
  recordExactPlacementRetailerClick(id, browser);
  recordExactPlacementRetailerClick(variantId, { ...browser, location: operatorLocation });
  recordExactPlacementRetailerClick(variantId, { ...browser, location: otherCampaignLocation });
  assert.equal(eventList.length, 0);
  recordExactPlacementRetailerClick(variantId, browser);
  assert.equal(eventList.length, 1);
  assert.equal(eventList[0].name, 'Shop Nobi Facebook Woodworking Files Retailer Click');
  assert.equal(eventList[0].details.variantId, variantId);
  assert.equal(eventList[0].details.utm_medium, 'public_group_file');
});
