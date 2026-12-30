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
  type: 'promise' | 'refund'
  order: string
  destination: Destination
  currency: 'INR'
  date: string
  paise: number
  label: string
  location: string
  note: string
  reference: string
}
export type ManualCase = Order & {
  id: string
  version: 1
  revision: string
  updated: number
  closed: boolean
  next: number
  records: Proof[]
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
function transferKey(ref: string) {
  if (!/^[a-zA-Z0-9 ._/-]{1,64}$/.test(ref)) throw new CaseError('Enter a transaction reference from the posted credit.')
  const key = ref.toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (!key) throw new CaseError('The reference needs a letter or number.')
  return key
}

export function snapshotOf(item: ManualCase): Snapshot {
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
  const refs = new Map<string, string>()
  let promise = false
  for (const proof of item.records) {
    if (proof.currency !== 'INR') throw new CaseError('Only INR records can be compared.')
    if (proof.order !== item.order) throw new CaseError('The order ID must match this case exactly.')
    if (proof.destination !== item.destination) throw new CaseError('This destination differs from the order. Keep the payments separate.')
    if (!['promise', 'refund'].includes(proof.type) || !/^[PC][1-9]\d*$/.test(proof.id) ||
        Number(proof.id.slice(1)) >= item.next) throw new CaseError('Invalid record identity.')
    validDate(proof.date)
    validMoney(proof.paise)
    if (proof.date < item.purchased) throw new CaseError('The record cannot predate the purchase.')
    field(proof.label, 70, 'the source label')
    field(proof.location, 100, 'the source location')
    field(proof.note, 500, 'the note', false)
    if (proof.type === 'promise') {
      if (promise) throw new CaseError('Review the existing refund promise before replacing it.')
      promise = true
    } else {
      const key = transferKey(proof.reference)
      if (refs.has(key)) throw new CaseError('Possible duplicate of ' + refs.get(key) + '. Check the original transfer. This credit was not added.')
      refs.set(key, proof.id)
    }
    sources.push({ id: proof.id, date: proof.date, label: proof.label, original: proof.paise, text: proof.note })
    events.push({
      id: 'event-' + proof.id, type: proof.type, date: proof.date, paise: proof.paise,
      currency: 'INR', status: 'confirmed', citations: [{sourceId: proof.id, location: proof.location}],
      ...(proof.type === 'refund' ? { reference: proof.reference } : {}),
    })
  }
  const snapshot = { sources, events }
  const result = reviewCase(snapshot)
  if (result.issues.some(issue => issue.code === 'credit-before-promise')) {
    throw new CaseError('A credit predates the refund promise. Check both dates before comparing them.')
  }
  if (result.issues.length) throw new CaseError('Check the records before combining these amounts.')
  // Without a promise the shared calculator withholds totals. Still guard the aggregate on admission.
  if (!promise) {
    let sum = 0
    for (const e of item.records) {
      sum += e.paise
      if (!Number.isSafeInteger(sum)) throw new CaseError('These credits exceed the safe total.')
    }
  }
  return snapshot
}

export function reviseProof(item: ManualCase, proof: Proof): ManualCase {
  const editing = item.records.some(r => r.id === proof.id)
  const records = editing ? item.records.map(r => r.id === proof.id ? proof : r) : [...item.records, proof]
  const next = { ...item, records, next: editing ? item.next : item.next + 1 }
  snapshotOf(next)
  return next
}

export function describeCase(item: ManualCase) {
  const result = reviewCase(snapshotOf(item))
  if (item.closed) return 'Closed'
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
