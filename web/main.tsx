import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen, Check, ChevronDown, ChevronRight, CircleCheck, Database, Layers, RotateCcw, Save, ShieldCheck, Trash2,
} from 'lucide-react'
import '@fontsource-variable/inter/wght.css'
import './style.css'
import { cases, followUp, initial, type CaseId, type Snapshot } from './model'
import { storageMessage, store } from './storage'
import { Product } from './Product'
import { Draft, NextAction, Overview, Thread } from './Thread'
import { Panel, Sources } from './Panel'

type Modal = 'Demo cases' | 'Quick guide' | 'Reset demo' | 'Delete saved case' | 'Source details'
type Workspace = { id: CaseId; data: Snapshot; token?: string; dirty?: boolean }
const demoIds = Object.keys(cases) as CaseId[]
function selectedCase(): CaseId {
  return demoIds.find(id => location.hash === '#' + id) ?? 'E'
}

function App() {
  const [current, setCurrent] = useState<Workspace>(() => ({ id: selectedCase(), data: initial(selectedCase()) }))
  const { id, data, token, dirty } = current
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [copied, setCopied] = useState(false)
  const [preview, setPreview] = useState(false)
  const [modal, setModal] = useState<Modal>()
  const [selected, setSelected] = useState<string[]>([])
  const title = useRef<HTMLHeadingElement>(null)
  const [resetCount, setResetCount] = useState(0)
  const returnTo = useRef<string | undefined>(undefined)
  const info = cases[id]
  function close() {
    setModal(undefined)
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) title.current?.focus({ preventScroll: true })
    })
  }
  async function task(job: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setNotice('')
    setError('')
    try { await job() }
    catch (reason) { setError(storageMessage(reason)) }
    finally { setBusy(false) }
  }
  async function load(key: CaseId) {
    const saved = await store(key, 'read')
    setCurrent({ id: key, data: saved?.data ?? initial(key), token: saved?.token })
    history.replaceState(null, '', '#' + key)
    setPreview(false)
    setCopied(false)
    setNotice(saved ? 'Saved case restored.' : '')
  }

  useEffect(() => {
    load(id).catch(e => setError(storageMessage(e))).finally(() => setBusy(false))
  }, [])
  useEffect(() => {
    if (!dirty) return
    function warn(event: BeforeUnloadEvent) { event.preventDefault(); event.returnValue = true }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  useEffect(() => {
    if (!notice && !copied) return
    const timer = window.setTimeout(() => { setNotice(''); setCopied(false) }, 3500)
    return () => window.clearTimeout(timer)
  }, [notice, copied])

  function change(next: Snapshot, message: string) {
    const edited = next.events.some(e => e.status === 'pending')
    const restore = returnTo.current
    if (!edited) returnTo.current = undefined
    setCurrent({ ...current, data: next, dirty: true })
    setPreview(false)
    setCopied(false)
    setNotice(message)
    close()
    requestAnimationFrame(() => {
      if (edited) document.querySelector<HTMLButtonElement>('[data-review-edit]')?.focus()
      else if (restore) document.querySelector<HTMLButtonElement>('[data-metric="' + restore + '"]')?.focus()
    })
  }
  function inspect(sources: string[]) {
    const trigger = document.activeElement
    if (trigger instanceof HTMLElement && !trigger.hasAttribute('data-review-edit')) {
      returnTo.current = trigger.dataset.metric
    }
    setSelected(sources)
    setModal('Source details')
  }
  function save() {
    void task(async () => {
      const record = await store(id, data, token)
      setCurrent({ id, data, token: record!.token })
      setNotice('Saved on this device.' + (preview ? ' What-if preview excluded.' : ''))
    })
  }
  function output(copy: boolean) {
    void task(async () => {
      await store(id, 'check', token)
      const text = followUp(data)
      if (!text) return
      if (copy) {
        try { await navigator.clipboard.writeText(text); setCopied(true) }
        catch { setError('Clipboard access unavailable. Download the text instead.') }
      } else {
        const link = document.createElement('a')
        link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
        link.download = 'refundthread-' + id + '.txt'
        link.click()
        window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
        setNotice('Message exported as text.')
      }
    })
  }
  function reset(remove: boolean) {
    close()
    void task(async () => {
      if (remove) await store(id, 'delete', token)
      setResetCount(count => count + 1)
      setCurrent({ id, data: initial(id), token: remove ? undefined : token, dirty: !remove && Boolean(token) })
      setPreview(false)
      setCopied(false)
      setNotice(remove ? 'Saved case and its sources deleted.' : 'Original demo restored.')
    })
  }
  const view = { data, inspect }
  return <>
    <div inert={busy} aria-busy={busy}>
      <header><div className="wrap bar">
        <div className="brand"><img src="/mark.svg" width="36" height="36" alt=""/>Refund<span>Thread</span></div>
        <button className="switch" onClick={() => setModal('Demo cases')}><Layers/>Demo cases<ChevronDown/></button>
        <div className="privacy"><ShieldCheck/>Local only</div>
        <button className="guide" aria-label="Quick guide" onClick={() => setModal('Quick guide')}>
          <BookOpen/><span>Quick guide</span>
        </button>
      </div></header>
      <main className="wrap">
        <div className="case-row">
          <Product id={id}/>
          <div className="case-title"><h1 tabIndex={-1} ref={title}>{info.name}</h1>
            <div>{id === 'E' ? info.shop : 'Demo case'}<i/>Order #{info.order}
              {dirty && <span className="status">Unsaved</span>}
              {token && !dirty && <span className="status"><Check/>Saved</span>}
            </div>
          </div>
          <div className="tools">
            <button className="outline" onClick={() => setModal('Reset demo')}><RotateCcw/>Reset demo</button>
            <button className="primary" onClick={save}><Save/>Save case</button>
            {token && <button className="icon-button" title="Delete saved case" aria-label="Delete saved case"
              onClick={() => setModal('Delete saved case')}><Trash2/></button>}
          </div>
        </div>
        {error && <div className="alert" role="alert">{error}
          <button className="text-button" onClick={() => {
            if (!dirty || window.confirm('Discard unsaved edits and load the last saved case?')) void task(() => load(id))
          }}>Reload case</button>
        </div>}
        <Overview {...view}/>
        <div className="columns">
          <Thread key={id + resetCount} {...view}/>
          <div className="sidebar">
            <NextAction {...view} id={id} change={change} preview={preview} setPreview={setPreview}/>
            <Draft {...view} output={output} copied={copied}/>
          </div>
        </div>
        <footer><Database/>Fictional demo records · Saved cases stay in this browser</footer>
      </main>
    </div>
    <div role="status" className={'notice' + (notice ? ' show' : '')}>{notice && <><CircleCheck/>{notice}</>}</div>
    {modal && <Panel title={modal} close={close}>
      {modal === 'Source details' && <Sources data={data} selected={selected} change={change}/>}
      {modal === 'Demo cases' && <>
        <p>Explore fictional orders. Each case saves separately in this browser.</p>
        {dirty && <p className="alert">Switching cases will discard unsaved changes.</p>}
        {demoIds.map(key => <button key={key} className="case-option" onClick={() => {
          if (key === id) return close()
          if (dirty && !window.confirm('Discard unsaved changes and switch cases?')) return
          close()
          void task(() => load(key))
        }}>
          <span>{key}</span><div><b>{cases[key].name}</b><small>{cases[key].topic}</small></div>
          {key === id ? <Check/> : <ChevronRight/>}
        </button>)}
      </>}
      {modal === 'Quick guide' && <>
        <h3>1. Trace the amounts</h3>
        <p>Open any amount or event to check its original line. Compare a seller’s promise with posted credits. An initiated refund is still unconfirmed.</p>
        <h3>2. Check the next credit</h3>
        <p>Try What if? in the wireless earbuds case. A preview never changes your saved case or message. Review the source separately to confirm the posting.</p>
        <h3>3. Review before sharing</h3>
        <p>Confirm edits and resolve repeated postings. Copy or download the current message yourself. Nothing is sent automatically.</p>
        <h3>Keep control of your data</h3>
        <p>Use fictional values only. Select Save case to store a copy in this browser. Other users of this profile can see it, and clearing site data can erase it. The bin deletes that saved case. Downloads and clipboard copies stay separate.</p>
      </>}
      {modal === 'Reset demo' && <>
        <p>Restore this demo’s original records and discard temporary changes? Any previously saved version remains until you save again or delete it.</p>
        <div className="actions"><button className="outline" onClick={close}>Cancel</button>
          <button className="primary" onClick={() => reset(false)}>Restore original</button></div>
      </>}
      {modal === 'Delete saved case' && <>
        <p>Delete this saved case and all its sources from this browser? This resets the demo and discards unsaved changes. Copies and downloads stay separate.</p>
        <div className="actions"><button className="outline" onClick={close}>Cancel</button>
          <button className="danger" onClick={() => reset(true)}>Delete permanently</button></div>
      </>}
    </Panel>}
  </>
}

createRoot(document.getElementById('root')!).render(<App/>)
