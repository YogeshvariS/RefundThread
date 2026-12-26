const { review } = require('./src/domain/reconcile');

module.exports = review;

if (require.main === module) {
  const result = review(require('./example.json'));
  const money = require('./format-inr');
  for (const event of result.timeline) console.log(event.date, event.type, money(event.paise), event.source);
  console.log(result.missing.length ? 'Missing evidence: ' + result.missing.join(', ') :
    'Promised minus received (for review): ' + money(result.difference));
}
