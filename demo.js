const cases = require('./examples/buyer-cases');
const { reviewCase, linkCredits } = require('./src/domain/review-case');
const money = require('./format-inr');

function show(snapshot) {
  const { timeline, issues, missing, totals } = reviewCase(snapshot);
  const sourcesFor = id => timeline.find(e => e.id === id).citations.map(c => c.sourceId).join(', ');
  for (const issue of issues) {
    console.log('Review:', issue.code, issue.eventIds.map(sourcesFor).join(' and '));
  }
  if (missing.length) console.log('Missing evidence:', missing.join(', '));
  if (!totals) {
    console.log('Difference unknown');
    return;
  }
  console.log('Promised:', money(totals.promised), sourcesFor(totals.promiseId));
  console.log('Received:', money(totals.received), totals.creditIds.map(sourcesFor).join(' + '));
  console.log('Difference for review:', money(totals.difference));
}

console.log('Synthetic case A | Earbuds');
show(cases.A);
console.log('Example buyer decision: A1 and A4 show the same transfer.');
show(linkCredits(cases.A, 'event-A1', 'event-A4'));

console.log('\nSynthetic case B | Keyboard');
show(cases.B);
console.log('Example buyer decision: B2 and B4 show the same transfer.');
show(linkCredits(cases.B, 'event-B2', 'event-B4'));

console.log('\nSynthetic case C | Lamp');
show(cases.C);
