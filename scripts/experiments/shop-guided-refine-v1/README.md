# Saved-search refinement test

`shop-guided-refine-v1` compares the existing blank search form with a form
prefilled with the saved page's query. Both forms submit to the existing
`/shop?q=...` route and retain incoming UTM tags. The page's products, guide,
links, and the separate `shop-landing-products-v1` allocation are unchanged.

Eligible pages have a slug, at least one identified product, and a nonempty
query of at most 450 characters. A separate stable slug hash assigns pages to
`blank-query` (holdout) or `prefilled-query`. This is a page-cohort test, so
compare traffic and outcomes by cohort rather than claiming visitor-level
randomization or unique shoppers.

`Shop Nobi Guided Refine Exposure` records each eligible browser page view.
`Shop Nobi Guided Refine Submitted` records a submitted form. Both carry
`guidedRefineExperimentId`, `guidedRefineVariant`, `landingVisitId`, and
`pageSlug`; the event transport adds acquisition tags and referrer. Primary
metric: submitted form visits / exposed visits. Secondary metric: existing
product-click visits joined on `landingVisitId`. Exclude automated and local
visits under the shared event transport. A submit does not prove that the
visitor bought or even viewed a product on the next page.

Rollback: revert this change and redeploy the site. The previous blank form
then returns for every page, while historical experiment events remain intact.
