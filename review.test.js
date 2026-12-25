const test = require('node:test');
const assert = require('node:assert/strict');
const review = require('./review');
const [refund, promise] = require('./example.json');

test('trace a partial refund to its sources in date order', () => {
  const input = [refund, promise];
  const result = review(input);
  assert.equal(result.difference, 100000);
  assert.deepEqual(result.timeline, [promise, refund]);
  assert.equal(input[0], refund);
});

test('split payments reconcile exactly', () => {
  assert.equal(review([promise, refund, { ...refund, source: 'second', paise: 100000 }]).difference, 0);
});

test('missing evidence never implies an outstanding debt', () => {
  for (const input of [[], [promise], [refund]]) {
    assert.equal(review(input).difference, null);
    assert.ok(review(input).missing.length);
  }
});

test('duplicate sources and conflicting promises require review', () => {
  assert.throws(() => review([refund, refund]), /unique/);
  assert.throws(() => review([promise, { ...promise, source: 'other' }]), /one promise/);
});

test('reject invalid dates and fractional paise', () => {
  assert.throws(() => review([{ ...refund, date: '2026-02-30' }]), /date/);
  assert.throws(() => review([{ ...refund, paise: 0.1 }]), /amount/);
});
