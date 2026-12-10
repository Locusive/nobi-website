import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildPriceRecheckCalendar, downloadPriceRecheck, isPriceRecheckReturn, PriceRecheckVariantId,
  recordPriceRecheckRetailerClick,
} from '../src/utils/shopNobiCalendarReminder.js';
import { makeBrowser } from './fixtures/shop-nobi-click-browser.js';

test('a calendar reminder keeps the exact item and campaign without invitations or alarms', () => {
  const text = buildPriceRecheckCalendar(new Date(2026, 11, 31, 23, 59));
  assert.match(text, /DTSTART:20270101T180000\r\n/);
  assert.match(text, /DURATION:PT5M\r\n/);
  assert.match(text, /TRANSP:TRANSPARENT\r\n/);
  assert.doesNotMatch(text, /ORGANIZER|ATTENDEE|VALARM|METHOD:REQUEST/);
  assert.equal(text.replaceAll('\r\n', '').includes('\n'), false);
  for (const line of text.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75);
  const unfolded = text.replaceAll('\r\n ', '');
  const item = new URL(unfolded.match(/^URL:(.+)$/m)[1].trim());
  assert.equal(item.origin, 'https://nobi.ai');
  assert.equal(item.pathname, `/shop/item/${PriceRecheckVariantId}`);
  assert.equal(item.searchParams.get('utm_campaign'), 'dec06_calendar_price_recheck');
});

test('tomorrow means the next local calendar day across daylight-saving changes', () => {
  for (const [year, month, day, expected] of [
    [2026, 2, 7, '20260308'], [2026, 9, 31, '20261101'],
  ]) {
    assert.match(buildPriceRecheckCalendar(new Date(year, month, day, 23, 45)),
      new RegExp(`DTSTART:${expected}T180000\\r\\n`));
  }
});

test('only the exact variant and all three calendar tags identify a return', () => {
  const text = buildPriceRecheckCalendar().replaceAll('\r\n ', '');
  const item = new URL(text.match(/^URL:(.+)$/m)[1].trim());
  assert.ok(isPriceRecheckReturn(PriceRecheckVariantId, item.searchParams));
  assert.equal(isPriceRecheckReturn(null, item.searchParams), false);
  const browser = makeBrowser({ pageUrl: item.href });
  recordPriceRecheckRetailerClick(browser);
  assert.equal(browser.beacons[0].event.name, 'Shop Nobi Price Recheck Retailer Click');
  assert.equal(browser.beacons[0].event.details.variantId, PriceRecheckVariantId);
  item.searchParams.delete('utm_medium');
  assert.equal(isPriceRecheckReturn(PriceRecheckVariantId, item.searchParams), false);
});

test('only an explicit download creates the local file and records interest, not an import', async () => {
  const browser = makeBrowser({ pageUrl: `https://nobi.ai/shop/item/${PriceRecheckVariantId}` });
  let saved, clicked = 0, removed = 0, cleanup;
  browser.Blob = Blob;
  browser.URL = { createObjectURL(blob) { saved = blob; return 'blob:local-calendar'; },
    revokeObjectURL(url) { assert.equal(url, 'blob:local-calendar'); } };
  browser.document.body = { appendChild() {} };
  browser.document.createElement = () => ({ click() { clicked++; }, remove() { removed++; } });
  browser.setTimeout = (callback) => { cleanup = callback; };
  assert.equal(clicked, 0);
  downloadPriceRecheck(browser);
  assert.equal(clicked, 1);
  assert.equal(removed, 1);
  assert.equal(saved.type, 'text/calendar;charset=utf-8');
  assert.match(await saved.text(), /BEGIN:VCALENDAR/);
  assert.equal(browser.beacons.length, 1);
  assert.equal(browser.beacons[0].event.name, 'Shop Nobi Price Recheck Download');
  assert.equal(browser.beacons[0].event.details.variantId, PriceRecheckVariantId);
  cleanup();
});
