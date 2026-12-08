import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";
import { fetchSearchPagesData } from "../scripts/shop-nobi-search-pages-api.js";
import { checkShopNobiPagesReady } from "../scripts/check-shop-nobi-pages-ready.js";

const ApprovedTitle = "Audio Components: Speakers, Headphones & System Add-ons";
const PreviousTitle = "Best Audio Components from Top Stores";

/** Builds a small public page export without changing the product's identity or value. */
function pageExport(ageMinutes, title = ApprovedTitle) {
  return {
    generatedAt: new Date(Date.now() - ageMinutes * 60_000).toISOString(),
    pages: [{ slug: "audio-components", title, products: [{ name: "Speaker", price: 330, url: "https://store.example/speaker" }] }],
    retired: [],
  };
}

/** Serves successive real HTTP responses, retaining the final response for later requests. */
async function startExportServer(exportSequence) {
  const requestPaths = [];
  const server = createServer((request, response) => {
    const responseIndex = Math.min(requestPaths.length, exportSequence.length - 1);
    requestPaths.push(request.url);
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(exportSequence[responseIndex]));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    requestPaths,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

test("take the listing the API answers with, however old, in one read", async () => {
  const hourOldExport = pageExport(60, PreviousTitle);
  const server = await startExportServer([hourOldExport, pageExport(0)]);
  try {
    assert.deepEqual(await fetchSearchPagesData(server.url), hourOldExport);
    assert.deepEqual(server.requestPaths, ["/v1/shop/pages"]);
  } finally {
    await server.close();
  }
});

test("scheduled deploy preflight accepts a current complete listing and rejects an empty one", async () => {
  for (const pages of [pageExport(0).pages, []]) {
    const server = await startExportServer([{ ...pageExport(0), pages }]);
    try {
      if (pages.length) {
        assert.equal((await checkShopNobiPagesReady(server.url)).pageCount, 1);
      } else {
        await assert.rejects(checkShopNobiPagesReady(server.url), /no eligible pages/);
      }
      assert.deepEqual(server.requestPaths, ["/v1/shop/pages"]);
    } finally {
      await server.close();
    }
  }
});

test("one slow API response remains bounded by the shared fetch timeout", async () => {
  const server = createServer((_request, response) => {
    setTimeout(() => {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify(pageExport(0)));
    }, 80);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  try {
    await assert.rejects(fetchSearchPagesData(url, { timeoutMs: 20 }), /abort|timeout/i);
    assert.equal((await fetchSearchPagesData(url, { timeoutMs: 200 })).pages.length, 1);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
