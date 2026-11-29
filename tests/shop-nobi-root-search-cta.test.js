import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makeBrowser } from './fixtures/shop-nobi-click-browser.js';
import { focusRootSearch, rootSearchVariant, RootSearchExperimentId, watchRootSearch } from '../src/utils/shopNobiRootSearchCta.js';

function eventBrowser() {
  const browser = makeBrowser();
  const storage = new Map();
  browser.localStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  };
  const events = new EventTarget();
  for (const method of ['addEventListener', 'removeEventListener', 'dispatchEvent']) browser[method] = events[method].bind(events);
  return browser;
}

test('a visitor keeps one cohort and both cohorts share exposure and backend outcome measurement', () => {
  const browser = eventBrowser();
  const variant = rootSearchVariant(browser);
  assert.equal(rootSearchVariant(browser), variant);
  const stop = watchRootSearch(variant, browser);
  stop();
  const restartStop = watchRootSearch(variant, browser);
  for (const event of ['Send Message', 'Displayed Product Collection', 'Click On Search Result']) {
    browser.dispatchEvent(new CustomEvent('nobi-analytics', { detail: {
      event, source: 'nobi', timestamp: '2026-11-29T00:00:00Z',
      data: { entryPoint: 'AI Search Bar', conversationId: 'real-search' },
    } }));
  }
  restartStop();
  assert.deepEqual(browser.beacons.map(({ event }) => event.name), [
    'Shop Nobi Root Search Exposure',
    ...Array(3).fill('Shop Nobi Root Search Outcome'),
  ]);
  const details = browser.beacons.map(({ event }) => event.details);
  assert.ok(details.every(detail => detail.experimentId === RootSearchExperimentId
    && detail.experimentVariant === variant && detail.landingVisitId === details[0].landingVisitId));
  assert.deepEqual(details.slice(1).map(detail => detail.outcome), ['typed-search', 'results-shown', 'product-click']);
});

test('CTA focuses the real input and never starts a search or changes the URL', () => {
  const browser = eventBrowser();
  const before = browser.location.href;
  let focused = 0;
  browser.document.querySelector = () => ({ focus: () => focused++, scrollIntoView: () => {} });
  focusRootSearch({ preventDefault: () => {} }, 'nudge', browser);
  assert.equal(focused, 1);
  assert.equal(browser.location.href, before);
  assert.deepEqual(browser.beacons.map(({ event }) => event.name), ['Shop Nobi Root Search CTA Click']);
});
