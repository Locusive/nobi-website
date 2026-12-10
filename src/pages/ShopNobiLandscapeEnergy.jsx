import React, { useEffect, useRef, useState } from 'react';
import PageLayout from '../components/PageLayout.jsx';
import { useSEO } from '../hooks/useSEO.js';
import { sendShopNobiEvent } from '../utils/shopNobiOutboundClick.js';
import {
  LandscapeBulbs, LandscapeEnergySeo, LandscapeEnergyTags, estimateLandscapeEnergyCost, landscapeEnergyItemPath,
} from '../utils/shopNobiLandscapeEnergy.js';

const fields = [
  { name: 'count', label: 'Number of bulbs', min: 1, max: 500, step: 1 },
  { name: 'currentWatts', label: 'Current watts per bulb', min: 0.1, max: 250, step: 0.1 },
  { name: 'hours', label: 'Hours on per day', min: 0, max: 24, step: 0.1 },
  { name: 'rate', label: 'Electricity rate (USD per kWh)', min: 0, max: 5, step: 0.001 },
];
const inputStyle = 'rounded-md border border-black/25 bg-white p-2 text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600';
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const energy = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

function track(event, details = {}) {
  sendShopNobiEvent(event, { ...details, landscapeEnergyCampaign: LandscapeEnergyTags.utm_campaign });
}

export default function ShopNobiLandscapeEnergy() {
  useSEO(LandscapeEnergySeo);
  const initialView = useRef(false);
  const [result, setResult] = useState(undefined);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (initialView.current) return;
    initialView.current = true;
    track('Shop Nobi Landscape Energy Opened');
    setReady(true);
  }, []);

  function compare(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const calculated = estimateLandscapeEnergyCost(form.get('bulb'), Object.fromEntries(form));
    setResult(calculated);
    if (calculated) track('Shop Nobi Landscape Energy Compared', { variantId: calculated.bulb.variantId });
  }

  return <PageLayout active="shop">
    <section className="mx-auto max-w-3xl px-6 py-12 text-black dark:text-white">
      <h1 className="text-4xl font-semibold tracking-tight">Estimate yearly landscape lighting costs</h1>
      <p className="mt-4">Use the watts printed on your current bulb and the electricity rate on your bill. Check socket, voltage, and brightness before choosing a replacement.</p>
      <form onSubmit={compare} onChange={() => setResult(undefined)}>
        <fieldset disabled={!ready} className="mt-7 grid gap-4 rounded-xl border border-black/15 p-4 sm:grid-cols-2 dark:border-white/20">
          <label className="grid gap-1 text-sm font-medium sm:col-span-2">Current socket type
            <select name="bulb" required defaultValue="" className={inputStyle}>
              <option value="">Choose the socket shown on your fixture</option>
              {LandscapeBulbs.map(bulb => <option key={bulb.variantId} value={bulb.variantId}>{bulb.socket}</option>)}
            </select>
          </label>
          {fields.map(field => <label key={field.name} className="grid gap-1 text-sm font-medium">{field.label}
            <input className={inputStyle} name={field.name} required type="number" inputMode="decimal"
              min={field.min} max={field.max} step={field.step} />
          </label>)}
          <button type="submit" className="justify-self-start rounded-lg bg-[#6940e8] px-4 py-2 font-semibold text-white sm:col-span-2">Compare annual costs</button>
        </fieldset>
      </form>
      <p className="mt-4 text-sm">The estimate uses your daily hours for 365 days and excludes fixture and transformer losses.</p>
      <div aria-live="polite">
        {result === null && <p className="mt-4 text-sm">Choose a socket and enter valid values for each field.</p>}
        {result && <section className="mt-6 rounded-xl border border-black/15 p-4 dark:border-white/20">
          <h2 className="text-xl font-semibold">{result.bulb.socket} annual electricity estimate</h2>
          <dl className="mt-4 grid gap-x-4 gap-y-2 sm:grid-cols-2">
            <div><dt>Current bulbs</dt><dd className="font-semibold">{energy.format(result.oldKwh)} kWh · {money.format(result.oldCost)}</dd></div>
            <div><dt>With {result.bulb.watts} W LEDs</dt><dd className="font-semibold">{energy.format(result.newKwh)} kWh · {money.format(result.newCost)}</dd></div>
          </dl>
          <p className="mt-4 text-sm">Manufacturer rating per bulb · {result.bulb.lumens} lumens · {result.bulb.voltage}</p>
          <p className="mt-3"><a href={landscapeEnergyItemPath(result.bulb.variantId)} className="font-medium underline"
            onClick={() => track('Shop Nobi Landscape Energy Exact Item Selected', { variantId: result.bulb.variantId })}>See the {result.bulb.socket} LED {result.bulb.packSize}-pack</a></p>
          <p className="mt-2 text-sm"><a href={result.bulb.source} className="underline">Read the manufacturer specifications</a></p>
        </section>}
      </div>
    </section>
  </PageLayout>;
}
