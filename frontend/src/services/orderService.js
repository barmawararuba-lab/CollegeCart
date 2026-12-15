import { apiRequest } from './apiClient';
import { normalizeStudentOrders, normalizeStudentVendorOrder } from './orderMapping';
import { OFFICIAL_PICKUP_LOCATION } from '../utils/pickupLocation.js';

const STATUS_LABELS = { PENDING: 'Pending', ACCEPTED: 'Accepted', PREPARING: 'Preparing', READY_FOR_PICKUP: 'Ready for Pickup', COMPLETED: 'Completed', CANCELLED: 'Cancelled' };

function normalizeOrder(order) {
  const vendorOrders = order.vendorOrders || [];
  const statuses = vendorOrders.map((row) => row.status).filter(Boolean);
  const priority = ['PENDING', 'ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED'];
  const status = priority.find((candidate) => statuses.includes(candidate)) || statuses[0] || 'PENDING';
  const history = vendorOrders.flatMap((row) => row.statusHistory || []).sort((a, b) => new Date(a.changedAt) - new Date(b.changedAt));
  return {
    id: order.orderNumber || String(order.id),
    date: order.placedAt,
    status: STATUS_LABELS[status] || status,
    paymentMethod: order.paymentMethod,
    totalAmount: Number(order.total || 0),
    deliveryLocation: OFFICIAL_PICKUP_LOCATION,
    items: vendorOrders.flatMap((row) => (row.items || []).map((item) => ({ id: item.productId, name: item.productName, image: item.imageUrl, price: Number(item.unitPrice), quantity: Number(item.quantity) }))),
    timeline: [{ step: 1, title: 'Order placed', time: order.placedAt ? new Date(order.placedAt).toLocaleString() : '', completed: true }, ...history.map((entry, index) => ({ step: index + 2, title: STATUS_LABELS[entry.newStatus] || entry.newStatus, time: entry.changedAt ? new Date(entry.changedAt).toLocaleString() : '', completed: true }))],
    pickupCode: null,
    estimatedDelivery: null,
  };
}

export const orderService = {
  async getOrders() {
    const data = await apiRequest('/orders');
    return { data: normalizeStudentOrders(data), source: 'backend' };
  },
  async getOrderById(id) {
    const data = await apiRequest('/orders/' + encodeURIComponent(id));
    return { data: normalizeOrder(data), source: 'backend' };
  },
  async getStudentVendorOrder(id) {
    const data = await apiRequest('/orders/vendor/' + encodeURIComponent(id));
    return { data: normalizeStudentVendorOrder(data), source: 'backend' };
  },
  async getCheckoutQuote() {
    return apiRequest('/orders/checkout/quote');
  },
  async getOrderByIdempotencyKey(key) {
    const data = await apiRequest('/orders/checkout/by-key/' + encodeURIComponent(key));
    return { data: normalizeOrder(data), source: 'backend' };
  },
  async createOrder({ paymentMethod, pickupNote, quoteToken }, idempotencyKey) {
    const data = await apiRequest('/orders/checkout', { method: 'POST', headers: { 'Idempotency-Key': idempotencyKey }, body: { paymentMethod, pickupNote, quoteToken } });
    return { success: true, data: normalizeOrder(data), source: 'backend' };
  },
  async cancelOrder(orderId) {
    const data = await apiRequest('/orders/' + encodeURIComponent(orderId) + '/cancel', { method: 'PUT' });
    return { success: true, data: data ? normalizeOrder(data) : null, source: 'backend' };
  },
};
