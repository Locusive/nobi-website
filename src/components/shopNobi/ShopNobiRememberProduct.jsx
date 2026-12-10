import React, { useEffect, useState } from 'react';
import {
  changeRememberedProduct, readRememberedProduct, recordRememberProduct, rememberedProductPath,
} from '../../utils/shopNobiRememberProduct.js';

function useRememberedProduct() {
  const [product, setProduct] = useState(null);
  useEffect(() => {
    function refresh() {
      setProduct(readRememberedProduct());
    }
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, []);
  return [product, () => setProduct(readRememberedProduct())];
}

export function SaveExactProduct({ variantId }) {
  const [product, refresh] = useRememberedProduct();
  const [status, setStatus] = useState('');
  const alreadySaved = product?.variantId === variantId;
  function save() {
    if (!changeRememberedProduct(variantId)) {
      setStatus('This browser could not save the listing.');
      return;
    }
    refresh();
    setStatus('Saved. You can reopen it from Shop Nobi on this device.');
    recordRememberProduct('saved', variantId);
  }
  return <div className="mt-5">
    {alreadySaved ? <p className="text-sm">Saved on this device</p> :
      <button className="underline" type="button" onClick={save}>{product ? 'Replace saved listing' : 'Save listing for later'}</button>}
    <p className="mt-1 text-sm">Reopen one saved listing on this device for up to 7 days.</p>
    <p role="status" className="text-sm">{status}</p>
  </div>;
}

export function RememberedProductEntry() {
  const [product, refresh] = useRememberedProduct();
  const [status, setStatus] = useState('');
  if (!product) return null;

  function remove() {
    if (!changeRememberedProduct(null)) {
      setStatus('This browser could not remove the saved listing.');
      return;
    }
    setStatus('');
    refresh();
  }

  function recordOpen(event) {
    if (event.button !== 0 && event.button !== 1) return;
    const current = readRememberedProduct();
    if (current?.variantId === product.variantId) {
      recordRememberProduct(current.delayed ? 'reopened-after-day' : 'reopened-same-day', current.variantId);
    }
  }

  return <section aria-label="Saved listing" className="mx-auto max-w-6xl px-4 py-3 text-sm text-black dark:text-white">
    <a className="underline" href={rememberedProductPath(product.variantId)}
      onClick={recordOpen} onAuxClick={recordOpen}>Reopen saved listing: {product.name}</a>
    <button className="ml-4 underline" type="button" onClick={remove}>Remove saved listing</button>
    <p role="status">{status}</p>
  </section>;
}
