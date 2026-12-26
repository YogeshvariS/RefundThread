const { review, validateEntry } = require('./reconcile');

const types = new Set(['purchase', 'promise', 'initiated', 'refund']);
const statuses = new Set(['pending', 'confirmed', 'excluded']);

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function uniqueIds(rows, kind) {
  const ids = new Set();
  for (const row of rows) {
    if (!hasText(row?.id) || row.id.trim() !== row.id || ids.has(row.id)) {
      throw new Error('Invalid or duplicate ' + kind + ' ID');
    }
    ids.add(row.id);
  }
  return ids;
}

// The snapshot contains structured decisions only, never raw files or OCR output.
function validateCase(snapshot) {
  if (!Array.isArray(snapshot?.sources) || !Array.isArray(snapshot.events)) {
    throw new Error('Expected sources and events for one case');
  }
  const { sources, events } = snapshot;
  const sourceIds = uniqueIds(sources, 'source');
  uniqueIds(events, 'event');
  for (const source of sources) {
    if (!hasText(source.label)) throw new Error('Missing source label');
  }
  for (const event of events) {
    validateEntry(event);
    if (event.currency !== 'INR') throw new Error('Expected INR');
    if (!types.has(event.type)) throw new Error('Unknown event type');
    if (!statuses.has(event.status)) throw new Error('Invalid review status');
    if (event.reference !== undefined && !hasText(event.reference)) {
      throw new Error('Invalid transaction reference');
    }
    if (!Array.isArray(event.citations) || !event.citations.length) {
      throw new Error('Every event needs a citation');
    }
    for (const citation of event.citations) {
      if (!sourceIds.has(citation?.sourceId) || !hasText(citation.location)) {
        throw new Error('Invalid citation source or location');
      }
    }
  }
}

function sameLocation(a, b) {
  return a.sourceId === b.sourceId && a.location.trim() === b.location.trim();
}

function possibleRepeat(a, b) {
  if (a.reference && b.reference) {
    return a.reference.trim().toUpperCase() === b.reference.trim().toUpperCase();
  }
  return a.date === b.date && a.paise === b.paise;
}

/** Evaluate one order. A blocked result deliberately has no numeric totals. */
function reviewCase(snapshot) {
  validateCase(snapshot);
  const timeline = structuredClone(snapshot.events).sort((a, b) => a.date.localeCompare(b.date));
  const financial = timeline.filter(e => e.type === 'promise' || e.type === 'refund');
  const confirmed = financial.filter(e => e.status === 'confirmed');
  const promises = confirmed.filter(e => e.type === 'promise');
  const credits = confirmed.filter(e => e.type === 'refund');
  const issues = [];
  function flag(code, entries) {
    if (entries.length) issues.push({ code, eventIds: entries.map(e => e.id) });
  }

  flag('pending', financial.filter(e => e.status === 'pending'));
  if (promises.length > 1) flag('conflicting-promises', promises);
  for (const [i, credit] of credits.entries()) {
    if (promises.length === 1 && credit.date < promises[0].date) {
      flag('credit-before-promise', [promises[0], credit]);
    }
    for (let j = 0; j < i; j++) {
      const earlier = credits[j];
      if (possibleRepeat(earlier, credit)) {
        flag('possible-repeat', [earlier, credit]);
      } else if (earlier.citations.some(a => credit.citations.some(b => sameLocation(a, b)))) {
        flag('shared-location', [earlier, credit]);
      }
    }
  }

  const missing = [];
  if (!promises.length) missing.push('Refund promise');
  if (!credits.length) missing.push('Payment confirmation');
  if (issues.length || missing.length) return { timeline, missing, issues, totals: null };

  // The calculator needs unique keys. Each key resolves to a timeline entry
  // with all its citations, even when several entries share one document.
  const { promised, received, difference } = review(confirmed.map(e => ({
    source: e.id, type: e.type, paise: e.paise, date: e.date
  })));
  const totals = { promised, received, difference, promiseId: promises[0].id, creditIds: credits.map(e => e.id) };
  return { timeline, missing, issues, totals };
}

/** Call only after the buyer explicitly identifies two records as one posting. */
function linkCredits(snapshot, keepId, otherId) {
  validateCase(snapshot);
  const next = structuredClone(snapshot);
  const keep = next.events.find(e => e.id === keepId);
  const other = next.events.find(e => e.id === otherId);
  if (keepId === otherId || ![keep, other].every(e => e?.type === 'refund' && e.status === 'confirmed')) {
    throw new Error('Select two different confirmed credits');
  }
  if (!possibleRepeat(keep, other) || keep.paise !== other.paise || keep.date !== other.date) {
    throw new Error('Resolve conflicting credit details before linking');
  }
  if (other.reference) keep.reference ??= other.reference;
  for (const citation of other.citations) {
    const exists = keep.citations.some(c => sameLocation(c, citation));
    if (!exists) keep.citations.push(citation);
  }
  next.events = next.events.filter(e => e.id !== otherId);
  return next;
}

function correctEvent(snapshot, eventId, patch) {
  validateCase(snapshot);
  const next = structuredClone(snapshot);
  const event = next.events.find(e => e.id === eventId);
  const keys = Object.keys(patch ?? {});
  if (!event || !keys.length || keys.some(key => !['date', 'paise', 'reference', 'type'].includes(key))) {
    throw new Error('Invalid event correction');
  }
  for (const key of keys) event[key] = patch[key];
  event.status = 'pending';
  validateCase(next);
  return next;
}

function removeSource(snapshot, sourceId) {
  validateCase(snapshot);
  const next = structuredClone(snapshot);
  next.sources = next.sources.filter(s => s.id !== sourceId);
  if (next.sources.length === snapshot.sources.length) throw new Error('Unknown source');
  for (const event of next.events) {
    const remaining = event.citations.filter(c => c.sourceId !== sourceId);
    if (remaining.length < event.citations.length) {
      // A reference may have been supplied only by the removed source.
      // Re-check it against the remaining evidence before using it again.
      delete event.reference;
      if (event.status === 'confirmed') event.status = 'pending';
    }
    event.citations = remaining;
  }
  next.events = next.events.filter(e => e.citations.length);
  return next;
}

module.exports = { reviewCase, linkCredits, correctEvent, removeSource };
