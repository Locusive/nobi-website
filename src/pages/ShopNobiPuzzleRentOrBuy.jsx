import React, { useEffect, useRef, useState } from 'react';
import PageLayout from '../components/PageLayout.jsx';
import { useSEO } from '../hooks/useSEO.js';
import { readTrafficTags, sendShopNobiEvent } from '../utils/shopNobiOutboundClick.js';
import {
  ArtifactPuzzleCommentReturn, PuzzlePurchaseOffer, PuzzleRentalCatalog, PuzzleRentalPricing, PuzzleRentOrBuyReturn,
  PuzzleRentOrBuySeo, PuzzleRentOrBuyTags, comparePuzzleCosts, isArtifactPuzzleCommentTraffic,
} from '../utils/shopNobiPuzzleRentOrBuy.js';

const fields = [
  { id: 'yearPuzzles', label: 'Puzzles you plan to do', min: 1, max: 365, step: 1 },
  { id: 'yearlyPacks', label: 'Rental packs you expect to return', min: 1, max: 365, step: 1 },
  { id: 'annualMembership', label: 'Membership for the year (USD)', min: 0, max: 10000, step: 0.01 },
  { id: 'averageShipping', label: 'Average shipping per returned pack (USD)', min: 0, max: 10000, step: 0.01 },
  { id: 'averagePurchase', label: 'Average purchase cost per puzzle (USD)', min: 0, max: 10000, step: 0.01 },
];
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function cameFromArtifactComment() {
  return isArtifactPuzzleCommentTraffic(readTrafficTags(window.location.href));
}

function record(action) {
  const prefix = cameFromArtifactComment() ? 'Shop Nobi Artifact Puzzle Comment ' : 'Shop Nobi Puzzle Rent or Buy ';
  sendShopNobiEvent(prefix + action, {});
}

export default function ShopNobiPuzzleRentOrBuy() {
  useSEO(PuzzleRentOrBuySeo);
  const viewed = useRef(false);
  const inputRefs = useRef({});
  const [result, setResult] = useState(undefined);
  const [returnPath, setReturnPath] = useState(PuzzleRentOrBuyReturn);

  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    if (cameFromArtifactComment()) setReturnPath(ArtifactPuzzleCommentReturn);
    const url = new URL(window.location.href);
    const referrer = document.referrer;
    if (referrer && !/^https?:\/\/(?:[^/]+\.)?nobi\.ai(?:\/|$)/i.test(referrer)) {
      record('Opened: Outside Referrer');
    } else if (url.searchParams.get('utm_medium') === 'puzzle_category'
      && url.searchParams.get('utm_source') === 'shop_nobi'
      && url.searchParams.get('utm_campaign') === PuzzleRentOrBuyTags.utm_campaign) {
      record('Opened: Puzzle Category');
    } else {
      record(referrer ? 'Opened: Other Shop Nobi Entry' : 'Opened: Unknown Referrer');
    }
  }, []);

  function compare(event) {
    event.preventDefault();
    const calculation = comparePuzzleCosts(Object.fromEntries(fields.map(({ id }) => [id, inputRefs.current[id].value])));
    setResult(calculation);
    if (calculation) record('Costs Compared');
  }

  return <PageLayout active="shop">
    <section className="mx-auto max-w-3xl px-6 py-12 text-black dark:text-white">
      <h1 className="text-4xl font-semibold tracking-tight">Rent or buy wooden jigsaw puzzles?</h1>
      <p className="mt-4">Compare a year of buying puzzles with a year of borrowing. Use the same number of puzzles for both options.</p>
      <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={compare} onChange={() => setResult(undefined)}>
        {fields.map(({ id, label, min, max, step }) => (
          <label key={id} className="grid gap-1 text-sm font-medium">{label}
            <input required type="number" min={min} max={max} step={step} inputMode={step === 1 ? 'numeric' : 'decimal'}
              ref={element => { inputRefs.current[id] = element; }}
              className="rounded-md border border-black/25 bg-white px-3 py-2 text-black" />
          </label>
        ))}
        <button type="submit" className="self-end justify-self-start rounded-md bg-[#6940e8] px-4 py-2 font-semibold text-white">Compare costs</button>
      </form>
      <p className="mt-3 text-sm">Use the shipping amount for the packs you plan to borrow. One large puzzle can ship by itself. <a href={PuzzleRentalPricing} className="underline">Check the club’s membership and shipping terms</a>.</p>
      <div aria-live="polite" className="mt-4">
        {result === null && <p>Enter valid costs. The number of packs should be at least one and no greater than the number of puzzles.</p>}
        {result && <dl className="grid gap-x-5 gap-y-3 rounded-lg border border-black/15 p-4 sm:grid-cols-2 dark:border-white/20">
          <div><dt>Borrowing for a year</dt><dd className="font-semibold">{money.format(result.borrow)} · {money.format(result.borrowPerPuzzle)} per puzzle</dd></div>
          <div><dt>Buying for a year</dt><dd className="font-semibold">{money.format(result.own)} · {money.format(result.ownPerPuzzle)} per puzzle</dd></div>
        </dl>}
      </div>
      <section className="mt-7 border-t border-black/15 pt-4 dark:border-white/20">
        <h2 className="text-xl font-semibold">Try both routes for the same puzzle</h2>
        <p className="mt-2">Morgan Girvin’s <cite>Gingerbread Castle Christmas Market</cite> is an 813-piece Ecru puzzle. The club lists it as a single-puzzle pack. Check each site for current availability.</p>
        <ul className="mt-3 space-y-2">
          <li><a className="underline" href={PuzzlePurchaseOffer}
            onClick={() => record('Purchase Listing Selected')}
            onAuxClick={event => { if (event.button === 1) record('Purchase Listing Selected'); }}>Check purchase at Artifact Puzzles</a></li>
          <li><a className="underline" href={PuzzleRentalCatalog}
            onClick={() => record('Rental Catalog Selected')}
            onAuxClick={event => { if (event.button === 1) record('Rental Catalog Selected'); }}>Find this title in the Hoefnagel library</a></li>
          <li><a className="underline" href={returnPath}>Browse other puzzles on Shop Nobi</a></li>
        </ul>
      </section>
    </section>
  </PageLayout>;
}
