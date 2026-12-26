const test = require('node:test');
const assert = require('node:assert/strict');
const { A, B, C } = require('../examples/buyer-cases');
const { reviewCase, linkCredits, correctEvent, removeSource } = require('../src/domain/review-case');

function linkedA() {
  return linkCredits(A, 'event-A1', 'event-A4');
}

function event(snapshot, id) {
  return snapshot.events.find(e => e.id === 'event-' + id);
}

test('A blocks a duplicate transfer, then cites both records for one confirmed credit', () => {
  const before = structuredClone(A);
  const blocked = reviewCase(A);
  assert.equal(blocked.totals, null);
  assert.deepEqual(blocked.issues, [{ code: 'possible-repeat', eventIds: ['event-A1', 'event-A4'] }]);

  const linked = linkedA();
  const result = reviewCase(linked);
  assert.deepEqual(result.totals, {
    promised: 499900, received: 399900, difference: 100000,
    promiseId: 'event-A3', creditIds: ['event-A1']
  });
  assert.deepEqual(result.timeline.map(e => e.id), ['event-A2', 'event-A3', 'event-A1', 'event-A5']);
  assert.deepEqual(event(linked, 'A1').citations, [
    { sourceId: 'A1', location: 'line 1' }, { sourceId: 'A4', location: 'line 1' }
  ]);
  assert.deepEqual(A, before);
});

test('B uses the promise instead of the invoice and ignores the initiation', () => {
  const linked = linkCredits(B, 'event-B4', 'event-B2');
  const { totals } = reviewCase(linked);
  assert.equal(totals.promised, 320000);
  assert.equal(totals.received, 260000);
  assert.equal(totals.difference, 60000);
});

test('C with initiation only has missing payment proof, never a numeric balance', () => {
  const result = reviewCase(C);
  assert.equal(result.totals, null);
  assert.deepEqual(result.missing, ['Payment confirmation']);
  assert.equal(result.timeline.length, 3);
  assert.deepEqual(reviewCase({ sources: [], events: [] }).missing, ['Refund promise', 'Payment confirmation']);
});

test('two genuine equal postings with different references count separately', () => {
  const snapshot = structuredClone(A);
  event(snapshot, 'A4').reference = 'A16';
  const result = reviewCase(snapshot);
  assert.equal(result.totals.received, 799800);
  assert.equal(result.totals.difference, -299900);
  assert.throws(() => linkCredits(snapshot, 'event-A1', 'event-A4'), /conflicting/);
});

test('same reference holds conflicting dates or amounts for correction', () => {
  for (const change of [{ date: '2026-12-16' }, { paise: 400000 }]) {
    const snapshot = structuredClone(A);
    Object.assign(event(snapshot, 'A4'), change, { reference: ' a15 ' });
    assert.equal(reviewCase(snapshot).totals, null);
    assert.throws(() => linkCredits(snapshot, 'event-A1', 'event-A4'), /conflicting/);
  }
});

test('same-day matches without a reference require review, never an automatic merge', () => {
  const snapshot = structuredClone(A);
  delete event(snapshot, 'A1').reference;
  assert.equal(reviewCase(snapshot).issues[0].code, 'possible-repeat');
  const linked = linkCredits(snapshot, 'event-A1', 'event-A4');
  assert.equal(event(linked, 'A1').reference, 'A15');
  assert.equal(reviewCase(linked).totals.received, 399900);
});

test('a second posted credit from another line of the statement can resolve the difference', () => {
  const snapshot = linkedA();
  snapshot.events.push({
    ...event(snapshot, 'A1'), id: 'second', reference: 'A17', date: '2026-12-17',
    paise: 100000, citations: [{ sourceId: 'A4', location: 'line 2' }]
  });
  const result = reviewCase(JSON.parse(JSON.stringify(snapshot)));
  assert.equal(result.totals.difference, 0);
  assert.deepEqual(result.totals.creditIds, ['event-A1', 'second']);
  for (const id of [result.totals.promiseId, ...result.totals.creditIds]) {
    const entry = result.timeline.find(e => e.id === id);
    for (const citation of entry.citations) {
      assert.ok(snapshot.sources.some(s => s.id === citation.sourceId));
    }
  }
});

test('correction clears the old result until the buyer reconfirms', () => {
  const original = linkedA();
  const changed = correctEvent(original, 'event-A1', { paise: 399901 });
  const waiting = reviewCase(changed);
  assert.equal(waiting.totals, null);
  assert.deepEqual(waiting.issues, [{ code: 'pending', eventIds: ['event-A1'] }]);
  event(changed, 'A1').status = 'confirmed';
  assert.equal(reviewCase(changed).totals.difference, 99999);
  assert.equal(reviewCase(original).totals.difference, 100000);
  assert.throws(() => correctEvent(original, 'event-A1', { status: 'confirmed' }), /correction/);
});

test('pending and excluded credits have different visible effects', () => {
  const snapshot = structuredClone(A);
  event(snapshot, 'A4').status = 'pending';
  assert.equal(reviewCase(snapshot).totals, null);
  event(snapshot, 'A4').status = 'excluded';
  const result = reviewCase(snapshot);
  assert.equal(result.totals.received, 399900);
  assert.equal(result.timeline.find(e => e.id === 'event-A4').status, 'excluded');
});

test('a pending second promise, conflicting promise or earlier credit blocks comparison', () => {
  const snapshot = linkedA();
  const entry = event(snapshot, 'A2');
  entry.type = 'promise';
  entry.status = 'pending';
  assert.equal(reviewCase(snapshot).totals, null);
  entry.status = 'confirmed';
  assert.equal(reviewCase(snapshot).issues[0].code, 'conflicting-promises');
  entry.status = 'excluded';
  event(snapshot, 'A1').date = '2026-12-09';
  assert.equal(reviewCase(snapshot).issues[0].code, 'credit-before-promise');
  assert.equal(reviewCase(snapshot).totals, null);
});

test('removing evidence invalidates partial support and removes orphaned events', () => {
  const original = linkedA();
  const partial = removeSource(original, 'A4');
  assert.equal(event(partial, 'A1').status, 'pending');
  assert.equal(reviewCase(partial).totals, null);
  assert.equal(event(partial, 'A1').citations.length, 1);
  const removed = removeSource(partial, 'A1');
  assert.equal(event(removed, 'A1'), undefined);
  assert.deepEqual(reviewCase(removed).missing, ['Payment confirmation']);
  assert.deepEqual(reviewCase(removeSource(original, 'A3')).missing, ['Refund promise']);
  assert.equal(reviewCase(original).totals.difference, 100000);
  assert.throws(() => removeSource(original, 'unknown'), /Unknown source/);
});

test('linking rejects reused IDs, non-credits, missing IDs and unconfirmed entries', () => {
  for (const id of ['event-A1', 'event-A2', 'event-A3', 'event-A5', 'unknown']) {
    assert.throws(() => linkCredits(A, 'event-A1', id), /two different/);
  }
  const snapshot = structuredClone(A);
  event(snapshot, 'A4').status = 'pending';
  assert.throws(() => linkCredits(snapshot, 'event-A1', 'event-A4'), /confirmed/);
});

test('invalid identifiers, sources and citations cannot enter the timeline', () => {
  const broken = [
    s => { s.events[0].id = s.events[1].id; },
    s => { s.sources[0].id = s.sources[1].id; },
    s => { s.sources[0].label = ''; },
    s => { s.events[0].citations = []; },
    s => { s.events[0].citations[0].location = ' '; },
    s => { s.events[0].citations[0].sourceId = 'unknown'; }
  ];
  for (const corrupt of broken) {
    const snapshot = linkedA();
    corrupt(snapshot);
    assert.throws(() => reviewCase(snapshot), /ID|source|citation/);
  }
});

test('reject ambiguous dates, currencies, unsafe amounts and malformed review fields', () => {
  for (const change of [
    { date: '01/02/2026' }, { date: '2026-02-29' }, { date: ['2026-12-15'] },
    { currency: 'USD' }, { currency: undefined }, { paise: 0 }, { paise: 0.5 },
    { paise: Number.MAX_SAFE_INTEGER + 1 }, { status: true }, { status: undefined },
    { reference: 1234 }, { type: 'unknown' }
  ]) {
    const snapshot = linkedA();
    Object.assign(event(snapshot, 'A1'), change);
    assert.throws(() => reviewCase(snapshot), /Invalid|INR|Unknown/);
  }
});

test('checked entries cannot overflow an aggregate even with distinct references', () => {
  const snapshot = structuredClone(A);
  Object.assign(event(snapshot, 'A4'), { reference: 'A16', paise: Number.MAX_SAFE_INTEGER });
  assert.throws(() => reviewCase(snapshot), /Invalid total/);
});

test('different references cannot count a single statement location twice', () => {
  const snapshot = structuredClone(A);
  Object.assign(event(snapshot, 'A1'), {
    reference: 'A16', citations: [{ sourceId: 'A4', location: ' line 1 ' }]
  });
  const result = reviewCase(snapshot);
  assert.equal(result.totals, null);
  assert.deepEqual(result.issues, [{ code: 'shared-location', eventIds: ['event-A1', 'event-A4'] }]);
  assert.throws(() => linkCredits(snapshot, 'event-A1', 'event-A4'), /conflicting/);
});

test('removing the only source of a reference clears it from the surviving credit', () => {
  const snapshot = structuredClone(A);
  delete event(snapshot, 'A1').reference;
  const linked = linkCredits(snapshot, 'event-A1', 'event-A4');
  const partial = removeSource(linked, 'A4');
  assert.equal(event(partial, 'A1').reference, undefined);
  assert.equal(event(partial, 'A1').status, 'pending');
  assert.equal(reviewCase(partial).totals, null);
});

function* permutations(rows) {
  if (rows.length === 0) {
    yield [];
    return;
  }
  for (const [index, row] of rows.entries()) {
    for (const rest of permutations(rows.toSpliced(index, 1))) yield [row, ...rest];
  }
}

test('input order and choice of surviving ID never change the financial outcome', () => {
  // Small fixed cards only. A and B have 120 orderings each, C has six.
  for (const [card, first, second, difference] of [
    [A, 'event-A1', 'event-A4', 100000],
    [B, 'event-B2', 'event-B4', 60000],
    [C]
  ]) {
    for (const events of permutations(card.events)) {
      const snapshot = JSON.parse(JSON.stringify({ ...card, events }));
      const result = reviewCase(snapshot);
      assert.equal(result.totals, null);
      if (card === C) {
        assert.deepEqual(result.missing, ['Payment confirmation']);
        continue;
      }
      assert.equal(result.issues[0].code, 'possible-repeat');
      for (const [keepId, otherId] of [[first, second], [second, first]]) {
        const linked = reviewCase(linkCredits(snapshot, keepId, otherId));
        assert.equal(linked.totals.difference, difference);
        assert.equal(linked.timeline.find(e => e.id === keepId).citations.length, 2);
      }
    }
  }
});
