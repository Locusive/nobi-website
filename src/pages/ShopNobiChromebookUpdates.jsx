import React, { useEffect, useRef, useState } from 'react';
import PageLayout from '../components/PageLayout.jsx';
import { useSEO } from '../hooks/useSEO.js';
import { sendShopNobiEvent } from '../utils/shopNobiOutboundClick.js';
import {
  ChromebookUpdateExamples, ChromebookUpdatePolicy, ChromebookUpdatesSeo, ChromebookUpdatesTags, checkChromebookUpdates,
} from '../utils/shopNobiChromebookUpdates.js';

const status = {
  'before-cutoff': 'Your planned month is before Google’s listed cutoff.',
  'cutoff-month': 'Your planned month is the listed cutoff month. Google’s table gives the month only.',
  'after-cutoff': 'Your planned month is after Google’s listed cutoff.',
};
const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const field = 'mt-1 w-full rounded-md border border-black/25 bg-white px-3 py-2 text-black';

function record(action) {
  sendShopNobiEvent('Shop Nobi Chromebook Updates ' + action, {});
}

export default function ShopNobiChromebookUpdates() {
  useSEO(ChromebookUpdatesSeo);
  const viewed = useRef(false);
  const modelRef = useRef(null);
  const monthRef = useRef(null);
  const [result, setResult] = useState(undefined);

  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    const tags = new URLSearchParams(window.location.search);
    const referrer = document.referrer;
    if (referrer && !/^https?:\/\/(?:[^/]+\.)?nobi\.ai(?:\/|$)/i.test(referrer)) {
      record('Opened: Outside Referrer');
    } else if (tags.get('utm_source') === 'shop_nobi' && tags.get('utm_medium') === 'electronics_category'
        && tags.get('utm_campaign') === ChromebookUpdatesTags.utm_campaign) {
      record('Opened: Electronics Category');
    } else {
      record(referrer ? 'Opened: Other Shop Nobi Entry' : 'Opened: Unknown Referrer');
    }
  }, []);

  function check(event) {
    event.preventDefault();
    const outcome = checkChromebookUpdates(modelRef.current.value, monthRef.current.value);
    setResult(outcome);
    record(outcome ? 'Model Matched' : 'Model Unresolved');
  }

  return <PageLayout active="shop">
    <section className="mx-auto max-w-3xl px-6 py-12 text-black dark:text-white">
      <h1 className="text-4xl font-semibold tracking-tight">Check a Chromebook’s automatic update support</h1>
      <p className="mt-4">Enter the exact Acer model and the month you plan to keep using it. This check covers selected Chromebook 311 and 314 models.</p>
      <form className="mt-6 grid items-end gap-4 sm:grid-cols-2" onSubmit={check} onChange={() => setResult(undefined)}>
        <label className="text-sm font-medium">Model or platform code
          <input className={field} ref={modelRef} placeholder="CBOA311-2H-823D" list="chromebook-models" required maxLength={30} />
          <datalist id="chromebook-models">
            {ChromebookUpdateExamples.map(model => <option key={model} value={model} />)}
          </datalist>
        </label>
        <label className="text-sm font-medium">Last month you plan to use it
          <input className={field} type="month" placeholder="YYYY-MM" ref={monthRef} min="2000-01" max="2099-12" required />
        </label>
        <button type="submit" className="justify-self-start rounded-md bg-[#6940e8] px-4 py-2 font-semibold text-white">Check update month</button>
      </form>
      <section aria-live="polite" className="mt-5">
        {result === null && <p>No exact match in this check. Look up the platform code in Google’s full list.</p>}
        {result && <>
          <p className="font-semibold">{result.platform} · {monthLabel.format(new Date(result.listedMonth + '-01T00:00:00Z'))}</p>
          <p className="mt-1">{status[result.result]}</p>
          {result.offer && <p className="mt-3"><a className="underline" href={result.offer}
            onClick={() => record('Retailer Selected')}
            onAuxClick={event => { if (event.button === 1) record('Retailer Selected'); }}>Check price and availability at Acer for {result.productModel}</a></p>}
        </>}
      </section>
      <p className="mt-4 text-sm"><a className="underline" href={ChromebookUpdatePolicy}
        onClick={() => record('Official Policy Selected')}>See Google’s automatic update policy and model list</a>.</p>
      <form className="mt-7 border-t border-black/15 pt-4 dark:border-white/20" action="/shop" method="get"
        onSubmit={event => {
          if (!new FormData(event.currentTarget).get('q')?.trim()) {
            event.preventDefault();
            return;
          }
          record('Search Submitted');
        }}>
        <label htmlFor="chromebook-search" className="text-sm font-medium">Search for another Chromebook</label>
        <div className="mt-2 flex flex-wrap gap-2">
          <input type="search" id="chromebook-search" name="q" required maxLength={300}
            className="min-w-0 flex-1 rounded-md border border-black/25 bg-white px-3 py-2 text-black" />
          <button className="rounded-md border border-black/25 px-4 py-2 font-semibold dark:border-white/20" type="submit">Search Shop Nobi</button>
        </div>
        {Object.entries(ChromebookUpdatesTags).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      </form>
    </section>
  </PageLayout>;
}
