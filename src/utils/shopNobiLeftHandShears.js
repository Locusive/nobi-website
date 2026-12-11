import { sendShopNobiEvent } from './shopNobiOutboundClick.js';

export const LeftHandShearsCategory = 'hobbies-creative-arts';
export const LeftHandShearsSlug = 'craft-office-scissors';
export const LeftHandShearsId = 'verified-left-hand-blades';
const campaign = 'verified_left_hand_blades_20261211';
export const LeftHandShearsEntry = '/shop/s/' + LeftHandShearsSlug + '?' + new URLSearchParams({
  utm_source: 'shop_nobi',
  utm_medium: 'hobbies_category',
  utm_campaign: campaign,
}) + '#' + LeftHandShearsId;

export const LeftHandBladeEvidence = 'https://ldhscissors.com/blogs/news/how-to-transition-to-true-left-handed-scissors';
export const LeftHandFabricShears = [
  {
    sku: 'Y1508LH',
    title: 'LDH 8″ Lightweight Fabric Scissors, black',
    use: 'Blunted tips for trimming light- to medium-weight fabric.',
    url: 'https://ldhscissors.com/products/true-left-handed-lightweight-fabric-scissors?variant=40409077088409',
  },
  {
    sku: 'FH10LH',
    title: 'LDH 10″ Midnight Fabric Shears, rubber handle',
    use: 'Heavier shears for thick material and multiple layers.',
    url: 'https://ldhscissors.com/products/true-left-handed-10-midnight-edition-fabric-shears?variant=46389225849068',
  },
];

export function leftHandShearsArrival(search, referrer) {
  if (referrer && !/^https?:\/\/(?:[^/]+\.)?nobi\.ai(?:\/|$)/i.test(referrer)) return 'Outside Referrer';

  const tags = new URLSearchParams(search);
  if (tags.get('utm_source') === 'shop_nobi' && tags.get('utm_medium') === 'hobbies_category'
    && tags.get('utm_campaign') === campaign) return 'Hobbies Category';
  return referrer ? 'Other Shop Nobi Entry' : 'Unknown Referrer';
}

export function recordLeftHandShears(action, sku) {
  sendShopNobiEvent('Shop Nobi Left Hand Shears ' + action, sku ? { sku } : {});
}
