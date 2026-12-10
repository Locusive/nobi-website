import React, { useEffect, useId, useRef, useState } from 'react';
import { giftSplitLink, giftSplitPrice, recordGiftSplit } from '../../utils/shopNobiGiftSplit.js';
import { formatPrice } from '../../utils/shopNobiSearchPage.js';

const selectClass = 'mt-1 w-full rounded border border-black/25 bg-white px-3 py-2 text-sm text-black dark:border-white/30';
const participantCounts = Array.from({ length: 11 }, (_, index) => index + 2);

export default function ShopNobiGiftSplit({ items, arrival, locationKey }) {
  const id = useId();
  const [selected, setSelected] = useState('');
  const [people, setPeople] = useState(3);
  const [feedback, setFeedback] = useState(null);
  const lastArrival = useRef(null);
  const matchedArrival = Boolean(arrival?.item);
  const arrivalPeople = arrival?.people;
  const product = arrival?.item ?? items.find(item => item.url === selected);
  const count = arrival?.item ? arrival.people : people;
  const split = product ? giftSplitPrice(product.price, count) : null;

  useEffect(() => {
    if (!matchedArrival || lastArrival.current === locationKey) return;
    lastArrival.current = locationKey;
    recordGiftSplit('shared-link-opened', arrivalPeople);
  }, [arrivalPeople, locationKey, matchedArrival]);

  if (!items.length && !arrival) return null;

  async function copyLink() {
    const path = giftSplitLink(product, count);
    if (!path) return;
    const url = new URL(path, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setFeedback({ message: 'Gift split link copied.' });
      recordGiftSplit('shared-link-copied', count);
    } catch {
      setFeedback({ message: 'Copy the link below.', url });
    }
  }

  return <section aria-labelledby={`${id}-heading`} className="mt-5 max-w-3xl rounded-xl border border-black/15 px-4 py-4 dark:border-white/20">
    <h2 id={`${id}-heading`} className="text-lg font-semibold">Split a board-game gift</h2>
    {arrival && !arrival.item && <p className="mt-2 text-sm">This shared listing is unavailable.
      {items.length > 0 && ' Choose another game below.'}</p>}
    {arrival?.item ? <p className="mt-2 text-sm">{product.name} from {product.storeName} for {count} people</p>
      : items.length > 0 && <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_8rem]">
        <label className="block text-sm">Board game
          <select className={selectClass} value={selected}
            onChange={event => { setSelected(event.target.value); setFeedback(null); }}>
            <option value="">Choose a listing</option>
            {items.map(item => <option key={item.url} value={item.url}>{item.name} · {item.storeName}</option>)}
          </select>
        </label>
        <label className="block text-sm">People
          <select className={selectClass} value={people}
            onChange={event => { setPeople(Number(event.target.value)); setFeedback(null); }}>
            {participantCounts.map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
      </div>}
    {split && <>
      <p className="mt-3 text-base font-semibold" aria-live="polite">
        {formatPrice(split.baseCents / 100, 'USD')} per person
        {split.extraCentPeople > 0 && `, plus 1¢ for ${split.extraCentPeople} ${split.extraCentPeople === 1 ? 'person' : 'people'}`}
      </p>
      <p className="mt-1 text-sm">Catalog estimate based on {formatPrice(product.price, 'USD')}. Check the retailer’s current price, tax, and shipping.</p>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <button type="button" className="rounded-lg bg-[#6940e8] px-4 py-2 text-sm font-semibold text-white"
          onClick={copyLink}>Copy gift split link</button>
        {arrival?.item && <a href="#gift-split-listing" className="text-sm font-semibold underline">See the listing</a>}
      </div>
    </>}
    {feedback && <p className="mt-2 text-sm" role="status">{feedback.message}</p>}
    {feedback?.url && <label className="mt-2 block text-sm">Link to copy
      <input className={selectClass} readOnly value={feedback.url} onFocus={event => event.target.select()} />
    </label>}
  </section>;
}
