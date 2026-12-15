import test from 'node:test';
import assert from 'node:assert/strict';
import { cartSubtotal, clearCheckoutKey, getOrCreateCheckoutKey, ORDER_PLACED_NOTICE, PICKUP_PAYMENT_METHOD } from './checkoutPricing.js';

test('cart subtotal is item prices times quantities without fees or discounts', () => {
  assert.equal(cartSubtotal([{ product: { price: 12.5 }, quantity: 2 }, { product: { price: 3 }, quantity: 1 }]), 28);
  assert.equal(cartSubtotal([{ product: { price: 0.1 }, quantity: 3 }]), 0.3);
});

test('checkout key is reused for retries and cleared only when it matches', () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) || null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) };
  const first = getOrCreateCheckoutKey(17, storage);
  assert.equal(getOrCreateCheckoutKey(17, storage), first);
  assert.notEqual(getOrCreateCheckoutKey(18, storage), first);
  clearCheckoutKey(17, 'different-request', storage);
  assert.equal(getOrCreateCheckoutKey(17, storage), first);
  clearCheckoutKey(17, first, storage);
  assert.notEqual(getOrCreateCheckoutKey(17, storage), first);
});

test('checkout uses cash due at pickup and describes an order as placed rather than paid', () => {
  assert.equal(PICKUP_PAYMENT_METHOD, 'CASH');
  assert.match(ORDER_PLACED_NOTICE, /Payment is due at campus pickup/);
  assert.doesNotMatch(ORDER_PLACED_NOTICE, /paid|payment received/i);
});
