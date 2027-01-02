import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, FileSearch, Paperclip, Trash2, ZoomIn, ZoomOut } from 'lucide-react'
import { CaseError, type ManualCase } from './manual'
import { readFile, type Upload } from './case-store'
import { fileHelp, previewFile, validatedBlob } from './preview'
import { kinds } from './settlement'
import { Excerpt, Suggestions, type PdfSource } from './PdfSuggestions'
import { ProofForm } from './CaseForms'
import './pdf-review.css'

type Props = {
  item: ManualCase
  sourceId: string
  save: (next: ManualCase, upload?: Upload) => void
  fail: (error: unknown) => void
  back: () => void
}
type Preview = Omit<Awaited<ReturnType<typeof previewFile>>, 'canvas'> & { blob: Blob }

export function FilePanel({ item, sourceId, save, fail, back }: Props) {
  const original = item.files?.[sourceId]
  const proof = item.records.find(p => p.id === sourceId)
  const [file, setFile] = useState<File>()
  const [page, setPage] = useState(original?.page ?? 1)
  const [preview, setPreview] = useState<Preview>()
  const [error, setError] = useState('')
  const [zoom, setZoom] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [reading, setReading] = useState(!sourceId)
  const [selection, setSelection] = useState<PdfSource>()
  const [pointed, setPointed] = useState<PdfSource>()
  const host = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const input = useRef<{ item: ManualCase; id: string; file?: File; blob: Blob } | null>(null)
  const results = useRef<HTMLDivElement>(null)
  const loading = Boolean(file || original) && !preview && !error
  const locked = item.closed || Boolean(proof?.pdf)

  useEffect(() => {
    const target = host.current!
    if (!original && !file) return
    const controller = new AbortController()
    const { signal } = controller
    const timer = window.setTimeout(() => {
      controller.abort()
      setError('Preview timed out. Try a smaller file or enter the record manually.')
    }, 15000)
    async function render() {
      try {
        const known = input.current
        const blob = known?.item === item && known.id === sourceId && known.file === file
          ? known.blob : file ? await validatedBlob(file) : await readFile(item, sourceId)
        if (!signal.aborted) input.current = { item, id: sourceId, file, blob }
        signal.throwIfAborted()
        if (reading && blob.type !== 'application/pdf') throw new CaseError('Select a digital PDF. Enter images and scans manually.')
        const { canvas, ...result } = await previewFile(blob, page, signal, reading ? item : undefined)
        if (signal.aborted) return
        target.replaceChildren(canvas)
        scroller.current?.scrollTo(0, 0)
        setPreview({ ...result, blob })
      } catch (reason) {
        if (!signal.aborted) setError(reason instanceof CaseError ? reason.message :
          'Cannot preview this file. Check for damage or encryption and try another.')
      } finally {
        window.clearTimeout(timer)
      }
    }
    void render()
    return () => {
      window.clearTimeout(timer)
      controller.abort()
      target.replaceChildren()
    }
  }, [item, sourceId, file, original, page, reading])

  const focusSource = reading ? selection ?? pointed : proof?.pdf
  const marker = preview && focusSource?.page === page ? focusSource.bounds : undefined
  useLayoutEffect(() => {
    const el = scroller.current
    if (!el || !marker) return
    el.scrollTop = el.scrollHeight * (marker.top + marker.height / 2) / 100 - el.clientHeight / 2
    el.scrollLeft = el.scrollWidth * marker.left / 100 - 15
  }, [marker, zoom, selection])

  function show(next: number, candidate = file) {
    fail(null)
    setError('')
    setRemoving(false)
    setPreview(undefined)
    setSelection(undefined)
    setPointed(undefined)
    setPage(next)
    if (candidate !== file) setZoom(false)
    setFile(candidate)
  }
  function choose(candidate?: PdfSource) {
    fail(null)
    setSelection(candidate)
    if (candidate) setPointed(candidate)
    requestAnimationFrame(() => {
      results.current?.scrollTo(0,0)
      results.current?.focus({preventScroll: true})
      results.current?.scrollIntoView({block: 'nearest'})
    })
  }
  function remove() {
    const files = { ...item.files }
    delete files[sourceId]
    save({ ...item, files })
  }
  const newId = kinds[selection?.type ?? 'promise'].prefix + item.next
  return <div className={reading ? 'files pdf-work' : 'files'}>
    {!selection && <button className="text-button" onClick={back}><ArrowLeft/>{sourceId ? 'Source details' : 'Back to case'}</button>}
    {reading ? <div className="pdf-context">
      <b>{item.title} · #{item.order}</b>
      <small>{item.seller} · {item.destination}</small>
    </div> : <h3>{sourceId} · {proof ? proof.label + ' · ' + proof.location : item.title}</h3>}
    {!locked && !selection && <>
      <p>{reading ? 'Use a fictional PDF with selectable text. Only the open page is checked for suggestions. Confirmation saves the entire file, including metadata, and your selected excerpt in this browser.' :
        'Use fictional files only. Original bytes, including metadata, stay in this browser. Files never set amounts or appear in the message.'}</p>
      <label>{reading ? 'Choose PDF' : original ? 'Choose replacement' : 'Choose file'}
        <input type="file" accept={reading ? '.pdf' : '.png,.jpg,.jpeg,.pdf'} onChange={e => {
          const chosen = e.target.files?.[0]
          if (chosen) show(1, chosen)
        }}/>
      </label>
      <small>{reading ? 'Up to 5 MiB · 12 pages · No OCR for scans' : fileHelp}</small>
    </>}
    {loading && <p role="status">{reading ? 'Reading this page…' : 'Preparing preview…'}</p>}
    {error && <p className="alert" role="alert">{error}</p>}
    <div className={reading && preview ? 'pdf-layout' : undefined}>
      <div className="pdf-document">
        {preview && <div className="page-controls">
          <button className="icon-button" aria-label="Previous page" disabled={!!selection || page <= 1} onClick={() => show(page - 1)}><ChevronLeft/></button>
          <b aria-live="polite">Page {page} of {preview.info.pages}</b>
          <button className="icon-button" aria-label="Next page" disabled={!!selection || page >= preview.info.pages} onClick={() => show(page + 1)}><ChevronRight/></button>
          <button className="text-button" onClick={() => setZoom(!zoom)}>
            {zoom ? <><ZoomOut/>Fit width</> : <><ZoomIn/>Zoom in</>}
          </button>
        </div>}
        <div className="file-preview" data-zoom={zoom} tabIndex={0} ref={scroller} role="img"
          aria-label={'Preview of ' + (sourceId || 'PDF') + ', page ' + page + (marker ? ', text line ' + focusSource?.line + ' highlighted' : '')}
          hidden={!preview}>
          <div className="sheet-surface">
            <div ref={host}/>
            {marker && <span className="line-marker" style={{
              left: marker.left + '%', top: marker.top + '%', width: marker.width + '%', height: marker.height + '%',
            }}/>}
          </div>
        </div>
        {proof?.pdf && !reading && (proof.pdf.page === page ? <Excerpt pdf={proof.pdf} proof={proof}/> :
          <button className="text-button" onClick={() => show(proof.pdf!.page)}>Return to cited page {proof.pdf.page}</button>)}
      </div>
      {reading && preview?.reading && preview.documentId && <div className="pdf-results" ref={results} tabIndex={-1}>
        {selection ? <ProofForm key={newId}
          item={{ ...item, files: { ...item.files, [newId]: { ...preview.info, sharedPdf: selection.documentId } } }}
          type={selection.type} source={selection} cancel={() => choose()} fail={fail}
          save={next => save(next, { sourceId: newId, blob: preview.blob })}/> :
          <Suggestions item={item} reading={preview.reading} documentId={preview.documentId} choose={choose}
            activeLine={pointed?.line} locate={candidate => {
              setPointed(candidate)
              scroller.current?.scrollIntoView({block: 'nearest'})
            }}/>}
      </div>}
    </div>
    {!reading && !item.closed && !file && preview?.info.type === 'application/pdf' && !removing &&
      <button className="text-button read-again" onClick={() => { show(page); setReading(true) }}>
        <FileSearch/>Find another record in this PDF
      </button>}
    {!reading && proof?.pdf && !item.closed && <p>This page supports {sourceId}. Remove the record in Source details to delete this excerpt. The PDF stays until its last linked record is removed.</p>}
    {!reading && !locked && (removing ? <>
      <p>Delete the saved file from {sourceId}? The record and its amount will stay.</p>
      <div className="actions">
        <button className="outline" onClick={() => setRemoving(false)}>Keep file</button>
        <button className="danger" onClick={remove}>Delete file permanently</button>
      </div>
    </> : <div className="actions">
      {original && <button className="text-button" onClick={() => setRemoving(true)}><Trash2/>Remove file</button>}
      {preview && (file || page !== original?.page) && <button className="primary" onClick={() =>
        save({ ...item, files: { ...item.files, [sourceId]: preview.info } }, { sourceId, blob: preview.blob })}>
        <Paperclip/>{!original ? 'Attach file' : file ? 'Replace file' : 'Save page'}
      </button>}
    </div>)}
  </div>
}
