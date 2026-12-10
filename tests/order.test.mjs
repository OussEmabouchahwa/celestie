import test from 'node:test';
import assert from 'node:assert/strict';
import { total, money, orderMessage, validPhone, validContact, cleanCart, clampQty, waLink } from '../src/lib/order.js';

test('total stays unknown until every price is set', () => {
  assert.equal(total([{ qty: 2, price: 25 }, { qty: 1, price: null }]), null);
  assert.equal(total([{ qty: 2, price: 25.5 }]), 51);
  assert.equal(total([]), null);
  assert.equal(money(25.5), '25,500 DT');
});
test('message carries items, total and customer', () => {
  const m = orderMessage([{ name: 'Crème', qty: 2, price: null }], { name: ' Amel ', city: 'Sousse' });
  assert.match(m, /2 × Crème/);
  assert.match(m, /à confirmer/);
  assert.match(m, /Nom : Amel\nVille : Sousse/);
  assert.match(waLink('216', m), /^https:\/\/wa\.me\/216\?text=Bonjour%20/);
});
test('validation', () => {
  assert.ok(validPhone('20 123 456') && validPhone('+216 55123456'));
  assert.ok(!validPhone('123') && !validPhone('2012345a'));
  assert.ok(validContact('a@b.tn') && validContact('+33612345678') && !validContact('bonjour'));
});
test('stale cart entries are dropped and quantities clamped', () => {
  const cat = { a: { buyable: true }, b: { buyable: false } };
  assert.deepEqual(cleanCart({ a: 99, b: 1, gone: 2, __proto__x: 1 }, cat), { a: 20 });
  assert.deepEqual(cleanCart(null, cat), {});
  assert.equal(clampQty('-3'), 1);
});
