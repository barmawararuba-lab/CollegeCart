import assert from 'node:assert/strict';
import test from 'node:test';
import { contactSellerDefaultMessage } from './contactSellerMessage.js';

test('contact seller greeting uses the current authenticated buyer name', () => {
  const item = { seller: { name: 'Seller' }, title: 'Book' };
  const previousAccountName = contactSellerDefaultMessage(item, 'Previous Student');
  const currentAccountMessage = contactSellerDefaultMessage(item, 'Current Student');

  assert.match(currentAccountMessage, /I am Current Student\. I am interested/);
  assert.doesNotMatch(currentAccountMessage, /Previous Student/);
  assert.notEqual(previousAccountName, currentAccountMessage);
});
