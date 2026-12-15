import test from 'node:test';
import assert from 'node:assert/strict';
import { formatOrderReference, formatOrderReferences } from './orderReference.js';

test('vendor order reference keeps the compact checkout suffix and adds a stable unique order id', () => {
  const fullReference = 'CC-584370E0A83347BE95C0A3791A23843E-01';
  assert.equal(formatOrderReference(fullReference, 701), '#1A23843E-1-701');
  assert.equal(formatOrderReference(fullReference, 701), formatOrderReference(fullReference, 701));
});

test('reference stays identical when student and vendor screens load different collections', () => {
  const target = { value: 'CC-000000000000000000000000AABBCCDD-02', vendorOrderId: 502 };
  const studentCollection = formatOrderReferences([
    target,
    { value: 'CC-111111111111111111111111AABBCCDD-02', vendorOrderId: 902 },
  ]);
  const vendorCollection = formatOrderReferences([target]);
  assert.equal(studentCollection[0], vendorCollection[0]);
  assert.equal(studentCollection[0], '#AABBCCDD-2-502');
});

test('colliding short checkout suffixes remain distinct without collection-based extension', () => {
  const references = formatOrderReferences([
    { value: 'CC-000000000000000000000000AABBCCDD-02', vendorOrderId: 502 },
    { value: 'CC-111111111111111111111111AABBCCDD-02', vendorOrderId: 902 },
    { value: 'CC-22222222222222222222222211223344-01', vendorOrderId: 1002 },
  ]);
  assert.deepEqual(references, ['#AABBCCDD-2-502', '#AABBCCDD-2-902', '#11223344-1-1002']);
  assert.equal(new Set(references).size, references.length);
});

test('legacy parent-only references stay stable and unique by vendor order id', () => {
  const checkoutReference = 'CC-584370E0A83347BE95C0A3791A23843E';
  assert.equal(formatOrderReference(checkoutReference, 81), '#1A23843E-81');
  assert.equal(formatOrderReference(checkoutReference, 82), '#1A23843E-82');
});

test('legacy numeric references remain readable and unmodified', () => {
  assert.equal(formatOrderReference('8172'), '#8172');
  assert.equal(formatOrderReference('legacy-ref', 12), '#legacy-ref-12');
});

test('references without a vendor order id retain the full vendor reference for stable uniqueness', () => {
  assert.equal(
    formatOrderReference('CC-584370E0A83347BE95C0A3791A23843E-01'),
    '#584370E0A83347BE95C0A3791A23843E-1',
  );
  assert.equal(formatOrderReference('CC-584370E0A83347BE95C0A3791A23843E'), '#584370E0A83347BE95C0A3791A23843E');
});
