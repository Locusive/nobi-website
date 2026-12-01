# Recorded search demo pilot — November 30, 2026

Status: implemented locally; production and outside distribution must be verified separately.

## Placement and source

- Pilot route: `/shop?demo=serum-search-20261130&utm_source=SOURCE&utm_medium=referral&utm_campaign=serum_demo_20261130`. Replace `SOURCE` with the actual distribution source before publishing one link. Ordinary `/shop` remains unchanged. A small viewport teaser opens the recorded video in a dialog so the assistant's input autofocus cannot scroll the demo out of view.
- The silent 15.5-second recording shows an authentic Nov 30 query, result card and Buy dialog from one session, followed by a **separately labeled** after-fix answer from another Nov 30 session. The original assistant reply was inconsistent with the displayed card; the video discloses that. No purchase or current stock is represented.
- Current seller check, Nov 30: official public Tally & Grove Shopify product JSON for `firming-face-serum-for-mature-skin` returned the exact product/variant, `available: true`, price 3200 cents; the public product page returned HTTP 200, was not a password page and contained that variant. The page itself makes no current price or stock promise. Recheck before external distribution.

## First-party measurement

- `Shop Nobi Recorded Demo Landing`: one event per experiment visit; count outside landings only with the published source/campaign tags. Exclude staff/operator visits and bot/smoke traffic.
- `Shop Nobi Recorded Demo Play`: one event per visit, on actual video play.
- `Shop Nobi Recorded Demo Outcome`, `outcome=shopper-entered-search`: requires an input event in the live search box and an exact match to the bundle's submitted `Send Message` query; clearing a draft or choosing a different suggestion does not qualify. It is not a page preview or a prefilled query.
- `Shop Nobi Recorded Demo Outcome`, `outcome=buy-dialog-opened`: the bundle's result-click event includes a checkout variant. This is not a seller visit.
- `Shop Nobi Recorded Demo Outcome`, `outcome=merchant-click-intent`: the bundle's direct result-click event without a checkout variant, after a recorded search. It indicates a click toward a retailer, not confirmed retailer arrival or order.
- Events carry a landing visit ID and the incoming UTM tags across a same-tab `/shop?q=` navigation for up to 30 minutes. No query text or retailer URL is added to these pilot events.
- Operator verification must set `sessionStorage.nobi_smoke_test_token` to a unique test value before the page loads. The existing event endpoint drops smoke events; never count operator page opens as outside visits.
- Read once at 24 hours and 7 days after the first external distribution. A launch is the page and tagged placement becoming public; success requires outside landings plus at least one independently entered search. Merchant click intent is a stronger but separate signal.

## Release gate

Verify the reviewed source diff, focused tests and Vite build; verify the Cloudflare preview asset and route; merge/deploy through normal source control without manually starting GitHub CI. Then check the canonical production route, video playback and smoke-tagged event readback. Publish one externally tagged link only after those checks and a fresh product-page read. A public route alone is not a distribution launch.
