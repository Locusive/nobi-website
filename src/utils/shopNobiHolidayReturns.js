export const HolidayReturnsPath = '/tools/holiday-return-dates';
export const HolidayReturnsCampaign = 'us_holiday_return_dates_20261210';
export const HolidayReturnsSeo = {
  path: HolidayReturnsPath,
  title: '2026 holiday return date checker | Shop Nobi',
  description: 'Compare published U.S. holiday return dates for eligible purchases at Target, Best Buy, and Walmart.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication',
    name: '2026 holiday return date checker', applicationCategory: 'ShoppingApplication', operatingSystem: 'Web',
    url: 'https://nobi.ai' + HolidayReturnsPath,
  },
};

const targetPolicy = 'https://www.target.com/help/articles/holiday-help/holiday-help-faqs';
const targetDates = { purchaseFrom: '2026-11-01', purchaseThrough: '2026-12-24' };
export const HolidayPolicies = [
  {
    code: 'target-electronics',
    retailer: 'Target',
    category: 'Electronics and entertainment, except Apple, Beats, and mobile phones',
    ...targetDates,
    returnThrough: '2027-01-24',
    source: targetPolicy,
  },
  {
    code: 'target-apple-and-phones',
    retailer: 'Target',
    category: 'Apple and Beats products or unlocked and prepaid mobile phones',
    ...targetDates,
    returnThrough: '2027-01-08',
    source: targetPolicy,
  },
  {
    code: 'best-buy',
    retailer: 'Best Buy',
    category: 'Eligible purchases. Third-party contracts, activatable devices, AppleCare+, and holiday products are excluded.',
    purchaseFrom: '2026-10-30',
    purchaseThrough: '2026-12-31',
    returnThrough: '2027-01-15',
    source: 'https://www.bestbuy.com/site/help-topics/best-buy-holiday-faqs/pcmcat748300621076.c?id=pcmcat748300621076',
  },
  {
    code: 'walmart',
    retailer: 'Walmart',
    category: 'Most eligible Walmart store or Walmart.com purchases',
    purchaseFrom: '2026-10-01',
    purchaseThrough: '2026-12-31',
    returnThrough: '2027-01-31',
    source: 'https://corporate.walmart.com/askwalmart/what-is-walmarts-holiday-return-policy',
  },
];

function isCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(value + 'T');
}

export function matchHolidayReturnDates(bought, needs) {
  if (!isCalendarDate(bought) || !isCalendarDate(needs) || bought > needs) return null;
  return HolidayPolicies
    .filter(policy => bought >= policy.purchaseFrom && bought <= policy.purchaseThrough)
    .map(policy => ({ ...policy, coversRequestedDate: needs <= policy.returnThrough }));
}

export function formatHolidayReturnDate(value) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(value + 'T00:00:00Z'));
}

export const HolidayReturnsShopPath = '/shop?' + new URLSearchParams({
  utm_source: 'holiday_returns', utm_medium: 'buyer_date_check', utm_campaign: HolidayReturnsCampaign,
});
