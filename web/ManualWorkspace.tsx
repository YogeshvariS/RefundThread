import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, Check, ChevronRight, CircleCheck, CircleHelp, Edit3, FileText, LockKeyhole, Plus, ShoppingBag,
  Trash2, Undo2, Wallet,
} from 'lucide-react'
import { caseStore } from './case-store'
import { explain, snapshotOf, type ManualCase, type Proof } from './manual'
import { cases, followUp, money, reviewCase, type CaseId } from './model'
import { Dashboard } from './Dashboard'
import { OrderForm, ProofForm, Records } from './CaseForms'
import { Navigation } from './Navigation'
import { Panel } from './Panel'
import { Draft, Overview, Thread } from './Thread'
import { outputMessage } from './output'

type Dialog = 'New case' | 'Edit case' | 'Add promise' | 'Add credit' | 'Edit record' |
  'Source details' | 'Delete case' | 'Quick guide' | 'Demo cases'

export function ManualWorkspace({ id }: { id?: string }) {
  const [rows, setRows] = useState<ManualCase[]>([])
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [modal, setModal] = useState<Dialog>()
  const [notice, setNotice] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [editing, setEditing] = useState<Proof>()
  const [copied, setCopied] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const item = rows.find(row => row.id === id)
  const data = item && snapshotOf(item)
  const promise = item?.records.find(p => p.type === 'promise')
  const credits = item?.records.filter(p => p.type === 'refund') ?? []
  const total = data && reviewCase(data).totals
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
    caseStore({ action: 'list' }).then(all => {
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
  function save(next: ManualCase) {
    void run(async () => {
      const all = await caseStore({ action: 'save', item: next })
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
      const sent = await outputMessage(followUp(data, item.order), copy, 'case')
      if (sent === 'failed') setError('Clipboard access unavailable. Download the message instead.')
      if (sent === 'copied') setCopied(true)
      if (sent === 'downloaded') setNotice('Message exported as text.')
    })
  }
  const formActions = { fail, save, cancel: close }
  const alert = error && <div className="alert" role="alert">{error}
    {(stale || !ready) && <button className="text-button" onClick={() => window.location.reload()}>Reload cases</button>}
  </div>
  const addCredit = <button className="primary" onClick={() => open('Add credit')}><Plus/>Add credit</button>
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
              <Thread data={data} inspect={inspect}/>
              <div className="sidebar">
                {item.closed ? <section className="card action"><h2><CircleCheck/>Case closed</h2>
                  <p>Reopen the case to change its records. Closing a case does not confirm a payment.</p></section> :
                  <section className="card action">
                    <h2><Wallet/>Refund records</h2>
                    <div className="milestone"><FileText/>Seller promise
                      {promise ? <button className="text-button" onClick={() => inspect([promise.id])}>{money(promise.paise)}<ChevronRight/></button> :
                        <button className="primary" onClick={() => open('Add promise')}><Plus/>Add promise</button>}
                    </div>
                    <div className="milestone"><Wallet/>Posted credits ({credits.length}){addCredit}</div>
                    <small className="hint"><CircleHelp/>{!promise ? 'Use the seller’s written promise. A purchase price alone cannot establish a refund.' :
                      !credits.length ? 'No posting confirmed. The difference stays unknown until there is evidence of payment.' :
                      total?.difference === 0 ? 'The amounts match. You can close this case when ready.' :
                      'Open a timeline entry to correct or remove it. Check each posting against the same account.'}</small>
                  </section>}
                <Draft data={data} inspect={inspect} order={item.order} output={output} copied={copied}/>
              </div>
            </div>
            <footer><LockKeyhole/>Manual entries · Saved in this browser profile</footer>
          </>}
      </main>
    </div>
    <div role="status" className={'notice' + (notice ? ' show' : '')}>{notice && <><CircleCheck/>{notice}</>}</div>
    {modal && <Panel title={modal} close={close}>
      <div className="manual-dialog" inert={busy} aria-busy={busy}>
        {alert}
        {(modal === 'New case' || modal === 'Edit case') && <OrderForm item={item} {...formActions}/>}
        {item && (modal === 'Add credit' || modal === 'Add promise' || modal === 'Edit record') &&
          <ProofForm {...formActions} item={item} before={editing} type={editing?.type ?? (modal === 'Add credit' ? 'refund' : 'promise')}/>}
        {item && modal === 'Source details' && <Records item={item} selected={selected} save={save}
          edit={proof => { setEditing(proof); open('Edit record') }}/>}
        {item && modal === 'Delete case' && <>
          <p>Permanently delete <b>{item.title}</b>, order #{item.order}, and all its records from this browser? This cannot be undone. Clipboard contents and downloaded files are separate.</p>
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
          <p>Enter the promised amount separately from the purchase price. Add posted credits with distinct transaction references. Leave initiations out. Open a record in the evidence thread to edit or remove it.</p>
          <h3>3. Review the follow-up</h3>
          <p>Amounts reflect what you entered. Check linked sources before copying or downloading. Nothing is sent automatically.</p>
          <h3>4. Manage local data</h3>
          <p>Anyone using this browser profile can see saved cases. Clearing site data can erase them. Use Delete case to remove an order. Saved downloads and clipboard copies remain separate.</p>
        </>}
      </div>
    </Panel>}
  </>
}
