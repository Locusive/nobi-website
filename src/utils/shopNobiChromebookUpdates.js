const models = [
  {
    platform: 'CBOA311-2H', listedMonth: '2036-06', productModel: 'CBOA311-2H-823D',
    url: 'https://store.acer.com/en-us/acer-chromebook-311-cboa311-2h-823d',
  },
  {
    platform: 'CBOA314-2H', listedMonth: '2036-06', productModel: 'CBOA314-2H-8878',
    url: 'https://store.acer.com/en-us/acer-chromebook-314-cboa314-2h-8878',
  },
  { platform: 'CBOA311-1H', listedMonth: '2031-06' },
  { platform: 'CBOA314-1H', listedMonth: '2031-06' },
];

export function checkChromebookUpdates(input, plannedMonth) {
  if (typeof input !== 'string' || !/^20\d{2}-(?:0[1-9]|1[012])$/.test(plannedMonth)) return null;
  const id = input.trim().toUpperCase();
  const model = models.find(entry => entry.platform === id || entry.productModel === id);
  if (!model) return null;
  let result = 'before-cutoff';
  if (plannedMonth === model.listedMonth) result = 'cutoff-month';
  else if (plannedMonth > model.listedMonth) result = 'after-cutoff';
  return { ...model, result, offer: result === 'before-cutoff' ? model.url : undefined };
}

export const ChromebookUpdatesPath = '/tools/chromebook-update-support';
export const ChromebookUpdatesCategory = 'electronics';
export const ChromebookUpdatePolicy = 'https://support.google.com/chrome/a/answer/6220366?hl=en';
export const ChromebookUpdatesTags = {
  utm_source: 'chromebook_update_support',
  utm_medium: 'model_support_check',
  utm_campaign: 'chromebook_update_horizon_20261210',
};
export const ChromebookUpdatesEntry = ChromebookUpdatesPath + '?' + new URLSearchParams({
  ...ChromebookUpdatesTags, utm_source: 'shop_nobi', utm_medium: 'electronics_category',
});
export const ChromebookUpdateExamples = models.map(model => model.productModel ?? model.platform);
export const ChromebookUpdatesSeo = {
  path: ChromebookUpdatesPath,
  title: 'Check Chromebook automatic update support by model | Shop Nobi',
  description: 'Compare Google’s listed final automatic-update month for selected Acer Chromebook models with how long you plan to use the device.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Chromebook update support checker',
    url: 'https://nobi.ai' + ChromebookUpdatesPath, operatingSystem: 'Web', applicationCategory: 'ShoppingApplication',
  },
};
