# Search from a product link pilot — page and Threads distribution live

## Launch receipt

- Website PR [#646](https://github.com/Locusive/nobi-website/pull/646) merged as `40adce9a2987c084e0fc6688110109ca56d06227`. Cloudflare Pages production deployment `f4f00e46` succeeded from that source. Canonical [utility page](https://nobi.ai/tools/search-from-link) returned HTTP 200 and rendered its real title, form and headline.
- In one owned hidden browser tab, pasting a sample retailer URL with a private-looking query and fragment suggested only `black sunglasses`; the browser stayed on the utility page. A read-only HTTP GET of the constructed tagged `/shop?q=...&nobi_tool=search_from_link` destination returned 200. No operator search was submitted, because `/shop?q=` automatically starts a model-backed search.
- One disclosed [Shop Nobi Threads post](https://www.threads.com/@shopnobiai/post/DgX3K0OnEHT) was native-verified by **2026-11-30 16:44 UTC**. Its clickable Threads redirect decoded to the exact [tagged utility landing](https://nobi.ai/tools/search-from-link?utm_source=threads&utm_medium=organic_social&utm_campaign=search_from_link_pilot_20261130). The visible copy says the author works on Shop Nobi and that some store links may earn a commission. One post only; no other external message.
- Native profile showed 0 followers and 7,095 recent views before this post. That profile-wide figure is **not** this post's reach. No outside shopper visit, search, results or store click has been measured yet.

## Mechanism

A shopper who has already found a product at one store pastes its public URL into `/tools/search-from-link`. The page reads only human-readable words from the URL path in the shopper's browser. It never opens the retailer URL, reads its page, uses its query string, or makes a model call. The shopper edits the words and deliberately starts a Shop Nobi search. This tests a new entry point from an existing shopping task, rather than another prebuilt search page or generic product post.

## Distribution copy and path

The existing Shop Nobi Threads company account had no recent duplicate. Tagged landing: `https://nobi.ai/tools/search-from-link?utm_source=threads&utm_medium=organic_social&utm_campaign=search_from_link_pilot_20261130`. Exact published copy:

> Already found a product at one store? Paste its link into our new Shop Nobi tool, check the suggested words, then search across stores. It reads only the URL path in your browser; no retailer-page fetch. I work on Shop Nobi; some store links may earn us a commission. What product are you comparing? https://nobi.ai/tools/search-from-link?utm_source=threads&utm_medium=organic_social&utm_campaign=search_from_link_pilot_20261130

The copy does not imply that a URL proves product identity, current price or stock.

## Measurement

Pre-post baseline is **unmeasured**. A dry-run query against the current day's production events estimated 1.736 GB, and a 500 MB maximum-billed query was rejected before scanning; do not treat that as a measured zero or raise the cap just to fill a baseline. First-party events, all under experiment ID `shop-search-from-link-v1` and campaign `search_from_link_pilot_20261130`:

- `Shop Nobi Link Search Landing`: page view by a non-automated visitor. Count distinct outside sessions after excluding our operator previews, smoke tests and internal referrers.
- `Shop Nobi Link Search Submitted`: deliberate button click on the edited query. This measures shopper-entered intent, not a prefilled page open.
- `Shop Nobi Link Search Outcome` with `search-sent`, `results-shown`, or `store-click`: observed Shop Nobi analytics on the destination `/shop?q=...&nobi_tool=search_from_link`. The `search-sent` event may be triggered automatically by the deliberate tool handoff; count the **Submitted** event, rather than this duplicate, for shopper-entered intent. The route retains bounded UTM tags but never the retailer URL.

Read native post reach and first-party campaign sessions no earlier than **2026-12-01 16:45 UTC** (24 hours) and **2026-12-07 16:45 UTC** (7 days). Existing active automation `shop-nobi-daily-growth-report` runs daily at 08:30 Eastern and already requires the live experiment URL plus outside visits, shopper-entered searches and store clicks; its first runs after these gates can carry the readouts without a duplicate automation. Primary success is at least one independent shopper-submitted search and one store click; publication, impressions, operator checks and a prefilled URL are not success. If outside visits occur but no searches, inspect the landing UX before further distribution. No outcome has been measured yet.

## Verification limits

The isolated website change passed focused parser/event-shape tests, a Vite build, static prerender and a production no-search UI check. It did **not** execute a model-backed product search or a live store click. The `Shop Nobi Link Search Outcome` events are wired and locally event-shape tested, but actual shopper results and clickouts are unverified. Both owned browser targets were closed and independently verified absent with lease count zero.
