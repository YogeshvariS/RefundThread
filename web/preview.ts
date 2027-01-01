import type { Reading } from './pdf-text'
import { CaseError, type FileInfo, type ManualCase } from './manual'

const MAX_BYTES = 5 * 1024 * 1024
const MAX_PIXELS = 12_000_000
const MAX_PAGES = 12
const PREVIEW_SIDE = 1600
export const fileHelp = 'PNG, JPEG or PDF · Up to 5 MiB · 12 PDF pages · 12 megapixels per image'

export async function validatedBlob(file: File) {
  if (!file.size || file.size > MAX_BYTES) throw new CaseError('Choose a non-empty file up to 5 MiB.')
  const type = await fileType(file)
  const extension = file.name.includes('.') && file.name.split('.').pop()?.toLowerCase()
  const allowed = { 'image/jpeg': ['jpg','jpeg'], 'image/png': ['png'], 'application/pdf': ['pdf'] }
  if (!extension || !allowed[type].includes(extension) || (file.type && file.type !== type)) {
    throw new CaseError('The file contents, type and extension must agree.')
  }
  // Drop the original filename and other File attributes. The bytes are unmodified.
  return file.slice(0, file.size, type)
}

async function fileType(blob: Blob): Promise<FileInfo['type']> {
  if (!blob.size || blob.size > MAX_BYTES) throw new CaseError('Choose a non-empty file up to 5 MiB.')
  const bytes = new Uint8Array(await blob.slice(0, 16).arrayBuffer())
  const starts = (...prefix: number[]) => prefix.every((n,i) => bytes[i] === n)
  if (starts(137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82)) return 'image/png'
  if (starts(255,216,255)) return 'image/jpeg'
  if (starts(37,80,68,70,45)) return 'application/pdf'
  throw new CaseError('Choose a valid PNG, JPEG or PDF. Other file types are unsupported.')
}

function imageDimensions(buffer: ArrayBuffer, png: boolean) {
  const view = new DataView(buffer)
  if (png && buffer.byteLength >= 24) return [view.getUint32(16), view.getUint32(20)]
  // Read JPEG segment lengths so compressed bytes cannot masquerade as a frame header.
  let i = 2
  while (!png && i + 9 <= buffer.byteLength && view.getUint8(i) === 255) {
    while (i < buffer.byteLength && view.getUint8(i) === 255) i++
    if (i + 8 > buffer.byteLength) break
    const tag = view.getUint8(i++)
    if (tag === 0xda || tag === 0xd9) break
    const length = view.getUint16(i)
    if (length < 2 || i + length > buffer.byteLength) break
    if (tag >= 0xc0 && tag <= 0xcf && ![0xc4,0xc8,0xcc].includes(tag) && length >= 8) {
      return [view.getUint16(i + 5), view.getUint16(i + 3)]
    }
    i += length
  }
  throw new CaseError('Cannot read the image dimensions. Choose another file.')
}

function checkDimensions(width: number, height: number) {
  if (!Number.isFinite(width + height) || width < 1 || height < 1 ||
    width * height > MAX_PIXELS || Math.max(width, height) > 8000) {
    throw new CaseError('Dimensions exceed 8,000 pixels per side or 12 megapixels. Choose a smaller image or page.')
  }
}

// A Blob is immutable. Page changes can reuse its fingerprint without retaining its bytes.
const identities = new WeakMap<Blob, string>()

export async function previewFile(blob: Blob, page: number, signal: AbortSignal, scope?: Pick<ManualCase, 'order' | 'destination'>) {
  const type = await fileType(blob)
  if (type !== blob.type) throw new CaseError('The local file type does not match its contents.')
  const data = await blob.arrayBuffer()
  signal.throwIfAborted()
  const canvas = document.createElement('canvas')
  let pages = 1
  let reading: Reading | undefined
  let documentId: string | undefined
  if (type === 'application/pdf') {
    const [pdf, worker] = await Promise.all([
      import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ])
    signal.throwIfAborted()
    if (scope) {
      documentId = identities.get(blob)
      if (!documentId) {
        const digest = await crypto.subtle.digest('SHA-256', data)
        documentId = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('')
        identities.set(blob, documentId)
        signal.throwIfAborted()
      }
    }
    pdf.GlobalWorkerOptions.workerSrc = worker.default
    const task = pdf.getDocument({
      data, stopAtErrors: true, maxImageSize: MAX_PIXELS, canvasMaxAreaInBytes: MAX_PIXELS * 4,
      useWorkerFetch: false, enableXfa: false, useWasm: false, disableAutoFetch: true,
    })
    const stop = () => { void task.destroy().catch(() => {}) }
    signal.addEventListener('abort', stop, {once: true})
    try {
      const doc = await task.promise
      pages = doc.numPages
      if (pages < 1 || pages > MAX_PAGES) throw new CaseError('Choose a PDF with 1 to 12 pages.')
      const meta = await doc.getMetadata()
      if ((meta.info as { EncryptFilterName?: string }).EncryptFilterName) throw new CaseError('Encrypted PDFs are unsupported.')
      if (page < 1 || page > pages) throw new CaseError('Page unavailable. Check this document.')
      const sheet = await doc.getPage(page)
      const base = sheet.getViewport({scale: 1})
      checkDimensions(base.width, base.height)
      const viewport = sheet.getViewport({scale: Math.min(2.5, PREVIEW_SIDE / Math.max(base.width, base.height))})
      canvas.width = Math.ceil(viewport.width)
      canvas.height = Math.ceil(viewport.height)
      // Render page pixels only. Never mount annotation links, scripts, forms or embedded actions.
      await sheet.render({canvas, viewport, annotationMode: pdf.AnnotationMode.DISABLE}).promise
      if (scope) {
        signal.throwIfAborted()
        const { readPage } = await import('./pdf-text')
        signal.throwIfAborted()
        reading = await readPage(sheet, scope.order, scope.destination, signal)
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'PasswordException') throw new CaseError('Encrypted PDFs are unsupported.')
      throw error
    } finally {
      signal.removeEventListener('abort', stop)
      await task.destroy().catch(() => {})
    }
  } else {
    const [w, h] = imageDimensions(data, type === 'image/png')
    checkDimensions(w,h)
    const image = await createImageBitmap(blob)
    try {
      checkDimensions(image.width,image.height)
      const scale = Math.min(1, PREVIEW_SIDE / Math.max(image.width, image.height))
      canvas.width = Math.max(1,Math.round(image.width * scale))
      canvas.height = Math.max(1,Math.round(image.height * scale))
      const context = canvas.getContext('2d')
      if (!context) throw new CaseError('Preview unavailable in this browser.')
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
    } finally { image.close() }
  }
  signal.throwIfAborted()
  return { canvas, reading, documentId, info: { type, page, pages, bytes: blob.size } }
}
