import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { readShopSitemapParts, splitShopSitemap, updateCrawlerSitemapIndex, writeShopSitemaps } from "../scripts/shop-nobi-sitemap-files.js";

const header = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n';
const entry = n => `<url><loc>https://nobi.ai/shop/s/item-${n}</loc><lastmod>2026-12-15</lastmod><image:image><image:loc>https://example.com/é-${n}?a=1&amp;b=2</image:loc></image:image></url>`;
const xml = entries => header + entries.join("\n") + '\n</urlset>\n';
const crawler = '<?xml version="1.0"?><sitemapindex><sitemap><loc>https://nobi.ai/sitemap-pages.xml</loc></sitemap><sitemap><loc>https://nobi.ai/sitemap-shop.xml</loc><lastmod>2026-12-15</lastmod></sitemap></sitemapindex>';

test("small sitemaps retain the existing URL, bytes, and flat crawler index", () => {
  const source = xml([entry(1)]);
  const result = splitShopSitemap(source);
  assert.deepEqual([...result.files], [["sitemap-shop.xml", source]]);
  assert.equal(readShopSitemapParts(source), null);
  assert.equal((updateCrawlerSitemapIndex(crawler, result.parts).match(/<sitemap>/g) ?? []).length, 2);
});

test("byte-bounded parts preserve every URL, lastmod, escaped image, and namespace exactly once", () => {
  const entries = Array.from({ length: 30 }, (_, n) => entry(n));
  const result = splitShopSitemap(xml(entries), 700);
  assert.ok(result.parts.length > 1);
  assert.deepEqual(readShopSitemapParts(result.files.get("sitemap-shop.xml")), result.parts);
  const actual = [];
  for (const part of result.parts) {
    const body = result.files.get(part);
    assert.ok(Buffer.byteLength(body) <= 700);
    assert.ok(body.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'));
    actual.push(...body.match(/<url>[\s\S]*?<\/url>/g));
  }
  assert.deepEqual(actual, entries);
  const index = updateCrawlerSitemapIndex(crawler, result.parts);
  assert.ok(index.includes("https://nobi.ai/sitemap-pages.xml"));
  assert.ok(!index.includes("https://nobi.ai/sitemap-shop.xml"), "no nested sitemap index");
  for (const part of result.parts) assert.ok(index.includes(`https://nobi.ai/${part}`));
  assert.equal((index.match(/<sitemap>/g) ?? []).length, result.parts.length + 1);
});

test("large real-size output stays below the hosting limit without dropping entries", () => {
  const longEntry = entry(0).replace("https://example.com/", "https://example.com/" + "x".repeat(10000));
  const source = xml(Array.from({ length: 2800 }, () => longEntry));
  assert.ok(Buffer.byteLength(source) > 25 * 1024 * 1024);
  const result = splitShopSitemap(source);
  assert.equal(result.parts.length, 3);
  assert.equal(result.parts.reduce((sum, name) => sum + (result.files.get(name).match(/<url>/g) ?? []).length, 0), 2800);
  for (const body of result.files.values()) assert.ok(Buffer.byteLength(body) <= 10 * 1024 * 1024);
});

test("a single oversize entry fails explicitly instead of truncating products or images", () => {
  assert.throws(() => splitShopSitemap(xml([entry(1)]), 200), /entry exceeds/);
});

test("invalid and remote index targets cannot redirect the live comparison outside local sitemap parts", () => {
  for (const target of ["https://other.test/sitemap-shop-1.xml", "https://nobi.ai/secret", "https://nobi.ai/sitemap-shop.xml", "https://nobi.ai/sitemap-shop-1.xml?x=1"]) {
    assert.throws(() => readShopSitemapParts(`<sitemapindex><sitemap><loc>${target}</loc></sitemap></sitemapindex>`), /Invalid/);
  }
  assert.throws(() => readShopSitemapParts("<sitemapindex></sitemapindex>"), /Empty/);
});

test("rebuilds clean only obsolete generated part files and restore the single-file index", () => {
  const folder = mkdtempSync(join(tmpdir(), "shop-sitemaps-"));
  try {
    writeFileSync(join(folder, "sitemap.xml"), crawler);
    writeFileSync(join(folder, "sitemap-shop-1.xml"), "old");
    writeFileSync(join(folder, "sitemap-unrelated.xml"), "keep");
    writeShopSitemaps(folder, xml([entry(1)]));
    assert.ok(!existsSync(join(folder, "sitemap-shop-1.xml")));
    assert.equal(readFileSync(join(folder, "sitemap-unrelated.xml"), "utf8"), "keep");
    assert.ok(readFileSync(join(folder, "sitemap.xml"), "utf8").includes("https://nobi.ai/sitemap-shop.xml"));
  } finally { rmSync(folder, { recursive: true, force: true }); }
});
