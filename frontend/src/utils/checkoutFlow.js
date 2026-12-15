export function checkoutErrorMessage(error, fallback) {
  if (/cart is empty/i.test(error?.message || '')) {
    return 'Your cart is empty. Add items before placing an order.';
  }
  return error?.message || fallback;
}

export async function finalizeCheckoutSuccess({
  order,
  account,
  key,
  clearCheckoutKey,
  refreshCart,
  clearCartAfterOrder,
  onOrderPlaced,
  onClose,
}) {
  try { clearCheckoutKey(account, key); } catch { /* The committed order is still recoverable with this key. */ }
  clearCartAfterOrder();
  const cartRefresh = refreshCart().catch(() => clearCartAfterOrder());
  try { onOrderPlaced?.(order); } catch { /* Order is already committed; navigation callbacks cannot undo it. */ }
  try { onClose?.(); } catch { /* A navigation callback cannot reverse a committed order. */ }
  await cartRefresh;
  return order;
}
