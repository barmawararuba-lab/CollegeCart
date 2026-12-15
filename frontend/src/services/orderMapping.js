import { OFFICIAL_PICKUP_LOCATION } from '../utils/pickupLocation.js';

const STATUS_LABELS = {
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  PREPARING: 'Preparing',
  READY_FOR_PICKUP: 'Ready for Pickup',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

function mapTimeline(history = []) {
  return history.map((entry, index) => ({
    step: index + 1,
    title: STATUS_LABELS[entry.newStatus] || entry.newStatus,
    time: entry.changedAt ? new Date(entry.changedAt).toLocaleString() : '',
  }));
}

export function normalizeStudentOrders(checkouts = []) {
  return checkouts.flatMap((checkout) => (checkout.vendorOrders || []).map((vendorOrder) => ({
    id: String(checkout.id),
    vendorOrderId: vendorOrder.id,
    orderNumber: vendorOrder.orderNumber || checkout.orderNumber || String(checkout.id),
    date: vendorOrder.createdAt || checkout.placedAt,
    status: STATUS_LABELS[vendorOrder.status] || vendorOrder.status,
    vendorName: vendorOrder.vendorShopName,
    pickupNote: OFFICIAL_PICKUP_LOCATION,
    paymentMethod: checkout.paymentMethod,
    totalAmount: Number(vendorOrder.total || 0),
    items: (vendorOrder.items || []).map((item) => ({
      id: item.productId,
      name: item.productName,
      image: item.imageUrl,
      price: Number(item.unitPrice),
      quantity: Number(item.quantity),
    })),
    timeline: mapTimeline(vendorOrder.statusHistory),
    pickupOtp: null,
  })));
}

export function normalizeStudentVendorOrder(order) {
  return {
    id: String(order.checkoutOrderId),
    vendorOrderId: order.id,
    orderNumber: order.orderNumber || String(order.id),
    date: order.createdAt,
    status: STATUS_LABELS[order.status] || order.status,
    vendorName: order.vendorShopName,
    pickupNote: OFFICIAL_PICKUP_LOCATION,
    totalAmount: Number(order.total || 0),
    items: (order.items || []).map((item) => ({
      id: item.productId,
      name: item.productName,
      image: item.imageUrl,
      price: Number(item.unitPrice),
      quantity: Number(item.quantity),
    })),
    timeline: mapTimeline(order.statusHistory),
    pickupOtp: order.pickupOtp || null,
  };
}

export function normalizeVendorOrder(order) {
  const status = STATUS_LABELS[order.status] || order.status;
  const history = (order.statusHistory || []).map((entry) => ({
    status: STATUS_LABELS[entry.newStatus] || entry.newStatus,
    at: entry.changedAt,
  }));
  if (!history.length) history.push({ status, at: order.createdAt });
  return {
    id: String(order.id),
    orderNumber: order.orderNumber || String(order.id),
    status,
    total: Number(order.total),
    placedAt: order.createdAt,
    updatedAt: order.updatedAt,
    customer: {
      name: order.studentName || 'Student details unavailable',
      email: order.studentEmail || '',
      phone: order.studentPhone || '',
      rollNo: '',
    },
    items: (order.items || []).map((item) => ({
      name: item.productName,
      qty: Number(item.quantity),
      price: Number(item.unitPrice),
      subtotal: Number(item.subtotal),
      image: item.imageUrl,
    })),
    pickupNote: OFFICIAL_PICKUP_LOCATION,
    paymentMethod: order.paymentMethod || '',
    history,
  };
}
