export const PICKUP_PAYMENT_METHOD = 'CASH';
export const PICKUP_PAYMENT_LABEL = 'Pay on Campus Pickup';
export const PICKUP_PAYMENT_NOTICE = 'Payment is due when you collect your order at the campus pickup hub. No payment is collected online.';
export const ORDER_PLACED_NOTICE = 'Order placed successfully. Payment is due at campus pickup.';

export function cartSubtotal(items = []) {
  const cents = items.reduce((sum, item) => {
    const unitPriceCents = Math.round(Number(item.product?.price || 0) * 100);
    return sum + unitPriceCents * Number(item.quantity || 0);
  }, 0);
  return cents / 100;
}

function keyForStudent(studentId) {
  return `collegecart_checkout_idempotency_${encodeURIComponent(String(studentId))}`;
}

export function getOrCreateCheckoutKey(studentId, storage = globalThis.localStorage) {
  if (!studentId) throw new Error('A student account is required to place an order.');
  const storageKey = keyForStudent(studentId);
  const existing = storage.getItem(storageKey);
  if (existing) return existing;
  const key = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
  storage.setItem(storageKey, key);
  return key;
}

export function clearCheckoutKey(studentId, key, storage = globalThis.localStorage) {
  if (!studentId || !key) return;
  const storageKey = keyForStudent(studentId);
  if (storage.getItem(storageKey) === key) storage.removeItem(storageKey);
}
