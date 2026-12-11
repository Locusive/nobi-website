import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { readTrafficTags, sendShopNobiEvent } from "../../utils/shopNobiOutboundClick";
import { handleProductLinkClick } from "../../utils/shopNobiProductClick";
import { FirstProductPosition, sendSearchPageShownProducts } from "../../utils/shopNobiShownProducts";
import { formatPrice, readCrumbPath, readRelatedSearchPath } from "../../utils/shopNobiSearchPage";
import { CommissionNotice, readStoreLinkRel } from "../../utils/shopNobiPage";
import { ShoppingRequestStarter } from "./ShopNobiShoppingRequest.jsx";
import ShopNobiGrinderFit from './ShopNobiGrinderFit.jsx';
import { SamsungStorefrontCategory, SamsungStorefrontEntry, SamsungStorefrontTags } from "../../utils/shopNobiSamsungStorefront.js";
import { PuzzleRentOrBuyCategory, PuzzleRentOrBuyEntry, PuzzleRentOrBuyTags, isArtifactPuzzleCommentTraffic } from "../../utils/shopNobiPuzzleRentOrBuy.js";
import { DormFridgeCategory, DormFridgeEntry, DormFridgeTags } from "../../utils/shopNobiDormFridgePolicy.js";
import { ConditionCompareEntry } from "../../utils/shopNobiConditionCompare.js";
import { LandscapeEnergyEntrySlug, LandscapeEnergyPath } from "../../utils/shopNobiLandscapeEnergy.js";
import { GrinderFitCategory } from '../../utils/shopNobiGrinderFit.js';
import ShopNobiGiftSplit from "./ShopNobiGiftSplit.jsx";
import { GiftSplitSlug, giftSplitItems, readGiftSplit, recordGiftSplit } from "../../utils/shopNobiGiftSplit.js";
import ShopNobiCoffeeUnitPrices from "./ShopNobiCoffeeUnitPrices.jsx";
import ShopNobiMessengerBagFit from "./ShopNobiMessengerBagFit.jsx";
import { MessengerBagFitSlug } from "../../utils/shopNobiMessengerBagFit.js";
import { CoffeeUnitPricesSlug } from "../../utils/shopNobiCoffeeUnitPrices.js";
import ShopNobiLeftHandShears from "./ShopNobiLeftHandShears.jsx";
import { LeftHandShearsSlug, recordLeftHandShears } from "../../utils/shopNobiLeftHandShears.js";
import ShopNobiDehumidifierRecall from "./ShopNobiDehumidifierRecall.jsx";
import { DehumidifierRecallSlug, recordDehumidifierRecall } from "../../utils/shopNobiDehumidifierRecall.js";
import { HeadphoneFeedCategory, HeadphoneFeedPath } from "../../utils/shopNobiHeadphoneFeed.js";
import { readShoppingRequest, recordShoppingRequest, shoppingRequestSuggestion, shoppingRequestTopic } from "../../utils/shopNobiShoppingRequest.js";
import { landingVariant, participatesInLandingExperiment, ProductsFirstVariant, recordLandingSearchSubmit } from "../../utils/shopNobiLandingExperiment";

/**
 * The products of a prebuilt Shop Nobi search page, which visitors see until live products replace them, and which a
 * page view records as shown. The build writes it into the HTML for crawlers and runs no effects, so it records nothing.
 *
 * @param {{page: object}} props The search page data.
 */
export default function ShopNobiSearchPageContent({ page }) {
  const [incomingTrafficTags, setIncomingTrafficTags] = useState({});
  const { search, key } = useLocation();
  const hasRequestPilot = Boolean(shoppingRequestTopic(page.slug));
  const invitation = readShoppingRequest(search, "invitation");
  const request = invitation?.slug === page.slug ? invitation : null;
  const giftItems = page.slug === GiftSplitSlug ? giftSplitItems(page.products) : [];
  const giftArrival = page.slug === GiftSplitSlug ? readGiftSplit(search, giftItems) : null;
  const giftListingIndex = giftArrival?.item ? page.products.indexOf(giftArrival.item) : -1;
  const lastRequestArrival = useRef(null);
  useEffect(() => {
    if (!request || lastRequestArrival.current === key) return;
    lastRequestArrival.current = key;
    recordShoppingRequest("invitation-opened", request);
  }, [key, request]);
  useEffect(() => setIncomingTrafficTags(readTrafficTags(window.location.href)), []);
  const inExperiment = participatesInLandingExperiment(page);
  const productsFirst = inExperiment && landingVariant(page.slug) === ProductsFirstVariant;
  // Keyed on the slug, so the page records its products once however often it renders.
  useEffect(() => sendSearchPageShownProducts(page), [page.slug]);

  function recordSearchSubmit(event) {
    recordLandingSearchSubmit(page.slug);
    if (!new FormData(event.currentTarget).get("q")?.trim()) return;
    if (page.slug === LeftHandShearsSlug) recordLeftHandShears("Search Submitted");
    if (page.slug === DehumidifierRecallSlug) recordDehumidifierRecall("Search Submitted");
    if (page.slug === DormFridgeCategory
        && Object.entries(DormFridgeTags).every(([name, value]) => incomingTrafficTags[name] === value)) {
      sendShopNobiEvent("Shop Nobi Dorm Fridge Search Submitted", {});
    }
    if (page.slug === SamsungStorefrontCategory
        && Object.entries(SamsungStorefrontTags).every(([name, value]) => incomingTrafficTags[name] === value)) {
      sendShopNobiEvent("Shop Nobi Samsung Storefront Search Submitted", {});
    }
    if (page.slug === PuzzleRentOrBuyCategory) {
      if (isArtifactPuzzleCommentTraffic(incomingTrafficTags)) {
        sendShopNobiEvent("Shop Nobi Artifact Puzzle Comment Search Submitted", {});
      } else if (Object.entries(PuzzleRentOrBuyTags).every(([name, value]) => incomingTrafficTags[name] === value)) {
        sendShopNobiEvent("Shop Nobi Puzzle Rent or Buy Search Submitted", {});
      }
    }
  }

  return (
    <main className="shop-nobi-search-landing mx-auto max-w-6xl px-4 py-8 text-black dark:text-white">
      <Breadcrumbs page={page} />
      <h1 className="mt-4 text-3xl font-semibold">{page.title}</h1>
      {page.updatedDate && <p className="mt-1 text-sm text-black/50 dark:text-white/50">Catalog refreshed {page.updatedDate}</p>}
      {page.editorialUpdatedDate && <p className="mt-1 text-sm text-black/50 dark:text-white/50">Content revised {page.editorialUpdatedDate}</p>}
      {page.description && <p className="mt-2 max-w-3xl text-black/70 dark:text-white/70">{page.description}</p>}
      {hasRequestPilot && <ShoppingRequestStarter slug={page.slug} request={request} />}
      {page.slug === HeadphoneFeedCategory && <p className="mt-4 text-sm">
        <a className="underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" href={HeadphoneFeedPath}>Follow JBL prices in your RSS reader</a>
        <span aria-hidden="true"> · </span>
        <a className="underline underline-offset-2" href={ConditionCompareEntry}>Compare new and refurbished Bose QuietComfort</a>
      </p>}
      {page.slug === SamsungStorefrontCategory && <p className="mt-4 text-sm">
        <a className="underline underline-offset-2" href={SamsungStorefrontEntry}>Check a Samsung appliance seller</a>
      </p>}
      {page.slug === PuzzleRentOrBuyCategory && <p className="mt-4 text-sm">
        <a className="underline underline-offset-2" href={PuzzleRentOrBuyEntry}>Compare borrowing and buying wooden puzzles</a>
      </p>}
      {page.slug === DormFridgeCategory && <p className="mt-4 text-sm">
        <a className="underline underline-offset-2" href={DormFridgeEntry}>Check mini-fridge capacity limits for SMU and Tufts</a>
      </p>}
      {page.slug === LandscapeEnergyEntrySlug && <p className="mt-4 text-sm">
        <a className="underline underline-offset-2" href={LandscapeEnergyPath}>Estimate yearly landscape lighting costs</a>
      </p>}
      {page.slug === LeftHandShearsSlug && <ShopNobiLeftHandShears search={search} locationKey={key} />}
      {page.slug === DehumidifierRecallSlug && <ShopNobiDehumidifierRecall search={search} locationKey={key} />}
      {page.slug === GrinderFitCategory && <ShopNobiGrinderFit products={page.products} search={search} locationKey={key} />}
      {page.slug === MessengerBagFitSlug && page.products.length > 0 && <ShopNobiMessengerBagFit search={search} />}
      {page.slug === GiftSplitSlug && <ShopNobiGiftSplit key={key} items={giftItems} arrival={giftArrival} locationKey={key} />}
      {page.slug === CoffeeUnitPricesSlug && <ShopNobiCoffeeUnitPrices products={page.products} search={search} locationKey={key}
        onRetailerClick={(event, product, index) => handleProductLinkClick(event, {
          product, position: index + FirstProductPosition, query: page.query, slug: page.slug, landingExperiment: inExperiment,
        })} />}
      <form action="/shop" method="get" onSubmit={recordSearchSubmit}
        className="mt-5 max-w-3xl rounded-xl border border-black/10 bg-black/[0.025] p-4 dark:border-white/20 dark:bg-white/[0.04]">
        <label htmlFor="shop-landing-query" className="block text-sm font-semibold">Looking for something else?</label>
        <p className="mt-1 text-sm text-black/60 dark:text-white/60">Describe the product, brand, size, or budget you want. Search across stores.</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input id="shop-landing-query" name="q" type="search" required maxLength={500}
            placeholder="Describe what you want to find"
            className="min-w-0 flex-1 rounded-lg border border-black/20 bg-white px-3 py-2 text-base text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-white/30" />
          <button type="submit" className="rounded-lg bg-[#6940e8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#5832ca] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            Search Shop Nobi
          </button>
        </div>
        {Object.entries(incomingTrafficTags).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} readOnly />)}
      </form>
      {!productsFirst && <BuyingGuide page={page} />}
      <ul className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
        {page.products.map((product, index) => (
          <ProductCard key={index} product={product} position={index + FirstProductPosition} query={page.query} slug={page.slug} landingExperiment={inExperiment}
            suggestionPath={shoppingRequestSuggestion(request, product)} giftSplitPeople={index === giftListingIndex ? giftArrival.people : null} />
        ))}
      </ul>
      {productsFirst && <section className="mt-10" aria-label="Buying guidance"><BuyingGuide page={page} /></section>}
      {page.fitImage && (
        <figure className="mt-8 max-w-md">
          <img src={page.fitImage.path} alt={page.fitImage.alt}
            width={840} height={470} loading="lazy" className="h-auto w-full rounded-xl" />
          <figcaption className="mt-2 text-sm text-black/70 dark:text-white/70">
            {page.fitImage.caption}
          </figcaption>
        </figure>
      )}
      {page.productComparisonPath && <p className="mt-6"><a className="underline" href={page.productComparisonPath}>Compare sellers for the Bodum Tribute 34 oz French press</a></p>}
      <Questions faq={page.faq} />
      <WebStoryLink storyPath={page.storyPath} />
      <RelatedSearches related={page.related} />
    </main>
  );
}

/** Preserve all authored guidance and its sources when the experiment moves it below the products. */
function BuyingGuide({ page }) {
  return <>
    {page.guide.map((paragraph, index) => (
      <p key={index} className="mt-3 max-w-3xl text-black/70 dark:text-white/70">{paragraph}</p>
    ))}
    <ProductComparison comparison={page.comparison} />
    <GuideSources sources={page.guideSources ?? []} />
  </>;
}

/** An optional semantic comparison stays inside the guide's existing experiment placement. */
function ProductComparison({ comparison }) {
  if (!comparison?.rows?.length) return null;
  return (
    <div className="mt-5 max-w-full rounded-lg border border-black/10 dark:border-white/20">
      <div className="p-4">
        <h2 className="text-lg font-semibold">{comparison.caption}</h2>
        <p className="mt-1 text-sm text-black/60 dark:text-white/60">{comparison.note}</p>
        <p className="mt-2 text-sm text-black/60 dark:text-white/60 sm:hidden">Scroll sideways to compare all details.</p>
      </div>
      <div role="region" aria-label={comparison.caption} tabIndex={0}
        className="max-w-full overflow-x-auto rounded-b-lg focus-visible:outline focus-visible:outline-2">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <caption className="sr-only">{comparison.caption}</caption>
          <thead className="bg-black/5 dark:bg-white/10">
            <tr>{(comparison.columns ?? ["Model", "Setup", "Adjustment", "Device-fit check"]).map(label => <th key={label} scope="col" className="p-3 font-semibold">{label}</th>)}</tr>
          </thead>
          <tbody>
            {comparison.rows.map(row => (
              <tr key={row.model} className="border-t border-black/10 align-top dark:border-white/20">
                <th scope="row" className="p-3 font-medium">{row.model}</th>
                <td className="p-3">{row.setup}</td>
                <td className="p-3">{row.adjustment}</td>
                <td className="p-3">{row.fit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Optional references for the exact product facts in authored guidance. */
function GuideSources({ sources }) {
  if (sources.length === 0) return null;
  return (
    <ul aria-label="Guidance sources" className="mt-3 max-w-3xl text-sm text-black/60 dark:text-white/60">
      {sources.map(({ label, url }) => (
        <li key={url}><a href={url} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-2">{label}</a></li>
      ))}
    </ul>
  );
}

/** Links back to Shop Nobi, to the category page, and to each category that has its own search page. */
function Breadcrumbs({ page }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-black/60 dark:text-white/60">
      <ol className="flex flex-wrap gap-2">
        <li><a href="/shop" className="hover:underline">Shop Nobi</a></li>
        {page.breadcrumbs.map((crumb, index) => {
          const crumbPath = readCrumbPath(page, crumb, index);
          return (
            <li key={index}>
              <span aria-hidden="true">› </span>
              {crumbPath ? <a href={crumbPath} className="hover:underline">{crumb.name}</a> : crumb.name}
            </li>
          );
        })}
        <li aria-current="page"><span aria-hidden="true">› </span>{page.title}</li>
      </ol>
    </nav>
  );
}

/**
 * One product: its picture, name, store and price, linking to the store's page in a new tab. A click sets the link to
 * open and is counted. A link that earns a commission has a small notice under it.
 */
function ProductCard({ product, position, query, slug, landingExperiment, suggestionPath, giftSplitPeople }) {
  const price = formatPrice(product.price, product.currency);
  const commissionNotice = product.commissionNotice || (product.paidLink ? CommissionNotice : null);
  const handleClick = (event) => {
    if (giftSplitPeople && (event.button === 0 || event.button === 1)) recordGiftSplit('retailer-click', giftSplitPeople);
    if (slug === DehumidifierRecallSlug && (event.button === 0 || event.button === 1)) {
      recordDehumidifierRecall("Retailer Selected");
    }
    handleProductLinkClick(event, { product, position, query, slug, landingExperiment });
  };

  return (
    <li id={giftSplitPeople ? "gift-split-listing" : undefined}>
      <a
        href={product.url}
        rel={readStoreLinkRel(product.paidLink)}
        target="_blank"
        onClick={handleClick}
        onAuxClick={handleClick}
        className="group block"
      >
        {product.imageUrl && (
          <img src={product.imageUrl} alt={product.name} loading="lazy" className="aspect-square w-full rounded-lg bg-black/5 object-cover" />
        )}
        <p className="mt-2 text-sm font-medium group-hover:underline">{product.name}</p>
      </a>
      {product.storeName && <p className="text-sm text-black/60 dark:text-white/60">{product.storeName}</p>}
      {price && <p className="text-sm font-semibold">{price}</p>}
      {suggestionPath && <a className="mt-2 inline-block text-sm underline underline-offset-2" href={suggestionPath}
        aria-label={`Suggest ${product.name}`}>Suggest this item</a>}
      {commissionNotice && (
        <p className={product.commissionNotice
          ? "mt-1 text-xs leading-snug text-black/70 dark:text-white/70"
          : "mt-1 text-[10px] leading-tight text-black/40 dark:text-white/40"}>
          {commissionNotice}
        </p>
      )}
    </li>
  );
}

/** Common questions about these products, with their answers. */
function Questions({ faq }) {
  if (faq.length === 0) {
    return null;
  }

  return (
    <section className="mt-10 max-w-3xl">
      <h2 className="text-lg font-semibold">Questions</h2>
      {faq.map((entry, index) => (
        <div key={index} className="mt-4">
          <h3 className="font-medium">{entry.question}</h3>
          <p className="mt-1 text-black/70 dark:text-white/70">{entry.answer}</p>
        </div>
      ))}
    </section>
  );
}

/** Links to this page's Google Web Story, when the build made one. */
function WebStoryLink({ storyPath }) {
  if (!storyPath) {
    return null;
  }

  return (
    <p className="mt-10 text-sm">
      <a href={storyPath} className="underline hover:no-underline">See this guide as a Web Story</a>
    </p>
  );
}

/** Links to related built pages, or opens the related query when it has no prebuilt page. */
function RelatedSearches({ related }) {
  if (related.length === 0) {
    return null;
  }

  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold">Related searches</h2>
      <ul className="mt-3 flex flex-wrap gap-3">
        {related.map((page, index) => {
          const path = readRelatedSearchPath(page);
          return (
            <li key={index} className="rounded-full border border-black/10 px-3 py-1 text-sm dark:border-white/20">
              {path ? <a href={path} className="hover:underline">{page.title}</a> : page.title}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

