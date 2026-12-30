import { useState, type FormEvent } from 'react'
import { ArrowRight, Check, FileText, LockKeyhole, Pencil, Trash2 } from 'lucide-react'
import { decimal, money, parseAmount } from './model'
import {
  destinations, newCase, reviseProof, snapshotOf, today, type ManualCase, type Destination, type Proof,
} from './manual'

export type FormActions = {
  save: (next: ManualCase) => void
  fail: (error: unknown) => void
  cancel: () => void
}

const text = (form: FormData, field: string) => String(form.get(field) ?? '').trim()

function DestinationField({ value, locked = false }: { value?: Destination; locked?: boolean }) {
  return <label>Refund destination
    <select name="destination" defaultValue={value ?? ''} required disabled={locked}>
      <option value="" disabled>Select destination</option>
      {destinations.map(name => <option key={name}>{name}</option>)}
    </select>
  </label>
}

function Amount({ label, value }: { label: string; value?: number }) {
  return <label>{label} (INR)
    <input required name="amount" inputMode="decimal" placeholder="0.00" maxLength={17}
      defaultValue={value ? decimal(value) : ''}/>
  </label>
}

export function OrderForm({ item, save, fail, cancel }: FormActions & { item?: ManualCase }) {
  const locked = Boolean(item?.records.length)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    try {
      const order = {
        title: text(fields, 'title'), seller: locked ? item!.seller : text(fields, 'seller'),
        order: locked ? item!.order : text(fields, 'order'), description: text(fields, 'description'),
        destination: locked ? item!.destination : text(fields, 'destination') as Destination,
        purchased: text(fields, 'date'), paid: parseAmount(text(fields, 'amount')),
      }
      const next = item ? { ...item, ...order } : newCase(order)
      snapshotOf(next)
      save(next)
    } catch (error) { fail(error) }
  }

  return <form className="case-form" onSubmit={submit} autoComplete="off">
    <p>One case covers a single order. You can add a refund promise and credits after saving.</p>
    <label>Product name<input required name="title" maxLength={80} defaultValue={item?.title} placeholder="e.g. Desk lamp"/></label>
    <div className="fields">
      <label>Seller<input required name="seller" maxLength={80} defaultValue={item?.seller} disabled={locked} placeholder="Store name"/></label>
      <label>Order ID<input required name="order" maxLength={52} defaultValue={item?.order} disabled={locked} placeholder="e.g. MQ-1042"/></label>
      <label>Purchase date<input required name="date" type="date" max={today()} defaultValue={item?.purchased}/></label>
      <Amount label="Purchase price" value={item?.paid}/>
    </div>
    <DestinationField value={item?.destination} locked={locked}/>
    {locked && <small>Seller, order ID and destination are locked while refund records are attached.</small>}
    <label>Notes <span>(optional)</span><textarea name="description" rows={2} maxLength={500} defaultValue={item?.description}
      placeholder="Reason for return or details to remember"/></label>
    <small className="safe"><LockKeyhole/>Saved in this browser profile. Use fictional details for the prototype. Leave out personal and account numbers.</small>
    <div className="actions"><button type="button" className="outline" onClick={cancel}>Cancel</button>
      <button className="primary">{item ? 'Save changes' : 'Create case'}<ArrowRight/></button>
    </div>
  </form>
}

type ProofProps = FormActions & { item: ManualCase; type: Proof['type']; before?: Proof }
export function ProofForm({ item, type, before, save, fail, cancel }: ProofProps) {
  const [review, setReview] = useState<Proof>()
  const credit = type === 'refund'
  const word = credit ? 'credit' : 'promise'

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    try {
      const proof: Proof = {
        id: before?.id ?? (credit ? 'C' : 'P') + item.next,
        type, currency: 'INR', order: text(fields, 'order'),
        destination: text(fields, 'destination') as Destination,
        paise: parseAmount(text(fields, 'amount')), date: text(fields, 'date'),
        label: text(fields, 'label'), location: text(fields, 'location'),
        note: text(fields, 'note'), reference: text(fields, 'reference'),
      }
      reviseProof(item, proof)
      fail(null)
      setReview(proof)
    } catch (error) { fail(error) }
  }
  return <>
    <form autoComplete="off" className="case-form" onSubmit={submit} hidden={Boolean(review)}>
      <p>{credit ? 'Enter only money posted to the selected destination. An initiation or a voucher does not count.' :
        'Use the amount the seller agreed to refund. The purchase price can be different.'}</p>
      <div className="fields">
        <Amount label={credit ? 'Credit amount' : 'Promised amount'} value={before?.paise}/>
        <label>{credit ? 'Posting date' : 'Promise date'}<input name="date" required type="date"
          defaultValue={before?.date} min={item.purchased} max={today()}/></label>
        <label>Order ID<input name="order" required maxLength={52} defaultValue={before?.order ?? item.order}/></label>
        <DestinationField value={before?.destination ?? item.destination}/>
      </div>
      {credit && <label>Transaction reference<input name="reference" required maxLength={64}
        placeholder="Reference on the posted credit" defaultValue={before?.reference}/></label>}
      <div className="fields">
        <label>Source label<input name="label" required maxLength={70} defaultValue={before?.label}
          placeholder={credit ? 'Bank statement' : 'Seller email'}/></label>
        <label>Where to find it<input name="location" required maxLength={100} defaultValue={before?.location}
          placeholder={credit ? 'Page 1, row 3' : '10 Dec, line 2'}/></label>
      </div>
      <label>Evidence note <span>(optional)</span><textarea rows={2} maxLength={500} name="note"
        defaultValue={before?.note} placeholder="Short excerpt without personal details"/></label>
      <div className="actions"><button type="button" className="outline" onClick={cancel}>Cancel</button>
        <button className="primary">Review {word}<ArrowRight/></button>
      </div>
    </form>
    {review && <div className="review-proof">
      <p>Compare this entry with the original record. Confirm only if the order, destination and amount match.</p>
      <ProofDetails proof={review}/>
      <div className="actions">
        <button className="outline" onClick={() => { fail(null); setReview(undefined) }}>Back to edit</button>
        <button className="primary" onClick={() => save(reviseProof(item, review))}>
          <Check/>{before ? 'Confirm changes' : 'Confirm ' + word}
        </button>
      </div>
    </div>}
  </>
}

export function ProofDetails({ proof }: { proof: Proof }) {
  return <article className="source">
    <b><FileText/>{proof.label}<span className="source-tag">{proof.id}</span></b>
    <small>{proof.location} · Entered manually</small>
    <dl className="proof-list">
      <div><dt>{proof.type === 'promise' ? 'Promised' : 'Posted'}</dt><dd>{money(proof.paise)}</dd></div>
      <div><dt>Date</dt><dd>{proof.date}</dd></div>
      <div><dt>Order ID</dt><dd>{proof.order}</dd></div>
      <div><dt>Destination</dt><dd>{proof.destination}</dd></div>
      {proof.reference && <div><dt>Reference</dt><dd>{proof.reference}</dd></div>}
    </dl>
    {proof.note && <blockquote>{proof.note}</blockquote>}
  </article>
}

export function Records({ item, selected, edit, save }: {
  item: ManualCase; selected: string[]; edit: (proof: Proof) => void; save: FormActions['save']
}) {
  const [removing, setRemoving] = useState('')
  return <>
    {selected.map(id => {
      const proof = item.records.find(p => p.id === id)
      if (!proof) return <article key={id} className="source">
        <b>Purchase details · {item.title}</b>
        <small>{item.seller} · {item.order} · {item.purchased}</small>
        <p>Paid {money(item.paid)}. Expected destination · {item.destination}</p>
        {item.description && <blockquote>{item.description}</blockquote>}
      </article>
      return <div key={id}>
        <ProofDetails proof={proof}/>
        {!item.closed && (removing === id ? <>
          <p>Removing {id} will also update the comparison and message.</p>
          <div className="actions">
            <button className="outline" onClick={() => setRemoving('')}>Keep record</button>
            <button className="danger" onClick={() => save({ ...item, records: item.records.filter(p => p.id !== id) })}>Confirm removal</button>
          </div>
        </> : <div className="actions">
          <button className="text-button" onClick={() => edit(proof)}><Pencil/>Edit record</button>
          <button className="text-button danger-text" onClick={() => setRemoving(id)}><Trash2/>Remove record</button>
        </div>)}
      </div>
    })}
  </>
}
