import assert from 'node:assert/strict';
import test from 'node:test';
import { buildPriceRecheckCalendar, downloadPriceRecheck, PriceRecheckVariantId } from '../src/utils/shopNobiCalendarReminder.js';

test('builds one local calendar event with the tagged exact-product URL', () => {
  const now = new Date(2026, 11, 31, 23, 30);
  const calendar = buildPriceRecheckCalendar(now);
  assert.ok(calendar.split('\r\n').every(line => !line.includes('\n') && line.length <= 75));
  const lines = calendar.replaceAll('\r\n ', '').split('\r\n');
  assert.ok(lines.includes('DTSTART:20270101T180000'));
  assert.ok(lines.includes(`DTSTAMP:${now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')}`));
  assert.ok(lines.some(line => line.startsWith('DESCRIPTION:') && line.includes('\\nhttps://nobi.ai/')));
  assert.ok(!lines.some(line => /^(ATTENDEE|ORGANIZER|METHOD|VALARM):/.test(line)));

  const target = new URL(lines.find(line => line.startsWith('URL:')).slice(4));
  assert.equal(target.pathname, `/shop/item/${PriceRecheckVariantId}`);
  assert.equal(target.searchParams.get('utm_campaign'), 'dec06_calendar_price_recheck');
});

test('downloads an ICS file on demand and releases the temporary URL', () => {
  let clicked = false;
  let removed = false;
  let revoked = false;
  const link = {
    click() { clicked = true; },
    remove() { removed = true; },
  };
  const browser = {
    Blob,
    URL: {
      createObjectURL(file) {
        assert.equal(file.type, 'text/calendar;charset=utf-8');
        return 'blob:calendar';
      },
      revokeObjectURL(url) {
        assert.equal(url, 'blob:calendar');
        revoked = true;
      },
    },
    document: {
      createElement(name) { assert.equal(name, 'a'); return link; },
      body: { appendChild(element) { assert.equal(element, link); } },
    },
    location: { hostname: 'localhost' },
    setTimeout(callback, delay) {
      assert.equal(delay, 60_000);
      callback();
    },
  };

  downloadPriceRecheck(browser);

  assert.equal(link.href, 'blob:calendar');
  assert.equal(link.download, 'shop-nobi-price-recheck.ics');
  assert.ok(clicked && removed && revoked);
});
