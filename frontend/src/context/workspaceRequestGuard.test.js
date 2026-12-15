import assert from 'node:assert/strict';
import test from 'node:test';
import { createWorkspaceRequestGuard, workspaceIdentity } from './workspaceRequestGuard.js';

test('workspace requests are scoped by authenticated account identity', () => {
  assert.notEqual(
    workspaceIdentity({ isLoggedIn: true, role: 'vendor', id: 1 }),
    workspaceIdentity({ isLoggedIn: true, role: 'vendor', id: 2 }),
  );
  assert.equal(workspaceIdentity({ isLoggedIn: false, role: 'vendor', id: 1 }), 'anonymous');
});

test('late responses from a logged-out vendor are discarded after another vendor signs in', () => {
  const guard = createWorkspaceRequestGuard();
  const vendorA = workspaceIdentity({ isLoggedIn: true, role: 'vendor', id: 1 });
  const logout = workspaceIdentity({ isLoggedIn: false });
  const vendorB = workspaceIdentity({ isLoggedIn: true, role: 'vendor', id: 2 });
  const vendorARequest = guard.begin(vendorA);
  guard.begin(logout);
  const vendorBRequest = guard.begin(vendorB);

  assert.equal(guard.isCurrent(vendorARequest, vendorA), false);
  assert.equal(guard.isCurrent(vendorBRequest, vendorB), true);
});

test('vendor B workspace cannot be overwritten by a late vendor A response', () => {
  const guard = createWorkspaceRequestGuard();
  const vendorA = workspaceIdentity({ isLoggedIn: true, role: 'vendor', id: 'A' });
  const vendorB = workspaceIdentity({ isLoggedIn: true, role: 'vendor', id: 'B' });
  const requestA = guard.begin(vendorA);
  const requestB = guard.begin(vendorB);
  let visibleOrders = [];

  if (guard.isCurrent(requestB, vendorB)) visibleOrders = ['vendor B order'];
  if (guard.isCurrent(requestA, vendorB)) visibleOrders = ['vendor A order'];

  assert.deepEqual(visibleOrders, ['vendor B order']);
});

test('logout invalidates pending vendor requests and clears vendor-scoped workspace collections', () => {
  const guard = createWorkspaceRequestGuard();
  const vendorA = workspaceIdentity({ isLoggedIn: true, role: 'vendor', id: 'A' });
  const logout = workspaceIdentity({ isLoggedIn: false });
  const requestA = guard.begin(vendorA);
  const logoutRequest = guard.begin(logout);
  const workspace = guard.isCurrent(logoutRequest, logout)
    ? { loading: false, error: null, products: [], orders: [] }
    : { loading: false, error: null, products: ['old'], orders: ['old'] };

  assert.equal(guard.isCurrent(requestA, logout), false);
  assert.deepEqual(workspace, { loading: false, error: null, products: [], orders: [] });
});

test('newer reloads supersede older requests for the same vendor', () => {
  const guard = createWorkspaceRequestGuard();
  const identity = workspaceIdentity({ isLoggedIn: true, role: 'vendor', id: 'store@example.edu' });
  const oldRequest = guard.begin(identity);
  const currentRequest = guard.begin(identity);

  assert.equal(guard.isCurrent(oldRequest, identity), false);
  assert.equal(guard.isCurrent(currentRequest, identity), true);
});
