// Synthetic records from docs/research/buyer-cards.md.
// Here "confirmed" means a buyer has checked each individual record.
// Whether two such records describe one transfer is a separate decision.
function example(rows) {
  const sources = [];
  const events = [];
  for (const [id, label, day, type, paise, reference] of rows) {
    sources.push({ id, label });
    events.push({
      id: 'event-' + id, type, status: 'confirmed', currency: 'INR', paise,
      date: '2026-12-' + day.padStart(2, '0'),
      citations: [{ sourceId: id, location: 'line 1' }],
      ...(reference ? { reference } : {})
    });
  }
  return { sources, events };
}

module.exports = {
  A: example([
    ['A1', 'Bank notification', '15', 'refund', 399900, 'A15'],
    ['A2', 'Earbuds invoice', '1', 'purchase', 499900],
    ['A3', 'Seller chat', '10', 'promise', 499900],
    ['A4', 'Account activity', '15', 'refund', 399900, 'A15'],
    ['A5', 'Seller chat', '16', 'initiated', 100000]
  ]),
  B: example([
    ['B1', 'Seller email', '19', 'initiated', 60000],
    ['B2', 'Bank activity', '18', 'refund', 260000, 'B18'],
    ['B3', 'Keyboard invoice', '2', 'purchase', 350000],
    ['B4', 'Bank alert', '18', 'refund', 260000, 'B18'],
    ['B5', 'Seller chat', '12', 'promise', 320000]
  ]),
  C: example([
    ['C1', 'Lamp invoice', '8', 'purchase', 180000],
    ['C2', 'Seller email', '11', 'promise', 180000],
    ['C3', 'Seller email', '13', 'initiated', 180000]
  ])
};
