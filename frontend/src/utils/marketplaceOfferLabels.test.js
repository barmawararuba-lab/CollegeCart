import test from 'node:test'
import assert from 'node:assert/strict'
import { marketplaceOfferActionLabel, marketplaceOfferStatusLabel } from './marketplaceOfferLabels.js'

test('offer history labels distinguish offers from counteroffers', () => {
  assert.equal(marketplaceOfferActionLabel('ACCEPTED'), 'Offer accepted')
  assert.equal(marketplaceOfferActionLabel('COUNTER_ACCEPTED'), 'Counteroffer accepted')
  assert.equal(marketplaceOfferActionLabel('REJECTED'), 'Offer rejected')
  assert.equal(marketplaceOfferActionLabel('COUNTER_REJECTED'), 'Counteroffer rejected')
})

test('offer status identifies pending and decided counteroffers', () => {
  assert.equal(marketplaceOfferStatusLabel({ status: 'PENDING_BUYER' }), 'Counteroffer awaiting buyer response')
  assert.equal(marketplaceOfferStatusLabel({ status: 'ACCEPTED', history: [{ action: 'COUNTER_ACCEPTED' }] }), 'Counteroffer accepted')
  assert.equal(marketplaceOfferStatusLabel({ status: 'REJECTED', history: [{ action: 'COUNTER_REJECTED' }] }), 'Counteroffer rejected')
})
