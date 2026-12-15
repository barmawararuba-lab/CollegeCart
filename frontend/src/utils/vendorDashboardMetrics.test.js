import assert from 'node:assert/strict';
import test from 'node:test';
import { completedOrderValue, COMPLETED_ORDER_VALUE_LABEL } from './vendorDashboardMetrics.js';

test('vendor dashboard totals only completed order value and does not label it as collected revenue', () => {
  const orders = [
    { status: 'Completed', total: 125.5 },
    { status: 'Ready for Pickup', total: 89 },
    { status: 'Completed', total: 40 },
  ];
  assert.equal(completedOrderValue(orders), 165.5);
  assert.equal(COMPLETED_ORDER_VALUE_LABEL, 'Completed Order Value');
  assert.doesNotMatch(COMPLETED_ORDER_VALUE_LABEL, /collected|paid|revenue/i);
});
