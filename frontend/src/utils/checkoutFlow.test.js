import test from 'node:test';
import assert from 'node:assert/strict';
import { checkoutErrorMessage, finalizeCheckoutSuccess } from './checkoutFlow.js';

test('successful checkout refreshes the cart, navigates to orders and closes without requesting a quote', async () => {
  const calls = [];
  const order = { id: 'CC-ORDER-1' };
  await finalizeCheckoutSuccess({
    order,
    account: 7,
    key: 'retry-key',
    clearCheckoutKey: (...args) => calls.push(['clear-key', ...args]),
    refreshCart: async () => calls.push(['refresh-cart']),
    clearCartAfterOrder: () => calls.push(['clear-cart-local']),
    onOrderPlaced: (value) => calls.push(['orders', value]),
    onClose: () => calls.push(['close']),
  });

  assert.deepEqual(calls, [
    ['clear-key', 7, 'retry-key'],
    ['clear-cart-local'],
    ['refresh-cart'],
    ['orders', order],
    ['close'],
  ]);
});

test('successful checkout still clears local cart if cart refresh fails after order creation', async () => {
  let clearedLocally = false;
  let closed = false;
  await finalizeCheckoutSuccess({
    order: { id: 'CC-ORDER-2' },
    account: 7,
    key: 'retry-key',
    clearCheckoutKey() {},
    refreshCart: async () => { throw new Error('refresh failed'); },
    clearCartAfterOrder: () => { clearedLocally = true; },
    onClose: () => { closed = true; },
  });
  assert.equal(clearedLocally, true);
  assert.equal(closed, true);
});

test('empty-cart responses are shown as an actionable pre-checkout message', () => {
  assert.equal(
    checkoutErrorMessage(new Error('API error: 400 The cart is empty'), 'Could not load quote.'),
    'Your cart is empty. Add items before placing an order.',
  );
  assert.equal(checkoutErrorMessage(new Error('Network unavailable'), 'Could not load quote.'), 'Network unavailable');
});
