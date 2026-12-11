import React, { useEffect, useRef } from 'react';
import {
  LeftHandBladeEvidence, LeftHandFabricShears, LeftHandShearsId, leftHandShearsArrival, recordLeftHandShears,
} from '../../utils/shopNobiLeftHandShears.js';

export default function ShopNobiLeftHandShears({ search, locationKey }) {
  const lastArrivalKey = useRef(null);
  useEffect(() => {
    if (lastArrivalKey.current === locationKey) return;
    lastArrivalKey.current = locationKey;
    recordLeftHandShears('Opened: ' + leftHandShearsArrival(search, document.referrer));
  }, [search, locationKey]);

  return (
    <details className="mt-4 max-w-3xl rounded-lg border border-black/15 p-4 dark:border-white/20" id={LeftHandShearsId}>
      <summary className="cursor-pointer font-semibold underline-offset-2 hover:underline focus-visible:outline"
        onClick={event => {
          if (!event.currentTarget.parentElement.open) recordLeftHandShears('Filter Opened');
        }}>Show fabric shears with verified left-handed blades</summary>
      <p className="mt-2 text-sm">These models have both the blades and handles reversed for left-handed cutting.</p>
      <ul className="mt-3 space-y-3 text-sm">
        {LeftHandFabricShears.map(({ sku, title, use, url }) => {
          function visitRetailer(event) {
            if (event.button === 0 || event.button === 1) recordLeftHandShears('Retailer Selected', sku);
          }

          return <li key={sku}>
            <a className="font-medium underline" href={url} onClick={visitRetailer} onAuxClick={visitRetailer}>{title}</a>
            <p>{use}</p>
          </li>;
        })}
      </ul>
      <p className="mt-3 text-sm">
        Check current prices and availability at LDH. <a className="underline" href={LeftHandBladeEvidence}>How LDH identifies left-handed blades</a>
      </p>
    </details>
  );
}
