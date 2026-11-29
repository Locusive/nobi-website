import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const page = new URL('../public/shop-nobi-shortcut/', import.meta.url);
const code = readFileSync(new URL('measure.js', page), 'utf8');
const tags = '?utm_source=threads&utm_medium=organic_social&utm_campaign=ios_share_sheet_beta_20261129';
const prefix = '/shop-nobi-shortcut/measurement/ios_share_sheet_beta_20261129/';

function run(search, fetchResponse = () => Promise.resolve()) {
  const events = [];
  let click;
  runInNewContext(code, {
    URLSearchParams,
    window: { location: { search } },
    document: {
      querySelector(selector) {
        assert.equal(selector, '[data-shortcut-download]');
        return {
          addEventListener(type, listener) {
            assert.equal(type, 'click');
            click = listener;
          },
        };
      },
    },
    fetch(path, options) {
      events.push({ path, options });
      return fetchResponse();
    },
  });
  return { events, click };
}

test('loads the measurement script without replacing or handling navigation for the download', () => {
  const html = readFileSync(new URL('index.html', page), 'utf8');
  assert.match(html, /<script src="\/shop-nobi-shortcut\/measure\.js" referrerpolicy="no-referrer" defer><\/script>/);
  assert.match(html, /href="\.\/Search-Shop-Nobi-v1\.shortcut" download referrerpolicy="no-referrer" data-shortcut-download/);
});

test('records one page load and a separate click with no visit data in the request', () => {
  const { events, click } = run(`${tags}&q=unrelated&extra=sensitive`);
  assert.deepEqual(events.map(({ path }) => path), [`${prefix}page-view.txt`]);
  click({ preventDefault: () => assert.fail('must not block the file download') });
  assert.deepEqual(events.map(({ path }) => path), [
    `${prefix}page-view.txt`,
    `${prefix}download-click.txt`,
  ]);
  for (const { path, options } of events) {
    assert.deepEqual({ ...options }, {
      cache: 'no-store',
      credentials: 'omit',
      keepalive: true,
      referrerPolicy: 'no-referrer',
    });
    assert.ok(existsSync(new URL(path.replace('/shop-nobi-shortcut/', ''), page)));
  }
});

test('separates operator verification traffic from the campaign', () => {
  const { events, click } = run(`${tags}&measurement_test=operator`);
  click();
  assert.deepEqual(events.map(({ path }) => path), [
    `${prefix}operator-page-view.txt`,
    `${prefix}operator-download-click.txt`,
  ]);
});

test('ignores links without the exact campaign and leaves download intact on failure', async () => {
  for (const search of ['', tags.replace('threads', 'direct'), tags.replace('organic_social', 'paid')]) {
    const { events, click } = run(search);
    assert.equal(click, undefined);
    assert.deepEqual(events, []);
  }
  const { click } = run(tags, () => Promise.reject(new Error('network offline')));
  click();
  await Promise.resolve();
});
