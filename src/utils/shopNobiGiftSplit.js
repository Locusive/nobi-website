import { sendShopNobiEvent } from './shopNobiOutboundClick.js';

export const GiftSplitSlug = 'board-games';
const path = `/shop/s/${GiftSplitSlug}`;
const campaign = 'board_game_gift_split_20261210';
const traffic = { utm_source: 'gift_split', utm_medium: 'shopper_referral', utm_campaign: campaign };
const eventNames = {
  'shared-link-copied': 'Shop Nobi Gift Split Copied',
  'shared-link-opened': 'Shop Nobi Gift Split Opened',
  'retailer-click': 'Shop Nobi Gift Split Retailer Click',
};

function giftCount(value) {
  const count = Number(value);
  return Number.isInteger(count) && count >= 2 && count <= 12 && String(count) === String(value)
    ? count : null;
}

export function giftSplitItems(products) {
  const items = new Map();
  for (const product of products) {
    if (!product.isInStock || product.currency !== 'USD' || !Number.isFinite(product.price)
        || product.price <= 0 || !Number.isSafeInteger(Math.round(product.price * 100))
        || typeof product.url !== 'string' || product.url.length > 512) continue;
    try {
      const url = new URL(product.url);
      if (url.protocol !== 'https:' || url.username || url.password) continue;
    } catch {
      continue;
    }
    items.set(product.url, product);
  }
  return [...items.values()];
}

export function giftSplitPrice(price, people) {
  if (!giftCount(people) || !Number.isFinite(price) || price <= 0) return null;
  const cents = Math.round(price * 100);
  if (!Number.isSafeInteger(cents) || !cents) return null;
  return { baseCents: Math.floor(cents / people), extraCentPeople: cents % people };
}

export function giftSplitLink(product, people) {
  if (!giftCount(people)) return null;
  const params = new URLSearchParams({ ...traffic, gift_item: product.url, people: String(people) });
  return `${path}?${params}`;
}

export function readGiftSplit(search, items) {
  const params = new URLSearchParams(search);
  if (Object.entries(traffic).some(([key, value]) => params.getAll(key).length !== 1 || params.get(key) !== value)) return null;
  const count = params.getAll('people').length === 1 ? giftCount(params.get('people')) : null;
  const item = params.getAll('gift_item').length === 1 && items.find(product => product.url === params.get('gift_item'));
  return { item: count && item ? item : null, people: count };
}

export function recordGiftSplit(action, people) {
  sendShopNobiEvent(eventNames[action], { giftSplitCampaign: campaign, people });
}
