import React, { useEffect, useRef, useState } from 'react';
import PageLayout from '../components/PageLayout.jsx';
import { useSEO } from '../hooks/useSEO.js';
import { sendShopNobiEvent } from '../utils/shopNobiOutboundClick.js';
import {
  AnkerPowerBankRecalls, FaaPowerBankExample, FaaPowerBankRules, FaaPowerBankSeo,
  FaaPowerBankStandardWh, FaaPowerBankTags, comparePrintedPowerBankRating,
} from '../utils/shopNobiFaaPowerBank.js';

function record(action) {
  sendShopNobiEvent('Shop Nobi Power Bank Carry On ' + action, {});
}

export default function ShopNobiFaaPowerBank() {
  useSEO(FaaPowerBankSeo);
  const viewed = useRef(false);
  const ratingRef = useRef(null);
  const [result, setResult] = useState(undefined);

  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    const tags = new URLSearchParams(window.location.search);
    const referrer = document.referrer;
    if (referrer && !/^https?:\/\/(?:[^/]+\.)?nobi\.ai(?:\/|$)/i.test(referrer)) {
      record('Opened: Outside Referrer');
    } else if (tags.get('utm_source') === 'shop_nobi' && tags.get('utm_medium') === 'electronics_accessories_category'
        && tags.get('utm_campaign') === FaaPowerBankTags.utm_campaign) {
      record('Opened: Accessories Category');
    } else {
      record(referrer ? 'Opened: Other Shop Nobi Entry' : 'Opened: Unknown Referrer');
    }
  }, []);

  function check(event) {
    event.preventDefault();
    const outcome = comparePrintedPowerBankRating(ratingRef.current.value);
    setResult(outcome);
    if (outcome) record(outcome.withinStandardSize ? 'Within Standard Size' : 'Above Standard Size');
  }

  return <PageLayout active="shop">
    <section className="mx-auto max-w-3xl px-6 py-12 text-black dark:text-white">
      <h1 className="text-4xl font-semibold tracking-tight">Check a power bank’s carry-on watt-hours</h1>
      <p className="mt-4">For U.S. flights, the FAA’s standard carry-on size limit for a spare lithium-ion battery is {FaaPowerBankStandardWh} watt-hours (Wh) per battery.</p>
      <form className="mt-6" onSubmit={check} onChange={() => setResult(undefined)}>
        <label htmlFor="bank-watt-hours" className="block text-sm font-medium">Watt-hours printed on the power bank</label>
        <div className="mt-2 flex flex-wrap gap-2">
          <input ref={ratingRef} id="bank-watt-hours" inputMode="decimal" required maxLength={30} placeholder="38.5 Wh"
            className="min-w-0 flex-1 rounded-md border border-black/25 bg-white px-3 py-2 text-black" />
          <button className="rounded-md bg-[#6940e8] px-4 py-2 font-semibold text-white" type="submit">Check rating</button>
        </div>
      </form>
      <p className="mt-2 text-sm">Look for Wh on the case or in the manufacturer’s specifications. Charging power is printed in watts (W), a different unit.</p>
      <div role="status" className="mt-5">
        {result === null && <p>Enter the printed Wh rating, for example 38.5 Wh.</p>}
        {result && <p className="font-semibold">{result.wattHours} Wh is {result.withinStandardSize ? 'within' : 'above'} the FAA’s standard size limit.</p>}
      </div>
      <p className="mt-4">Power banks you can bring go in your carry-on. Protect the terminals, check your airline’s restrictions, and leave damaged or recalled packs at home.</p>
      <p className="mt-2 text-sm"><a className="underline" href={FaaPowerBankRules}
        onClick={() => record('Official Rule Selected')}>Read the FAA’s full lithium battery guidance</a>.</p>
      <section className="mt-7 border-t border-black/15 pt-4 dark:border-white/20">
        <h2 className="text-xl font-semibold">A listing with a published Wh rating</h2>
        <p className="mt-2">{FaaPowerBankExample.title}, model {FaaPowerBankExample.model}. Anker lists its battery at {FaaPowerBankExample.wattHours} Wh.</p>
        <ul className="mt-3 space-y-2">
          <li><a className="underline" href={FaaPowerBankExample.url}
            onClick={() => record('Retailer Selected')}
            onAuxClick={event => { if (event.button === 1) record('Retailer Selected'); }}>Check price and availability at Anker</a></li>
          <li><a className="underline" href={AnkerPowerBankRecalls}>Check Anker’s recall notices</a></li>
        </ul>
      </section>
      <form className="mt-7 border-t border-black/15 pt-4 dark:border-white/20" action="/shop" method="get"
        onSubmit={event => {
          if (!new FormData(event.currentTarget).get('q')?.trim()) {
            event.preventDefault();
            return;
          }
          record('Search Submitted');
        }}>
        <label htmlFor="power-bank-search" className="text-sm font-medium">Search Shop Nobi for a power bank</label>
        <div className="mt-2 flex flex-wrap gap-2">
          <input id="power-bank-search" name="q" type="search" required maxLength={300}
            className="min-w-0 flex-1 rounded-md border border-black/25 bg-white px-3 py-2 text-black" />
          <button className="rounded-md border border-black/25 px-4 py-2 font-semibold dark:border-white/20" type="submit">Search Shop Nobi</button>
        </div>
        {Object.entries(FaaPowerBankTags).map(([name, value]) => <input key={name} name={name} type="hidden" value={value} />)}
      </form>
    </section>
  </PageLayout>;
}
