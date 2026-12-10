import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import Nav from '../components/home/Nav';
import ShopNobiFooter from '../components/shopNobi/ShopNobiFooter';
import ShopNobiHomeScreenShortcut, { homeScreenPilotVariant, recordHomeScreenStoreClick } from '../components/shopNobi/ShopNobiHomeScreenShortcut';
import { useAdoptedAssistantContainer } from '../hooks/useAdoptedAssistantContainer';
import { useSEO } from '../hooks/useSEO';
import { canonicalVariantId, exactProductApiUrl, exactProductPath, readExactProductCard, recordExactPlacementRetailerClick } from '../utils/shopNobiExactProduct';
import { readStoreLinkRel, ShopNobiImage } from '../utils/shopNobiPage';
import { isBarcodePilotArrival, recordBarcodePilot } from '../utils/shopNobiBarcodePilot';
import { isPeerChoiceListing, isPeerChoiceVariant, PeerChoiceSeo, recordPeerChoice } from '../utils/shopNobiPeerChoice';
import { isDreoFilterArrival, recordDreoFilterAction } from '../utils/shopNobiDreoFilterMatch';
import { sendShopNobiEvent } from '../utils/shopNobiOutboundClick';
import { isRetailerCartArrival, recordRetailerCartEvent } from '../utils/shopNobiRetailerCart.js';
import { grinderFitArrivalSource } from '../utils/shopNobiGrinderFit.js';
import { isHeadphoneFeedArrival } from '../utils/shopNobiHeadphoneFeed.js';
import { ShoppingRequestRecommendation } from '../components/shopNobi/ShopNobiShoppingRequest.jsx';
import { readShoppingRequest, recordShoppingRequest, withinShoppingRequestBudget } from '../utils/shopNobiShoppingRequest.js';
import { SaveExactProduct } from '../components/shopNobi/ShopNobiRememberProduct.jsx';
import { isRememberedProductArrival, isRememberProductVariant, readRememberedProduct, recordRememberProduct } from '../utils/shopNobiRememberProduct';
import { downloadPriceRecheck, isPriceRecheckReturn, PriceRecheckVariantId, recordPriceRecheckRetailerClick } from '../utils/shopNobiCalendarReminder.js';
import '../components/home/homepage.css';

const qrPilotVariant = 'c89cd133-b2e2-482e-9f2e-cbf36975b919';
const qrPilotCampaign = 'exact_product_handoff_20261210';
const qrImagePath = '/experiments/roborock-qrevo-s-pro-share-qr.png';

function recordQrPilot(action) {
  sendShopNobiEvent('Shop Nobi Product QR', { action, qrCampaign: qrPilotCampaign, variantId: qrPilotVariant });
}

/** A current exact catalog result for a known variant, backed by the model-free public GET. */
export default function ShopExactProductPage() {
  const { variantId } = useParams();
  const { key, search } = useLocation();
  const searchSlot = useRef(null);
  const lastQrArrival = useRef(null);
  const lastBarcodeArrival = useRef(null);
  const lastPeerChoiceArrival = useRef(null);
  const lastDreoFilterArrival = useRef(null);
  const lastShoppingRequestArrival = useRef(null);
  const lastFeedArrival = useRef(null);
  useAdoptedAssistantContainer(searchSlot);
  const [state, setState] = useState({ loading: true, card: null });
  const path = exactProductPath(variantId);
  const exactVariant = canonicalVariantId(variantId);
  const isQrPilotItem = exactVariant === qrPilotVariant;
  const isHomeScreenPilotItem = exactVariant === homeScreenPilotVariant;
  const tags = new URLSearchParams(search);
  const requestSuggestion = readShoppingRequest(search, 'suggestion');
  const requestReply = readShoppingRequest(search, 'recommendation');
  const loadedCard = state.variantId === exactVariant ? state.card : null;
  const isCalendarReturn = isPriceRecheckReturn(exactVariant, tags);
  const isFeedArrival = isHeadphoneFeedArrival(exactVariant, tags);

  useEffect(() => {
    if (!isFeedArrival || !loadedCard || lastFeedArrival.current === key) return;
    lastFeedArrival.current = key;
    sendShopNobiEvent('Shop Nobi Headphone Feed Listing Opened');
  }, [isFeedArrival, key, loadedCard]);
  const suggestionFits = requestSuggestion && loadedCard
    && withinShoppingRequestBudget(loadedCard, requestSuggestion.budget);

  useEffect(() => {
    if (!loadedCard || lastShoppingRequestArrival.current === key || (!suggestionFits && !requestReply)) return;
    lastShoppingRequestArrival.current = key;
    recordShoppingRequest(requestReply ? 'recommendation-opened' : 'suggestion-opened',
      requestReply ?? requestSuggestion, exactVariant);
  }, [exactVariant, key, loadedCard, requestReply, requestSuggestion, suggestionFits]);
  const isBarcodeArrival = isBarcodePilotArrival(exactVariant, tags);
  const isPeerChoiceArrival = isPeerChoiceListing(exactVariant, tags);
  const isSavedProductArrival = isRememberedProductArrival(exactVariant, tags);
  const isFilterArrival = isDreoFilterArrival(exactVariant, tags);
  const isQrArrival = isQrPilotItem && tags.get('utm_source') === 'product_qr'
    && tags.get('utm_medium') === 'offline_referral' && tags.get('utm_campaign') === qrPilotCampaign;

  useEffect(() => {
    if (!isQrArrival || lastQrArrival.current === key) return;
    lastQrArrival.current = key;
    recordQrPilot('tagged-arrival');
  }, [isQrArrival, key]);

  useEffect(() => {
    if (!isBarcodeArrival || lastBarcodeArrival.current === key) return;
    lastBarcodeArrival.current = key;
    recordBarcodePilot('listing-opened', { variantId: exactVariant });
  }, [exactVariant, isBarcodeArrival, key]);

  useEffect(() => {
    if (!isFilterArrival || lastDreoFilterArrival.current === key) return;
    lastDreoFilterArrival.current = key;
    recordDreoFilterAction('listing-opened', { variantId: exactVariant });
  }, [exactVariant, isFilterArrival, key]);

  useEffect(() => {
    if (!isPeerChoiceArrival || lastPeerChoiceArrival.current === key) return;
    lastPeerChoiceArrival.current = key;
    recordPeerChoice('listing-opened', { variantId: exactVariant });
  }, [exactVariant, isPeerChoiceArrival, key]);

  const trackStoreClick = event => {
    if (event.button !== 0 && event.button !== 1) return;
    if (loadedCard) recordExactPlacementRetailerClick(exactVariant);
    if (loadedCard && isFeedArrival) sendShopNobiEvent('Shop Nobi Headphone Feed Store Clicked');
    const grinderSource = grinderFitArrivalSource(exactVariant, tags);
    if (loadedCard && grinderSource) sendShopNobiEvent('Shop Nobi Grinder Fit Retailer Click', {
      variantId: exactVariant, fitSource: grinderSource,
    });
    if (loadedCard?.store === 'Seattle Coffee Gear' && isRetailerCartArrival(tags)) {
      recordRetailerCartEvent('Shop Nobi Retailer Cart Store Clicked');
    }
    if (loadedCard && isCalendarReturn) recordPriceRecheckRetailerClick();
    if (isQrArrival) recordQrPilot('retailer-click');
    if (isHomeScreenPilotItem) recordHomeScreenStoreClick(search);
    if (isBarcodeArrival) recordBarcodePilot('retailer-click', { variantId: exactVariant });
    if (isPeerChoiceArrival) recordPeerChoice('retailer-click', { variantId: exactVariant });
    if (isSavedProductArrival && readRememberedProduct()?.variantId === exactVariant) {
      recordRememberProduct('retailer-click-after-reopen', exactVariant);
    }
    if (isFilterArrival) recordDreoFilterAction('retailer-click', { variantId: exactVariant });
    if (requestReply && loadedCard) recordShoppingRequest('retailer-click', requestReply, exactVariant);
  };

  useEffect(() => {
    const apiUrl = exactProductApiUrl(variantId);
    if (!apiUrl) { setState({ loading: false, card: null }); return undefined; }
    const abort = new AbortController();
    setState({ loading: true, card: null });
    fetch(apiUrl, { signal: abort.signal, cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then(payload => { if (!abort.signal.aborted) setState({ loading: false, card: readExactProductCard(payload, variantId), variantId: exactVariant }); })
      .catch(() => { if (!abort.signal.aborted) setState({ loading: false, card: null }); });
    return () => abort.abort();
  }, [variantId]);

  // This client-fetched page has no product HTML for crawlers. Indexing and preview generation
  // belong to a separate, server-rendered release; the exact link is for people opening it.
  useSEO({
    title: state.card ? `${state.card.name} | Shop Nobi` : 'Product on Shop Nobi',
    description: 'See the current product listing and go directly to the store.',
    path: path || '/shop', image: state.card?.imageUrl || ShopNobiImage, noindex: true,
  });

  return <div className="min-h-screen bg-white text-black dark:bg-[#0a0a0a] dark:text-white">
    <header><Nav active="shop" pinned={false} /></header>
    <main className="mx-auto max-w-6xl px-5 py-10">
      <a className="underline" href="/shop">Shop Nobi search</a>
      {state.loading ? <p className="mt-8" role="status">Checking the current listing…</p>
        : state.card ? <article className="mt-8 grid gap-8 md:grid-cols-[minmax(0,320px)_1fr]">
          {state.card.imageUrl && <img className="w-full rounded-xl object-contain" src={state.card.imageUrl} alt={state.card.name} />}
          <div>
            <h1 className="text-3xl font-semibold">{state.card.name}</h1>
            <p className="mt-3">At {state.card.store}</p>
            <p className="mt-2 text-xl">{new Intl.NumberFormat('en-US', { style: 'currency', currency: state.card.currency || 'USD' }).format(state.card.price)}</p>
            <p className="mt-2 text-sm">Catalog price and availability can change. Confirm the selected item at the store.</p>
            <a className="mt-5 inline-block rounded-lg bg-black px-5 py-3 font-semibold text-white dark:bg-white dark:text-black" href={state.card.url} rel={readStoreLinkRel(state.card.paidLink)} target="_blank" onClick={trackStoreClick} onAuxClick={trackStoreClick}>View at {state.card.store}</a>
            {state.card.paidLink && <p className="mt-2 text-sm">We may earn a commission from this link.</p>}
            {requestSuggestion && loadedCard && <ShoppingRequestRecommendation key={key}
              request={requestSuggestion} variantId={exactVariant} eligible={suggestionFits} />}
            {requestReply && loadedCard && <p className="mt-5 text-sm">
              A friend sent this suggestion for your {requestReply.topic} request.
            </p>}
            {isRememberProductVariant(exactVariant) && <SaveExactProduct variantId={exactVariant} />}
            {loadedCard && exactVariant === PriceRecheckVariantId && !isCalendarReturn
              && canonicalVariantId(loadedCard.id) === PriceRecheckVariantId && <div className="mt-5">
                <button type="button" className="underline" onClick={() => downloadPriceRecheck()}>Download a calendar reminder</button>
                <p className="mt-1 text-sm">Add it to your calendar to check the current price tomorrow at 6 p.m.</p>
              </div>}
            {isPeerChoiceVariant(exactVariant) && !isPeerChoiceArrival && <p className="mt-5">
              <a className="underline" href={PeerChoiceSeo.path}>Ask a friend to choose between two JBL headphones</a>
            </p>}
            {isQrPilotItem && !isQrArrival && <details className="mt-5">
              <summary className="cursor-pointer font-semibold">Share this item with a QR code</summary>
              <p className="mt-2 text-sm">Someone nearby can scan this to open the same listing on Shop Nobi.</p>
              <img className="mt-3 h-auto w-40" width="280" height="280" src={qrImagePath} alt="QR code for this Shop Nobi listing" loading="lazy" />
              <a className="mt-2 inline-block underline" href={qrImagePath} download onClick={() => recordQrPilot('download')}>Download QR code</a>
            </details>}
          </div>
        </article> : <section className="mt-8">
          <h1 className="text-2xl font-semibold">This listing is unavailable right now</h1>
          <p className="mt-3">It may be out of stock or no longer in the Shop Nobi catalog. Try a fresh search below.</p>
        </section>}
      {isHomeScreenPilotItem && <ShopNobiHomeScreenShortcut canSave={!state.loading && Boolean(state.card)} />}
      <section className="mt-12" aria-label="Search more products"><div ref={searchSlot} /></section>
    </main>
    <ShopNobiFooter />
  </div>;
}
