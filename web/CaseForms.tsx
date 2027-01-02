import { useState, type FormEvent } from 'react'
import { ArrowRight, Check, FileText, LockKeyhole, Paperclip, Pencil, Trash2 } from 'lucide-react'
import { kinds } from './settlement'
import { Excerpt, excerptLocation, type PdfSource } from './PdfSuggestions'
import { decimal, money, parseAmount } from './model'
import {
  canLink, duplicateOf, pdfCorrection, related, withoutProof, destinations, newCase, reviseProof, snapshotOf, today, type ManualCase, type Destination, type Proof,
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
  const locked = Boolean(item?.records.length || item?.files?.O1)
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
    {locked && <small>Seller, order ID and destination are locked while records or files are attached.</small>}
    <label>Notes <span>(optional)</span><textarea name="description" rows={2} maxLength={500} defaultValue={item?.description}
      placeholder="Reason for return or details to remember"/></label>
    <small className="safe"><LockKeyhole/>Saved in this browser profile. Use fictional details for the prototype. Leave out personal and account numbers.</small>
    <div className="actions"><button type="button" className="outline" onClick={cancel}>Cancel</button>
      <button className="primary">{item ? 'Save changes' : 'Create case'}<ArrowRight/></button>
    </div>
  </form>
}

type ProofProps = FormActions & { item: ManualCase; type: Proof['type']; before?: Proof; source?: PdfSource }
export function ProofForm({ item, type, before, source, save, fail, cancel }: ProofProps) {
  const pdf = source ?? before?.pdf
  const [checked, setChecked] = useState(false)
  const [review, setReview] = useState<Proof>()
  const [duplicate, setDuplicate] = useState<{ original: Proof; candidate: Proof }>()
  const credit = type === 'refund'
  const { name: word, prefix, label } = kinds[type]
  const term = type === 'store' || type === 'fee'

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setDuplicate(undefined)
    try {
      const proof: Proof = {
        id: before?.id ?? prefix + item.next,
        type, currency: 'INR', order: text(fields, 'order'),
        destination: term ? item.destination : text(fields, 'destination') as Destination,
        paise: parseAmount(text(fields, 'amount')), date: text(fields, 'date'),
        label: text(fields, 'label'), location: text(fields, 'location'),
        note: text(fields, 'note'), reference: text(fields, 'reference'),
      }
      if (pdf) {
        proof.pdf = pdf
        proof.location = excerptLocation(pdf)
      }
      if (before?.sameAs) proof.sameAs = before.sameAs
      try { reviseProof(item, proof) }
      catch (error) {
        const original = !before && credit && duplicateOf(item, proof)
        if (original && error instanceof Error && error.message.startsWith('Possible duplicate')) {
          setDuplicate({original, candidate: proof})
        }
        throw error
      }
      fail(null)
      setReview(proof)
    } catch (error) { fail(error) }
  }
  return <>
    <form autoComplete="off" className="case-form" onSubmit={submit} hidden={Boolean(review)} onInput={() => { setDuplicate(undefined); fail(null) }}>
      {pdf && <Excerpt pdf={pdf}/>}
      <p>{term ? 'Keep this item separate from posted cash. Review the terms after saving to decide whether it changes the cash expected.' :
        credit ? 'Enter only money posted to the selected destination. An initiation or a voucher does not count.' :
        'Use the amount the seller agreed to refund. The purchase price can be different.'}</p>
      <div className="fields">
        <Amount label={term ? label : credit ? 'Credit amount' : 'Promised amount'} value={before?.paise ?? source?.paise}/>
        <label>{term ? 'Record date' : credit ? 'Posting date' : 'Promise date'}<input name="date" required type="date"
          defaultValue={before?.date ?? source?.date} min={item.purchased} max={today()}/></label>
        <label>Order ID<input name="order" required maxLength={52} defaultValue={before?.order ?? item.order}/></label>
        {!term && <DestinationField value={before?.destination ?? item.destination}/> }
      </div>
      {credit && <label>Transaction reference<input name="reference" required maxLength={64}
        placeholder="Reference on the posted credit" defaultValue={before?.reference ?? source?.reference}/></label>}
      <div className="fields">
        <label>Source label<input name="label" required maxLength={70} defaultValue={before?.label ?? (source && (credit ? 'Payment PDF' : 'Seller PDF'))}
          placeholder={credit ? 'Bank statement' : 'Seller email'}/></label>
        <label>Where to find it<input name="location" required maxLength={100} readOnly={Boolean(pdf)} defaultValue={pdf ? excerptLocation(pdf) : before?.location}
          placeholder={credit ? 'Page 1, row 3' : '10 Dec, line 2'}/></label>
      </div>
      <label>Evidence note <span>(optional)</span><textarea rows={2} maxLength={500} name="note"
        defaultValue={before?.note} placeholder="Short excerpt without personal details"/></label>
      {duplicate && <div className="duplicate">
        <b>Compare with the saved posting</b>
        <ProofDetails proof={duplicate.original}/>
        {canLink(duplicate.original, duplicate.candidate) ?
          <button type="button" className="outline" onClick={() => {
            const linked = { ...duplicate.candidate, sameAs: duplicate.original.id }
            try {
              reviseProof(item, linked)
              fail(null)
              setDuplicate(undefined)
              setReview(linked)
            } catch (error) { fail(error) }
          }}>Review as one credit</button> :
          <p>The amounts and dates must match, and the source locations must differ. Correct the details before linking.</p>}
      </div>}
      <div className="actions"><button type="button" className="outline" onClick={cancel}>{source ? 'Back to PDF' : 'Cancel'}</button>
        <button className="primary">Review {word}<ArrowRight/></button>
      </div>
    </form>
    {review && <div className="review-proof">
      <p>Compare this entry with the original record. Confirm only if the order, destination and amount match.</p>
      {review.sameAs && <><p><b>Count one posting with two sources?</b> Check the two references and both source locations.</p>
        <ProofDetails proof={item.records.find(p => p.id === review.sameAs)!}/></>}
      <ProofDetails proof={review}/>
      {pdf && <>
        {pdfCorrection(review) && <p className="correction">The comparison will use your correction. Sharing will pause while the amount, date or reference differs from this excerpt.</p>}
        <label className="pdf-confirm">
          <input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)}/>
          <span>I checked the PDF page, order, destination and {term ? word : credit ? 'posted payment' : 'seller promise'}. Save this record with its source.</span>
        </label>
      </>}
      {type === 'promise' && item.records.some(p => p.type === 'promise' && p.id !== before?.id) &&
        <p>All promises will stay visible. Choose the applicable one before using the balance.</p>}
      <div className="actions">
        <button className="outline" onClick={() => { fail(null); setChecked(false); setReview(undefined) }}>Back to edit</button>
        <button className="primary" disabled={Boolean(pdf) && !checked} onClick={() => save(reviseProof(item, review))}>
          <Check/>{before ? 'Confirm changes' : review.sameAs ? 'Link and count once' : 'Confirm ' + word}
        </button>
      </div>
    </div>}
  </>
}

export function ProofDetails({ proof }: { proof: Proof }) {
  return <article className="source">
    <b><FileText/>{proof.label}<span className="source-tag">{proof.id}</span></b>
    {proof.pdf ? <Excerpt pdf={proof.pdf} proof={proof}/> : <small>{proof.location} · Entered manually</small>}
    <dl className="proof-list">
      <div><dt>{kinds[proof.type].label}</dt><dd>{money(proof.paise)}</dd></div>
      <div><dt>Date</dt><dd>{proof.date}</dd></div>
      <div><dt>Order ID</dt><dd>{proof.order}</dd></div>
      {(proof.type === 'promise' || proof.type === 'refund') && <div><dt>Destination</dt><dd>{proof.destination}</dd></div>}
      {proof.reference && <div><dt>Reference</dt><dd>{proof.reference}</dd></div>}
    </dl>
    {proof.note && <blockquote>{proof.note}</blockquote>}
  </article>
}

export function Records({ item, selected, edit, save, file }: {
  file: (id: string) => void
  item: ManualCase; selected: string[]; edit: (proof: Proof) => void; save: FormActions['save']
}) {
  const [removing, setRemoving] = useState('')
  function fileButton(id: string) {
    const info = item.files?.[id]
    if (item.closed && !info) return null
    return <button className="text-button file-button" onClick={() => file(id)}>
      <Paperclip/>{info ? 'View file' : 'Attach file'} · {id}{info?.type === 'application/pdf' && ' · Page ' + info.page}
    </button>
  }
  return <>
    {selected.map(id => {
      const proof = item.records.find(p => p.id === id)
      if (!proof) return <article key={id} className="source">
        <b>Purchase details · {item.title}</b>
        <small>{item.seller} · {item.order} · {item.purchased}</small>
        <p>Paid {money(item.paid)}. Expected destination · {item.destination}</p>
        {item.description && <blockquote>{item.description}</blockquote>}
        {fileButton('O1')}
      </article>
      return <div key={id}>
        <ProofDetails proof={proof}/>
        {fileButton(id)}
        {proof.type === 'promise' && item.choice && <small>
          {item.choice.selected === id ? 'Selected' : 'Alternative'} · {item.choice.reason}
        </small>}
        {!item.closed && (removing === id ? <>
          <p>Removing {id} will also update the comparison and message.{item.files?.[id] &&
            (proof.pdf && item.records.some(other => other.id !== id && other.pdf?.documentId === proof.pdf?.documentId)
              ? ' The shared PDF remains available on the other record.' : ' Its local file will be deleted too.')}</p>
          {related(item, proof).length > 0 && <><p>Check the remaining source before confirming that this credit should still count once.</p>
            {related(item, proof).map(other => <ProofDetails key={other.id} proof={other}/>)}</>}
          {proof.type === 'promise' && item.records.filter(p => p.type === 'promise').length === 2 &&
            <p>Only the remaining promise will be used. Confirm that it applies before removing this one.</p>}
          <div className="actions">
            <button className="outline" onClick={() => setRemoving('')}>Keep record</button>
            <button className="danger" onClick={() => save(withoutProof(item, proof))}>{related(item, proof).length ? 'Remove and reconfirm' : 'Confirm removal'}</button>
          </div>
        </> : <div className="actions">
          <button className="text-button" onClick={() => edit(proof)}><Pencil/>Edit record</button>
          <button className="text-button danger-text" onClick={() => setRemoving(id)}><Trash2/>Remove record</button>
        </div>)}
      </div>
    })}
  </>
}
