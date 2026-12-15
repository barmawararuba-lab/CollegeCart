import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MARKETPLACE_MEETING_LOCATION_MAX_LENGTH,
  marketplaceMeetingLocationLength,
  normalizeMarketplaceMeetingLocation,
} from './marketplaceMeetingLocation.js';

test('arbitrary Marketplace meeting locations are trimmed before saving', () => {
  assert.equal(normalizeMarketplaceMeetingLocation('  AITM Library, first floor  '), 'AITM Library, first floor');
});

test('Marketplace meeting location counter reports entered characters', () => {
  assert.equal(marketplaceMeetingLocationLength('Classroom 204'), 13);
  assert.equal(MARKETPLACE_MEETING_LOCATION_MAX_LENGTH, 250);
});

test('empty and whitespace-only meeting locations are rejected', () => {
  assert.throws(() => normalizeMarketplaceMeetingLocation(''), /required/i);
  assert.throws(() => normalizeMarketplaceMeetingLocation('   \t  '), /required/i);
});

test('meeting locations longer than 250 characters are rejected', () => {
  assert.throws(() => normalizeMarketplaceMeetingLocation('x'.repeat(251)), /250 characters/);
  assert.equal(normalizeMarketplaceMeetingLocation('x'.repeat(250)).length, 250);
});
