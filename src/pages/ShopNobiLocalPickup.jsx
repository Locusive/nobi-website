import React, { useEffect, useRef, useState } from 'react';
import PageLayout from '../components/PageLayout.jsx';
import { useSEO } from '../hooks/useSEO.js';
import { sendShopNobiEvent } from '../utils/shopNobiOutboundClick.js';
import { formatPrice } from '../utils/shopNobiSearchPage.js';
import {
  LocalPickupCampaign, LocalPickupInventoryPath, LocalPickupListings, LocalPickupPolicy, LocalPickupSeo,
} from '../utils/shopNobiLocalPickup.js';

function recordPickup(event, details = {}) {
  sendShopNobiEvent(event, { ...details, pickupCampaign: LocalPickupCampaign });
}

export default function ShopNobiLocalPickup() {
  useSEO(LocalPickupSeo);
  const [prices, setPrices] = useState(null);
  const visitRecorded = useRef(false);

  useEffect(() => {
    if (!visitRecorded.current) {
      visitRecorded.current = true;
      recordPickup('Shop Nobi Local Pickup Opened');
    }
    const controller = new AbortController();
    fetch(LocalPickupInventoryPath, { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(payload => {
        if (!controller.signal.aborted) {
          const confirmed = Array.isArray(payload?.offers) ? payload.offers : [];
          setPrices(new Map(confirmed.map(offer => [offer.variantId, offer.usdCents])));
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setPrices(new Map());
      });
    return () => controller.abort();
  }, []);

  return <PageLayout active="shop">
    <section className="mx-auto max-w-3xl px-6 py-12 text-black dark:text-white">
      <h1 className="text-4xl font-semibold tracking-tight">Find a SodaStream or pink carbonator for local pickup</h1>
      <p className="mt-4">Kitchen Kapers offers pickup in Chestnut Hill, Philadelphia, and Cherry Hill, New Jersey. Choose your location at checkout. Wait for the store to confirm your order is ready before traveling.</p>
      <p className="mt-3 text-sm"><a href={LocalPickupPolicy} className="underline"
        onClick={() => recordPickup('Shop Nobi Local Pickup Details Click')}>Kitchen Kapers pickup locations and instructions</a></p>
      <h2 className="mt-8 text-xl font-semibold">Pickup-only listings</h2>
      <p className="mt-1 text-sm">Online availability can differ by pickup location.</p>
      <div aria-live="polite">
        {prices === null && <p className="mt-3 text-sm">Checking current prices at Kitchen Kapers…</p>}
        <ul className="mt-4 divide-y divide-black/15 rounded-xl border border-black/15 dark:divide-white/20 dark:border-white/20">
          {LocalPickupListings.map(listing => {
            const cents = prices?.get(listing.variantId);
            return <li key={listing.variantId} className="flex flex-wrap justify-between gap-3 px-4 py-3">
              <a href={listing.url} className="font-medium underline underline-offset-2"
                onClick={() => recordPickup('Shop Nobi Local Pickup Retailer Click', { variantId: listing.variantId })}>{listing.name}</a>
              <span>{Number.isSafeInteger(cents) && cents > 0 ? formatPrice(cents / 100, 'USD') : 'Check availability at Kitchen Kapers'}</span>
            </li>;
          })}
        </ul>
      </div>
      <p className="mt-8 text-sm"><a className="underline" href="/shop">Search for other products on Shop Nobi</a></p>
    </section>
  </PageLayout>;
}
