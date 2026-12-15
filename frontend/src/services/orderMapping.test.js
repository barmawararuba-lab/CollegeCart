import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeStudentOrders, normalizeStudentVendorOrder, normalizeVendorOrder } from './orderMapping.js';
import { formatOrderReference } from '../utils/orderReference.js';
import { OFFICIAL_PICKUP_LOCATION } from '../utils/pickupLocation.js';

test('official pickup location matches the college main entrance address', () => {
  assert.equal(OFFICIAL_PICKUP_LOCATION, 'ANJUMAN INSTITUTE OF TECHNOLOGY AND MANAGEMENT (AITM), College Campus – Main Entrance, Anjuman Abaad, Bhatkal, Uttara Kannada, Karnataka – 581320.');
});

const vendorOrder = (id, name, status, total) => ({
  id,
  orderNumber: `CC-1-${id}`,
  vendorShopName: name,
  pickupNote: 'Campus Pickup: North Hub',
  total,
  status,
  items: [{ productId: id, productName: `Item ${id}`, unitPrice: total, quantity: 1 }],
  statusHistory: [],
});

test('student order mapping preserves each vendor order and its own status and total', () => {
  const rows = normalizeStudentOrders([{ id: 5, orderNumber: 'CC-1', paymentMethod: 'CASH', vendorOrders: [
    vendorOrder(11, 'Vendor A', 'READY_FOR_PICKUP', 10),
    vendorOrder(12, 'Vendor B', 'PENDING', 20),
  ] }]);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].vendorName, 'Vendor A');
  assert.equal(rows[0].status, 'Ready for Pickup');
  assert.equal(rows[1].vendorName, 'Vendor B');
  assert.equal(rows[1].status, 'Pending');
  assert.equal(rows[1].totalAmount, 20);
  assert.equal(rows[0].pickupOtp, null);
  assert.equal(rows[0].pickupNote, OFFICIAL_PICKUP_LOCATION);
  assert.equal(rows[1].pickupNote, OFFICIAL_PICKUP_LOCATION);
});

test('student and vendor views format the same vendor order identically without changing its id', () => {
  const orderNumber = 'CC-584370E0A83347BE95C0A3791A23843E-01';
  const studentOrder = normalizeStudentOrders([{ id: 5, orderNumber: 'CC-584370E0A83347BE95C0A3791A23843E', vendorOrders: [
    { ...vendorOrder(11, 'Vendor A', 'PENDING', 10), orderNumber },
  ] }])[0];
  const vendorOrderView = normalizeVendorOrder({ ...vendorOrder(11, 'Vendor A', 'PENDING', 10), orderNumber });

  assert.equal(formatOrderReference(studentOrder.orderNumber, studentOrder.vendorOrderId), '#1A23843E-1-11');
  assert.equal(
    formatOrderReference(studentOrder.orderNumber, studentOrder.vendorOrderId),
    formatOrderReference(vendorOrderView.orderNumber, vendorOrderView.id),
  );
  assert.equal(studentOrder.vendorOrderId, 11);
  assert.equal(vendorOrderView.id, '11');
});

test('legacy vendor orders with a parent-only reference use the same distinct per-vendor display suffix', () => {
  const checkoutNumber = 'CC-584370E0A83347BE95C0A3791A23843E';
  const studentOrder = normalizeStudentOrders([{ id: 5, orderNumber: checkoutNumber, vendorOrders: [
    { ...vendorOrder(81, 'Vendor A', 'PENDING', 10), orderNumber: null },
  ] }])[0];
  const vendorOrderView = normalizeVendorOrder({
    ...vendorOrder(81, 'Vendor A', 'PENDING', 10),
    orderNumber: checkoutNumber,
  });

  const studentReference = formatOrderReference(studentOrder.orderNumber, studentOrder.vendorOrderId);
  const vendorReference = formatOrderReference(vendorOrderView.orderNumber, vendorOrderView.id);
  assert.equal(studentReference, '#1A23843E-81');
  assert.equal(studentReference, vendorReference);
  assert.equal(studentOrder.vendorOrderId, 81);
  assert.equal(vendorOrderView.id, '81');
});

test('student detail mapping exposes OTP for an individual owned order', () => {
  const details = normalizeStudentVendorOrder({ ...vendorOrder(11, 'Vendor A', 'READY_FOR_PICKUP', 10), checkoutOrderId: 5, pickupOtp: '001234' });
  assert.equal(details.vendorOrderId, 11);
  assert.equal(details.pickupOtp, '001234');
  assert.equal(details.pickupNote, OFFICIAL_PICKUP_LOCATION);
});

test('completed student vendor order has no active OTP', () => {
  const details = normalizeStudentVendorOrder({ ...vendorOrder(11, 'Vendor A', 'COMPLETED', 10), checkoutOrderId: 5, pickupOtp: null });
  assert.equal(details.status, 'Completed');
  assert.equal(details.pickupOtp, null);
});

test('vendor order mapping includes available student and pickup details without mapping an OTP', () => {
  const mapped = normalizeVendorOrder({ ...vendorOrder(11, 'Vendor A', 'READY_FOR_PICKUP', 10), studentName: 'Sam Student', studentEmail: 'sam@example.edu', studentPhone: '12345', pickupOtp: '001234' });
  assert.equal(mapped.customer.name, 'Sam Student');
  assert.equal(mapped.customer.email, 'sam@example.edu');
  assert.equal(mapped.pickupNote, OFFICIAL_PICKUP_LOCATION);
  assert.equal('pickupOtp' in mapped, false);
});
