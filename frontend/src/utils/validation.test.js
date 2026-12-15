import assert from 'node:assert/strict'
import test from 'node:test'
import { validateImageFile } from './validation.js'

test('product image validation accepts supported files up to exactly 2 MB', () => {
  assert.equal(validateImageFile({ type: 'image/png', size: 2 * 1024 * 1024 - 1 }), '')
  assert.equal(validateImageFile({ type: 'image/jpeg', size: 2 * 1024 * 1024 }), '')
})

test('product image validation rejects files above the limit and unsupported types', () => {
  assert.match(validateImageFile({ type: 'image/webp', size: 2 * 1024 * 1024 + 1 }), /2 MB/)
  assert.match(validateImageFile({ type: 'image/gif', size: 100 }), /JPG, PNG or WebP/)
  assert.match(validateImageFile(null), /Choose an image/)
})
