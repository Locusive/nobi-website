import React, { useEffect, useRef, useState } from 'react';
import PageLayout from '../components/PageLayout.jsx';
import { useSEO } from '../hooks/useSEO.js';
import {
  DreoFilterMatchSeo, dreoFilterListingPath, matchDreoFilter, recordDreoFilterAction,
} from '../utils/shopNobiDreoFilterMatch.js';

export default function ShopNobiDreoFilterMatch() {
  useSEO(DreoFilterMatchSeo);
  const [number, setNumber] = useState('');
  const [filter, setFilter] = useState(null);
  const [checked, setChecked] = useState(false);
  const recordedView = useRef(false);

  useEffect(() => {
    if (recordedView.current) return;
    recordedView.current = true;
    recordDreoFilterAction('landing');
  }, []);

  function checkModel(event) {
    event.preventDefault();
    const result = matchDreoFilter(number);
    setFilter(result);
    setChecked(true);
    recordDreoFilterAction(result ? 'model-matched' : 'model-unmatched', result ? { family: result.id } : {});
  }

  return <PageLayout active="shop">
    <div className="mx-auto max-w-3xl px-6 py-12 text-black dark:text-white">
      <h1 className="text-4xl font-semibold tracking-tight">Match a DREO replacement filter</h1>
      <p className="mt-4">Check the model number printed on your purifier. This lookup covers the DREO 338, 338S and Macro AP505S.</p>
      <form className="mt-8" onSubmit={checkModel}>
        <label className="block font-semibold" htmlFor="dreo-purifier-model">Purifier model number</label>
        <input id="dreo-purifier-model" type="text" value={number} maxLength="40" autoComplete="off" required
          placeholder="DR-HAP008S"
          className="mt-2 block w-full rounded-lg border border-black/30 bg-white p-3 text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600"
          onChange={event => { setNumber(event.target.value); setFilter(null); setChecked(false); }} />
        <button className="mt-3 rounded-lg bg-purple-700 px-4 py-3 font-semibold text-white" type="submit">Find matching filter</button>
      </form>
      <div role="status" className={checked ? 'mt-5' : undefined}>
        {checked && (filter ? <p>Compatible DREO filter for {filter.name}</p>
          : <p>No match for this model in the lookup. Check the model number on your purifier.</p>)}
      </div>
      {filter && <>
        <ul className="mt-4 space-y-3">
          {filter.listings.map(listing => <li key={listing.variantId}>
            <a className="underline" href={dreoFilterListingPath(listing.variantId)}>View {listing.label}</a>
          </li>)}
        </ul>
        <a className="mt-5 inline-block text-sm underline" href={filter.source}>DREO compatibility information</a>
      </>}
    </div>
  </PageLayout>;
}
