const VENDOR_ORDER_PATTERN = /^CC-([0-9a-f]{32})-(\d{2,})$/i;
const CHECKOUT_ORDER_PATTERN = /^CC-([0-9a-f]{32})$/i;
const DISPLAY_SUFFIX_LENGTH = 8;

function parseReference(value, vendorOrderId) {
  const fullReference = String(value ?? '').trim();
  const vendorOrder = fullReference.match(VENDOR_ORDER_PATTERN);
  if (vendorOrder) {
    return {
      checkoutId: vendorOrder[1].toUpperCase(),
      sequence: vendorOrder[2].replace(/^0+(?=\d)/, ''),
      fullReference,
      vendorOrderId: vendorOrderId == null ? null : String(vendorOrderId),
    };
  }

  const checkoutOrder = fullReference.match(CHECKOUT_ORDER_PATTERN);
  if (checkoutOrder) {
    return {
      checkoutId: checkoutOrder[1].toUpperCase(),
      sequence: '',
      fullReference,
      vendorOrderId: vendorOrderId == null ? null : String(vendorOrderId),
    };
  }

  return {
    checkoutId: null,
    sequence: '',
    fullReference,
    vendorOrderId: vendorOrderId == null ? null : String(vendorOrderId),
  };
}

function labelFor(reference) {
  if (!reference.fullReference) return 'Order reference unavailable';
  if (reference.checkoutId) {
    const suffixLength = reference.vendorOrderId == null ? reference.checkoutId.length : DISPLAY_SUFFIX_LENGTH;
    const checkoutSuffix = reference.checkoutId.slice(-suffixLength);
    const sequence = reference.sequence || reference.vendorOrderId || '';
    const uniqueOrderId = reference.sequence && reference.vendorOrderId
      ? `-${reference.vendorOrderId}`
      : '';
    return `#${checkoutSuffix}${sequence ? `-${sequence}` : ''}${uniqueOrderId}`;
  }

  const base = `#${reference.fullReference}`;
  return reference.vendorOrderId != null
      && reference.fullReference !== reference.vendorOrderId
    ? `${base}-${reference.vendorOrderId}`
    : base;
}

/** A vendor-order reference is stable across views and independent of loaded orders. */
export function formatOrderReference(value, vendorOrderId = null) {
  return labelFor(parseReference(value, vendorOrderId));
}

/** Format each entry independently; labels never depend on the input collection. */
export function formatOrderReferences(entries = []) {
  return entries.map(({ value, vendorOrderId = null }) =>
    formatOrderReference(value, vendorOrderId));
}
