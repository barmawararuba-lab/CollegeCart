import assert from 'node:assert/strict'
import test from 'node:test'
import { expireSessionForResponse, resetSessionExpiry } from './sessionExpiry.js'

test('an expired admin token requests the admin login route once', () => {
  resetSessionExpiry()
  const events = []
  assert.equal(expireSessionForResponse(401, 'admin-token', 'admin-token', 'admin', (event) => events.push(event)), true)
  assert.deepEqual(events, [{ token: 'admin-token', role: 'admin', loginTab: 'admin-login' }])
  assert.equal(expireSessionForResponse(401, 'admin-token', 'admin-token', 'admin', (event) => events.push(event)), false)
  assert.equal(events.length, 1)
})

test('student and vendor sessions retain their role-specific login routes', () => {
  resetSessionExpiry()
  const events = []
  expireSessionForResponse(401, 'student-token', 'student-token', 'student', (event) => events.push(event))
  expireSessionForResponse(401, 'vendor-token', 'vendor-token', 'vendor', (event) => events.push(event))
  assert.deepEqual(events.map((event) => event.loginTab), ['login', 'vendor-login'])
})

test('403 and ordinary API failures do not expire a session', () => {
  resetSessionExpiry()
  const dispatch = () => assert.fail('No expiry event should be dispatched')
  for (const status of [400, 403, 404, 500]) {
    assert.equal(expireSessionForResponse(status, 'token', 'token', 'admin', dispatch), false)
  }
})

test('a stale 401 cannot clear an account switched to a different token', () => {
  resetSessionExpiry()
  const events = []
  assert.equal(expireSessionForResponse(401, 'old-token', 'new-token', 'admin', (event) => events.push(event)), false)
  assert.deepEqual(events, [])
})

test('a new session after expiry can expire independently', () => {
  resetSessionExpiry()
  const events = []
  expireSessionForResponse(401, 'old-token', 'old-token', 'admin', (event) => events.push(event))
  resetSessionExpiry()
  assert.equal(expireSessionForResponse(401, 'new-token', 'new-token', 'admin', (event) => events.push(event)), true)
  assert.equal(events.length, 2)
})
