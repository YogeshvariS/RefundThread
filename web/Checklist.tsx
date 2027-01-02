import { useState } from 'react'
import { AlertTriangle, Check, CheckCircle2, ChevronRight, CircleDashed, ClipboardCheck, FileText, Plus, Wallet } from 'lucide-react'
import { TermButtons } from './Terms'
import { choosePromise, snapshotOf, type ManualCase } from './manual'
import { money, type Review } from './model'
import type { FormActions } from './CaseForms'

export function PromiseDecision({ item, save, cancel, fail }: FormActions & { item: ManualCase }) {
  const [choice, setChoice] = useState(item.choice?.selected ?? '')
  const [reason, setReason] = useState(item.choice?.reason ?? '')
  const promises = item.records.filter(p => p.type === 'promise')
  const repeated = promises.every(p => p.paise === promises[0].paise)
  const firstCredit = item.records.filter(p => p.type === 'refund').map(p => p.date).sort()[0]
  return <form className="case-form decision" onSubmit={e => {
    e.preventDefault()
    try { save(choosePromise(item, choice, reason)) } catch (error) { fail(error) }
  }}>
    <p>{repeated ? 'These messages name the same amount. Check which message applies.' :
      'The seller gave different amounts. Check the terms and dates, then select the promise that applies to this order.'} All messages stay in the thread.</p>
    <fieldset className="choices"><legend>Applicable promise</legend>
      {promises.map(p => {
        const late = Boolean(firstCredit && firstCredit < p.date)
        return <label className="choice" key={p.id}>
          <input type="radio" required name="choice" value={p.id} checked={choice === p.id}
            disabled={late} onChange={() => { setChoice(p.id); setReason('') }}/>
          <span>
            <b>{money(p.paise)} <span className="source-tag">{p.id}</span></b>
            <small>{p.date} · {p.label}</small>
            <small>{p.location}</small>
            {p.pdf && <q>{p.pdf.excerpt}</q>}
            {p.note && <q>{p.note}</q>}
            {late && <small className="caution">A credit predates this promise. Check the dates before selecting it.</small>}
          </span>
        </label>
      })}
    </fieldset>
    <label>Why does this promise apply?
      <textarea maxLength={250} rows={2} required value={reason} onChange={e => setReason(e.target.value)}
        placeholder="For example, the seller corrected the first email."/>
    </label>
    <div className="actions"><button type="button" className="outline" onClick={cancel}>Cancel</button>
      <button className="primary" disabled={!choice || !reason.trim()}><Check/>Use selected promise</button>
    </div>
  </form>
}

type ChecklistProps = {
  item: ManualCase
  result: Review
  addPromise: () => void
  addCredit: () => void
  store: () => void
  fee: () => void
  readPdf: () => void
  decide: () => void
  inspect: (ids: string[]) => void
}

export function Checklist({ item, result, addPromise, addCredit, store, fee, readPdf, decide, inspect }: ChecklistProps) {
  const promises = item.records.filter(p => p.type === 'promise')
  const noCash = item.terms && snapshotOf(item).split?.cash === 0
  const credits = item.records.filter(p => p.type === 'refund' && !p.sameAs)
  const pending = result.timeline.filter(e => e.status === 'pending').flatMap(e => e.citations.map(c => c.sourceId))
  const conflict = promises.length > 1 && !item.choice
  const chosen = promises.find(p => p.id === item.choice?.selected) ?? (promises.length === 1 ? promises[0] : undefined)
  const files = new Set(Object.entries(item.files ?? {}).map(([id, info]) => info.sharedPdf ?? id)).size
  return <section className="card action checklist">
    <h2><ClipboardCheck/>Evidence checklist</h2>
    {pending.length > 0 && <div className="conflict-box">
      <b><AlertTriangle/>Check repeated source locations</b>
      <p>These older records cite the same row. Correct the locations or remove the repeat to resume the comparison.</p>
      <button className="primary" onClick={() => inspect(pending)}>Review credits<ChevronRight/></button>
    </div>}
    {conflict && <div className="conflict-box">
      <b><AlertTriangle/>Choose a seller promise</b>
      <p>{promises.length} messages are on file. The comparison and follow-up are paused until you choose one.</p>
      <button className="primary" onClick={decide}>Compare promises<ChevronRight/></button>
    </div>}
    <div className="step">
      {chosen ? <CheckCircle2/> : <CircleDashed/>}
      <div><b>Seller promise</b>
        {chosen ? <button className="source-link" onClick={() => inspect([chosen.id])}>{money(chosen.paise)} · {chosen.id}<ChevronRight/></button> :
          <small>{conflict ? 'Decision needed' : 'Find a written refund amount in a seller email or chat.'}</small>}
      </div>
      <button className={promises.length ? 'small-add' : 'primary'} onClick={addPromise}>
        <Plus/>{promises.length ? 'Add another' : 'Add promise'}
      </button>
    </div>
    {item.choice && <div className="choice-note"><b>Using {item.choice.selected}</b>
      <p>{item.choice.reason}</p><button className="text-button" onClick={decide}>Review decision<ChevronRight/></button>
    </div>}
    {noCash ? <div className="next-tip"><Wallet/>No cash posting expected. Check the agreed terms below.</div> :
    <div className="step">
      {credits.length && !pending.length ? <CheckCircle2/> : <CircleDashed/>}
      <div><b>Posted credits ({credits.length})</b>
        <small>{pending.length ? 'Source review needed' : !credits.length ? 'Find the posted amount, date and reference. Initiation alone leaves the difference unknown.' :
          credits.length === 1 ? 'One confirmed payment' : 'Distinct confirmed payments'}</small>
      </div>
      <button className="primary" onClick={addCredit}><Plus/>Add credit</button>
    </div>}
    <TermButtons store={store} fee={fee}/>
    {result.totals && <div className="next-tip"><Wallet/>
      {result.totals.difference === 0 ? item.terms ? 'Cash matches. Check the other refund terms before closing.' : 'All amounts match. Close this case when ready.' :
        result.totals.difference > 0 ? 'Check for another posting or ask for the remaining payment reference.' :
        'More was credited than promised. Check which transfers belong to this order.'}
    </div>}
    <div className="pdf-start">
      <button className="outline" onClick={readPdf}><FileText/>Read a PDF</button>
      <small>Check suggested amounts and refund terms before saving.</small>
    </div>
    <div className="file-tip">{files ? files + (files === 1 ? ' local attachment' : ' local attachments') + ' · ' : ''}Open an event to view or attach a file.</div>
  </section>
}
