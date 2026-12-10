export const HeadphoneFeedCategory = 'wireless-noise-cancelling-headphones-under-300';
export const HeadphoneFeedPath = '/feeds/noise-cancelling-headphones';
export const HeadphoneFeedVariants = Object.freeze([
  'e15feb0e-8a29-4e04-a53c-26b07fdfaadc',
  '28376d0e-6786-43db-a765-d68bb2d564f4',
]);
const HeadphoneFeedTags = { utm_source: 'rss', utm_medium: 'offer_feed', utm_campaign: 'jbl_headphone_feed_20261210' };

export function headphoneFeedItemPath(variantId) {
  return `/shop/item/${variantId}?${new URLSearchParams(HeadphoneFeedTags)}`;
}

export function isHeadphoneFeedArrival(variantId, tags) {
  return HeadphoneFeedVariants.includes(variantId) && Object.entries(HeadphoneFeedTags).every(([key, value]) => {
    const actual = tags.getAll(key);
    return actual.length === 1 && actual[0] === value;
  });
}
