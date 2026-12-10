import React, { useEffect, useRef, useState } from 'react';
import PageLayout from '../components/PageLayout.jsx';
import { useSEO } from '../hooks/useSEO.js';
import { sendShopNobiEvent } from '../utils/shopNobiOutboundClick.js';
import {
  HolidayPolicies, HolidayReturnsCampaign, HolidayReturnsSeo, HolidayReturnsShopPath,
  formatHolidayReturnDate, matchHolidayReturnDates,
} from '../utils/shopNobiHolidayReturns.js';

function recordHolidayReturn(event, details = {}) {
  sendShopNobiEvent(event, { ...details, holidayReturnsCampaign: HolidayReturnsCampaign });
}

export default function ShopNobiHolidayReturns() {
  useSEO(HolidayReturnsSeo);
  const [purchaseDate, setPurchaseDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [results, setResults] = useState(undefined);
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    recordHolidayReturn('Shop Nobi Holiday Return Checker Opened');
  }, []);

  function compare(event) {
    event.preventDefault();
    const matches = matchHolidayReturnDates(purchaseDate, returnDate);
    setResults(matches);
    if (matches) recordHolidayReturn('Shop Nobi Holiday Return Dates Compared', {
      matchingDateCount: matches.filter(policy => policy.coversRequestedDate).length,
    });
  }

  return <PageLayout active="shop">
    <div className="mx-auto max-w-4xl px-6 py-12 text-black dark:text-white">
      <h1 className="text-4xl font-semibold tracking-tight">Check 2026 holiday return dates</h1>
      <p className="mt-4 max-w-2xl">Compare published U.S. holiday return windows. Use the purchase date from your receipt and check the store’s policy for your specific item.</p>
      <form className="mt-6 flex flex-wrap items-end gap-4 rounded-xl border border-black/15 p-4 dark:border-white/20" onSubmit={compare}>
        <label className="grid gap-1 text-sm font-medium">Purchase date on receipt
          <input className="rounded-md border border-black/25 bg-white p-2 text-black" type="date" required
            value={purchaseDate} onChange={event => { setPurchaseDate(event.target.value); setResults(undefined); }} />
        </label>
        <label className="grid gap-1 text-sm font-medium">Need returns accepted through
          <input className="rounded-md border border-black/25 bg-white p-2 text-black" type="date" required
            min={purchaseDate || undefined} value={returnDate}
            onChange={event => { setReturnDate(event.target.value); setResults(undefined); }} />
        </label>
        <button type="submit" className="rounded-md bg-[#6940e8] px-4 py-2 font-semibold text-white">Compare return dates</button>
      </form>
      <div aria-live="polite">
        {results === null && <p className="mt-4 text-sm">Choose a return date on or after the purchase date.</p>}
        {results?.length === 0 && <p className="mt-4 text-sm">The selected purchase date is outside the holiday windows covered here.</p>}
        <ul className="mt-7 grid gap-3 sm:grid-cols-2">
          {(results ?? HolidayPolicies).map(policy => <li key={policy.code} className="rounded-xl border border-black/15 p-4 dark:border-white/20">
            <h2 className="text-lg font-semibold">{policy.retailer}</h2>
            <p className="mt-1 text-sm">{policy.category}</p>
            <p className="mt-2 text-sm">
              Purchases {formatHolidayReturnDate(policy.purchaseFrom)} to {formatHolidayReturnDate(policy.purchaseThrough)}
            </p>
            <p className="mt-1 text-sm font-medium">Published deadline {formatHolidayReturnDate(policy.returnThrough)}</p>
            {results?.length > 0 && <p className="mt-1 text-sm font-medium">
              {policy.coversRequestedDate ? 'The published window covers your date.' : 'The published window ends before your date.'}
            </p>}
            <a className="mt-3 inline-block text-sm underline underline-offset-2" href={policy.source}
              onClick={() => recordHolidayReturn('Shop Nobi Holiday Return Policy Click', { policy: policy.code })}>
              Read {policy.retailer}’s holiday return policy
            </a>
          </li>)}
        </ul>
      </div>
      <p className="mt-7"><a className="underline underline-offset-2" href={HolidayReturnsShopPath}>Search for a gift on Shop Nobi</a></p>
    </div>
  </PageLayout>;
}
