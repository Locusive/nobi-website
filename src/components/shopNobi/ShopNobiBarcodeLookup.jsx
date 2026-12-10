import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { barcodeListingPath, matchPilotBarcode, recordBarcodePilot } from '../../utils/shopNobiBarcodePilot.js';

export default function ShopNobiBarcodeLookup() {
  const { hash } = useLocation();
  const [digits, setDigits] = useState('');
  const [method, setMethod] = useState('typed');
  const [match, setMatch] = useState(null);
  const [message, setMessage] = useState('');
  const [photoSupported, setPhotoSupported] = useState(false);
  const photoAttempt = useRef(0);
  const section = useRef(null);

  useEffect(() => {
    setPhotoSupported(typeof window.BarcodeDetector === 'function' && typeof window.createImageBitmap === 'function');
  }, []);

  useEffect(() => {
    if (hash !== '#package-barcode-check' || !section.current) return undefined;
    section.current.open = true;
    // The route may mount after the router has already restored scroll.
    const frame = requestAnimationFrame(() => section.current?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  function enterDigits(event) {
    photoAttempt.current += 1;
    setDigits(event.target.value);
    setMethod('typed');
    setMatch(null);
    setMessage('');
  }

  async function readPhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const attempt = ++photoAttempt.current;
    setDigits('');
    setMethod('typed');
    setMatch(null);
    setMessage('');
    if (!file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) {
      setMessage('Choose an image up to 8 MB, or enter the barcode.');
      return;
    }
    let bitmap;
    try {
      const detector = new window.BarcodeDetector();
      bitmap = await window.createImageBitmap(file);
      const results = (await detector.detect(bitmap)).filter(({ format }) => format === 'ean_13' || format === 'upc_a');
      if (attempt !== photoAttempt.current) return;
      if (results.length === 1 && /^\d{12,13}$/.test(results[0].rawValue)) {
        setDigits(results[0].rawValue);
        setMethod('photo');
        return;
      }
      setMessage('Use a photo with one visible barcode, or enter the digits.');
    } catch {
      if (attempt === photoAttempt.current) setMessage('Could not read this photo. Enter the barcode digits below.');
    } finally {
      bitmap?.close();
    }
  }

  function checkBarcode(event) {
    event.preventDefault();
    photoAttempt.current += 1;
    const product = matchPilotBarcode(digits);
    setMatch(product);
    setMessage(product ? '' : 'No exact match for this barcode in the two-item trial.');
    recordBarcodePilot(product ? 'lookup-matched' : 'lookup-unmatched', {
      inputMethod: method, ...(product ? { variantId: product.variantId } : {}),
    });
  }

  return <details ref={section} id="package-barcode-check" className="mt-8 scroll-mt-20 rounded-2xl border border-black/15 p-6 dark:border-white/20">
    <summary className="cursor-pointer font-semibold">Check a product barcode</summary>
    <p className="mt-3 text-sm">This trial covers the LEGO Classic Large Creative Brick Box and LEGO How We Create Inspiration Deck.</p>
    {photoSupported && <label className="mt-4 block text-sm">
      Photo of the barcode
      <input className="mt-1 block max-w-full" type="file" accept="image/*" capture="environment" onChange={readPhoto} />
      <span className="mt-1 block">Shop Nobi reads the photo on this device.</span>
    </label>}
    <form className="mt-4" onSubmit={checkBarcode}>
      <label className="block text-sm font-semibold" htmlFor="package-barcode">Barcode digits</label>
      <input id="package-barcode" className="mt-2 max-w-full rounded border border-black/30 bg-white p-2 text-black"
        type="text" inputMode="numeric" autoComplete="off" maxLength="25" required value={digits} onChange={enterDigits} />
      <button type="submit" className="mt-3 block rounded bg-purple-700 px-4 py-2 font-semibold text-white">Check listing</button>
    </form>
    {message && <p className="mt-3 text-sm" role="status">{message}</p>}
    {match && <a className="mt-3 block underline" href={barcodeListingPath(match.variantId)}>View {match.name} on Shop Nobi</a>}
  </details>;
}
