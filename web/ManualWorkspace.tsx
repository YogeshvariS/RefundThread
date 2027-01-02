import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, Check, ChevronRight, CircleCheck, Edit3, LockKeyhole, ShoppingBag,
  Trash2, Undo2,
} from 'lucide-react'
import { caseStore, type Upload } from './case-store'
import { BreakdownCard, ReviewTerms } from './Terms'
import { Checklist, PromiseDecision } from './Checklist'
import { FilePanel } from './FilePanel'
import './evidence.css'
import { explain, snapshotOf, type ManualCase, type Proof } from './manual'
import { cases, followUp, reviewCase, type CaseId } from './model'
import { Dashboard } from './Dashboard'
import { OrderForm, ProofForm, Records } from './CaseForms'
import { Navigation } from './Navigation'
import { Panel } from './Panel'
import { Draft, Overview, Thread } from './Thread'
import { outputMessage } from './output'

type Dialog = 'New case' | 'Edit case' | 'Add promise' | 'Add credit' | 'Edit record' |
  'Add store credit' | 'Add deduction' | 'Review terms' | 'Read a PDF' | 'Source details' | 'Choose promise' | 'Source file' | 'Delete case' | 'Quick guide' | 'Demo cases'

export function ManualWorkspace({ id }: { id?: string }) {
  const [rows, setRows] = useState<ManualCase[]>([])
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [modal, setModal] = useState<Dialog>()
  const [notice, setNotice] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [editing, setEditing] = useState<Proof>()
  const [fileId, setFileId] = useState('')
  const [copied, setCopied] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const item = rows.find(row => row.id === id)
  const data = item && snapshotOf(item)
  const result = data && reviewCase(data)
  const stale = error.startsWith('Another tab')

  function home() { window.location.hash = 'cases' }
  function close() {
    if (busy) return
    setModal(undefined)
    setError('')
    setEditing(undefined)
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) heading.current?.focus({ preventScroll: true })
    })
  }
  function open(name: Dialog) {
    setError('')
    setNotice('')
    setModal(name)
  }
  function inspect(sources: string[]) {
    setSelected(sources)
    open('Source details')
  }
  function fail(reason: unknown) {
    setError(reason ? (reason instanceof Error ? reason.message : 'Check this record.') : '')
  }

  useEffect(() => {
    let ignore = false
    setReady(false)
    setError('')
    setModal(undefined)
    setEditing(undefined)
    setCopied(false)
    setNotice('')
    caseStore(id ? { action: 'read', id } : { action: 'list' }).then(all => {
      if (!ignore) { setRows(all); setReady(true) }
    }).catch(e => { if (!ignore) setError(explain(e)) })
    window.scrollTo(0, 0)
    return () => { ignore = true }
  }, [id])
  useEffect(() => {
    if (!notice && !copied) return
    const timer = window.setTimeout(() => { setNotice(''); setCopied(false) }, 3500)
    return () => window.clearTimeout(timer)
  }, [notice, copied])

  async function run(job: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setError('')
    setNotice('')
    try { await job() }
    catch (reason) { setError(explain(reason)) }
    finally { setBusy(false) }
  }
  function save(next: ManualCase, upload?: Upload) {
    void run(async () => {
      const all = await caseStore({ action: 'save', item: next, upload })
      setRows(all)
      setCopied(false)
      close()
      if (!next.revision) window.location.hash = 'case/' + next.id
      else setNotice('Changes saved on this device.')
    })
  }
  function remove() {
    if (!item) return
    void run(async () => {
      setRows(await caseStore({ action: 'delete', item }))
      close()
      home()
    })
  }
  function output(copy: boolean) {
    if (!item || !data) return
    void run(async () => {
      await caseStore({ action: 'check', item })
      const draft = followUp(data, item.order)
      if (!draft) return
      const sent = await outputMessage(draft, copy, 'case')
      if (sent === 'failed') setError('Clipboard access unavailable. Download the message instead.')
      if (sent === 'copied') setCopied(true)
      if (sent === 'downloaded') setNotice('Message exported as text.')
    })
  }
  const formActions = { fail, save, cancel: close }
  const alert = error && <div className="alert" role="alert">{error}
    {(stale || !ready) && <button className="text-button" onClick={() => window.location.reload()}>Reload cases</button>}
  </div>
  return <>
    <div className="manual" aria-busy={busy} inert={busy}>
      <Navigation manual home={home} guide={() => open('Quick guide')} demos={() => open('Demo cases')}/>
      <main className="wrap">
        {!modal && alert}
        {!ready ? !error && <p className="loading" role="status">Opening local cases…</p> :
          !id ? <Dashboard rows={rows} create={() => open('New case')} demo={() => open('Demo cases')}/> :
          !item || !data ? <section className="card no-cases"><h2>Case unavailable</h2>
            <p>This case may have been deleted or saved in another browser profile.</p>
            <button className="primary" onClick={home}>My cases</button>
          </section> : <>
            <button className="text-button back" onClick={home}><ArrowLeft/>My cases</button>
            <div className="case-row">
              <div className="product"><ShoppingBag/></div>
              <div className="case-title">
                <h1 ref={heading} tabIndex={-1}>{item.title}</h1>
                <div>{item.seller}<i/>Order #{item.order}<i/>{item.destination}
                  <span className="status"><Check/>{item.closed ? 'Closed' : 'Saved'}</span>
                </div>
              </div>
              <div className="tools">
                {!item.closed && <button className="outline" onClick={() => open('Edit case')}><Edit3/>Edit case</button>}
                <button className="outline" onClick={() => save({ ...item, closed: !item.closed })}>
                  {item.closed ? <><Undo2/>Reopen case</> : <><CircleCheck/>Close case</>}
                </button>
                <button className="icon-button delete-case" aria-label="Delete case" title="Delete case" onClick={() => open('Delete case')}><Trash2/></button>
              </div>
            </div>
            <Overview data={data} inspect={inspect}/>
            <div className="columns">
              <Thread data={data} inspect={inspect} attachments={item.files}/>
              <div className="sidebar">
                {data.split && <BreakdownCard split={data.split} inspect={inspect}
                  review={item.closed ? undefined : () => open('Review terms')}/>}
                {item.closed ? <section className="card action"><h2><CircleCheck/>Case closed</h2>
                  <p>Reopen the case to change its records. Closing a case does not confirm a payment.</p></section> :
                  <Checklist item={item} result={result!} inspect={inspect}
                    readPdf={() => { setFileId(''); open('Read a PDF') }}
                    store={() => open('Add store credit')} fee={() => open('Add deduction')}
                    addPromise={() => open('Add promise')} addCredit={() => open('Add credit')}
                    decide={() => open('Choose promise')}/>}
                <Draft data={data} inspect={inspect} order={item.order} output={output} copied={copied}/>
              </div>
            </div>
            <footer><LockKeyhole/>Buyer-reviewed records · Saved in this browser profile</footer>
          </>}
      </main>
    </div>
    <div role="status" className={'notice' + (notice ? ' show' : '')}>{notice && <><CircleCheck/>{notice}</>}</div>
    {modal && <Panel key={modal} title={modal} close={close}>
      <div className="manual-dialog" inert={busy} aria-busy={busy}>
        {alert}
        {(modal === 'New case' || modal === 'Edit case') && <OrderForm item={item} {...formActions}/>}
        {item && modal === 'Review terms' && <ReviewTerms item={item} {...formActions}/>}
        {item && (modal === 'Add store credit' || modal === 'Add deduction') &&
          <ProofForm {...formActions} item={item} type={modal === 'Add deduction' ? 'fee' : 'store'}/>}
        {item && (modal === 'Add credit' || modal === 'Add promise' || modal === 'Edit record') &&
          <ProofForm {...formActions} item={item} before={editing} type={editing?.type ?? (modal === 'Add credit' ? 'refund' : 'promise')}/>}
        {item && modal === 'Choose promise' && <PromiseDecision {...formActions} item={item}/>}
        {item && (modal === 'Source file' || modal === 'Read a PDF') &&
          <FilePanel item={item} sourceId={fileId} save={save} fail={fail}
            back={fileId ? () => open('Source details') : close}/>}
        {item && modal === 'Source details' && <Records item={item} selected={selected} save={save}
          file={id => { setFileId(id); open('Source file') }}
          edit={proof => { setEditing(proof); open('Edit record') }}/>}
        {item && modal === 'Delete case' && <>
          <p>Permanently delete <b>{item.title}</b>, order #{item.order}, and all its records and files from this browser? This cannot be undone. Clipboard contents and downloaded files are separate.</p>
          <div className="actions"><button className="outline" onClick={close}>Cancel</button>
            <button className="danger" onClick={remove}>Delete permanently</button></div>
        </>}
        {modal === 'Demo cases' && <>
          <p>These examples are saved separately from your cases.</p>
          {(Object.keys(cases) as CaseId[]).map(key => <button className="case-option" key={key} onClick={() => { window.location.hash = key }}>
            <span>{key}</span><div><b>{cases[key].name}</b><small>{cases[key].topic}</small></div><ChevronRight/>
          </button>)}
        </>}
        {modal === 'Quick guide' && <>
          <h3>1. Create one case per order</h3>
          <p>Enter the purchase details and choose where the refund should arrive. Use fictional examples and omit sensitive data. The prototype saves each confirmed change locally.</p>
          <h3>2. Check each record</h3>
          <p>Enter the promised amount separately from the purchase price. Add posted credits with distinct transaction references. Leave initiations out. Add store credits and deductions separately. Review terms and explain any agreed split. A fee already reflected in the promise should never be deducted again. Keep alternate promises and choose which applies. If references repeat, compare the sources before linking one posting. Open an event to attach a fictional image or PDF. Files stay local. Choose Read a PDF on the checklist to check a suggested amount and its source. Compare the page, fill missing fields, review and confirm. Scans require manual entry. A correction that differs from the PDF pauses sharing.</p>
          <h3>3. Review the follow-up</h3>
          <p>Amounts reflect what you entered. Check linked sources before copying or downloading. Nothing is sent automatically.</p>
          <h3>4. Manage local data</h3>
          <p>Anyone using this browser profile can see saved cases. Clearing site data can erase them. Use Delete case to remove an order. Saved downloads and clipboard copies remain separate.</p>
        </>}
      </div>
    </Panel>}
  </>
}
