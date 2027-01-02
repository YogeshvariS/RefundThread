import type { ManualCase, Proof } from './manual'

export const kinds = {
  promise: { prefix: 'P', name: 'promise', label: 'Seller promise' },
  refund: { prefix: 'C', name: 'credit', label: 'Posted credit' },
  store: { prefix: 'S', name: 'store credit', label: 'Store credit' },
  fee: { prefix: 'D', name: 'deduction', label: 'Deduction' },
}
export type Kind = keyof typeof kinds
export type Treatment = 'applied' | 'awaiting' | 'net' | 'separate'
export type Decision = { promise: string; choices: Record<string, Treatment>; reason: string }
export const isTerm = (p: Proof) => p.type === 'store' || p.type === 'fee'
export const applies = (t?: Treatment) => t === 'applied' || t === 'awaiting'
export function description(type: Kind, value?: Treatment) {
  if (value === 'applied') return type === 'store' ? 'Agreed split · issued' : 'Agreed deduction'
  if (value === 'awaiting') return 'Agreed split · awaiting issue'
  if (value === 'net') return 'Already reflected'
  if (value === 'separate') return type === 'store' ? 'Separate credit' : 'Unagreed fee'
  return 'Review needed'
}

export function settlement(item: ManualCase) {
  const rows = item.records.filter(isTerm)
  const decision = item.terms
  if (!rows.length && !decision) return
  const promises = item.records.filter(r => r.type === 'promise')
  const promise = promises.length === 1 ? promises[0] : promises.find(p => p.id === item.choice?.selected)
  let store = 0, deductions = 0, awaiting = 0
  if (decision) {
    if (!rows.length || !promise || decision.promise !== promise.id ||
        Object.keys(decision.choices).length !== rows.length || !decision.reason.trim()) {
      throw Error('Review the current promise and each refund term.')
    }
    let remaining = promise.paise
    for (const row of rows) {
      const choice = decision.choices[row.id]
      if (!['applied', 'net', 'separate', 'awaiting'].includes(choice) ||
          (choice === 'awaiting' && row.type !== 'store')) throw Error('Choose how each term affects the promise.')
      if (!applies(choice)) continue
      if (row.paise > remaining) throw Error('The agreed split and deductions exceed the promise. Check for repeated or net amounts.')
      remaining -= row.paise
      if (row.type === 'fee') deductions += row.paise
      else store += row.paise
      if (choice === 'awaiting') awaiting += row.paise
    }
    if (!remaining && item.records.some(r => r.type === 'refund')) {
      throw Error('The terms leave no cash due but a posted payment exists. Check the split before saving.')
    }
  }
  const cash = decision && promise ? promise.paise - store - deductions : undefined
  return { rows, decision, promise, store, deductions, cash, awaiting }
}
export type Breakdown = NonNullable<ReturnType<typeof settlement>>
