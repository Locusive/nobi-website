export const FaaPowerBankStandardWh = 100;

export function comparePrintedPowerBankRating(input) {
  if (typeof input !== 'string' || input.length > 30) return null;
  const rating = /^(\d+(?:\.\d{1,3})?)\s*(?:Wh)?$/i.exec(input.trim());
  if (!rating) return null;
  const wattHours = Number(rating[1]);
  if (!Number.isFinite(wattHours) || wattHours <= 0) return null;
  return { wattHours, withinStandardSize: wattHours <= FaaPowerBankStandardWh };
}

export const FaaPowerBankPath = '/tools/power-bank-carry-on-rating';
export const FaaPowerBankCategory = 'electronics-accessories';
export const FaaPowerBankRules = 'https://www.faa.gov/hazmat/packsafe/lithium-batteries';
export const AnkerPowerBankRecalls = 'https://www.anker.com/product-recalls';
export const FaaPowerBankExample = {
  model: 'A1654',
  title: 'Anker MagGo Power Bank (10K)',
  wattHours: 38.5,
  url: 'https://www.anker.com/products/a1654-maggo-10000mah-qi2-power-bank-magsafe-compatible?variant=43008117473430',
};
export const FaaPowerBankTags = {
  utm_source: 'power_bank_carry_on_rating',
  utm_medium: 'printed_watt_hour_check',
  utm_campaign: 'power_bank_faa_watt_hours_20261211',
};
export const FaaPowerBankEntry = FaaPowerBankPath + '?' + new URLSearchParams({
  ...FaaPowerBankTags, utm_source: 'shop_nobi', utm_medium: 'electronics_accessories_category',
});
export const FaaPowerBankSeo = {
  path: FaaPowerBankPath,
  title: 'Check a power bank’s carry-on watt-hours | Shop Nobi',
  description: 'Compare the watt-hours printed on your power bank with the FAA’s standard size limit for U.S. carry-on travel.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Power bank carry-on rating checker',
    url: 'https://nobi.ai' + FaaPowerBankPath, operatingSystem: 'Web', applicationCategory: 'ShoppingApplication',
  },
};
