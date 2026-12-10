import React, { useEffect, useRef, useState } from 'react';
import PageLayout from '../components/PageLayout.jsx';
import { useSEO } from '../hooks/useSEO.js';
import { sendShopNobiEvent } from '../utils/shopNobiOutboundClick.js';
import {
  ConditionColors, ConditionCompareCampaign, ConditionCompareCategory, ConditionCompareSeo,
  classifyConditionArrival, getConditionOffer, matchConditionListing,
} from '../utils/shopNobiConditionCompare.js';

function track(event, details = {}) {
  sendShopNobiEvent(event, { ...details, conditionCompareCampaign: ConditionCompareCampaign });
}

export default function ShopNobiConditionCompare() {
  useSEO(ConditionCompareSeo);
  const viewed = useRef(false);
  const listingInput = useRef(null);
  const [colorId, setColorId] = useState('sandstone');
  const [message, setMessage] = useState('');
  const color = ConditionColors.find(row => row.id === colorId);

  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    const arrival = classifyConditionArrival(window.location.href, document.referrer);
    track('Shop Nobi Condition Compare Opened: ' + arrival);
  }, []);

  function findMatch(event) {
    event.preventDefault();
    const matched = matchConditionListing(listingInput.current.value);
    if (!matched) {
      setMessage('This link did not match a supported Bose listing. Choose a color below to compare.');
      return;
    }
    setColorId(matched);
    setMessage('Matched ' + ConditionColors.find(row => row.id === matched).label + '.');
    track('Shop Nobi Condition Compare Manufacturer Link Matched', { color: matched });
  }

  return <PageLayout active="shop">
    <section className="mx-auto max-w-3xl px-6 py-12 text-black dark:text-white">
      <h1 className="text-4xl font-semibold tracking-tight">Bose QuietComfort new vs. certified refurbished</h1>
      <p className="mt-4">Compare offers from Bose for the same headphones in the same color. Bose shows current price, stock, and delivery separately for each offer.</p>
      <form onSubmit={findMatch} className="mt-6">
        <label htmlFor="bose-listing" className="block text-sm font-medium">Bose product link (optional)</label>
        <div className="mt-2 flex flex-wrap gap-2">
          <input id="bose-listing" ref={listingInput} type="url" required maxLength={2000}
            className="min-w-0 flex-1 rounded-md border border-black/25 bg-white p-2 text-black" />
          <button className="rounded-md bg-[#6940e8] px-4 py-2 font-semibold text-white" type="submit">Match this link</button>
        </div>
        <p className="mt-2 text-sm">Supports the official Bose links for Sandstone and Petal Pink. Pasted URLs stay in your browser.</p>
        <p role="status" className="mt-2 text-sm">{message}</p>
      </form>
      <label htmlFor="bose-color" className="mt-6 block text-sm font-medium">Color</label>
      <select id="bose-color" value={colorId} className="mt-2 rounded-md border border-black/25 bg-white p-2 text-black"
        onChange={event => {
          setMessage('');
          setColorId(event.target.value);
          track('Shop Nobi Condition Compare Color Selected', { color: event.target.value });
        }}>
        {ConditionColors.map(choice => <option key={choice.id} value={choice.id}>{choice.label}</option>)}
      </select>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[['new', 'New', 'New Retailer Selected'], ['refurbished', 'Bose Certified Refurbished', 'Refurbished Retailer Selected']].map(([condition, label, clickEvent]) => (
          <div className="rounded-lg border border-black/15 p-4 dark:border-white/20" key={condition}>
            <h2 className="text-lg font-semibold">{label}</h2>
            <p className="mt-1 text-sm">{color.label}</p>
            <a className="mt-3 inline-block underline" href={getConditionOffer(color.id, condition)}
              onClick={() => track('Shop Nobi Condition Compare ' + clickEvent, { color: color.id })}
              onAuxClick={event => {
                if (event.button === 1) track('Shop Nobi Condition Compare ' + clickEvent, { color: color.id });
              }}>
              Check {condition} price at Bose
            </a>
          </div>
        ))}
      </div>
      <p className="mt-6"><a className="underline" href={'/shop/s/' + ConditionCompareCategory + '?utm_source=condition_compare&utm_medium=shop_tool&utm_campaign=' + ConditionCompareCampaign}>Browse other noise-cancelling headphones</a></p>
    </section>
  </PageLayout>;
}
