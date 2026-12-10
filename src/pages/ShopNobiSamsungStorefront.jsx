import React, { useEffect, useRef, useState } from 'react';
import PageLayout from '../components/PageLayout.jsx';
import { useSEO } from '../hooks/useSEO.js';
import { sendShopNobiEvent } from '../utils/shopNobiOutboundClick.js';
import {
  SamsungApplianceResellers, SamsungStorefrontDirectory, SamsungStorefrontOffers, SamsungStorefrontReturn,
  SamsungStorefrontSeo, SamsungStorefrontTags, checkSamsungStorefront, samsungStorefrontItemPath,
} from '../utils/shopNobiSamsungStorefront.js';

function record(action) {
  sendShopNobiEvent('Shop Nobi Samsung Storefront ' + action, {});
}

export default function ShopNobiSamsungStorefront() {
  useSEO(SamsungStorefrontSeo);
  const viewed = useRef(false);
  const storefrontInput = useRef(null);
  const [result, setResult] = useState(undefined);

  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    const tags = new URLSearchParams(window.location.search);
    const referrer = document.referrer;
    if (referrer && !/^https?:\/\/(?:[^/]+\.)?nobi\.ai(?:\/|$)/i.test(referrer)) {
      record('Opened: Outside Referrer');
    } else if (tags.get('utm_source') === 'shop_nobi' && tags.get('utm_medium') === 'appliance_category'
        && tags.get('utm_campaign') === SamsungStorefrontTags.utm_campaign) {
      record('Opened: Appliance Category');
    } else {
      record(referrer ? 'Opened: Other Shop Nobi Entry' : 'Opened: Unknown Referrer');
    }
  }, []);

  function check(event) {
    event.preventDefault();
    const match = checkSamsungStorefront(storefrontInput.current.value);
    setResult(match);
    record(match ? 'Directory Domain Matched' : 'Directory Domain Unresolved');
  }

  return <PageLayout active="shop">
    <section className="mx-auto max-w-3xl px-6 py-12 text-black dark:text-white">
      <h1 className="text-4xl font-semibold tracking-tight">Check a Samsung appliance seller’s storefront</h1>
      <p className="mt-4">Paste a U.S. store or product link to see whether its storefront matches one of four sites listed by Samsung. Your pasted address stays in your browser.</p>
      <form className="mt-6" onSubmit={check} onChange={() => setResult(undefined)}>
        <label htmlFor="samsung-storefront" className="block text-sm font-medium">Store or product link</label>
        <div className="mt-2 flex flex-wrap gap-2">
          <input id="samsung-storefront" ref={storefrontInput} type="text" inputMode="url" autoComplete="off"
            placeholder="brandsmartusa.com" required maxLength={2000}
            className="min-w-0 flex-1 rounded-md border border-black/25 bg-white px-3 py-2 text-black" />
          <button type="submit" className="rounded-md bg-[#6940e8] px-4 py-2 font-semibold text-white">Check storefront</button>
        </div>
      </form>
      <div role="status" className="mt-4">
        {result === null && <p>This check couldn’t match the address. Look up the seller in Samsung’s full directory.</p>}
        {result && <p><strong>{result.name}</strong> is listed in Samsung’s U.S. appliance reseller directory. Check the listing’s “Sold by” field if it’s a marketplace.</p>}
      </div>
      <p className="mt-4 text-sm">Included in this check: {SamsungApplianceResellers.map(store => store.name).join(', ')}.</p>
      <p className="mt-2 text-sm"><a className="underline" href={SamsungStorefrontDirectory} onClick={() => record('Official Directory Selected')}>Open Samsung’s full reseller directory</a></p>
      {(result === undefined || result?.domain === 'brandsmartusa.com') && <section className="mt-7 border-t border-black/15 pt-4 dark:border-white/20">
        <h2 className="text-xl font-semibold">BrandsMart USA appliance listings</h2>
        <ul className="mt-2 space-y-2">
          {SamsungStorefrontOffers.map(offer => (
            <li key={offer.variantId}><a className="underline" href={samsungStorefrontItemPath(offer.variantId)}
              onClick={() => record('Exact Item Selected')}
              onAuxClick={event => { if (event.button === 1) record('Exact Item Selected'); }}>{offer.label} · {offer.model}</a></li>
          ))}
        </ul>
      </section>}
      <p className="mt-6"><a className="underline" href={SamsungStorefrontReturn}>Browse more washer-dryer combos</a></p>
    </section>
  </PageLayout>;
}
