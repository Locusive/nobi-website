export const GrinderFitCategory = 'coffee-grinders';
export const GrinderFitCampaign = 'grinder_footprint_print_20261210';
export const GrinderFitPath = '/tools/grinder-fit';

export const GrinderFitModels = [
  {
    key: 'encore',
    name: 'Baratza Encore 485',
    variantId: '7b59f56a-1f67-48a9-a14a-ca0e5882140f',
    sides: [120, 160],
    height: 350,
    source: 'https://ep-shopify.s3.amazonaws.com/related-documents/baratza/encore/baratza-encore-specs.pdf#page=2',
  },
  {
    key: 'infinity',
    name: 'Capresso Infinity Plus 575.05',
    variantId: '2b8c5f3f-186d-49e5-9bc5-991c7867f81d',
    sides: [127, 196.85],
    height: 285.75,
    source: 'https://www.capresso.com/summer-savings-2023/infinity-plus-conical-burr-grinder-stainless-steel.html',
  },
];

export function grinderFitModel(key) {
  return GrinderFitModels.find(model => model.key === key);
}

export function grinderFitSheet(model) {
  return `${GrinderFitPath}?model=${model.key}`;
}

export function grinderFitPaperReturn(model) {
  return `/shop/s/${GrinderFitCategory}?paper=${model.key}#countertop-fit`;
}

export function grinderFitExactItem(model, source) {
  const tags = new URLSearchParams({
    utm_source: source, utm_medium: 'physical_fit', utm_campaign: GrinderFitCampaign,
  });
  return `/shop/item/${model.variantId}?${tags}`;
}

export function grinderFitArrivalSource(variantId, parameters) {
  if (!GrinderFitModels.some(model => model.variantId === variantId)) return;
  const [source, ...duplicates] = parameters.getAll('utm_source');
  if (duplicates.length || !['paper_fit', 'print_sheet'].includes(source)) return;
  if (parameters.getAll('utm_medium').join(',') !== 'physical_fit'
      || parameters.getAll('utm_campaign').join(',') !== GrinderFitCampaign) return;
  return source;
}
