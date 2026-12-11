import React, { useEffect, useRef, useState } from 'react';
import {
  DehumidifierRecallBrands, DehumidifierRecallDirectory, DehumidifierRecallId, DehumidifierRecallNotice,
  dehumidifierRecallArrival, matchDehumidifierRecallModel, recordDehumidifierRecall,
} from '../../utils/shopNobiDehumidifierRecall.js';

export default function ShopNobiDehumidifierRecall({ locationKey, search }) {
  const [result, setResult] = useState(undefined);
  const lastArrivalKey = useRef(null);
  const brandRef = useRef(null);
  const modelRef = useRef(null);

  useEffect(() => {
    if (lastArrivalKey.current === locationKey) return;
    lastArrivalKey.current = locationKey;
    recordDehumidifierRecall('Opened: ' + dehumidifierRecallArrival(search, document.referrer));
  }, [locationKey, search]);

  function checkModel(event) {
    event.preventDefault();
    const brand = brandRef.current.value;
    const model = modelRef.current.value;
    if (!model.trim()) return;
    const match = matchDehumidifierRecallModel(brand, model);
    setResult(match);
    recordDehumidifierRecall(match ? 'Model Listed' : 'Model Unlisted In Notice');
  }

  return (
    <section className="mt-4 max-w-3xl rounded-lg border border-black/15 p-4 dark:border-white/20"
      id={DehumidifierRecallId} aria-labelledby="cpsc-dehumidifier-recall-title">
      <h2 id="cpsc-dehumidifier-recall-title" className="font-semibold">Check a model against the 2023 Gree recall</h2>
      <p className="mt-1 text-sm">Use the model number from the label on the front, side or back. This checks only the CPSC’s August 2023 notice.</p>
      <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={checkModel} onChange={() => setResult(undefined)}>
        <label className="text-sm font-medium">Brand
          <select className="mt-1 block rounded-md border border-black/25 bg-white px-2 py-2 text-black" ref={brandRef} required defaultValue="">
            <option value="" disabled>Select the brand</option>
            {DehumidifierRecallBrands.map(brand => <option key={brand}>{brand}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">Model number
          <input className="mt-1 block rounded-md border border-black/25 bg-white px-2 py-2 text-black"
            ref={modelRef} maxLength={40} required autoComplete="off" />
        </label>
        <button className="rounded-md bg-[#6940e8] px-4 py-2 text-sm font-semibold text-white" type="submit">
          Check this notice
        </button>
      </form>
      <div className="mt-3 text-sm" role="status">
        {result && <p>This model appears in the notice. {result.dateCode
          ? 'For this model, the notice specifies date code ' + result.dateCode + '.'
          : 'The notice covers units manufactured from January 2011 through February 2014.'}
          {' '}Confirm your unit against the official notice. If it is recalled, the CPSC says to stop using it, unplug it and contact Gree for a refund.</p>}
        {result === null && <p>No match in this notice. The CPSC’s full dehumidifier list covers other notices and models.</p>}
      </div>
      <p className="mt-3 text-sm">
        <a className="font-medium underline" href={DehumidifierRecallNotice}
          onClick={() => recordDehumidifierRecall('Official Notice Selected')}>Read the official notice and refund instructions</a>
        {' · '}
        <a className="underline" href={DehumidifierRecallDirectory}
          onClick={() => recordDehumidifierRecall('Official Directory Selected')}>All CPSC dehumidifier recalls</a>
      </p>
    </section>
  );
}
