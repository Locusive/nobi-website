import { sendShopNobiEvent } from './shopNobiOutboundClick.js';

export const DreoFilterMatchSeo = {
  path: '/tools/dreo-filter-match',
  title: 'Find a DREO replacement filter by model | Shop Nobi',
  description: 'Enter the model on your DREO 338, 338S or Macro AP505S to find the matching original replacement filter.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'DREO replacement filter match',
    applicationCategory: 'ShoppingApplication', operatingSystem: 'Web', url: 'https://nobi.ai/tools/dreo-filter-match',
  },
};

const filters = [
  {
    id: '338-series', name: 'DREO 338 or 338S', labels: ['338', '338S', 'DRHAP008', 'DRHAP008S'],
    source: 'https://www.dreo.com/products/replacement-filter-for-338',
    listings: [{ variantId: '421f7ffe-f07f-4713-82a5-4601c185046f', label: '338 / 338S filter (black or white units)' }],
  },
  {
    id: '505s', name: 'DREO Macro AP505S', labels: ['505S', 'AP505S', 'MACROAP505S', 'DRHAP005S'],
    source: 'https://www.dreo.com/products/air-purifier-replacement-filter-for-dr-hap005s',
    listings: [
      { variantId: '38709448-50a3-45ac-a68a-463efe339c51', label: 'Macro AP505S filter — black' },
      { variantId: '437c11e2-bb13-48e3-824b-379f2480f196', label: 'Macro AP505S filter — white' },
    ],
  },
];
const variantIds = new Set(filters.flatMap(filter => filter.listings.map(listing => listing.variantId)));
const campaign = 'dreo_filter_match_20261210';
const tags = `utm_source=model_label&utm_medium=owner_compatibility&utm_campaign=${campaign}`;

export function matchDreoFilter(value) {
  const label = value.trim().toUpperCase().replace(/^DREO\s+/, '').replace(/[\s-]/g, '');
  return filters.find(filter => filter.labels.includes(label)) ?? null;
}

export function dreoFilterListingPath(variantId) {
  return `/shop/item/${variantId}?${tags}`;
}

export function isDreoFilterArrival(variantId, params) {
  return variantIds.has(variantId) && params.get('utm_source') === 'model_label'
    && params.get('utm_medium') === 'owner_compatibility' && params.get('utm_campaign') === campaign;
}

export function recordDreoFilterAction(action, attributes = {}) {
  sendShopNobiEvent('Shop Nobi DREO Filter Match', { action, filterCampaign: campaign, ...attributes });
}
