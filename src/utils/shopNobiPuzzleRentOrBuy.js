function readAmount(text) {
  if (typeof text !== 'string' || !/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(text.trim())) return null;
  return Number(text);
}

export function comparePuzzleCosts(inputs) {
  const yearPuzzles = readAmount(inputs.yearPuzzles);
  const annualMembership = readAmount(inputs.annualMembership);
  const yearlyPacks = readAmount(inputs.yearlyPacks);
  const averageShipping = readAmount(inputs.averageShipping);
  const averagePurchase = readAmount(inputs.averagePurchase);
  if (!Number.isInteger(yearPuzzles) || yearPuzzles < 1 || yearPuzzles > 365
      || !Number.isInteger(yearlyPacks) || yearlyPacks < 1 || yearlyPacks > yearPuzzles
      || [annualMembership, averageShipping, averagePurchase].some(value => value === null || !Number.isFinite(value) || value > 10000)) return null;
  const borrow = (Math.round(annualMembership * 100) + yearlyPacks * Math.round(averageShipping * 100)) / 100;
  const own = yearPuzzles * Math.round(averagePurchase * 100) / 100;
  return { borrow, own, borrowPerPuzzle: borrow / yearPuzzles, ownPerPuzzle: own / yearPuzzles };
}

export const PuzzleRentOrBuyPath = '/tools/wooden-puzzle-rent-or-buy';
export const PuzzleRentOrBuyCategory = 'beige-puzzles';
export const PuzzleRentOrBuyTags = {
  utm_source: 'puzzle_rent_or_buy',
  utm_medium: 'membership_calculator',
  utm_campaign: 'wooden_puzzle_rent_or_buy_20261210',
};
export const PuzzleRentOrBuyEntry = PuzzleRentOrBuyPath + '?' + new URLSearchParams({
  ...PuzzleRentOrBuyTags, utm_source: 'shop_nobi', utm_medium: 'puzzle_category',
});
export const PuzzleRentOrBuyReturn = '/shop/s/' + PuzzleRentOrBuyCategory + '?' + new URLSearchParams(PuzzleRentOrBuyTags);
export const ArtifactPuzzleCommentTags = {
  utm_source: 'artifact_puzzles',
  utm_medium: 'blog_comment',
  utm_campaign: 'artifact_rental_shipping_update_20261210',
};
export function isArtifactPuzzleCommentTraffic(tags) {
  return Object.entries(ArtifactPuzzleCommentTags).every(([name, value]) => tags[name] === value);
}
export const ArtifactPuzzleCommentReturn = '/shop/s/' + PuzzleRentOrBuyCategory + '?' + new URLSearchParams(ArtifactPuzzleCommentTags);
export const PuzzleRentalCatalog = 'https://www.woodenjigsawpuzzles.com/browse2';
export const PuzzleRentalPricing = 'https://www.woodenjigsawpuzzles.com/';
export const PuzzlePurchaseOffer = 'https://www.artifactpuzzles.com/products/ecru-puzzles-morgan-girvin-gingerbread-castle-market-wooden-jigsaw-puzzle?variant=53987696902451';
export const PuzzleRentOrBuySeo = {
  path: PuzzleRentOrBuyPath,
  title: 'Wooden jigsaw puzzles: rent or buy? | Shop Nobi',
  description: 'Compare a year of wooden jigsaw puzzle purchases with the cost of a lending membership and return shipping.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Wooden jigsaw puzzle rent-or-buy calculator',
    url: 'https://nobi.ai' + PuzzleRentOrBuyPath, operatingSystem: 'Web', applicationCategory: 'ShoppingApplication',
  },
};
