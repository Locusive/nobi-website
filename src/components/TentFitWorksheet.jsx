import React, { useState } from "react";
import { calculateTentFitBrief, TentGuideShopUrl } from "../utils/tentFitBrief.js";

const fieldClass = "mt-2 w-full rounded-xl border border-slate-400 bg-white px-3 py-2 text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700";

export default function TentFitWorksheet() {
  const [values, setValues] = useState({ partySize: "", padWidths: "", gearInside: "", distanceMiles: "" });
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [copyState, setCopyState] = useState("");
  const update = (key, value) => {
    setValues(previous => ({ ...previous, [key]: value }));
    setErrors(previous => ({ ...previous, [key]: null }));
    setResult(null);
    setCopyState("");
  };
  const submit = event => {
    event.preventDefault();
    const next = calculateTentFitBrief(values);
    setErrors(next.errors);
    setResult(Object.keys(next.errors).length ? null : next);
    setCopyState("");
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.brief);
      setCopyState("Brief copied. Paste it into your notes or a search.");
    } catch {
      setCopyState("Clipboard unavailable. Select and copy the brief below.");
    }
  };

  return <section aria-labelledby="tent-worksheet-heading" className="my-10 rounded-3xl border border-slate-300 bg-slate-50 p-5 text-slate-900 shadow-sm sm:p-8">
    <p className="m-0 text-sm font-semibold uppercase tracking-widest text-violet-800">Your tent brief</p>
    <h2 id="tent-worksheet-heading" className="mt-2 text-2xl font-bold">See what your pads need</h2>
    <p className="mt-2">Enter your own measurements. This makes a checklist; it cannot certify that any tent fits without the maker's floor diagram.</p>
    <form onSubmit={submit} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="tent-party-size" className="font-semibold">People sleeping inside</label>
        <select id="tent-party-size" value={values.partySize} onChange={event => update("partySize", event.target.value)} className={fieldClass} aria-invalid={!!errors.partySize} aria-describedby={errors.partySize ? "tent-party-error" : undefined}>
          <option value="">Choose a number</option>
          {[1, 2, 3, 4].map(number => <option key={number} value={number}>{number}</option>)}
        </select>
        {errors.partySize && <p id="tent-party-error" role="alert" className="mt-1 text-sm text-red-700">{errors.partySize}</p>}
      </div>
      <div>
        <label htmlFor="tent-pad-widths" className="font-semibold">Each sleeping pad's width, in inches</label>
        <input id="tent-pad-widths" type="text" inputMode="decimal" placeholder="For two pads: 20, 25" value={values.padWidths} onChange={event => update("padWidths", event.target.value)} className={fieldClass} aria-invalid={!!errors.padWidths} aria-describedby={`tent-pad-help${errors.padWidths ? " tent-pad-error" : ""}`} />
        <p id="tent-pad-help" className="mt-1 text-sm">Separate widths with commas. Include one width per person.</p>
        {errors.padWidths && <p id="tent-pad-error" role="alert" className="mt-1 text-sm text-red-700">{errors.padWidths}</p>}
      </div>
      <div>
        <label htmlFor="tent-gear" className="font-semibold">Where will packs and shoes go?</label>
        <select id="tent-gear" value={values.gearInside} onChange={event => update("gearInside", event.target.value)} className={fieldClass} aria-invalid={!!errors.gearInside} aria-describedby={errors.gearInside ? "tent-gear-error" : undefined}>
          <option value="">Choose a place</option>
          <option value="yes">Inside the sleeping area</option>
          <option value="no">Outside it or in a vestibule</option>
        </select>
        {errors.gearInside && <p id="tent-gear-error" role="alert" className="mt-1 text-sm text-red-700">{errors.gearInside}</p>}
      </div>
      <div>
        <label htmlFor="tent-walk" className="font-semibold">How far will you carry it? Miles</label>
        <input id="tent-walk" type="number" min="0" max="100" step="0.1" inputMode="decimal" placeholder="For a campsite by car: 0" value={values.distanceMiles} onChange={event => update("distanceMiles", event.target.value)} className={fieldClass} aria-invalid={!!errors.distanceMiles} aria-describedby={errors.distanceMiles ? "tent-walk-error" : undefined} />
        {errors.distanceMiles && <p id="tent-walk-error" role="alert" className="mt-1 text-sm text-red-700">{errors.distanceMiles}</p>}
      </div>
      <button type="submit" className="rounded-xl bg-violet-800 px-5 py-3 font-semibold text-white hover:bg-violet-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 sm:col-span-2">Make my checklist</button>
    </form>
    <div aria-live="polite" aria-atomic="true" className="mt-6">
      {result && <div className="rounded-2xl bg-white p-5 shadow-sm">
        <h3 className="text-xl font-bold">Start with {result.combinedWidth} inches of pad width</h3>
        <p className="mt-2">This is the combined width of your pads. It is not a tent recommendation or a measured clearance.</p>
        <label htmlFor="tent-brief" className="mt-4 block font-semibold">Your copyable brief</label>
        <textarea id="tent-brief" readOnly value={result.brief} rows="6" className={`${fieldClass} resize-y`} />
        <button type="button" onClick={copy} className="mt-3 rounded-xl border border-violet-800 px-4 py-2 font-semibold text-violet-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700">Copy brief</button>
        {copyState && <p role="status" className="mt-2 text-sm">{copyState}</p>}
        <p className="mt-5"><a href={TentGuideShopUrl} className="font-semibold text-violet-800 underline underline-offset-4">Compare current tents in Shop Nobi</a>. The search opens blank so you can enter the terms that matter to you.</p>
      </div>}
    </div>
  </section>;
}
