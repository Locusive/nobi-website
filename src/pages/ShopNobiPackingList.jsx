import React, { useEffect, useRef, useState } from 'react';
import PageLayout from '../components/PageLayout.jsx';
import { useSEO } from '../hooks/useSEO.js';
import { sendShopNobiEvent } from '../utils/shopNobiOutboundClick.js';
import {
  MaxPackingListSize, PackingListCampaign, PackingListExample, PackingListSeo,
  packingListDestination, readPackingList,
} from '../utils/shopNobiPackingList.js';

function recordPackingList(name, details = {}) {
  sendShopNobiEvent(name, { ...details, packingListCampaign: PackingListCampaign });
}

export default function ShopNobiPackingList() {
  useSEO(PackingListSeo);
  const [input, setInput] = useState('');
  const [results, setResults] = useState(null);
  const [fileMessage, setFileMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    recordPackingList('Shop Nobi Packing List Opened');
  }, []);

  function updateInput(value) {
    setInput(value);
    setResults(null);
    setFileMessage('');
  }

  async function readFile(event) {
    const field = event.target;
    const file = field.files?.[0];
    field.value = '';
    if (!file) return;
    if (!/\.(?:txt|md|markdown)$/i.test(file.name) || file.size > MaxPackingListSize) {
      setFileMessage('Choose a text or Markdown file 16 KB or smaller.');
      return;
    }
    setLoading(true);
    try {
      updateInput(await file.text());
    } catch {
      setFileMessage('The file could not be read. Paste your list instead.');
    } finally {
      setLoading(false);
    }
  }

  function match(event) {
    event.preventDefault();
    const answer = readPackingList(input);
    setResults(answer);
    recordPackingList('Shop Nobi Packing List Matched', {
      matchedCategories: answer.matches.length, unmatchedLines: answer.unmatched,
    });
  }

  return <PageLayout active="shop">
    <section className="mx-auto max-w-3xl px-6 py-12 text-black dark:text-white">
      <h1 className="text-4xl font-semibold tracking-tight">Shop from your travel packing list</h1>
      <p className="mt-4">Paste a list from Notes or open a text or Markdown file. Find buying options for travel pillows, toiletry bags, travel and laptop backpacks, winter wool socks, and noise-cancelling headphones. Checked items are skipped. Matching happens on this device.</p>
      <form className="mt-7 space-y-4" onSubmit={match}>
        <label className="block text-sm font-medium" htmlFor="packing-checklist">Packing list, one item per line</label>
        <textarea id="packing-checklist" rows={7} maxLength={MaxPackingListSize} required value={input}
          disabled={loading} spellCheck={false} autoComplete="off" placeholder={PackingListExample}
          onChange={event => updateInput(event.target.value)}
          className="block w-full rounded-lg border border-black/25 bg-white p-3 text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600" />
        <div className="flex flex-wrap items-center gap-4">
          <label className="grid gap-1 text-sm font-medium">Open a text or Markdown file
            <input type="file" accept=".txt,.md,.markdown,text/plain,text/markdown" disabled={loading} onChange={readFile} />
          </label>
          <button className="rounded-lg bg-[#6940e8] px-4 py-2 font-semibold text-white" type="submit" disabled={loading}>Match packing items</button>
        </div>
        {fileMessage && <p className="text-sm" role="status">{fileMessage}</p>}
      </form>
      {results && <div className="mt-8" aria-live="polite">
        {results.matches.length > 0 ? <>
          <h2 className="text-lg font-semibold">Matches on your list</h2>
          <ul className="mt-3 space-y-2">
            {results.matches.map(category => <li key={category.slug}>
              <a href={packingListDestination(category)} className="underline underline-offset-2"
                onClick={() => recordPackingList('Shop Nobi Packing List Category Click', { category: category.slug })}>
                Shop {category.label.toLowerCase()}
              </a>
            </li>)}
          </ul>
        </> : <p>No supported packing items matched.</p>}
        {results.unmatched > 0 && <p className="mt-4 text-sm">Unmatched items are still in your list above.</p>}
      </div>}
    </section>
  </PageLayout>;
}
