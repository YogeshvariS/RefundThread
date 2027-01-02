import { isTerm, kinds, settlement, type Decision, type Kind } from './settlement'
import { unusableReference } from './payment'
import type { Suggestion } from './pdf-text'
import { reviewCase, type Snapshot, type Entry, type Source } from './model'

export const destinations = ['Bank account', 'Card', 'UPI'] as const
export type Destination = typeof destinations[number]
export type Order = {
  title: string
  seller: string
  order: string
  description: string
  paid: number
  purchased: string
  destination: Destination
}
export type Proof = {
  id: string
  type: Kind
  order: string
  destination: Destination
  currency: 'INR'
  date: string
  paise: number
  label: string
  location: string
  note: string
  reference: string
  sameAs?: string
  pdf?: Suggestion & { documentId: string }
}
export type FileInfo = {
  sharedPdf?: string
  type: 'application/pdf' | 'image/png' | 'image/jpeg'
  bytes: number
  page: number
  pages: number
}
export type ManualCase = Order & {
  id: string
  version: 1
  revision: string
  updated: number
  closed: boolean
  next: number
  records: Proof[]
  terms?: Decision
  choice?: { selected: string; reason: string }
  files?: Record<string, FileInfo>
}

export class CaseError extends Error {}

export function today() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function validDate(value: string) {
  if (!/^\d{4}-\d\d-\d\d$/.test(value) || !Number.isFinite(Date.parse(value)) ||
      new Date(value).toISOString().slice(0, 10) !== value || value > today()) {
    throw new CaseError('Use a valid date on or before today.')
  }
}
function validMoney(amount: number) {
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new CaseError('Enter a positive INR amount in rupees and paise.')
}
function field(text: string, max: number, name: string, required = true) {
  if (typeof text !== 'string' || (required && !text.trim()) || text.length > max ||
      /[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(text)) {
    throw new CaseError('Check ' + name + ' and use at most ' + max + ' characters.')
  }
}

export function validateOrder(order: Order) {
  field(order.title, 80, 'the product name')
  field(order.seller, 80, 'the seller')
  field(order.order, 52, 'the order ID')
  field(order.description, 500, 'your description', false)
  if (!/^[\p{Letter}\p{Number}][\p{Letter}\p{Number} ./_#-]*$/u.test(order.order)) {
    throw new CaseError('Start the order ID with a letter or number. Use letters, numbers, spaces, dots, /, #, _ or -.')
  }
  if (!destinations.includes(order.destination)) throw new CaseError('Choose a refund destination.')
  validMoney(order.paid)
  validDate(order.purchased)
}

export function newCase(order: Order): ManualCase {
  validateOrder(order)
  return { ...order, id: crypto.randomUUID(), version: 1, revision: '', updated: Date.now(), closed: false, next: 1, records: [] }
}

// Keep references as written. Formatting variants must be resolved before another credit can enter.
export function transferKey(ref: string) {
  if (!/^[a-zA-Z0-9 ._/-]{1,64}$/.test(ref)) throw new CaseError('Enter a transaction reference from the posted credit.')
  const key = ref.toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (!key) throw new CaseError('The reference needs a letter or number.')
  return key
}

// Manual revisions are replaced, never mutated. Keep derived values out of IndexedDB.
const snapshots = new WeakMap<ManualCase, Snapshot>()

export function duplicateOf(item: ManualCase, proof: Proof) {
  if (proof.type !== 'refund') return
  const key = transferKey(proof.reference)
  return item.records.find(p => p.type === 'refund' && p.id !== proof.id && !p.sameAs &&
    transferKey(p.reference) === key)
}

export function pdfCorrection(proof: Proof) {
  const source = proof.pdf
  return Boolean(source && (source.paise !== proof.paise ||
    (source.date && source.date !== proof.date) ||
    (source.reference && transferKey(source.reference) !== transferKey(proof.reference))))
}

function locator(proof: Proof) {
  if (proof.pdf) return [proof.pdf.documentId, proof.pdf.page, proof.pdf.line].join('/')
  return JSON.stringify([proof.label, proof.location].map(s => s.trim().toLowerCase().replace(/\s+/g, ' ')))
}

export function canLink(a: Proof, b: Proof) {
  return a.type === 'refund' && b.type === 'refund' &&
    a.date === b.date && a.paise === b.paise && a.destination === b.destination &&
    a.order === b.order && transferKey(a.reference) === transferKey(b.reference) && locator(a) !== locator(b)
}

export function snapshotOf(item: ManualCase): Snapshot {
  const cached = snapshots.get(item)
  if (cached) return cached
  validateOrder(item)
  if (item.version !== 1 || !Number.isSafeInteger(item.next) || item.next < 1 ||
      typeof item.closed !== 'boolean' || !Array.isArray(item.records)) throw new CaseError('Cannot read this case version.')
  const sources: Source[] = [{
    id: 'O1', date: item.purchased, label: 'Purchase details',
    text: item.description, original: item.paid,
  }]
  const events: Entry[] = [{
    id: 'event-O1', type: 'purchase', date: item.purchased, paise: item.paid, currency: 'INR',
    status: 'confirmed', citations: [{sourceId: 'O1', location: 'Order details'}],
  }]
  if (item.terms) field(item.terms.reason, 250, 'the terms decision')
  const split = settlement(item)
  const termRows = new Set<string>()
  const refs = new Map<string, string>()
  const locators = new Map<string, string>()
  const excerpts = new Set<string>()
  const ambiguous = new Set<string>()
  const primary = new Map<string, { source: Proof; event: Entry }>()
  const promises = item.records.filter(r => r.type === 'promise')
  if (item.choice) {
    if (promises.length < 2 || !promises.some(p => p.id === item.choice?.selected)) {
      throw new CaseError('Choose an applicable promise from the current records.')
    }
    field(item.choice.reason, 250, 'the decision reason')
  }

  for (const proof of item.records) {
    if (proof.currency !== 'INR') throw new CaseError('Only INR records can be compared.')
    if (proof.order !== item.order) throw new CaseError('The order ID must match this case exactly.')
    if (proof.destination !== item.destination) throw new CaseError('This destination differs from the order. Keep the payments separate.')
    if (!Object.hasOwn(kinds, proof.type) || !/^[PCSD][1-9]\d*$/.test(proof.id) || proof.id[0] !== kinds[proof.type].prefix ||
        Number(proof.id.slice(1)) >= item.next) throw new CaseError('Invalid record identity.')
    validDate(proof.date)
    validMoney(proof.paise)
    if (proof.date < item.purchased) throw new CaseError('The record cannot predate the purchase.')
    field(proof.label, 70, 'the source label')
    field(proof.location, 100, 'the source location')
    field(proof.note, 500, 'the note', false)
    const { pdf } = proof
    if (pdf) {
      const file = item.files?.[proof.id]
      if (file?.type !== 'application/pdf' || (file.sharedPdf && file.sharedPdf !== pdf.documentId) || pdf.page !== file.page || pdf.type !== proof.type ||
          !Number.isInteger(pdf.page) || pdf.page < 1 || pdf.page > file.pages ||
          !Number.isInteger(pdf.line) || pdf.line < 1 || pdf.line > 320 ||
          !/^[a-f0-9]{64}$/.test(pdf.documentId) ||
          (pdf.order && pdf.order.toUpperCase() !== item.order.toUpperCase())) {
        throw new CaseError('Check the PDF page, order and record type before saving.')
      }
      if (pdf.bounds && !Object.values(pdf.bounds).every(v => Number.isFinite(v) && v >= 0 && v <= 100)) {
        throw new CaseError('Check the PDF source location.')
      }
      validMoney(pdf.paise)
      field(pdf.excerpt, 280, 'the PDF excerpt')
      if (excerpts.has(locator(proof))) throw new CaseError('This PDF line is already saved. Open the original record instead.')
      excerpts.add(locator(proof))
    }
    const citation = { sourceId: proof.id, location: proof.location }
    sources.push({ id: proof.id, date: proof.date, label: proof.label, original: pdf?.paise ?? proof.paise,
      corrected: pdfCorrection(proof), text: pdf?.excerpt ?? proof.note })
    if (proof.type === 'store' || proof.type === 'fee') {
      const row = locator(proof)
      if (termRows.has(row) || proof.reference || proof.sameAs) throw new CaseError('Use a distinct source location for each refund term.')
      termRows.add(row)
      continue
    }
    if (proof.type === 'refund') {
      // Day 7 allowed two references to cite the same row. Keep old orders editable,
      // but withhold their comparison until the buyer corrects the source locations.
      const keyForRow = locator(proof)
      const other = locators.get(keyForRow)
      if (other) {
        ambiguous.add(other)
        ambiguous.add(proof.sameAs ?? proof.id)
      }
      locators.set(keyForRow, proof.sameAs ?? proof.id)
      const key = transferKey(proof.reference)
      if (proof.sameAs) {
        const kept = primary.get(proof.sameAs)
        if (!kept || !canLink(kept.source, proof)) {
          throw new CaseError('Linked records must agree on date, amount and transfer. Remove the incorrect record before changing the payment.')
        }
        kept.event.citations.push(citation)
        continue
      }
      if (refs.has(key)) throw new CaseError('Possible duplicate of ' + refs.get(key) + '. Check the original transfer. This credit was not added.')
      refs.set(key, proof.id)
    }
    const excluded = proof.type === 'promise' && item.choice && proof.id !== item.choice.selected
    const event: Entry = {
      id: 'event-' + proof.id, type: proof.type, date: proof.date, paise: proof.paise,
      currency: 'INR', status: excluded ? 'excluded' : 'confirmed', citations: [citation],
      ...(proof.type === 'refund' ? { reference: proof.reference } : {}),
    }
    events.push(event)
    if (proof.type === 'refund') primary.set(proof.id, {source: proof, event})
  }

  for (const id of ambiguous) primary.get(id)!.event.status = 'pending'
  const snapshot = { sources, events, split }
  const result = reviewCase(snapshot)
  if (result.issues.some(issue => issue.code === 'credit-before-promise')) {
    throw new CaseError('A credit predates the refund promise. Check both dates before comparing them.')
  }
  if (result.issues.some(issue => issue.code !== 'conflicting-promises' && issue.code !== 'pending' && issue.code !== 'terms')) throw new CaseError('Check the records before combining these amounts.')
  if (!result.totals) {
    let sum = 0
    for (const {event} of primary.values()) {
      sum += event.paise
      if (!Number.isSafeInteger(sum)) throw new CaseError('These credits exceed the safe total.')
    }
  }
  snapshots.set(item, snapshot)
  return snapshot
}

export function reviseProof(item: ManualCase, proof: Proof): ManualCase {
  if (proof.type === 'refund') {
    if (unusableReference(proof.reference, item.order)) throw new CaseError('Use the full posted transaction reference, distinct from the order ID.')
    const shared = item.records.find(r => r.id !== proof.id && r.type === 'refund' && locator(r) === locator(proof))
    if (shared) throw new CaseError('This source location already supports ' + shared.id + '. Check the exact row or message.')
  }
  const editing = item.records.some(r => r.id === proof.id)
  const records = editing ? item.records.map(r => r.id === proof.id ? proof : r) : [...item.records, proof]
  const next = { ...item, records, next: editing ? item.next : item.next + 1 }
  if (proof.type === 'promise') delete next.choice
  if (proof.type === 'promise' || isTerm(proof)) delete next.terms
  snapshotOf(next)
  return next
}

export function related(item: ManualCase, proof: Proof) {
  return item.records.filter(r => r.id !== proof.id && (r.sameAs ?? r.id) === (proof.sameAs ?? proof.id))
}

export function withoutProof(item: ManualCase, proof: Proof): ManualCase {
  const survivors = related(item, proof)
  const next = { ...item, records: item.records.filter(p => p.id !== proof.id).map(p =>
    p.sameAs === proof.id ? { ...p, sameAs: p.id === survivors[0].id ? undefined : survivors[0].id } : p) }
  if (proof.type === 'promise') delete next.choice
  if (proof.type === 'promise' || isTerm(proof)) delete next.terms
  if (item.files?.[proof.id]) {
    next.files = { ...item.files }
    delete next.files[proof.id]
  }
  return next
}

export function choosePromise(item: ManualCase, selected: string, reason: string) {
  const next = { ...item, terms: undefined, choice: { selected, reason: reason.trim() } }
  snapshotOf(next)
  return next
}

export function describeCase(item: ManualCase) {
  const result = reviewCase(snapshotOf(item))
  if (item.closed) return 'Closed'
  if (result.issues.length) return 'Decision needed'
  const split = snapshotOf(item).split
  if (split?.awaiting || Object.values(item.terms?.choices ?? {}).includes('separate')) return 'To review'
  if (split?.cash === 0) return 'No cash due'
  if (!result.totals) return 'Needs evidence'
  if (result.totals.difference === 0) return 'Matched'
  return 'To review'
}

export function explain(error: unknown) {
  if (error instanceof CaseError) return error.message
  if (error instanceof DOMException && error.name === 'QuotaExceededError') return 'Storage full. Free some space and retry. No changes saved.'
  if (error instanceof Error && error.message === 'Invalid total') return 'These credits exceed the safe total.'
  return 'Unable to access local case data. Check browser storage permissions and retry.'
}
