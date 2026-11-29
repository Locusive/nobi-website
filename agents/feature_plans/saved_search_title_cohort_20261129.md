# Saved-search title cohort, prepared 2026-11-29 UTC

This is an acquisition test on existing Google Web impressions, separate from the live Brave Goggle experiment. No production title changed until this branch is released and verified.

## Frozen assignment and factual gate

The 2026-11-27 public-sitemap cohort contains 5,436 lowercase URL-safe slugs of at most 24 characters: 2,725 treatment and 2,711 control. The checked-in CSV freezes membership. New slugs and the other 1,519 current pages are outside the test. A treatment title is written only for a generic page with valid positive prices in the same currency at two distinct named stores. Authored titles and descriptions, product data, canonical URLs, and links remain unchanged. The control keeps the existing catalog-derived title.

The 2026-11-29 01:07:36 UTC API export contained 6,955 normalized pages. Local prerender changed 2,284 treatment titles and wrote their exact slugs to the ignored `generated/serp-title-changed-20261129.json`. This count is a local build receipt, not proof of a production launch. Rendered examples:

| Cohort | Slug | Local title |
| --- | --- | --- |
| Treatment | `handbags` | `Compare Prices for Handbags Across Stores` |
| Treatment | `golf-polo` | `Compare Prices for Golf Polo Shirts Across Stores` |
| Control | `a-line-skirts` | `A-Line Skirts: Compare Listings & Prices` |
| Control | `acetate-eyeglasses` | `Acetate Eyeglasses: Compare Listings & Prices` |

All four live public titles still used the old generic copy before release. The historical October 20-November 16 Search Console baseline for `/shop/s/` was 149,564 Google Web impressions and 168 clicks, about 0.11% CTR. It is a whole-path baseline, not a cohort result.

## Release and readout

Before release: confirm a fresh complete `/v1/shop/pages` export with the checked-in preflight; run local fixture tests and prerender; use normal reviewed release. Do not trigger GitHub CI. After release: record deployment ID/time, verify treatment and control HTML at their canonical URLs, and freeze the exact changed-slug manifest from that build.

Compare 14 complete UTC days before and after release by frozen cohort using Search Console Google Web page impressions and clicks. Report clicks per 1,000 impressions and the difference in changes between treatment and control. Separately count Google-referrer visits, visitor-entered result-backed searches, and nonoperator store click-outs. Google may rewrite titles and crawl pages at different times; inspect a small search-result sample. Do not count impressions or page opens as shopper searches. Extend to 28 days before claiming a small lift; a directional continuation gate is at least 0.10 extra clicks per 1,000 impressions over control without a drop in qualified site actions.
