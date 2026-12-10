export const ConditionComparePath = '/tools/bose-new-vs-refurbished';
export const ConditionCompareCampaign = 'bose_exact_condition_match_20261210';
export const ConditionCompareCategory = 'wireless-noise-cancelling-headphones-under-300';
export const ConditionCompareEntry = ConditionComparePath + '?utm_source=shop_nobi&utm_medium=headphone_category&utm_campaign=' + ConditionCompareCampaign;
const ManufacturerOrigin = 'https://www.bose.com';
const Offers = {
  new: {
    path: '/p/headphones/quietcomfort-acoustic-noise-cancelling-headphones/QC-HEADPHONEARN.html',
    parameter: 'dwvar_QC-HEADPHONEARN_color',
  },
  refurbished: {
    path: '/p/refurbished/quietcomfort-acoustic-noise-cancelling-headphones/QC-HEADPHONEARN-FR.html',
    parameter: 'dwvar_QC-HEADPHONEARN-FR_color',
  },
};
export const ConditionColors = [
  { id: 'sandstone', label: 'Sandstone', code: 'SANDSTONE' },
  { id: 'petal-pink', label: 'Petal Pink', code: 'PETAL PINK' },
];

export const ConditionCompareSeo = {
  path: ConditionComparePath,
  title: 'Bose QuietComfort new vs. certified refurbished | Shop Nobi',
  description: 'Find new and Bose Certified Refurbished QuietComfort headphones in the same color at Bose.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Bose QuietComfort condition comparison',
    url: 'https://nobi.ai' + ConditionComparePath, operatingSystem: 'Web', applicationCategory: 'ShoppingApplication',
  },
};

export function getConditionOffer(color, condition) {
  const offer = Offers[condition];
  const choice = ConditionColors.find(row => row.id === color);
  if (!choice || !offer?.path) return null;
  const url = new URL(offer.path, ManufacturerOrigin);
  url.searchParams.set(offer.parameter, choice.code);
  return url.href;
}

export function matchConditionListing(value) {
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  if (url.origin !== ManufacturerOrigin || url.username || url.password) return null;
  const offer = Object.values(Offers).find(candidate => url.pathname === candidate.path);
  if (!offer) return null;
  const selectedColors = url.searchParams.getAll(offer.parameter);
  if (selectedColors.length !== 1) return null;
  return ConditionColors.find(row => row.code === selectedColors[0])?.id ?? null;
}

export function classifyConditionArrival(href, referrer) {
  const page = new URL(href);
  if (referrer) {
    try {
      if (!/(^|\.)nobi\.ai$/i.test(new URL(referrer).hostname)) return 'Outside Referrer';
    } catch {
      return 'Unknown Referrer';
    }
  }
  if (page.searchParams.get('utm_campaign') === ConditionCompareCampaign
      && page.searchParams.get('utm_source') === 'shop_nobi'
      && page.searchParams.get('utm_medium') === 'headphone_category') return 'Headphone Category';
  return referrer ? 'Other Shop Nobi Entry' : 'Unknown Referrer';
}
