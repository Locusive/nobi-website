import React, { useEffect, useRef, useState } from 'react';
import PageLayout from '../components/PageLayout.jsx';
import { useSEO } from '../hooks/useSEO.js';
import {
  matchSpanishCatalogTopic, recordSpanishCatalogAction, SpanishCatalogSeo, spanishCatalogTopics, spanishTopicPath,
} from '../utils/shopNobiSpanishCatalog.js';

export default function ShopNobiSpanishCatalog() {
  useSEO(SpanishCatalogSeo);
  const [words, setWords] = useState('');
  const [topic, setTopic] = useState(null);
  const [checked, setChecked] = useState(false);
  const recordedView = useRef(false);

  useEffect(() => {
    if (recordedView.current) return;
    recordedView.current = true;
    recordSpanishCatalogAction('landing');
  }, []);

  function checkTopic(event) {
    event.preventDefault();
    const match = matchSpanishCatalogTopic(words);
    setChecked(true);
    setTopic(match);
    recordSpanishCatalogAction(match ? 'lookup-matched' : 'lookup-unmatched', match);
  }

  return <PageLayout active="shop">
    <div lang="es" className="mx-auto max-w-3xl px-6 py-12 text-black dark:text-white">
      <h1 className="text-4xl font-semibold tracking-tight">Busca productos en español</h1>
      <p className="mt-4">Busca una de estas tres categorías. Los listados y las tiendas están en inglés.</p>
      <form className="mt-8" onSubmit={checkTopic}>
        <label className="block font-semibold" htmlFor="spanish-catalog-query">¿Qué estás buscando?</label>
        <input id="spanish-catalog-query" type="text" value={words} maxLength="70" autoComplete="off" required
          className="mt-2 block w-full rounded-lg border border-black/30 bg-white p-3 text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600"
          onChange={event => { setWords(event.target.value); setTopic(null); setChecked(false); }} />
        <button className="mt-3 rounded-lg bg-purple-700 px-4 py-3 font-semibold text-white" type="submit">Buscar categoría</button>
      </form>
      <div className={checked ? 'mt-5' : undefined} role="status">
        {checked && (topic ? <a className="underline" href={spanishTopicPath(topic)} onClick={() => recordSpanishCatalogAction('category-selected', topic)}>
          Ver listados de {topic.name.toLowerCase()} (en inglés)
        </a> : <p>No encontramos esa categoría. Elige una opción de la lista.</p>)}
      </div>
      <ul aria-label="Categorías disponibles" className="mt-8 flex flex-wrap gap-4">
        {spanishCatalogTopics.map(option => <li key={option.slug}>
          <a className="underline" href={spanishTopicPath(option)} onClick={() => recordSpanishCatalogAction('category-selected', option)}>
            {option.name}
          </a>
        </li>)}
      </ul>
    </div>
  </PageLayout>;
}
