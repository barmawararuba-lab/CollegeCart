import assert from 'node:assert/strict'
import test from 'node:test'
import { createAdminResourceGuard } from './adminResourceGuard.js'

test('independent admin resources do not invalidate each other', () => {
  const guard = createAdminResourceGuard()
  const users = guard.begin('admin:1', 'users')
  const products = guard.begin('admin:1', 'products')
  assert.equal(guard.isCurrent(users, 'admin:1'), true)
  assert.equal(guard.isCurrent(products, 'admin:1'), true)
})

test('a newer retry supersedes only the older request for that resource', () => {
  const guard = createAdminResourceGuard()
  const firstUsers = guard.begin('admin:1', 'users')
  const products = guard.begin('admin:1', 'products')
  const retryUsers = guard.begin('admin:1', 'users')
  assert.equal(guard.isCurrent(firstUsers, 'admin:1'), false)
  assert.equal(guard.isCurrent(retryUsers, 'admin:1'), true)
  assert.equal(guard.isCurrent(products, 'admin:1'), true)
})

test('responses from a previous admin identity are discarded', () => {
  const guard = createAdminResourceGuard()
  const oldSession = guard.begin('admin:old', 'orders')
  guard.begin('admin:new', 'orders')
  assert.equal(guard.isCurrent(oldSession, 'admin:new'), false)
})
