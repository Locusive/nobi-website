// src/pages/ShopPage.jsx
import { RememberedProductEntry } from "../components/shopNobi/ShopNobiRememberProduct.jsx";
import { PackingListPath } from "../utils/shopNobiPackingList.js";
import { HolidayReturnsPath } from "../utils/shopNobiHolidayReturns.js";
import { LocalPickupPath } from "../utils/shopNobiLocalPickup.js";
import { RetailerCartEntry } from "../utils/shopNobiRetailerCart.js";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { LiveSearchAnchor, watchLandingOutcomes } from "../utils/shopNobiLandingExperiment";
import { watchSearchFromLinkOutcomes } from "../utils/searchFromLink.js";
import { SpanishCatalogSeo } from "../utils/shopNobiSpanishCatalog.js";
import { shippingCountryEntryPath } from "../utils/shopNobiShippingCountry.js";
import { peerChoiceCategorySlug, PeerChoiceSeo } from "../utils/shopNobiPeerChoice.js";
import { DreoFilterMatchSeo } from "../utils/shopNobiDreoFilterMatch.js";
import { focusRootSearch, rootSearchVariant, watchRootSearch } from "../utils/shopNobiRootSearchCta";
import { isRecordedDemoLanding, startRecordedDemo, watchRecordedDemoOutcomes } from "../utils/shopNobiRecordedDemo.js";
import { useLocation } from "react-router-dom";
import ShopNobiProductPageContent from "../components/shopNobi/ShopNobiProductPageContent";
import { hasCurrentProductOffers, withoutProductPrices } from "../utils/shopNobiProductPage";
import AudioBuyingGuide from "../components/shopNobi/AudioBuyingGuide";
import RecordedSearchDemo from "../components/shopNobi/RecordedSearchDemo";
import Nav from "../components/home/Nav";
import AddYourStoreLink from "../components/shopNobi/AddYourStoreLink";
import ShopNobiCategoryPageContent from "../components/shopNobi/ShopNobiCategoryPageContent";
import ShopNobiSearchPageContent from "../components/shopNobi/ShopNobiSearchPageContent";
import ShopNobiFooter from "../components/shopNobi/ShopNobiFooter";
import "../components/home/homepage.css";
import "./ShopPage.css";
import { useAdoptedAssistantContainer } from "../hooks/useAdoptedAssistantContainer";
import { useLiveResultsHaveDrawn } from "../hooks/useLiveResultsHaveDrawn";
import { useSEO } from "../hooks/useSEO";
import { ShopNobiPageSeo } from "../utils/shopNobiPage";
import {
  buildPrebuiltContentSeo,
  choosePrebuiltContentPlace,
  PrebuiltContentKind,
  PrebuiltContentPlace,
  readEmbeddedPrebuiltContent,
} from "../utils/shopNobiPrebuiltContent";

/** Marks the live search slot when the category's own content sits under it. ShopPage.css then hides the general headline. */
const CategorySearchClass = "shop-nobi-category-search";

/**
 * The Shop Nobi page: the site's header, then the live search from the assistant bundle in the slot under it.
 * The prebuilt content and the store owners' link, right under the slot, show until live products are drawn.
 *
 * @param {{prebuiltContent?: object}} props The build passes the prebuilt content; in the browser it comes from the HTML.
 */
export default function ShopPage({ prebuiltContent: builtContent = null }) {
  const slotRef = useRef(null);
  const assistantHasMounted = useAdoptedAssistantContainer(slotRef);
  const liveResultsHaveDrawn = useLiveResultsHaveDrawn();
  const { pathname, search } = useLocation();
  const isRecordedDemo = isRecordedDemoLanding(pathname, search);
  const isEmptyRoot = pathname.replace(/\/$/, "") === "/shop" && !new URLSearchParams(search).has("q") && !isRecordedDemo;
  const [rootVariant, setRootVariant] = useState(null);
  const embeddedContent = useMemo(() => readEmbeddedPrebuiltContent(pathname), [pathname]);
  const originalContent = builtContent || embeddedContent;
  const [offerClock, setOfferClock] = useState(Date.now);
  const isProductPage = originalContent?.kind === PrebuiltContentKind.ProductPage;
  const prebuiltContent = isProductPage && !hasCurrentProductOffers(originalContent.data, offerClock)
    ? { ...originalContent, data: withoutProductPrices(originalContent.data) } : originalContent;
  useEffect(() => {
    if (!isProductPage || !hasCurrentProductOffers(originalContent.data)) return undefined;
    const timer = setTimeout(() => setOfferClock(Date.now()), Date.parse(originalContent.data.offersExpireAt) - Date.now() + 1);
    return () => clearTimeout(timer);
  }, [originalContent, isProductPage]);
  useEffect(() => prebuiltContent?.kind === PrebuiltContentKind.SearchPage
    ? watchLandingOutcomes(prebuiltContent.data) : undefined, [prebuiltContent]);
  useEffect(() => new URLSearchParams(search).get("nobi_tool") === "search_from_link"
    ? watchSearchFromLinkOutcomes() : undefined, [search]);
  useEffect(() => {
    if (isRecordedDemo) startRecordedDemo();
    return watchRecordedDemoOutcomes();
  }, [isRecordedDemo, search]);
  useEffect(() => {
    if (!isEmptyRoot) return undefined;
    const variant = rootSearchVariant();
    setRootVariant(variant);
    return watchRootSearch(variant);
  }, [isEmptyRoot]);
  const place = choosePrebuiltContentPlace(prebuiltContent?.kind, { assistantHasMounted, liveResultsHaveDrawn });

  useSEO(prebuiltContent ? buildPrebuiltContentSeo(prebuiltContent) : ShopNobiPageSeo);

  return (
    <div className="min-h-screen bg-white dark:bg-[#0a0a0a]">
      <header>
        <Nav active="shop" pinned={false} />
      </header>
      {place === PrebuiltContentPlace.AboveSearch && <PrebuiltContent content={prebuiltContent} />}
      {isRecordedDemo && <RecordedSearchDemo />}
      {isEmptyRoot && rootVariant === "nudge" && !liveResultsHaveDrawn && (
        <div className="shop-nobi-root-search-nudge">
          <p>Have a budget or a must-have? Describe it in your search.</p>
          <a href={`#${LiveSearchAnchor}`} onClick={event => focusRootSearch(event, rootVariant)}>Start a specific search ↓</a>
        </div>
      )}
      <div id={LiveSearchAnchor} ref={slotRef} className={prebuiltContent?.kind === PrebuiltContentKind.CategoryPage && place === PrebuiltContentPlace.BelowSearch ? CategorySearchClass : undefined} />
      {isEmptyRoot && <RememberedProductEntry />}
      {isEmptyRoot && !liveResultsHaveDrawn && <p className="mx-auto max-w-6xl px-4 py-3 text-sm text-black dark:text-white">
        <a className="underline" href="/tools/search-from-link#package-barcode-check">Check a LEGO package barcode</a>
        <a className="ml-5 inline-block underline" href={PackingListPath}>Shop from a travel packing list</a>
        <a className="ml-5 inline-block underline" href={HolidayReturnsPath}>Compare holiday return dates</a>
        <a className="ml-5 inline-block underline" href={LocalPickupPath}>SodaStream pickup near Philadelphia</a>
        <a className="ml-5 inline-block underline" href={RetailerCartEntry}>Look up items from a shared cart</a>
        <a className="ml-5 inline-block underline" href={shippingCountryEntryPath}>Canada and U.S. store links</a>
        <a className="ml-5 inline-block underline" href="/shop-category-jump">Add a Firefox category shortcut</a>
        <a className="ml-5 underline" lang="es" href={SpanishCatalogSeo.path}>Explorar en español</a>
      </p>}
      {prebuiltContent?.kind === PrebuiltContentKind.SearchPage && prebuiltContent.data.slug === "audio-components" && <div className="mx-auto max-w-6xl px-4 pb-8 text-black dark:text-white"><AudioBuyingGuide /></div>}
      {prebuiltContent?.kind === PrebuiltContentKind.SearchPage && prebuiltContent.data.slug === "duvet-covers" && <p className="mx-auto max-w-6xl px-4 pb-8 text-black dark:text-white"><a className="underline" href="/tools/duvet-cover-size">Compare cover and insert dimensions</a> before choosing an exact size.</p>}
      {prebuiltContent?.kind === PrebuiltContentKind.SearchPage && prebuiltContent.data.slug === peerChoiceCategorySlug && <p className="mx-auto max-w-6xl px-4 pb-8 text-black dark:text-white"><a className="underline" href={PeerChoiceSeo.path}>Ask a friend to choose between two JBL headphones</a></p>}
      {prebuiltContent?.kind === PrebuiltContentKind.SearchPage && prebuiltContent.data.slug === "air-purifier-accessories" && <p className="mx-auto max-w-6xl px-4 pb-8 text-black dark:text-white"><a className="underline" href={DreoFilterMatchSeo.path}>Find a DREO filter by purifier model</a></p>}
      <AddYourStoreLink isLinkHidden={liveResultsHaveDrawn} />
      {place === PrebuiltContentPlace.BelowSearch && <PrebuiltContent content={prebuiltContent} />}
      <ShopNobiFooter />
    </div>
  );
}

/** Shows the prebuilt content for its kind, or a loading message when the page has none. */
function PrebuiltContent({ content }) {
  if (!content) {
    return <LoadingMessage />;
  }
  if (content.kind === PrebuiltContentKind.ProductPage) return <ShopNobiProductPageContent page={content.data} />;
  if (content.kind === PrebuiltContentKind.SearchPage) {
    return <ShopNobiSearchPageContent page={content.data} />;
  }
  return <ShopNobiCategoryPageContent category={content.data} />;
}

/** Shown on /shop until the live search arrives. */
function LoadingMessage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center text-black/60 dark:text-white/60">
      <p>Loading Shop Nobi…</p>
    </div>
  );
}
