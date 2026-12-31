import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, Paperclip, Trash2, ZoomIn, ZoomOut } from 'lucide-react'
import { CaseError, type FileInfo, type ManualCase } from './manual'
import { readFile, type Upload } from './case-store'
import { fileHelp, previewFile, validatedBlob } from './preview'

type Props = {
  item: ManualCase
  sourceId: string
  save: (next: ManualCase, upload?: Upload) => void
  back: () => void
}

export function FilePanel({ item, sourceId, save, back }: Props) {
  const original = item.files?.[sourceId]
  const [file, setFile] = useState<File>()
  const [page, setPage] = useState(original?.page ?? 1)
  const [preview, setPreview] = useState<{ info: FileInfo; blob: Blob }>()
  const [error, setError] = useState('')
  const [zoom, setZoom] = useState(false)
  const [removing, setRemoving] = useState(false)
  const host = useRef<HTMLDivElement>(null)
  const loading = Boolean(file || original) && !preview && !error
  const proof = item.records.find(p => p.id === sourceId)

  useEffect(() => {
    const target = host.current!
    if (!original && !file) return
    const controller = new AbortController()
    const { signal } = controller
    const timer = window.setTimeout(() => {
      controller.abort()
      setError('Preview timed out. Try a smaller file.')
    }, 15000)
    async function render() {
      try {
        const blob = file ? await validatedBlob(file) : await readFile(item, sourceId)
        signal.throwIfAborted()
        const { canvas, info } = await previewFile(blob, page, signal)
        if (signal.aborted) return
        target.replaceChildren(canvas)
        target.scrollTo(0, 0)
        setPreview({ info, blob })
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
  }, [item, sourceId, file, original, page])

  function show(next: number, candidate = file) {
    setError('')
    setRemoving(false)
    setPreview(undefined)
    setPage(next)
    if (candidate !== file) setZoom(false)
    setFile(candidate)
  }
  function remove() {
    const files = { ...item.files }
    delete files[sourceId]
    save({ ...item, files })
  }
  return <div className="files">
    <button className="text-button" onClick={back}><ArrowLeft/>Source details</button>
    <h3>{sourceId} · {proof ? proof.label + ' · ' + proof.location : item.title}</h3>
    {!item.closed && <>
      <p>Use fictional files only. Original bytes, including metadata, stay in this browser. Files never set amounts or appear in the message.</p>
      <label>{original ? 'Choose replacement' : 'Choose file'}
        <input type="file" accept=".png,.jpg,.jpeg,.pdf" onChange={e => {
          const chosen = e.target.files?.[0]
          if (chosen) show(1, chosen)
        }}/>
      </label>
      <small>{fileHelp}</small>
    </>}
    {loading && <p role="status">Preparing preview…</p>}
    {error && <p className="alert" role="alert">{error}</p>}
    {preview && <div className="page-controls">
      <button className="icon-button" aria-label="Previous page" disabled={page <= 1} onClick={() => show(page - 1)}><ChevronLeft/></button>
      <b aria-live="polite">Page {page} of {preview.info.pages}</b>
      <button className="icon-button" aria-label="Next page" disabled={page >= preview.info.pages} onClick={() => show(page + 1)}><ChevronRight/></button>
      <button className="text-button" onClick={() => setZoom(!zoom)}>
        {zoom ? <><ZoomOut/>Fit width</> : <><ZoomIn/>Zoom in</>}
      </button>
    </div>}
    <div className="file-preview" data-zoom={zoom} tabIndex={0} ref={host} role="img" aria-label={'Preview of ' + sourceId + ', page ' + page} hidden={!preview}/>
    {!item.closed && (removing ? <>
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
