import React, { useEffect, useRef, useState } from 'react';
import PageLayout from '../components/PageLayout.jsx';
import { useSEO } from '../hooks/useSEO.js';
import { recordShippingCountryAction, shippingProducts, ShippingCountrySeo } from '../utils/shopNobiShippingCountry.js';

export default function ShopNobiShippingCountry() {
  useSEO(ShippingCountrySeo);
  const [country, setCountry] = useState('');
  const recordedView = useRef(false);
  const countryName = country === 'CA' ? 'Canada' : 'United States';

  useEffect(() => {
    if (recordedView.current) return;
    recordedView.current = true;
    recordShippingCountryAction('landing');
  }, []);

  function chooseCountry(event) {
    const selectedCountry = event.target.value;
    setCountry(selectedCountry);
    if (selectedCountry) recordShippingCountryAction('country-selected', selectedCountry);
  }

  return <PageLayout active="shop">
    <div className="mx-auto max-w-3xl px-6 py-12 text-black dark:text-white">
      <h1 className="text-4xl font-semibold tracking-tight">Find the Canadian or U.S. store</h1>
      <p className="mt-4">Choose where your order will ship. These two products have matching options on both retailer sites.</p>
      <label htmlFor="shipping-country" className="mt-8 block font-semibold">Shipping country</label>
      <select id="shipping-country" className="mt-2 rounded-lg border border-black/30 bg-white p-3 text-black"
        value={country} onChange={chooseCountry}>
        <option value="">Choose a country</option>
        <option value="CA">Canada</option>
        <option value="US">United States</option>
      </select>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2">
        {shippingProducts.map(product => <li key={product.id} className="rounded-lg border border-black/20 p-4 dark:border-white/30">
          <h2 className="font-semibold">{product.name}</h2>
          <p className="mt-1">{product.option}</p>
          {country && <a className="mt-3 inline-block underline" href={product.links[country]}
            aria-label={`View ${product.name} on the ${countryName} store`}
            onClick={() => recordShippingCountryAction('retailer-open', country, product.id)}
            onAuxClick={event => {
              if (event.button === 1) recordShippingCountryAction('retailer-open', country, product.id);
            }}>
            View on the {country === 'CA' ? 'Canadian' : 'U.S.'} store
          </a>}
        </li>)}
      </ul>
      <p className="mt-5 text-sm">The retailer confirms shipping, stock and total cost.</p>
    </div>
  </PageLayout>;
}
