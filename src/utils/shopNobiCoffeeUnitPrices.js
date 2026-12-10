import { sendShopNobiEvent } from './shopNobiOutboundClick.js';

export const CoffeeUnitPricesSlug = 'ground-coffee';
const anchor = 'coffee-price-per-ounce';
const tags = {
  utm_source: 'coffee_unit_price',
  utm_medium: 'shopper_referral',
  utm_campaign: 'ground_coffee_unit_comparison_20261210',
};

// Net pack contents for exact merchant variants. A similarly named offer can have a different size.
const verifiedPacks = new Map([
  ['https://seattlecoffeegear.com/products/lavazza-il-filtro-classico-filter-coffee-ground-2-5-oz-18ct?variant=47157330739507', {
    unitOunces: 2.5, count: 18,
  }],
  ['https://seattlecoffeegear.com/products/lavazza-gold-selection-filter-coffee-ground-2-5-oz-18ct?variant=47157330673971', {
    unitOunces: 2.5, count: 18,
  }],
  ['https://dibruno.com/products/wild-tiger-organic-coffee-12-ounce-bag?variant=55647791939752', {
    unitOunces: 12, count: 1,
  }],
  ['https://foursigmatic.com/products/focus-ground-coffee-dark-20oz?variant=43112181825572', {
    unitOunces: 20, count: 1,
  }],
]);

export function coffeeUnitPriceRows(products) {
  return products.flatMap((product, index) => {
    const pack = verifiedPacks.get(product.url);
    if (!pack || !product.isInStock || product.currency !== 'USD'
      || !Number.isFinite(product.price) || product.price <= 0) return [];
    return [{ product, index, pack, pricePerOunce: product.price / (pack.unitOunces * pack.count) }];
  }).sort((left, right) => left.pricePerOunce - right.pricePerOunce);
}

export function coffeeUnitPriceSharePath() {
  return `/shop/s/${CoffeeUnitPricesSlug}?${new URLSearchParams(tags)}#${anchor}`;
}

export function isCoffeeUnitPriceArrival(search) {
  const parameters = new URLSearchParams(search);
  return Object.entries(tags).every(([key, value]) => parameters.getAll(key).length === 1 && parameters.get(key) === value);
}

const eventNames = {
  opened: 'Shop Nobi Coffee Unit Comparison Opened',
  copied: 'Shop Nobi Coffee Unit Comparison Copied',
  retailer: 'Shop Nobi Coffee Unit Comparison Retailer Click',
};

export function recordCoffeeUnitPrice(action, details = {}) {
  sendShopNobiEvent(eventNames[action], { ...details, comparisonCampaign: tags.utm_campaign });
}
