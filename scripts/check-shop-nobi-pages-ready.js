// Gate the scheduled Pages deploy hook on a complete, current API listing.
// This is a read-only full response check; prerender-shop repeats the same check during its build.
import { fetchSearchPagesData, readApiBaseUrl } from "./shop-nobi-search-pages-api.js";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export async function checkShopNobiPagesReady(apiBaseUrl = readApiBaseUrl(process.env), timing) {
  const { generatedAt, pages } = await fetchSearchPagesData(apiBaseUrl, timing);
  if (pages.length === 0) {
    throw new Error("Shop Nobi API listing has no eligible pages; deploy hook will not run.");
  }
  return { generatedAt, pageCount: pages.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const result = await checkShopNobiPagesReady();
    console.log(`Shop Nobi listing ready: ${result.pageCount} eligible pages, generatedAt ${result.generatedAt}.`);
  } catch (error) {
    console.error(`Shop Nobi listing preflight failed: ${error.message}`);
    process.exitCode = 1;
  }
}
