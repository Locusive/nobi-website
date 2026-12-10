import { sendShopNobiEvent } from './shopNobiOutboundClick.js';

const campaign = 'peer_headphone_choice_20261210';

export const PeerChoiceSeo = {
  path: '/tools/headphone-choice',
  title: 'Ask a friend which headphones to pick | Shop Nobi',
  description: 'Send two JBL headphone options to a friend and let them send their choice back with a link.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Ask a friend which headphones to pick',
    applicationCategory: 'ShoppingApplication', operatingSystem: 'Web',
    url: 'https://nobi.ai/tools/headphone-choice',
  },
};

export const peerChoiceCategorySlug = 'wireless-noise-cancelling-headphones-under-300';

export const headphoneChoices = [
  { key: 'over-ear', name: 'JBL Live 770NC', fit: 'Over-ear · white', variantId: 'e15feb0e-8a29-4e04-a53c-26b07fdfaadc' },
  { key: 'on-ear', name: 'JBL Live 670NC', fit: 'On-ear · white', variantId: '28376d0e-6786-43db-a765-d68bb2d564f4' },
];

const traffic = new URLSearchParams({ utm_source: 'peer_choice', utm_medium: 'shopper_referral', utm_campaign: campaign });

export function readPeerChoice(search) {
  const params = new URLSearchParams(search);
  return {
    isInvitation: params.get('from') === 'invite',
    reply: headphoneChoices.find(choice => choice.key === params.get('choice')),
  };
}

export function peerChoiceShareUrl(origin, choice) {
  const url = new URL(PeerChoiceSeo.path, origin);
  url.search = traffic.toString();
  if (choice) url.searchParams.set('choice', choice.key);
  else url.searchParams.set('from', 'invite');
  return url.href;
}

export function peerChoiceListingPath(choice, isPeerArrival) {
  const path = `/shop/item/${choice.variantId}`;
  return isPeerArrival ? `${path}?${traffic}` : path;
}

export function isPeerChoiceVariant(variantId) {
  return headphoneChoices.some(choice => choice.variantId === variantId);
}

export function isPeerChoiceListing(variantId, params) {
  return isPeerChoiceVariant(variantId) && [...traffic].every(([key, value]) => params.get(key) === value);
}

export function recordPeerChoice(action, details = {}) {
  sendShopNobiEvent('Shop Nobi Peer Choice', { action, choiceCampaign: campaign, ...details });
}
