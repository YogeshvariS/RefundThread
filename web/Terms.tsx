import { useState } from 'react'
import { ArrowRight, Check, Scissors, Ticket, Split } from 'lucide-react'
import type { FormActions } from './CaseForms'
import { money } from './model'
import { snapshotOf, type ManualCase } from './manual'
import { description, kinds, settlement, type Breakdown, type Treatment } from './settlement'
import './terms.css'

export function TermButtons({ store, fee }: { store: () => void; fee: () => void }) {
  return <div className="term-buttons">
    <button className="outline" onClick={store}><Ticket/>Add store credit</button>
    <button className="outline" onClick={fee}><Scissors/>Add deduction</button>
  </div>
}

export function BreakdownCard({ split, inspect, review }: {
  split: Breakdown; inspect: (ids: string[]) => void; review?: () => void
}) {
  const { promise, decision, rows, cash, awaiting } = split
  return <section className="card breakdown">
    <h2><Split/>Refund breakdown</h2>
    {promise && <button onClick={() => inspect([promise.id])}>
      <span>Seller promise <small>{promise.id}</small></span><b>{money(promise.paise)}</b>
    </button>}
    {rows.map(row => <button key={row.id} onClick={() => inspect([row.id])}>
      <span>{kinds[row.type].label} <small>{row.id}</small>
        <em>{description(row.type, decision?.choices[row.id])}</em></span>
      <b>{money(row.paise)}</b>
    </button>)}
    {cash !== undefined && <div className="cash-line"><b>Cash expected</b><strong>{money(cash)}</strong></div>}
    {!!awaiting && <p>Still to confirm in store credit · {money(awaiting)}</p>}
    {decision ? <p>{decision.reason}</p> : <p>{promise ?
      'Check what the promise includes before comparing payments.' :
      'Add or choose a seller promise to review these terms.'}</p>}
    {review && promise && <button className={decision ? 'text-button' : 'primary'} onClick={review}>
      {decision ? 'Revisit terms' : 'Review terms'}<ArrowRight/></button>}
  </section>
}

export function ReviewTerms({ item, cancel, fail, save }: FormActions & { item: ManualCase }) {
  const split = snapshotOf(item).split!
  const { promise, rows } = split
  const [choices, setChoices] = useState<Record<string, Treatment>>(item.terms?.choices ?? {})
  const [reason, setReason] = useState(item.terms?.reason ?? '')
  const complete = rows.every(r => choices[r.id])
  if (!promise) return null
  const next = { ...item, terms: { promise: promise.id, choices, reason: reason.trim() } }
  let cash: number | undefined
  let warning = ''
  if (complete) {
    try { cash = settlement({ ...next, terms: { ...next.terms, reason: 'Preview' } })?.cash }
    catch (e) { warning = (e as Error).message }
  }
  return <form className="case-form term-form" onSubmit={event => {
    event.preventDefault()
    if (cash === undefined || !reason.trim()) return
    try { snapshotOf(next); save(next) } catch (e) { fail(e) }
  }}>
    <p>Start from {money(promise.paise)} ({promise.id}) for {item.destination}. Only reduce it for agreed terms included in that amount. Keep separate or repeated entries out.</p>
    {rows.map(row => <label key={row.id}>
      {kinds[row.type].label} · {row.id} · {money(row.paise)}
      <small>{row.label} · {row.location} · {row.date}</small>
      {(row.pdf || row.note) && <q>{row.pdf?.excerpt ?? row.note}</q>}
      <select name={row.id} required value={choices[row.id] ?? ''} onChange={event => {
        setChoices({ ...choices, [row.id]: event.target.value as Treatment })
        setReason('')
        fail(null)
      }}>
        <option value="" disabled>Choose how this relates to the promise</option>
        <option value="applied">{row.type === 'store' ? 'Agreed split, issued · reduce cash' : 'Agreed fee · deduct once'}</option>
        {row.type === 'store' && <option value="awaiting">Agreed split, awaiting issue · reduce cash</option>}
        <option value="net">Already reflected · leave cash unchanged</option>
        <option value="separate">{row.type === 'store' ? 'Separate credit' : 'Unagreed fee'} · leave cash unchanged</option>
      </select>
    </label>)}
    {warning && <div className="alert" role="alert">{warning}</div>}
    {cash !== undefined && <div className="cash-line"><b>Cash expected</b><strong>{money(cash)}</strong></div>}
    <label>What supports this split?
      <textarea required rows={2} maxLength={250} value={reason} onChange={e => setReason(e.target.value)}
        placeholder="Cite the seller’s terms or explain what is separate."/>
    </label>
    <div className="actions">
      <button type="button" className="outline" onClick={cancel}>Cancel</button>
      <button className="primary" disabled={!reason.trim() || cash === undefined}><Check/>Confirm terms</button>
    </div>
  </form>
}
