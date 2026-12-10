import React, { useEffect, useState } from "react";
import PageLayout from "../components/PageLayout.jsx";
import ShopNobiBarcodeLookup from "../components/shopNobi/ShopNobiBarcodeLookup.jsx";
import { useSEO } from "../hooks/useSEO.js";
import { DesktopProductShortcut, recordSearchFromLink, SearchFromLinkSeo, searchFromLinkPath, suggestSearchFromLink } from "../utils/searchFromLink.js";

const InputClass = "mt-2 w-full rounded-lg border border-black/30 bg-white p-3 text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600";

export default function SearchFromLink() {
  useSEO(SearchFromLinkSeo);
  const [link, setLink] = useState("");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [reviewed, setReviewed] = useState(false);
  useEffect(() => {
    if (window.shopNobiShortcutWords) {
      setQuery(window.shopNobiShortcutWords);
      delete window.shopNobiShortcutWords;
    }
    recordSearchFromLink("Shop Nobi Link Search Landing", window);
  }, []);
  const useLink = event => {
    event.preventDefault();
    const result = suggestSearchFromLink(link);
    setQuery(result.query);
    setMessage(result.error);
    setReviewed(true);
  };
  const search = event => {
    event.preventDefault();
    const words = query.trim().replace(/\s+/g, " ");
    if (words.length < 3) { setMessage("Add a few words about the product before searching."); return; }
    recordSearchFromLink("Shop Nobi Link Search Submitted", window);
    window.location.assign(searchFromLinkPath(words, window.location.href));
  };
  return <PageLayout active="shop"><div className="mx-auto max-w-4xl px-6 pb-16 text-black dark:text-white">
    <header className="max-w-3xl py-10"><p className="text-sm font-semibold uppercase tracking-widest text-purple-700 dark:text-purple-300">Shopping, starting from what you found</p><h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">See more options from a product link</h1><p className="mt-5 text-lg">Found something at one store? Paste its link to get a suggested search, edit the words, then search Shop Nobi across stores.</p></header>
    <noscript><p className="mb-5">Enable JavaScript to suggest search words from a link. You can still <a className="underline" href="/shop">search Shop Nobi directly</a>.</p></noscript>
    <form onSubmit={useLink} className="rounded-2xl border border-black/15 p-6 dark:border-white/20"><label htmlFor="source-link" className="font-semibold">Product link</label><input id="source-link" type="url" inputMode="url" autoComplete="url" placeholder="https://store.example/products/product-name" value={link} onChange={event => { setLink(event.target.value); setReviewed(false); setMessage(""); }} className={InputClass} /><p className="mt-2 text-sm text-black/65 dark:text-white/70">We read words from the link’s path in your browser. We do not visit the retailer link, read its page, or copy tracking parameters.</p><button type="submit" className="mt-5 rounded-lg bg-purple-700 px-5 py-3 font-semibold text-white">Suggest search words</button></form>
    <form onSubmit={search} className="mt-6 rounded-2xl border border-black/15 p-6 dark:border-white/20"><label htmlFor="search-words" className="font-semibold">Your search words</label><input id="search-words" type="text" maxLength="120" autoComplete="off" value={query} onChange={event => { setQuery(event.target.value); setMessage(""); }} className={InputClass} aria-describedby="search-words-help" /><p id="search-words-help" className="mt-2 text-sm text-black/65 dark:text-white/70">Review or replace the suggestion. You can also type a search without a link. A URL may not contain the exact product name or variant.</p>{message && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">{message}</p>}<button type="submit" className="mt-5 rounded-lg bg-purple-700 px-5 py-3 font-semibold text-white">Search Shop Nobi</button>{reviewed && !message && <p className="mt-3 text-sm">Ready when these words describe what you want to compare.</p>}</form>
    <details className="mt-8 rounded-2xl border border-black/15 p-6 dark:border-white/20">
      <summary className="cursor-pointer font-semibold">Add a desktop shopping shortcut</summary>
      <p className="mt-3 text-sm">Create a bookmark named <strong>Compare in Shop Nobi</strong> and paste the code below into its URL field. Click it while viewing a retailer’s product page to open this tool. You’ll review any suggested words before searching.</p>
      <label htmlFor="shop-shortcut-code" className="mt-4 block text-sm font-semibold">Bookmark URL</label>
      <textarea id="shop-shortcut-code" readOnly rows={3} value={DesktopProductShortcut} className={InputClass} />
      <p className="mt-2 text-sm text-black/65 dark:text-white/70">The shortcut reads product words from supported page paths. It does not read page contents or transfer the retailer address or tracking parameters. If no words appear, enter the product name here.</p>
    </details>
    <p className="mt-7 max-w-3xl text-sm text-black/65 dark:text-white/70">This is a search starting point, not a match, price or stock check. Confirm the exact item, seller details and current offer before buying.</p>
    <ShopNobiBarcodeLookup />
  </div></PageLayout>;
}
