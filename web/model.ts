import { applies, type Breakdown } from './settlement'
import engine from 'refund-engine'
import cards from 'buyer-cases'

export const cases = {
  E: { name: 'Wireless earbuds', shop: 'Mallow Quay', order: 'MQ-1042', topic: 'New credit' },
  A: { name: 'Earbuds', shop: 'Order A', order: 'A', topic: 'Duplicate credit' },
  B: { name: 'Mechanical keyboard', shop: 'Order B', order: 'B', topic: 'Partial refund' },
  C: { name: 'Desk lamp', shop: 'Order C', order: 'C', topic: 'Missing proof' },
}
export type CaseId = keyof typeof cases
export type Source = { id: string; label: string; date: string; text: string; original?: number; corrected?: boolean }
export type Entry = {
  id: string
  type: 'purchase' | 'promise' | 'initiated' | 'refund'
  date: string
  currency: 'INR'
  paise: number
  status: 'pending' | 'confirmed' | 'excluded'
  reference?: string
  citations: { sourceId: string; location: string }[]
}
export type Snapshot = { sources: Source[]; events: Entry[]; split?: Breakdown }
export type Review = {
  timeline: Entry[]
  missing: string[]
  issues: { code: string; eventIds: string[] }[]
  totals: null | { promised: number; received: number; difference: number; promiseId: string; creditIds: string[] }
}
export const { linkCredits, removeSource, correctEvent } = engine

// Each action creates a fresh snapshot. The timeline, overview and draft share its review.
const reviews = new WeakMap<Snapshot, Review>()
export function reviewCase(data: Snapshot): Review {
  const known = reviews.get(data)
  if (known) return known
  const { split } = data
  const result = engine.reviewCase(data)
  // The shared engine validates and totals posted cash once. Preserve gross source
  // values in the timeline and project only the reviewed cash obligation.
  if (split && !split.decision) {
    result.issues.push({ code: 'terms', eventIds: [] })
    result.totals = null
  } else if (split?.cash !== undefined && result.totals) {
    result.totals = { ...result.totals, promised: split.cash, difference: split.cash - result.totals.received }
  }
  reviews.set(data, result)
  return result
}

export function decimal(paise: number) {
  const n = String(Math.abs(paise)).padStart(3, '0')
  return n.slice(0, -2) + '.' + n.slice(-2)
}

export function money(paise: number) {
  const [whole, part] = decimal(paise).split('.')
  return '₹' + Number(whole).toLocaleString('en-IN') + (part === '00' ? '' : '.' + part)
}

export { parseAmount } from './amount'

export function shortDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(date))
}

const lastCredit: Entry = {
  id: 'event-E07', date: '2026-12-18', type: 'refund', status: 'confirmed',
  currency: 'INR', paise: 60000, reference: 'POST-2', citations: [{ sourceId: 'E07', location: 'line 1' }],
}
export const candidate: Source = {
  id: 'E07', label: 'Bank statement', date: lastCredit.date,
  text: 'Credit ₹600 posted to your account. Reference POST-2.', original: lastCredit.paise,
}

// E07 is a bundled example outside the case until explicitly confirmed.
export function withCredit(data: Snapshot): Snapshot {
  if (data.sources.some(s => s.id === candidate.id)) throw Error('This credit was already added.')
  return { sources: [...data.sources, candidate], events: [...data.events, lastCredit] }
}

const primary: Snapshot = {
  sources: [
    { id: 'E01', date: '2026-12-01', label: 'Purchase invoice', text: 'Wireless earbuds · Paid ₹4,999 for order MQ-1042.', original: 499900 },
    { id: 'E02', date: '2026-12-04', label: 'Delivery confirmation', text: 'Order MQ-1042 delivered on 4 December.' },
    { id: 'E03', date: '2026-12-05', label: 'Buyer note', text: 'The left earbud stopped working. I took a photo.' },
    { id: 'E04', date: '2026-12-06', label: 'Support chat', text: 'Please send the earbuds back for a refund. We will arrange pickup.' },
    { id: 'E05', date: '2026-12-10', label: 'Seller message', text: 'We confirm a refund of ₹4,999 for order MQ-1042.', original: 499900 },
    { id: 'E06', date: '2026-12-15', label: 'Bank statement', text: 'Credit ₹3,999 posted to your account. Reference POST-1.', original: 399900 },
  ],
  events: [],
}
primary.events = primary.sources.flatMap(s => s.original ? [{
  id: 'event-' + s.id, date: s.date, currency: 'INR', status: 'confirmed', paise: s.original,
  type: s.id === 'E01' ? 'purchase' : s.id === 'E05' ? 'promise' : 'refund',
  citations: [{ sourceId: s.id, location: 'line 1' }],
  ...(s.id === 'E06' ? { reference: 'POST-1' } : {}),
} as Entry] : [])

export function initial(id: CaseId): Snapshot {
  if (id === 'E') return structuredClone(primary)
  const data = structuredClone(cards[id])
  for (const source of data.sources) {
    const e = data.events.find(item => item.citations[0].sourceId === source.id)!
    const value = money(e.paise)
    source.date = e.date
    source.original = e.paise
    source.text = {
      refund: 'Credit ' + value + ' posted. Reference ' + e.reference + '.',
      promise: 'We confirm a refund of ' + value + ' for order ' + id + '.',
      initiated: 'A refund of ' + value + ' has been initiated.',
      purchase: 'Paid ' + value + ' for order ' + id + '.',
    }[e.type]
  }
  return data
}

export function ids(entries: Entry[]) {
  return entries.flatMap(e => e.citations.map(c => c.sourceId))
}

export function checkScope(id: CaseId, data: Snapshot) {
  const allowed = initial(id).sources
  if (id === 'E') allowed.push(candidate)
  reviewCase(data)
  for (const source of data.sources) {
    const original = allowed.find(s => s.id === source.id)
    if (!original || source.text !== original.text || source.date !== original.date ||
        source.label !== original.label || source.original !== original.original) throw Error('Unknown source')
  }
  for (const e of data.events) {
    if (!e.id.startsWith('event-' + id) || e.citations.some(c => c.location !== 'line 1')) throw Error('Unknown event')
  }
}

const sourcesBySnapshot = new WeakMap<Snapshot, Map<string, Source>>()
export function sourceIndex(data: Snapshot) {
  let index = sourcesBySnapshot.get(data)
  if (!index) {
    index = new Map(data.sources.map(s => [s.id, s]))
    sourcesBySnapshot.set(data, index)
  }
  return index
}

export function isAdjusted(data: Snapshot, e: Entry) {
  const sources = sourceIndex(data)
  return e.citations.some(c => {
    const source = sources.get(c.sourceId)
    return source?.corrected || source?.original !== e.paise
  })
}

// This takes the actual case only. The view never stores a second snapshot or cached draft.
export function followUp(data: Snapshot, order?: string) {
  const prefix = order ? 'Regarding order ' + order + '. ' : ''
  const { totals, timeline, issues, missing } = reviewCase(data)
  if (issues.length || timeline.some(e => e.status === 'confirmed' && isAdjusted(data, e))) return ''
  const split = data.split
  if (split?.rows.some(row => sourceIndex(data).get(row.id)?.corrected)) return ''
  if (split?.decision && split.promise && split.cash !== undefined) {
    const { decision, promise, rows, cash } = split
    const included = rows.filter(r => applies(decision.choices[r.id]))
    const idsUsed = [promise.id, ...included.map(r => r.id)]
    const cite = (keys: string[]) => ' [' + keys.join(', ') + ']'
    let text = prefix + 'I understand the refund promise is ' + money(promise.paise) + cite([promise.id]) + '. '
    for (const row of rows) {
      const choice = decision.choices[row.id]
      const term = (row.type === 'store' ? 'store credit' : 'deduction') + ' of ' + money(row.paise) + cite([row.id])
      text += choice === 'net' ? 'The stated amount already reflects the ' + term + '. ' :
        choice === 'separate' ? 'Please clarify the separate ' + term + '. ' :
        choice === 'awaiting' ? 'Please confirm issuance of the agreed ' + term + '. ' :
        'I included the agreed ' + term + ' in the split. '
    }
    text += 'That leaves ' + money(cash) + ' in cash' + cite(idsUsed) + '.'
    if (!cash) return text
    if (!totals) return text + ' Could you share the payment confirmation, date and reference?'
    const posted = ids(timeline.filter(e => e.type === 'refund' && e.status === 'confirmed'))
    text += ' I can see ' + money(totals.received) + ' posted' + cite(posted) + '.'
    return text + (totals.difference === 0 ? ' The cash amounts match.' :
      ' Could you clarify the ' + (totals.difference > 0 ? 'remaining ' : 'extra ') +
      money(totals.difference) + cite([...idsUsed, ...posted]) + '?')
  }
  if (!totals) return prefix + (missing.includes('Refund promise')
    ? 'Could you confirm the refund amount in writing?'
    : 'Could you share the payment confirmation, posting date and transaction reference for this refund?')
  const promise = timeline.find(e => e.id === totals.promiseId)!
  const usedCredits = new Set(totals.creditIds)
  const credits = timeline.filter(e => usedCredits.has(e.id))
  const cite = (entries: Entry[]) => ' [' + ids(entries).join(', ') + ']'
  const summary = prefix + 'You confirmed a ' + money(totals.promised) + ' refund' + cite([promise]) +
    '. I can see ' + credits.map(e => money(e.paise) + ' posted on ' + shortDate(e.date) + (order ? ' ' + e.date.slice(0, 4) : '') + cite([e])).join(' and ') + '. '
  if (totals.difference === 0) return summary + 'The amounts match.'
  return summary + 'Could you help me reconcile the ' + (totals.difference > 0 ? 'remaining ' : 'extra ') +
    money(totals.difference) + cite([promise, ...credits]) + '?'
}
