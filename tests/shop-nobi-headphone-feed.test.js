import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { onRequest } from '../functions/feeds/noise-cancelling-headphones.js';
import { HeadphoneFeedPath, HeadphoneFeedVariants, headphoneFeedItemPath, isHeadphoneFeedArrival } from '../src/utils/shopNobiHeadphoneFeed.js';

const [firstId, secondId] = HeadphoneFeedVariants;
const catalog = id => ({ variantId: id, product: { name: 'Headphones & <case>', store: 'Shop & Gear', inStock: true, currency: 'USD', price: 129.95 } });
const context = (method = 'GET', query = '') => ({ request: new Request(`https://preview.nobi-website.pages.dev${HeadphoneFeedPath}${query}`, { method }) });
const read = (ctx = context(), provider = catalog) => onRequest(ctx, async url => {
  const id = new URL(url).pathname.split('/').at(-1);
  assert.equal(url, `https://api.nobi.ai/v1/shop/products/${id}`);
  assert.ok(HeadphoneFeedVariants.includes(id));
  return Response.json(provider(id));
});
const guids = xml => [...xml.matchAll(/<guid isPermaLink="false">(.*?)<\/guid>/g)].map(match => match[1]);

test('publishes public RSS with escaped text and the tagged exact item destinations', async () => {
  const response = await read();
  assert.equal(response.status, 200);
  assert.match(response.headers.get('Content-Type'), /^application\/rss\+xml/);
  const body = await response.text();
  assert.ok(body.includes('Headphones &amp; &lt;case&gt;'));
  assert.ok(body.includes('rel="self" type="application/rss+xml"'));
  assert.equal(guids(body).length, 2);
  for (const id of [firstId, secondId]) {
    assert.ok(body.includes(('https://nobi.ai' + headphoneFeedItemPath(id)).replaceAll('&', '&amp;')));
  }
});

test('identifies offer state consistently and distinguishes a changed price and stock', async () => {
  const initial = guids(await (await read()).text());
  assert.deepEqual(guids(await (await read()).text()), initial);
  const changed = await (await read(context(), id => {
    const payload = catalog(id);
    if (id === firstId) payload.product.price = 99;
    else payload.product.inStock = false;
    return payload;
  })).text();
  assert.notDeepEqual(guids(changed), initial);
  assert.ok(changed.includes(':available-99.00'));
  assert.ok(changed.includes(':unavailable'));
});

test('handles failed or mismatching catalog data and refuses non-read methods', async () => {
  const partial = await read(context(), id => id === firstId ? catalog(id) : { variantId: firstId });
  assert.equal(guids(await partial.text()).length, 1);
  assert.equal(partial.headers.get('Cache-Control'), 'public, max-age=60');
  const missing = await onRequest(context(), async () => new Response('unavailable', { status: 500 }));
  assert.equal(missing.status, 503);
  assert.equal(missing.headers.get('Cache-Control'), 'no-store');
  assert.equal(await (await read(context('HEAD'))).text(), '');
  assert.equal((await read(context('POST'))).status, 405);
});

test('uses a single cache key per deployment origin regardless of reader query strings', async () => {
  const ctx = context('GET', '?reader=other');
  const keys = [];
  const pending = [];
  ctx.waitUntil = promise => pending.push(promise);
  const cache = { match: async key => { keys.push(key); }, put: async key => { keys.push(key); } };
  await onRequest(ctx, async url => Response.json(catalog(new URL(url).pathname.split('/').at(-1))), cache);
  await Promise.all(pending);
  const exact = `https://preview.nobi-website.pages.dev${HeadphoneFeedPath}`;
  assert.deepEqual(keys, [exact, exact]);
});

test('attributes only the exact tagged feed product pages', () => {
  const tags = new URL(headphoneFeedItemPath(firstId), 'https://nobi.ai').searchParams;
  assert.equal(isHeadphoneFeedArrival(firstId, tags), true);
  assert.equal(isHeadphoneFeedArrival('unrelated-product', tags), false);
  tags.append('utm_source','outside');
  assert.equal(isHeadphoneFeedArrival(firstId, tags), false);
});


test('registers the exact RSS route in the Pages Functions allowlist', () => {
  const rules = JSON.parse(readFileSync(new URL('../public/_routes.json', import.meta.url), 'utf8'));
  assert.ok(rules.include.includes(HeadphoneFeedPath));
  assert.ok(!rules.include.includes('/feeds/*'));
});
