function review(events) {
  const seen = new Set();
  const timeline = [...events];
  let promised = null;
  let received = 0;
  let payments = 0;
  for (const event of timeline) {
    const { source, date, type, paise } = event;
    if (typeof source !== 'string' || !source.trim() || seen.has(source.trim())) {
      throw new Error('Each event needs a unique source reference');
    }
    seen.add(source.trim());
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date) throw new Error('Invalid date');
    if (!Number.isSafeInteger(paise) || paise <= 0) throw new Error('Invalid amount');
    if (type === 'promise' && promised === null) {
      promised = paise;
    } else if (type === 'refund') {
      received += paise;
      if (!Number.isSafeInteger(received)) throw new Error('Invalid total');
      payments++;
    } else {
      throw new Error('Expected one promise and individual refund entries');
    }
  }
  timeline.sort((a, b) => a.date.localeCompare(b.date));
  const missing = [];
  if (promised === null) missing.push('Refund promise');
  if (!payments) missing.push('Payment confirmation');
  return { timeline, promised, received, missing, difference: missing.length ? null : promised - received };
}

module.exports = review;

if (require.main === module) {
  const result = review(require('./example.json'));
  const money = value => 'INR ' + (value / 100).toFixed(2);
  for (const event of result.timeline) console.log(event.date, event.type, money(event.paise), event.source);
  console.log(result.missing.length ? 'Missing evidence: ' + result.missing.join(', ') :
    'Promised minus received (for review): ' + money(result.difference));
}
