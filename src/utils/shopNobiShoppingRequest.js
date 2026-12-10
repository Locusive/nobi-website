import { canonicalVariantId, exactProductPath } from './shopNobiExactProduct.js';
import { sendShopNobiEvent } from './shopNobiOutboundClick.js';

const campaign = 'open_shopping_request_20261210';
const eventNames = {
  'invitation-copied': 'Shop Nobi Shopping Request Copied',
  'invitation-opened': 'Shop Nobi Shopping Request Opened',
  'suggestion-opened': 'Shop Nobi Shopping Suggestion Opened',
  'recommendation-copied': 'Shop Nobi Shopping Recommendation Copied',
  'recommendation-opened': 'Shop Nobi Shopping Recommendation Opened',
  'retailer-click': 'Shop Nobi Shopping Recommendation Retailer Click',
};
const topics = new Map([
  ['coffee-grinders', 'coffee grinder'],
  ['laptop-stands', 'laptop stand'],
]);
export const shoppingRequestBudgets = [75, 100, 150, 250];

export function shoppingRequestTopic(slug) {
  return topics.get(slug) ?? null;
}

export function readShoppingRequest(search, stage) {
  const params = new URLSearchParams(search);
  if (params.get('utm_source') !== 'shopping_request'
      || params.get('utm_medium') !== 'shopper_referral'
      || params.get('utm_campaign') !== campaign
      || params.get('utm_content') !== stage) return null;

  const slug = params.get('request_topic');
  const rawBudget = params.get('request_budget');
  const budget = Number(rawBudget);
  const topic = shoppingRequestTopic(slug);
  return topic && String(budget) === rawBudget && shoppingRequestBudgets.includes(budget)
    ? { slug, topic, budget }
    : null;
}

function requestPath(path, slug, budget, stage) {
  return `${path}?${new URLSearchParams({
    utm_source: 'shopping_request',
    utm_medium: 'shopper_referral',
    utm_campaign: campaign,
    utm_content: stage,
    request_topic: slug,
    request_budget: budget,
  })}`;
}

export function shoppingRequestInvitation(slug, budget) {
  return shoppingRequestTopic(slug) && shoppingRequestBudgets.includes(budget)
    ? requestPath(`/shop/s/${slug}`, slug, budget, 'invitation')
    : null;
}

export function withinShoppingRequestBudget(product, budget) {
  return product.currency === 'USD' && Number.isFinite(product.price)
    && product.price > 0 && product.price <= budget;
}

export function shoppingRequestSuggestion(request, product) {
  const path = exactProductPath(canonicalVariantId(product.productVariantId));
  if (!request || !path || !product.isInStock || !withinShoppingRequestBudget(product, request.budget)) return null;
  return requestPath(path, request.slug, request.budget, 'suggestion');
}

export function shoppingRequestReply(request, variantId) {
  const path = exactProductPath(canonicalVariantId(variantId));
  return request && path ? requestPath(path, request.slug, request.budget, 'recommendation') : null;
}

export function recordShoppingRequest(action, request, variantId) {
  sendShopNobiEvent(eventNames[action], {
    action,
    requestCampaign: campaign,
    requestTopic: request.slug,
    budgetUsd: request.budget,
    ...(variantId ? { variantId } : {}),
  });
}
