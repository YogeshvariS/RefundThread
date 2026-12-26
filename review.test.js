const test = require('node:test');
const assert = require('node:assert/strict');
const review = require('./review');
const formatInr = require('./format-inr');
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

test('show exact paise even near the safe integer limit', () => {
  assert.equal(formatInr(9007199254740990), 'INR 90071992547409.90');
  assert.equal(formatInr(1), 'INR 0.01');
  assert.equal(formatInr(0), 'INR 0.00');
  assert.equal(formatInr(100000), 'INR 1000.00');
});

test('preserve the sign when credits exceed the promise by one paisa', () => {
  const result = review([promise, { ...refund, paise: promise.paise + 1 }]);
  assert.equal(result.difference, -1);
  assert.equal(formatInr(result.difference), 'INR -0.01');
});

test('reject missing, fractional and unsafe amounts instead of formatting them', () => {
  for (const input of [null, 0.1, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => formatInr(input), /Invalid paise/);
  }
});
