# Gift routes v1: first live readout and blocked website test

## Published experiment

- Public page: https://nobi-gift-routes.pages.dev/ (HTTP 200 on the canonical alias).
- Cloudflare Pages direct-upload deployment: `033d53c4` for project `nobi-gift-routes`, from commit `f7ddb29`.
- The three outbound Shop Nobi saved-search routes use `utm_source=gift_routes_tool`, `utm_medium=owned_experiment`, `utm_campaign=gift_routes_v1_20261202`, and route-specific `utm_content`.
- The canonical URL, robots and sitemap are public. IndexNow accepted one crawl submission with HTTP 202. That is neither an indexing confirmation nor traffic.
- The first read of non-excluded Shop Nobi events since 2026-12-03 01:13 UTC found **0 distinct tagged saved-search visits and 0 product-click events**. Recheck with the same BigQuery filter before reporting an outcome. The tool's own page views are not measured by that query.

## Separate main-site test, not published

- PR #652 (`shop-guided-refine-v1`) is an independent saved-search page-cohort test. Its focused local tests (8/8) and Vite build passed. It has no public production exposure or outcome yet.
- The normal Cloudflare preview build could not fetch `https://api.nobi.ai/v1/shop/pages`; it received an HTTP 524. Direct bounded reads of that endpoint also timed out. Cloud Run request logs show five HTTP 500s for the route on revision `nobi-api-11122-yih` from 01:02 to 01:13 UTC, with 5–149-second latencies. Older revisions also had route 500s, so the latest deployment is not an established cause.
- The route reads the page listing, then builds its first JSON response synchronously on cache miss. The response builder checks current catalog identities before publication. There is **no confirmed timed-out SQL statement or causal database query** for this route. Surrounding logs show broader database/typeahead timeouts, but correlation does not justify changing the shared database or API tonight.
- Cloud SQL Query Insights `execution_time` values are **nanoseconds**. The largest inspected `never_filled` hydration query rose only 2.36 seconds aggregate in the 35-minute window; an earlier 2,356-second interpretation was wrong and was retracted. It is not a justified page-route repair target.

Keep PR #652 unmerged until the ordinary preview build succeeds and the public treatment plus exposure/submit events are independently verified. Do not count the live gift-routes page as acquired traffic until tagged arrivals are observed.

## Second live treatment: answer-first coffee guide

- Public page: https://nobi-gift-routes.pages.dev/coffee-gift/ (HTTP 200, public bytes match source).
- Cloudflare Pages direct-upload receipt: `https://26a2ff54.nobi-gift-routes.pages.dev`, source commit `521cc0e`. The existing gift chooser links to the guide, and the sitemap lists both URLs.
- The guide asks four practical questions before showing the same verified coffee-machine search. Its early and after-checklist links use `utm_source=coffee_gift_guide`, `utm_medium=organic_guide`, `utm_campaign=small_kitchen_v1_20261202`, with distinct `utm_content`. The Shop Nobi search returned HTTP 200 before publication.
- IndexNow accepted the exact guide URL with HTTP 200. This is a crawl-submission receipt, not evidence of indexing, search impressions, or shopper visits.
- Initial non-excluded Shop Nobi event read since 2026-12-03 02:25 UTC: **0 distinct tagged saved-search visits; 0 product-click events**. The first result is therefore a live placement with no observed downstream traffic yet, not a successful acquisition claim.

## Third live treatment: backpack fit Web Story

- Public story: https://nobi-gift-routes.pages.dev/backpack-fit-story/ (HTTP 200, bytes match source). This is a distinct decision-story treatment on an organic discovery channel Nobi already uses; it is not a newly opened channel.
- Cloudflare direct-upload receipt: `https://a7197ea5.nobi-gift-routes.pages.dev`, source commit `43b7c34`. The existing gift chooser links to the story; its canonical URL and sitemap entry are public.
- The five original portrait illustrations, 900×1200 poster, and existing Nobi publisher logo are live. The remote AMP validator passed.
- IndexNow accepted the exact story URL with HTTP 200. Search or Discover eligibility and actual appearance are unverified.
- The story's final outlink points to the live Shop Nobi laptop-backpack search with `utm_source=backpack_fit_story`, `utm_medium=organic_story`, `utm_campaign=backpack_fit_v1_20261202`, `utm_content=story_end`.
- Initial non-excluded Shop Nobi event read since 2026-12-03 02:40 UTC: **0 distinct tagged saved-search visits; 0 product-click events**. Story impressions are not measured by that read.

## Threads distribution treatment for backpack story

- The company account published https://www.threads.com/@shopnobiai/post/DgeGPApnEHO . A logged-out HTTP GET returned 200 and contained both the story URL and the direct Shop Nobi link with `utm_source=threads`, `utm_medium=organic_social`, `utm_campaign=backpack_fit_story_threads_v1_20261202`.
- This is a new creative treatment on an existing Threads channel, not a newly opened distribution channel. It is measured separately from the story's `backpack_fit_story` organic tag.
- First non-excluded Shop Nobi event read: **1 tagged Page Viewed event / 1 recorded session ID / 0 product-click events** at 2026-12-03 02:51:08 UTC. The recorded referrer was `http://m.facebook.com` and the URL included `fbclid`. The root agent did not click the tagged Nobi link during post verification; the event could still reflect an external preview or another verification, so shopper identity and engagement remain unproven.

## Joyzy community-wishlist surface test: failed admission

- The anonymous public list https://joyzy.me/wishlists/52ef123b-c7fd-47bb-acdf-8da223b62bce was created once and clearly labeled Shop Nobi. One exact Cross fountain-pen URL carrying `utm_source=joyzy`, `utm_medium=community_wishlist`, and `utm_campaign=writing_gift_shortlist_v1_20261202` was submitted.
- Joyzy imported the 22-character Shop Nobi share ID as the malformed title “Pnxio Ddxd Zsfvq,” stripped the UTM parameters from its outbound link, and did not show the card in the first page of Explore's Most Recent results. This is **not a qualified live acquisition placement**, and no tagged traffic is claimed. Do not resubmit the same item as a workaround without a distinct, reviewed plan.
- The malformed wish remained on the list after its Delete dialog warned that removal was permanent; the operator canceled that deletion. The pre-existing company Reddit tab was restored. No second item was added.
