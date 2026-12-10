import assert from 'node:assert/strict';
import test from 'node:test';
import {
  readShoppingRequest, shoppingRequestInvitation, shoppingRequestReply,
  shoppingRequestSuggestion, withinShoppingRequestBudget,
} from '../src/utils/shopNobiShoppingRequest.js';

const variantId = '9ddb9c02-920f-4a7b-b2cc-82e8826461ba';
const product = { productVariantId: variantId, isInStock: true, currency: 'USD', price: 59.95 };
const request = { slug: 'coffee-grinders', topic: 'coffee grinder', budget: 75 };
const origin = 'https://nobi.ai';

test('a category request preserves its budget through a distinct suggested item and return link', () => {
  const invitation = new URL(shoppingRequestInvitation('coffee-grinders', 75), origin);
  assert.equal(invitation.pathname, '/shop/s/coffee-grinders');
  assert.deepEqual(readShoppingRequest(invitation.search, 'invitation'), request);

  const suggestion = new URL(shoppingRequestSuggestion(request, product), origin);
  assert.equal(suggestion.pathname, `/shop/item/${variantId}`);
  assert.deepEqual(readShoppingRequest(suggestion.search, 'suggestion'), request);
  assert.equal(readShoppingRequest(suggestion.search, 'recommendation'), null);

  const reply = new URL(shoppingRequestReply(request, variantId), origin);
  assert.equal(reply.pathname, suggestion.pathname);
  assert.deepEqual(readShoppingRequest(reply.search, 'recommendation'), request);
  assert.equal(readShoppingRequest(reply.search, 'suggestion'), null);
});

test('unrecognized categories, budgets and variant identifiers cannot generate referral links', () => {
  assert.equal(shoppingRequestInvitation('https://other.example', 75), null);
  assert.equal(shoppingRequestInvitation('coffee-grinders', 750), null);
  const invitation = new URL(shoppingRequestInvitation('coffee-grinders', 75), origin);
  invitation.searchParams.set('request_budget', '075');
  assert.equal(readShoppingRequest(invitation.search, 'invitation'), null);
  assert.equal(shoppingRequestReply(request, 'https://other.example/item'), null);
});

test('suggestions require an exact, available USD offer within the stated budget', () => {
  assert.equal(shoppingRequestSuggestion(request, { ...product, price: 75.01 }), null);
  assert.equal(shoppingRequestSuggestion(request, { ...product, currency: 'CAD' }), null);
  assert.equal(shoppingRequestSuggestion(request, { ...product, isInStock: false }), null);
  assert.equal(shoppingRequestSuggestion(request, { ...product, productVariantId: null }), null);
  assert.equal(withinShoppingRequestBudget({ price: 75, currency: 'USD' }, 75), true);
});
