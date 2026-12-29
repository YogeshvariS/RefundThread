import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Check, FileText, Pencil, Trash2, X } from 'lucide-react'
import {
  candidate, correctEvent, decimal, money, parseAmount, removeSource, reviewCase, shortDate, withCredit,
  type Snapshot,
} from './model'

export function Panel({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} aria-labelledby="panel-title" onCancel={close} onClick={e => {
    if (e.target === e.currentTarget) close()
  }}>
    <div className="panel">
      <div className="panel-head"><h2 id="panel-title">{title}</h2>
        <button className="icon-button" aria-label="Close" onClick={close}><X/></button>
      </div>
      {children}
    </div>
  </dialog>
}

export function Sources({ data, selected, change }: {
  data: Snapshot; selected: string[]; change: (next: Snapshot, message: string) => void
}) {
  const [editing, setEditing] = useState('')
  const [amount, setAmount] = useState('')
  const [removing, setRemoving] = useState('')
  const [error, setError] = useState('')
  function apply(next: Snapshot, message: string) {
    try {
      reviewCase(next)
      if (!next.sources.some(s => s.id === candidate.id) &&
          next.events.some(e => e.id === 'event-E06' && e.paise > Number.MAX_SAFE_INTEGER - candidate.original!)) {
        throw Error('Amount too large to combine with a second credit.')
      }
      change(next, message)
    } catch {
      setError('Combined credits exceed the safe range. Check the amount.')
    }
  }
  return <>
    <p>Check each fictional source against the value in your case.</p>
    {selected.map(id => {
      const record = data.sources.find(s => s.id === id)
      const source = record ?? candidate
      const entry = data.events.find(e => e.citations.some(c => c.sourceId === id))
      const editable = entry && (entry.type === 'promise' || entry.type === 'refund')
      return <article className="source" key={id}>
        <b><FileText/>{source.label} <span className="source-tag">{id}</span></b>
        <small>{shortDate(source.date)} 2026 · Line 1</small>
        <blockquote>{source.text}</blockquote>
        {!record && id === 'E07' && <>
          <p>Confirm only if this is a separate posted credit for the same order and account.</p>
          <button className="primary" onClick={() => apply(withCredit(data), 'Credit confirmed from E07.')}><Check/>Confirm credit</button>
        </>}
        {editable && <>
          <small>Case amount · {entry.status === 'pending' ? 'Needs confirmation' : 'Confirmed'}</small>
          {editing === id ? <form onSubmit={event => {
            event.preventDefault()
            try {
              const paise = parseAmount(amount)
              apply(correctEvent(data, entry.id, { paise }), 'Edit recorded. Reconfirm this amount to resume the comparison.')
            } catch (e) { setError((e as Error).message) }
          }}>
            <label>Amount in INR<input autoFocus inputMode="decimal" maxLength={17} value={amount}
              onChange={e => { setError(''); setAmount(e.target.value) }}/></label>
            <button className="primary" type="submit">Apply edit</button>
          </form> : <>
            <div className="actions">
              <strong>{money(entry.paise)}</strong>
              <button className="text-button" onClick={() => {
                setEditing(id); setAmount(decimal(entry.paise)); setRemoving(''); setError('')
              }}><Pencil/>Edit amount</button>
            </div>
            {entry.paise !== source.original && <p>This differs from the record. A buyer edit cannot support a cited message.</p>}
            {entry.status === 'pending' && <button className="primary" onClick={() => {
              const next = structuredClone(data)
              next.events.find(e => e.id === entry.id)!.status = 'confirmed'
              apply(next, 'Amount reconfirmed.')
            }}>Reconfirm amount</button>}
          </>}
        </>}
        {record && editing !== id && (removing === id ?
          <button className="danger" onClick={() => apply(removeSource(data, id), 'Source removed. Comparison updated.')}>
            Confirm removal of {id}
          </button> :
          <button className="text-button danger-text" onClick={() => { setRemoving(id); setEditing(''); setError('') }}>
            <Trash2/>Remove source
          </button>)}
      </article>
    })}
    {error && <div className="alert" role="alert">{error}</div>}
  </>
}
