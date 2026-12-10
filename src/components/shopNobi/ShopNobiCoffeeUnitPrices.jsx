import React, { useEffect, useRef, useState } from 'react';
import { CommissionNotice, readStoreLinkRel } from '../../utils/shopNobiPage.js';
import { formatPrice } from '../../utils/shopNobiSearchPage.js';
import {
  coffeeUnitPriceRows, coffeeUnitPriceSharePath, isCoffeeUnitPriceArrival, recordCoffeeUnitPrice,
} from '../../utils/shopNobiCoffeeUnitPrices.js';

export default function ShopNobiCoffeeUnitPrices({ products, search, locationKey, onRetailerClick }) {
  const rows = coffeeUnitPriceRows(products);
  const canCompare = rows.length >= 2;
  const taggedArrival = isCoffeeUnitPriceArrival(search);
  const lastArrivalKey = useRef(null);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    if (!canCompare || !taggedArrival || lastArrivalKey.current === locationKey) return;
    lastArrivalKey.current = locationKey;
    recordCoffeeUnitPrice('opened');
  }, [canCompare, locationKey, taggedArrival]);

  if (!canCompare) return null;

  async function copyComparison() {
    const shareUrl = new URL(coffeeUnitPriceSharePath(), window.location.origin).href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setConfirmation({ message: 'Comparison link copied.' });
      recordCoffeeUnitPrice('copied');
    } catch {
      setConfirmation({ message: 'Copy the comparison link below.', shareUrl });
    }
  }

  return (
    <section className="mt-6 max-w-3xl rounded-xl border border-black/15 p-4 dark:border-white/20"
      id="coffee-price-per-ounce" aria-labelledby="coffee-price-per-ounce-title">
      <h2 className="text-lg font-semibold" id="coffee-price-per-ounce-title">Compare ground coffee by the ounce</h2>
      <p className="mt-1 text-sm">Catalog prices before shipping and tax. Check the retailer’s current price.</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[28rem] text-left text-sm">
          <thead><tr className="border-b border-black/15 dark:border-white/20">
            <th scope="col" className="py-2 pr-3">Coffee</th>
            <th scope="col" className="py-2 pr-3">Pack size</th>
            <th scope="col" className="py-2 pr-3">Price</th>
            <th scope="col" className="py-2 text-right">Per ounce</th>
          </tr></thead>
          <tbody>{rows.map(({ product, pack, pricePerOunce, index }) => {
            function visitRetailer(event) {
              if (event.button === 0 || event.button === 1) recordCoffeeUnitPrice('retailer');
              onRetailerClick(event, product, index);
            }
            return <tr key={product.url} className="border-b border-black/10 dark:border-white/15">
              <th scope="row" className="py-2 pr-3 font-medium">
                <a className="underline" href={product.url} target="_blank" rel={readStoreLinkRel(product.paidLink)}
                  onClick={visitRetailer} onAuxClick={visitRetailer}>{product.name}</a>
                {product.paidLink && <p className="text-xs font-normal">{CommissionNotice}</p>}
              </th>
              <td className="py-2 pr-3">{pack.count > 1 ? `${pack.count} × ` : ''}{pack.unitOunces} oz</td>
              <td className="py-2 pr-3">{formatPrice(product.price, 'USD')}</td>
              <td className="py-2 text-right font-semibold">{formatPrice(pricePerOunce, 'USD')}</td>
            </tr>;
          })}</tbody>
        </table>
      </div>
      <button type="button" className="mt-4 rounded-lg bg-[#6940e8] px-4 py-2 text-sm font-semibold text-white"
        onClick={copyComparison}>Copy comparison link</button>
      {confirmation && <p className="mt-2 text-sm" role="status">{confirmation.message}</p>}
      {confirmation?.shareUrl && <label className="mt-2 block text-sm">Comparison link
        <input className="mt-1 w-full rounded border border-black/25 bg-white px-3 py-2 text-black"
          readOnly value={confirmation.shareUrl} onFocus={event => event.target.select()} />
      </label>}
    </section>
  );
}
