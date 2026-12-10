import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { formatPrice } from '../../utils/shopNobiSearchPage.js';
import PageLayout from '../PageLayout.jsx';
import { useSEO } from '../../hooks/useSEO.js';
import { matchRetailerCart, readRetailerCart, readRetailerCartCatalog, retailerCartItemPath, verifyRetailerCartItems, recordRetailerCartEvent, RetailerCartSeo } from '../../utils/shopNobiRetailerCart.js';

export default function ShopNobiRetailerCart() {
  useSEO(RetailerCartSeo);
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [matches, setMatches] = useState([]);
  const { key } = useLocation();
  const lastEntry = useRef(null);

  useEffect(() => {
    if (lastEntry.current === key) return;
    lastEntry.current = key;
    let event = 'Shop Nobi Retailer Cart Entry Viewed';
    if (document.referrer) {
      const source = new URL(document.referrer);
      const firstParty = /(^|\.)(nobi\.ai|nobi-website\.pages\.dev)$/.test(source.hostname);
      if (!firstParty && ['https:', 'http:'].includes(source.protocol)) {
        event = 'Shop Nobi Retailer Cart Entry From External Referrer';
      }
    }
    recordRetailerCartEvent(event);
  }, [key]);

  function recordItemClick(event) {
    if (event.button === 0 || event.button === 1) recordRetailerCartEvent('Shop Nobi Retailer Cart Item Clicked');
  }


  async function importCart(event) {
    event.preventDefault();
    if (busy) return;
    const lines = readRetailerCart(link);
    setMatches([]);
    if (!lines) {
      setMessage('Paste a Seattle Coffee Gear shared cart link with item quantities.');
      return;
    }
    setLink('');
    setMessage('Checking the Shop Nobi catalog…');
    setBusy(true);
    const sections = await readRetailerCartCatalog();
    const { items, incomplete: exactChecksIncomplete } = await verifyRetailerCartItems(matchRetailerCart(lines, sections.catalog));
    const incomplete = sections.incomplete || exactChecksIncomplete;
    setMatches(items);
    setBusy(false);
    const unmatched = lines.length - items.length;
    let status = `${items.length} of ${lines.length} cart items matched.`;
    if (incomplete) status += ' Part of the catalog was unavailable. Try again for any missing items.';
    else if (unmatched) status += ' The remaining items have no exact available match in this tool.';
    setMessage(status);
    const outcome = items.length ? 'With Matches' : incomplete ? 'Catalog Unavailable' : 'Without Match';
    recordRetailerCartEvent(`Shop Nobi Retailer Cart ${outcome}`, { matches: items.length, unmatched, incomplete });
  }

  return <PageLayout active="shop"><section className="mx-auto max-w-5xl px-5 py-8 text-black dark:text-white" aria-labelledby="retailer-cart-title">
    <h1 id="retailer-cart-title" className="text-4xl font-semibold tracking-tight">Look up items from a shared cart</h1>
    <p id="retailer-cart-help" className="mt-2 max-w-prose text-sm">
      Paste a Seattle Coffee Gear cart link to find matching in-stock listings for coffee, presses, filters and mugs.
      Shop Nobi reads the item IDs and quantities in your browser. Browse the matches here.
    </p>
    <form className="mt-4 flex max-w-3xl flex-col items-start gap-2 sm:flex-row sm:items-end" onSubmit={importCart}>
      <label className="w-full min-w-0 text-sm font-semibold" htmlFor="retailer-cart-link">Shared cart link
        <input id="retailer-cart-link" className="mt-1 w-full rounded-lg border border-black/30 bg-white p-3 font-normal text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600"
          aria-describedby="retailer-cart-help" value={link} onChange={event => setLink(event.target.value)}
          type="url" autoComplete="off" spellCheck={false} required disabled={busy} />
      </label>
      <button type="submit" disabled={busy} className="shrink-0 rounded-lg bg-purple-700 px-5 py-3 font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60">Find cart items</button>
    </form>
    <p className="mt-3 text-sm" role="status">{message}</p>
    {matches.length > 0 && <ul className="mt-3 max-w-3xl divide-y divide-black/15 dark:divide-white/25">
      {matches.map(item => <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-sm">
        <a className="font-medium underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          href={retailerCartItemPath(item.id)}
          onClick={recordItemClick} onAuxClick={recordItemClick}>{item.name}</a>
        <span>{item.quantity} × {formatPrice(item.price, 'USD')}</span>
      </li>)}
    </ul>}
    {matches.length > 0 && <p className="mt-3 text-sm">Catalog prices before tax and shipping. Check the retailer for current availability and final prices.</p>}
  </section></PageLayout>;
}
