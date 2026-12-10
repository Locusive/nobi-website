import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import PageLayout from '../components/PageLayout.jsx';
import { useSEO } from '../hooks/useSEO.js';
import {
  headphoneChoices, peerChoiceListingPath, peerChoiceShareUrl, PeerChoiceSeo, readPeerChoice, recordPeerChoice,
} from '../utils/shopNobiPeerChoice.js';

export default function ShopNobiPeerChoice() {
  useSEO(PeerChoiceSeo);
  const { key, search } = useLocation();
  const { isInvitation, reply } = readPeerChoice(search);
  const [selection, setSelection] = useState(null);
  const [link, setLink] = useState('');
  const [status, setStatus] = useState('');
  const lastView = useRef(null);

  useEffect(() => {
    if (lastView.current === key) return;
    lastView.current = key;
    recordPeerChoice(reply ? 'reply-opened' : isInvitation ? 'invitation-opened' : 'starter-opened',
      reply ? { choice: reply.key } : {});
  }, [isInvitation, key, reply]);

  function choose(choice) {
    setSelection(choice);
    setLink('');
    setStatus('');
    recordPeerChoice('choice-made', { choice: choice.key });
  }

  async function copyLink(choice) {
    const target = peerChoiceShareUrl(window.location.origin, choice);
    try {
      await navigator.clipboard.writeText(target);
      setLink('');
      setStatus(choice ? 'Link copied. Paste it into your reply.' : 'Link copied. Paste it into a message to your friend.');
      recordPeerChoice(choice ? 'reply-link-copied' : 'invitation-link-copied', choice ? { choice: choice.key } : {});
    } catch {
      setLink(target);
      setStatus('Copy the link below.');
    }
  }

  return <PageLayout active="shop">
    <div className="mx-auto max-w-3xl px-6 py-12 text-black dark:text-white">
      <h1 className="text-4xl font-semibold tracking-tight">Help pick a pair of headphones</h1>
      {reply ? <p className="mt-4">Choice received: <strong>{reply.name}</strong>.</p> :
        <p className="mt-4">{isInvitation ? 'Which pair would you choose?' : 'Send these two JBL options to a friend and ask which they’d pick.'}</p>}
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {(reply ? [reply] : headphoneChoices).map(choice => <li className="rounded-lg border border-black/20 p-4 dark:border-white/30" key={choice.key}>
          <h2 className="font-semibold">{choice.name}</h2>
          <p className="mt-1">{choice.fit}</p>
          <a className="mt-3 inline-block underline" href={peerChoiceListingPath(choice, isInvitation || Boolean(reply))}>View {choice.name} listing</a>
          {isInvitation && !reply && <button className="ml-4 underline px-2 py-2" type="button"
            aria-pressed={selection === choice} onClick={() => choose(choice)}>Pick {choice.name}</button>}
        </li>)}
      </ul>
      {!reply && (!isInvitation || selection) && <button className="mt-6 rounded-lg bg-purple-700 px-4 py-3 font-semibold text-white"
        type="button" onClick={() => copyLink(selection)}>{isInvitation ? 'Copy my choice to send back' : 'Copy link to ask a friend'}</button>}
      <p className="mt-3" role="status">{status}</p>
      {link && <label className="mt-2 block">Link to copy
        <input className="mt-1 block w-full rounded border border-black/30 bg-white p-2 text-black" readOnly
          value={link} onFocus={event => event.target.select()} />
      </label>}
    </div>
  </PageLayout>;
}
