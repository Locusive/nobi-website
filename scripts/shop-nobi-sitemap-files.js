// Keep every generated URL and image while staying below Pages' 25 MiB per-asset limit.
import { existsSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ShopSitemapFile = "sitemap-shop.xml";
export const ShopSitemapMaxBytes = 10 * 1024 * 1024;
const PartPattern = /^sitemap-shop-[1-9]\d*\.xml$/;
const BaseUrl = "https://nobi.ai";

/** Returns null for a URL sitemap, or validated local part names for a Shop sitemap index. */
export function readShopSitemapParts(xml) {
  if (!/<sitemapindex\b/.test(xml)) return null;
  const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  if (!locations.length) throw new Error("Empty Shop sitemap index");
  return locations.map(location => {
    const url = new URL(location);
    const filename = url.pathname.slice(1);
    if (url.origin !== BaseUrl || url.search || url.hash || !PartPattern.test(filename)) {
      throw new Error("Invalid Shop sitemap part");
    }
    return filename;
  });
}

/** Splits only between complete URL entries, counting actual UTF-8 bytes and preserving image metadata. */
export function splitShopSitemap(xml, maxBytes = ShopSitemapMaxBytes) {
  const match = xml.match(/^([\s\S]*?<urlset\b[^>]*>\s*)([\s\S]*?)(\s*<\/urlset>\s*)$/);
  if (!match) throw new Error("Invalid Shop URL sitemap");
  const [, header, body, footer] = match;
  const entries = body.match(/<url>[\s\S]*?<\/url>/g) ?? [];
  if (body.replace(/<url>[\s\S]*?<\/url>/g, "").trim()) throw new Error("Unexpected Shop sitemap content");
  const envelopeBytes = Buffer.byteLength(header + footer);
  if (!Number.isSafeInteger(maxBytes) || maxBytes <= envelopeBytes) throw new Error("Invalid sitemap byte limit");
  if (Buffer.byteLength(xml) <= maxBytes && entries.length <= 50000) {
    return { files: new Map([[ShopSitemapFile, xml]]), parts: [ShopSitemapFile] };
  }
  const chunks = [];
  let chunk = [], bytes = envelopeBytes;
  for (const entry of entries) {
    const size = Buffer.byteLength(entry) + 1;
    if (envelopeBytes + size > maxBytes) throw new Error("One Shop sitemap entry exceeds the file limit");
    if (bytes + size > maxBytes || chunk.length === 50000) {
      chunks.push(header + chunk.join("\n") + footer);
      chunk = []; bytes = envelopeBytes;
    }
    chunk.push(entry); bytes += size;
  }
  if (chunk.length) chunks.push(header + chunk.join("\n") + footer);
  const files = new Map(chunks.map((content, index) => [`sitemap-shop-${index + 1}.xml`, content]));
  const parts = [...files.keys()];
  files.set(ShopSitemapFile, `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${parts.map(filename => `  <sitemap><loc>${BaseUrl}/${filename}</loc></sitemap>`).join("\n")}\n</sitemapindex>\n`);
  return { files, parts };
}

/** The crawler index lists URL sitemaps directly; sitemap indexes cannot contain another index. */
export function updateCrawlerSitemapIndex(xml, parts) {
  let replaced = false;
  const output = xml.replace(/<sitemap>\s*<loc>https:\/\/nobi\.ai\/sitemap-shop(?:-\d+)?\.xml<\/loc>[\s\S]*?<\/sitemap>/g, block => {
    if (replaced) return "";
    replaced = true;
    const lastmod = block.match(/<lastmod>[^<]*<\/lastmod>/)?.[0] ?? "";
    return parts.map(filename => `<sitemap><loc>${BaseUrl}/${filename}</loc>${lastmod}</sitemap>`).join("\n  ");
  });
  if (!replaced) throw new Error("Crawler index is missing the Shop sitemap");
  return output;
}

/** Writes this build's sitemap set and removes obsolete generated parts after a shrink or rebuild. */
export function writeShopSitemaps(distDir, xml) {
  const { files, parts } = splitShopSitemap(xml);
  const indexPath = join(distDir, "sitemap.xml");
  const index = existsSync(indexPath) ? updateCrawlerSitemapIndex(readFileSync(indexPath, "utf8"), parts) : null;
  for (const filename of readdirSync(distDir)) {
    if (PartPattern.test(filename) && !files.has(filename)) unlinkSync(join(distDir, filename));
  }
  for (const [filename, content] of files) writeFileSync(join(distDir, filename), content);
  if (index !== null) writeFileSync(indexPath, index);
  console.log(`prerender-shop: wrote ${parts.length} Shop sitemap file(s), each at most ${ShopSitemapMaxBytes} bytes.`);
}
