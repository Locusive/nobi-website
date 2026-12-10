import React, { useId, useState } from 'react';
import {
  recordShoppingRequest, shoppingRequestBudgets, shoppingRequestInvitation, shoppingRequestReply,
} from '../../utils/shopNobiShoppingRequest.js';

const buttonClass = 'rounded-lg bg-[#6940e8] px-4 py-2 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

function CopyRequestLink({ path, label, confirmation, onCopy }) {
  const [status, setStatus] = useState('');
  const [fallback, setFallback] = useState('');

  async function copy() {
    const url = new URL(path, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setFallback('');
      setStatus(confirmation);
      onCopy();
    } catch {
      setFallback(url);
      setStatus('Copy the link below.');
    }
  }

  return <div>
    <button type="button" className={buttonClass} onClick={copy}>{label}</button>
    <p className="mt-2 text-sm" role="status">{status}</p>
    {fallback && <label className="block text-sm">
      Link to copy
      <input className="mt-1 w-full rounded border border-black/25 bg-white px-3 py-2 text-black"
        readOnly value={fallback} onFocus={event => event.target.select()} />
    </label>}
  </div>;
}

export function ShoppingRequestStarter({ slug, request }) {
  const [budget, setBudget] = useState(100);
  const budgetId = useId();
  if (request) return <section className="mt-5 max-w-xl border-l-4 border-[#6940e8] py-1 pl-4">
    <h2 className="text-lg font-semibold">A friend is looking for a {request.topic} up to ${request.budget}</h2>
    <p className="mt-1 text-sm">Pick a listing to check its current price and send it back.</p>
  </section>;

  return <section className="mt-5 max-w-xl border-l-4 border-[#6940e8] py-1 pl-4">
    <h2 className="text-lg font-semibold">Ask a friend to find an option</h2>
    <div className="mt-3 flex flex-wrap items-start gap-3">
      <label htmlFor={budgetId} className="self-start py-2 text-sm">Budget in USD</label>
      <select id={budgetId} className="rounded border border-black/25 bg-white px-2 py-2 text-sm text-black"
        value={budget} onChange={event => setBudget(Number(event.target.value))}>
        {shoppingRequestBudgets.map(amount => <option key={amount} value={amount}>${amount}</option>)}
      </select>
      <CopyRequestLink key={budget} path={shoppingRequestInvitation(slug, budget)} label="Copy request link"
        confirmation="Request link copied. Paste it into a message."
        onCopy={() => recordShoppingRequest('invitation-copied', { slug, budget })} />
    </div>
  </section>;
}

export function ShoppingRequestRecommendation({ request, variantId, eligible }) {
  return <section className="mt-6 border-l-4 border-[#6940e8] py-1 pl-4">
    {eligible ? <CopyRequestLink path={shoppingRequestReply(request, variantId)} label="Copy link to send back"
      confirmation="Recommendation link copied. Paste it into your reply."
      onCopy={() => recordShoppingRequest('recommendation-copied', request, variantId)} />
      : <p className="text-sm">This listing is outside the requested budget.</p>}
    <a className="mt-2 inline-block text-sm underline"
      href={shoppingRequestInvitation(request.slug, request.budget)}>Back to the shopping request</a>
  </section>;
}
