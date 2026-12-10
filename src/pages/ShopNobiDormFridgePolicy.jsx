import React, { useEffect, useRef, useState } from 'react';
import PageLayout from '../components/PageLayout.jsx';
import { useSEO } from '../hooks/useSEO.js';
import { sendShopNobiEvent } from '../utils/shopNobiOutboundClick.js';
import {
  DormFridgeExamples, DormFridgePolicies, DormFridgeReturnPath, DormFridgeSeo, DormFridgeTags,
  checkDormFridgeCapacity, dormFridgeItemPath,
} from '../utils/shopNobiDormFridgePolicy.js';

const ResultText = {
  within: 'Within the published capacity limit',
  above: 'Above the published capacity limit',
  below: 'Below the published minimum capacity',
};
const field = 'mt-1 w-full rounded-md border border-black/25 bg-white px-3 py-2 text-black';
const eventPrefix = 'Shop Nobi Dorm Fridge ';

function arrivalEvent(href, referrer) {
  const tags = new URL(href).searchParams;
  if (referrer && !/^https:\/\/(?:[^/]+\.)?nobi\.ai(?:\/|$)/i.test(referrer)) return 'Opened: Outside Referrer';
  if (tags.get('utm_medium') === 'refrigerator_category' && tags.get('utm_source') === 'shop_nobi'
    && tags.get('utm_campaign') === DormFridgeTags.utm_campaign) return 'Opened: Refrigerator Category';
  return referrer ? 'Opened: Other Shop Nobi Entry' : 'Opened: Unknown Referrer';
}

export default function ShopNobiDormFridgePolicy() {
  useSEO(DormFridgeSeo);
  const viewed = useRef(false);
  const capacityInput = useRef(null);
  const [campusId, setCampusId] = useState('smu');
  const [result, setResult] = useState(null);
  const [invalid, setInvalid] = useState(false);
  const campus = DormFridgePolicies.find(policy => policy.id === campusId);
  const limit = campus.minCapacity === undefined
    ? 'Up to ' + campus.maxCapacity + ' cu. ft.'
    : campus.minCapacity + ' to ' + campus.maxCapacity + ' cu. ft.';

  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    sendShopNobiEvent(eventPrefix + arrivalEvent(window.location.href, document.referrer), {});
  }, []);

  function check(event) {
    event.preventDefault();
    const checked = checkDormFridgeCapacity(campusId, capacityInput.current.value);
    setResult(checked);
    setInvalid(!checked);
    if (checked) sendShopNobiEvent(eventPrefix + 'Capacity Checked', { campusId, result: checked.result });
  }

  return <PageLayout active="shop">
    <section className="mx-auto max-w-3xl px-6 py-12 text-black dark:text-white">
      <h1 className="text-4xl font-semibold tracking-tight">Check your dorm’s mini-fridge capacity limit</h1>
      <p className="mt-4">Choose your campus and enter the total capacity from the product label, including the freezer.</p>
      <form onSubmit={check} className="mt-7 grid items-end gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Campus
          <select className={field} value={campusId} onChange={event => {
            setCampusId(event.target.value);
            setResult(null);
            setInvalid(false);
          }}>
            {DormFridgePolicies.map(policy => <option key={policy.id} value={policy.id}>{policy.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">Total capacity (cu. ft.)
          <input className={field} ref={capacityInput} required type="text" inputMode="decimal" maxLength={10}
            onChange={() => { setResult(null); setInvalid(false); }} />
        </label>
        <button type="submit" className="justify-self-start rounded-md bg-[#6940e8] px-4 py-2 font-semibold text-white">Check capacity</button>
      </form>
      <section className="mt-6 border-y border-black/15 py-4 dark:border-white/20">
        <h2 className="text-xl font-semibold">{campus.name}: {limit}</h2>
        <p className="mt-1 text-sm">{campus.scope}. {campus.unitLimit}</p>
        <p className="mt-2 text-sm"><a className="underline" href={campus.source}>Read the campus housing policy</a> for room-specific rules.</p>
      </section>
      <div aria-live="polite" className="mt-4">
        {invalid && <p>Enter a positive number such as 3.5.</p>}
        {result && <p className="font-semibold">{ResultText[result.result]} for {result.capacity} cu. ft.</p>}
      </div>
      <h2 className="mt-6 text-lg font-semibold">Compare example models</h2>
      <ul className="mt-2 divide-y divide-black/15 dark:divide-white/20">
        {DormFridgeExamples.map(item => {
          const fit = checkDormFridgeCapacity(campusId, String(item.capacity));
          return <li key={item.variantId} className="py-3">
            <p className="font-medium">{item.model} · {item.capacity} cu. ft.</p>
            {fit.result === 'within'
              ? <a className="mt-1 inline-block underline" href={dormFridgeItemPath(item.variantId)}
                onClick={() => sendShopNobiEvent(eventPrefix + 'Exact Item Selected', { campusId, variantId: item.variantId })}
                onAuxClick={event => {
                  if (event.button === 1) sendShopNobiEvent(eventPrefix + 'Exact Item Selected', { campusId, variantId: item.variantId });
                }}>See this listing</a>
              : <p className="mt-1 text-sm">{ResultText[fit.result]}</p>}
          </li>;
        })}
      </ul>
      <p className="mt-4 text-sm"><a className="underline" href={DormFridgeReturnPath}>Browse other refrigerators</a></p>
    </section>
  </PageLayout>;
}
