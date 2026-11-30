# Search from a product link pilot — prepared, not live

## Mechanism

A shopper who has already found a product at one store pastes its public URL into `/tools/search-from-link`. The page reads only human-readable words from the URL path in the shopper's browser. It never opens the retailer URL, reads its page, uses its query string, or makes a model call. The shopper edits the words and deliberately starts a Shop Nobi search. This tests a new entry point from an existing shopping task, rather than another prebuilt search page or generic product post.

## Distribution, after production verification

One disclosed post from the existing Shop Nobi Threads company account, contingent on native company-account access and no recent duplicate. Tagged landing: `https://nobi.ai/tools/search-from-link?utm_source=threads&utm_medium=organic_social&utm_campaign=search_from_link_pilot_20261130`. Proposed copy:

> Found a product at one store and want to see other options? We built a small Shop Nobi tool: paste the product link, check the suggested words, and search across stores. It reads only the words in the URL path; edit them before searching. I work on Shop Nobi. Try it with a product you're considering: [tagged link]

Post only after the production page, its edit step, and `/shop?q=...` transition are verified. The post must not imply that a URL proves product identity, current price or stock.

## Measurement

Pre-post baseline: not measured yet; read this campaign's first-party event counts immediately before posting and exclude operator checks. First-party events, all under experiment ID `shop-search-from-link-v1`:

- `Shop Nobi Link Search Landing`: page view by a non-automated visitor. Count distinct outside sessions after excluding our operator previews, smoke tests and internal referrers.
- `Shop Nobi Link Search Submitted`: deliberate button click on the edited query. This measures shopper-entered intent, not a prefilled page open.
- `Shop Nobi Link Search Outcome` with `search-sent`, `results-shown`, or `store-click`: observed Shop Nobi analytics on the destination `/shop?q=...&nobi_tool=search_from_link`. It retains bounded UTM tags but never the retailer URL.

Read native post reach and first-party campaign sessions at 24 hours and 7 days after publication. Primary success is at least one independent shopper-submitted search and one store click; publication, impressions, operator checks and a prefilled URL are not success. If outside visits occur but no searches, inspect the landing UX before further distribution. No outcome has been measured yet.

## Release gate

The isolated website change has focused parser/event tests, a Vite build and static prerender. It still needs website owner integration/deployment, a production route and click-path check without spending on model-backed test searches, then one company post and native permalink readback. No post, deployment or outside visit is claimed by this note.
