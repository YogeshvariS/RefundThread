// Synthetic feasibility tests only. No browser, storage, draft or export layer.
const test = require('node:test');
const assert = require('node:assert/strict');
const { reviewCase, linkCredits, removeSource, correctEvent } = require('../src/domain/review-case');

function entry(id, type, day, paise, reference) {
  return {
    id: 'event-' + id, type, status: 'confirmed', currency: 'INR',
    date: '2026-12-' + day, paise,
    citations: [{ sourceId: id, location: 'line 1' }],
    ...(reference ? { reference } : {})
  };
}

function earbuds() {
  return {
    sources: [
      { id: 'E01', label: 'Synthetic Mallow Quay invoice for earbuds' },
      { id: 'E02', label: 'Delivery confirmation' },
      { id: 'E03', label: 'Buyer photo label, condition unverified' },
      { id: 'E04', label: 'Return request' },
      { id: 'E05', label: 'Seller refund confirmation' },
      { id: 'E06', label: 'First posting' }
    ],
    events: [
      entry('E01', 'purchase', '01', 499900),
      entry('E05', 'promise', '10', 499900),
      entry('E06', 'refund', '15', 399900, 'POST-1')
    ]
  };
}

function append(snapshot, event, label) {
  const next = structuredClone(snapshot);
  next.sources.push({ id: event.citations[0].sourceId, label });
  next.events.push(event);
  return next;
}

// Resolve the inputs of a difference back through the actual engine output.
function supportingIds({ timeline, totals }) {
  return [totals.promiseId, ...totals.creditIds].flatMap(id =>
    timeline.find(event => event.id === id).citations.map(citation => citation.sourceId)
  );
}

test('a second posting can be modelled on a separate snapshot without changing the original', () => {
  const original = earbuds();
  const before = reviewCase(original);
  assert.equal(before.totals.difference, 100000);
  assert.deepEqual(supportingIds(before), ['E05', 'E06']);

  // Simulate confirmation only inside a disposable copy. The calculator has no
  // concept of hypothetical data. A production export must never take this copy.
  const copy = append(original, entry('E07', 'refund', '18', 60000, 'POST-2'), 'Second posting');
  const after = reviewCase(copy);
  assert.equal(after.totals.received, 459900);
  assert.equal(after.totals.difference, 40000);
  assert.deepEqual(supportingIds(after), ['E05', 'E06', 'E07']);
  assert.deepEqual(original, earbuds());
  assert.deepEqual(reviewCase(original), before);
  assert.deepEqual(reviewCase(removeSource(copy, 'E07')), before);
});

test('a real pending correction blocks the comparison and loss of the last credit leaves it unknown', () => {
  const copy = append(earbuds(), entry('E07', 'refund', '18', 60000, 'POST-2'), 'Second posting');
  const pending = reviewCase(correctEvent(copy, 'event-E07', { paise: 60001 }));
  assert.equal(pending.totals, null);
  assert.deepEqual(pending.issues, [{ code: 'pending', eventIds: ['event-E07'] }]);
  const missing = reviewCase(removeSource(removeSource(copy, 'E06'), 'E07'));
  assert.equal(missing.totals, null);
  assert.deepEqual(missing.missing, ['Payment confirmation']);
});

test('two dated commitments block the amount until one is explicitly excluded', () => {
  const two = append(earbuds(), entry('E08', 'promise', '12', 439900), 'Alternative seller message');
  const blocked = reviewCase(two);
  assert.equal(blocked.totals, null);
  assert.deepEqual(blocked.issues, [{
    code: 'conflicting-promises', eventIds: ['event-E05', 'event-E08']
  }]);
  for (const [excluded, kept, expected] of [['E08', 'E05', 100000], ['E05', 'E08', 40000]]) {
    const decision = structuredClone(two);
    decision.events.find(e => e.id === 'event-' + excluded).status = 'excluded';
    const resolved = reviewCase(decision);
    assert.equal(resolved.totals.difference, expected);
    assert.deepEqual(supportingIds(resolved), [kept, 'E06']);
    assert.equal(resolved.timeline.find(e => e.status === 'excluded').citations[0].sourceId, excluded);
  }
});

test('two representations of POST-1 retain both sources but count only one posting', () => {
  const pair = append(earbuds(), entry('E09', 'refund', '15', 399900, 'post-1'), 'Second screenshot');
  assert.equal(reviewCase(pair).totals, null);
  const linked = linkCredits(pair, 'event-E06', 'event-E09');
  const result = reviewCase(linked);
  assert.equal(result.totals.received, 399900);
  assert.equal(result.totals.difference, 100000);
  assert.deepEqual(supportingIds(result), ['E05', 'E06', 'E09']);
  assert.equal(reviewCase(removeSource(linked, 'E06')).totals, null);
});
