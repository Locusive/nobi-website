import { sendShopNobiEvent } from './shopNobiOutboundClick.js';

export const DehumidifierRecallSlug = 'dehumidifiers';
export const DehumidifierRecallCategory = 'household-appliances';
export const DehumidifierRecallId = 'cpsc-dehumidifier-recall-lookup';
export const DehumidifierRecallNotice = 'https://www.cpsc.gov/Recalls/2023/Gree-Recalls-1-56-Million-Dehumidifiers-Due-to-Fire-and-Burn-Hazards-Reports-of-At-Least-23-Fires';
export const DehumidifierRecallDirectory = 'https://www.cpsc.gov/Recall-Products/Dehumidifiers';

// Model labels from the five brand tables in the 2023 CPSC notice. A model match does not establish unit eligibility.
const modelsByBrand = {
  Kenmore: [
    '407.53530310', '407.53550310', '407.53570310', '407.53571310',
  ],
  GE: [
    'ADEH50LPQ1', 'ADEH50LQQ1', 'ADEH50LRL1', 'ADEL30LRQ1',
    'ADEL50LRL1', 'ADEL70LRL1', 'ADER30LPQ1', 'ADER30LQQ1',
    'ADER40LPQ1', 'ADER40LQQ1', 'ADER50LPQ1', 'ADER50LQQ1',
    'ADER50LRL1', 'ADER50LSL1', 'ADER65LPQ1', 'ADER65LQQ1',
    'ADER70LRL1', 'ADEW30LPQ1', 'ADEW30LQQ1', 'ADEW50LPQ1',
    'ADEW50LQQ1', 'ADEW50LRL1', 'ADEW65LPQ1', 'ADEW65LQQ1',
    'ADEW70LRL1',
  ],
  SoleusAir: [
    'GL-DEH-45F-2Q3', 'GL-DEH-70EIP-6L3', 'GL-DEH-70F-2L3', 'GM-DEH-30M-1Q3',
    'GM-DEH-45-1Q3', 'GM-DEH-70-1L3', 'SG-DEH-25-4', 'SG-DEH-30E-1Q3',
    'SG-DEH-45E-1Q3', 'SG-DEH-70E-1L3', 'SG-DEH-70E-2L3',
  ],
  Seabreeze: [
    'DH470SB',
  ],
  Norpole: [
    'NPDH30PG-1',
  ],
};
export const DehumidifierRecallBrands = Object.keys(modelsByBrand);
const campaign = 'dehumidifier_cpsc_model_20261211';
export const DehumidifierRecallEntry = '/shop/s/' + DehumidifierRecallSlug + '?' + new URLSearchParams({
  utm_source: 'shop_nobi',
  utm_medium: 'household_appliances_category',
  utm_campaign: campaign,
}) + '#' + DehumidifierRecallId;

export function matchDehumidifierRecallModel(brand, model) {
  if (!Object.hasOwn(modelsByBrand, brand) || typeof model !== 'string') return null;
  const label = model.trim().toUpperCase().replace(/\s+/g, ' ');
  // CPSC shows SoleusAir suffixes both with and without a separating space.
  const modelNumber = brand === 'SoleusAir' ? label.replace(/ ([LQ]3)$/, '$1') : label;
  if (!modelsByBrand[brand].includes(modelNumber)) return null;
  const dateCode = brand === 'GE' && modelNumber === 'ADER50LSL1' ? '01/14' : null;
  return { dateCode };
}

export function dehumidifierRecallArrival(search, referrer) {
  if (referrer && !/^https?:\/\/(?:[^/]+\.)?nobi\.ai(?:\/|$)/i.test(referrer)) return 'Outside Referrer';
  const tags = new URLSearchParams(search);
  if (tags.get('utm_source') === 'shop_nobi' && tags.get('utm_medium') === 'household_appliances_category'
    && tags.get('utm_campaign') === campaign) return 'Appliances Category';
  return referrer ? 'Other Shop Nobi Entry' : 'Unknown Referrer';
}

export function recordDehumidifierRecall(action) {
  sendShopNobiEvent('Shop Nobi CPSC Dehumidifier Recall ' + action, {});
}
