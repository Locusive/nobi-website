# Shop Nobi root first-search nudge — release candidate, not launched

## Change

On empty `/shop` only, allocate visitors 50/50 to the existing page or a short prompt above its existing live search box: “Have a budget or a must-have? Describe it in your search.” The link focuses the existing input. It does not fill, submit, or run a query. A stored variant keeps a visitor in the same cohort. `/shop?q=...`, saved search pages, category pages, and product pages are excluded. No catalog, ranking, or backend path changes.

This is an **on-site first-search experiment**, not a new traffic channel or a product-demand result. Source changes are local only; deployment and public exposure have not happened.

## Measurement and release gate

Capture the UTC deploy timestamp and live page identity before calling it launched. The primary comparison is between randomly assigned treatment and control visitors during the same period, so a historical baseline is not required to launch. The GA Admin connector returned 403 insufficient scopes on November 29; seven-day preperiod context is **unknown**, not zero. Collect it later through a production read-only event path if available, without treating it as the experiment's causal result.

After deployment, count distinct `landingVisitId` by `experimentVariant` from `Shop Nobi Root Search Exposure`. Compare the share with `Shop Nobi Root Search Outcome` = `typed-search`, then `results-shown`, then `product-click`. Keep CTA focus clicks separate. Break out source/referrer and exclude operator/smoke/bot traffic; reports must not count a prefilled URL or an example chip as visitor-entered text. Read after seven complete UTC days plus normal reporting lag. Stop the nudge if it lowers result-backed searches or creates a material layout/accessibility problem; removing the small component and observer restores the existing page.

## Local verification

`node --test tests/shop-nobi-root-search-cta.test.js`: 2/2 passed. `./node_modules/.bin/vite build`: passed with the existing dependency tree. No model calls, GitHub CI, production write, or browser foregrounding.
