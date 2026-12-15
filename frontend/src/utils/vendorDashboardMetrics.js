export const COMPLETED_ORDER_VALUE_LABEL = 'Completed Order Value';

export function completedOrderValue(orders = []) {
  return orders
    .filter((order) => order.status === 'Completed')
    .reduce((total, order) => total + Number(order.total || 0), 0);
}
