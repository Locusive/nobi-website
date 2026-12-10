import { sendShopNobiEvent } from './shopNobiOutboundClick.js';

const campaign = 'lego_package_barcode_20261210';
const barcodeTags = `utm_source=package_barcode&utm_medium=in_store_lookup&utm_campaign=${campaign}`;
const catalog = new Map([
  ['0673419233606', { variantId: '6ba9d16c-ee58-4bc1-a87f-5afc1f8fc7ab', name: 'LEGO Classic Large Creative Brick Box' }],
  ['9781797221779', { variantId: 'ae7f55e0-65de-44f1-9082-1634b104c8d7', name: 'LEGO How We Create Inspiration Deck' }],
]);

export function matchPilotBarcode(value) {
  const digits = value.trim().replace(/[\s-]/g, '');
  if (!/^\d{12,13}$/.test(digits)) return null;
  return catalog.get(digits.padStart(13, '0')) ?? null;
}

export function barcodeListingPath(variantId) {
  return `/shop/item/${variantId}?${barcodeTags}`;
}

export function isBarcodePilotArrival(variantId, tags) {
  return [...catalog.values()].some(product => product.variantId === variantId)
    && tags.get('utm_source') === 'package_barcode'
    && tags.get('utm_medium') === 'in_store_lookup'
    && tags.get('utm_campaign') === campaign;
}

export function recordBarcodePilot(action, details = {}) {
  sendShopNobiEvent('Shop Nobi Package Barcode', { action, barcodeCampaign: campaign, ...details });
}
