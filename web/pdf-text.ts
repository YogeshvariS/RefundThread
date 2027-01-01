import type { PDFPageProxy } from 'pdfjs-dist'
import type { Destination } from './manual'
import { parseAmount } from './amount'

// Unconfirmed text is short-lived. Only one selected excerpt may enter a case.
// Percentages on the same rotated viewport as the page canvas.
export type Bounds = { left: number; top: number; width: number; height: number }
export type Suggestion = {
  bounds?: Bounds
  type: 'promise' | 'refund'
  page: number
  line: number
  excerpt: string
  paise: number
  date?: string
  reference?: string
  order?: string
}
export type Reading = {
  lines: string[]
  suggestions: Suggestion[]
  message: string
}
type Part = {
  str: string
  transform: number[]
  width: number
  height: number
  hasEOL: boolean
}
const MAX_ITEMS = 1800
const MAX_CHARS = 18000
const MAX_LINES = 320
const MAX_SUGGESTIONS = 12
// A cue on its own is insufficient. Reject uncertain, reversed or non-cash
// statements before looking for an amount. This is deliberately English-only.
const blocked = [
  /\b(?:initiat\w*|process\w*|pending|request\w*|expect\w*|estimat\w*|await\w*|scheduled|proposed|provisional|attempted|conditional|in progress|on hold|waiting|subject to|due|within|soon|delayed)\b/i,
  /\b(?:revers\w*|declin\w*|cancel\w*|failed|denied|rejected|unsuccessful|disputed|void\w*|chargeback|expired|refused|under review|unconfirmed|without|unpaid|not|no(?!\.\s*[:#]?\s*[a-z0-9_-]*\d)|never|cannot|yet)\b|n['’]t\b/i,
  /\b(?:if|once|unless|might|may(?![ ,]+\d{4}\b)|could|should|can|would|will(?! refund\b)|to be|possible|offered?|provided|up to|about|around|approx\w*|please confirm|please approve|kindly|whether)\b|\?/i,
  /\b(?:debit\w*|voucher|coupon|cashback|gift|wallet|store credit|invoice|purchase|paid|balance|fee|deduct\w*|points|reward\w*|partial approval)\b/i,
  /\b(?:USD|EUR|GBP|CAD|AUD|JPY|CHF|AED|NZD|CNY|HKD|SGD|PKR|BDT|INR equivalent)\b|[$€£¥₽₩]/i,
]
const confirmed = /\b(?:(?:confirm(?:ed)?|approv(?:e|ed)|promis(?:e|ed)|agree(?:d)? to)\s+(?:(?:a|the|your|full|partial)\s+){0,2}refund|refund\b.{0,52}\b(?:confirmed|approved|promised)|will refund)\b/i
const posted = /\b(?:credit\b.{0,50}\bposted|posted (?:bank )?credit|credited|refund\b.{0,50}\bposted)\b/i
const currency = /₹|\b(?:INR|Rs\.?)(?=\s|\d)/gi
const control = /[\x00-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufffd]/
const months = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec']

function dateIn(text: string) {
  const found = [...text.matchAll(/\b(?:(\d{4}-\d{2}-\d{2})|(\d{1,2})[ -](Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)[ ,-]+(\d{4})|\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4})\b/gi)]
  if (found.length !== 1) return
  const [, iso, day, month, year] = found[0]
  if (!iso && !year) return
  const date = iso ?? year + '-' + String(months.indexOf(month.slice(0,3).toLowerCase()) + 1).padStart(2,'0') + '-' + day.padStart(2,'0')
  if (Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date) return date
}

function moneyIn(text: string) {
  const markers = [...text.matchAll(currency)]
  if (markers.length !== 1) return
  const marker = markers[0]
  if (/[-−(]\s*$/.test(text.slice(0, marker.index))) return
  const rest = text.slice(marker.index! + marker[0].length).trimStart()
  const match = /^(\d+(?:,\d+)*(?:\.\d+)?)(?=$|\s|[;:|]|[.,](?![\d.,]))/.exec(rest)
  if (!match || /^[.,]?\s*(?:[-−–—+%/]|\d|(?:to|or)\s+\d|(?:lakhs?|crores?|million|thousand|lac|k|mn|per)\b)/i.test(rest.slice(match[0].length))) return
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d{1,2})?$/.test(match[1])) return
  try { return parseAmount(match[1].replaceAll(',', '')) } catch { return }
}

function ordersIn(text: string) {
  return [...text.matchAll(/\border(?:\s+(?:ID|number|no\.?))?[\s:#-]+([a-z0-9](?:[a-z0-9_/-]|\.(?=[a-z0-9])){0,51})(?=[\s,;:|]|\.?(?:\s|$))/gi)].map(m => m[1])
}

function transferIn(text: string) {
  const refs = [...text.matchAll(/\b(?:ref(?:erence)?|utr|transaction id|txn id)[\s:#.]+([a-z0-9](?:[a-z0-9_/-]|\.(?=[a-z0-9])){1,63})(?=[\s,;:|]|\.?(?:\s|$))/gi)]
  if (refs.length !== 1 || !/\d/.test(refs[0][1])) return
  return refs[0][1]
}

function destinations(text: string) {
  const found: Destination[] = []
  if (/\b(?:card|visa|mastercard)\b/i.test(text)) found.push('Card')
  if (/\bUPI\b/i.test(text)) found.push('UPI')
  if (/\b(?:bank account|savings account|current account)\b/i.test(text)) found.push('Bank account')
  return found
}

export function suggest(lines: string[], page: number, order: string, destination: Destination): Reading {
  const suggestions: Suggestion[] = []
  const scope = new Set(lines.flatMap(ordersIn).map(s => s.toUpperCase()))
  // A channel beside a different amount must never decide this row's destination.
  const pageDestinations = lines.filter(line => !line.match(currency)).flatMap(destinations)
  const messages = new Set<string>()
  if (!lines.length) messages.add('No selectable text on this page. Use manual entry for scans.')
  for (const [i, excerpt] of lines.entries()) {
    if (excerpt.length > 280 || control.test(excerpt) || blocked.some(rule => rule.test(excerpt))) continue
    const promise = confirmed.test(excerpt)
    const credit = posted.test(excerpt)
    if (promise === credit) continue // Both cues or neither cue are ambiguous.
    const paise = moneyIn(excerpt)
    if (!paise) continue
    const channels = destinations(excerpt)
    if ((channels.length ? channels : pageDestinations).some(d => d !== destination)) {
      messages.add('Skipped a different or unclear refund destination. Check the original record.')
      continue
    }
    const local = ordersIn(excerpt)
    const stated = local[0] ?? (scope.size === 1 ? [...scope][0] : undefined)
    if (local.length > 1 || (!stated && scope.size > 1) || (stated && stated.toUpperCase() !== order.toUpperCase())) {
      messages.add('Skipped evidence with a different or unclear order ID.')
      continue
    }
    if (suggestions.length === MAX_SUGGESTIONS) {
      messages.add('Showing the first 12 suggestions. Enter other records manually.')
      break
    }
    suggestions.push({
      type: promise ? 'promise' : 'refund', page, line: i + 1, excerpt, paise,
      date: dateIn(excerpt), reference: promise ? undefined : transferIn(excerpt), order: stated,
    })
  }
  if (lines.length && !suggestions.length && !messages.size) {
    messages.add('No clear INR refund promise or posted credit found. Check the page or enter the record manually.')
  }
  return { lines, suggestions, message: [...messages].join(' ') }
}

// Preserve PDF reading order. Split at line endings, large horizontal jumps and
// column changes rather than joining unrelated amounts to nearby dates.
export async function readPage(sheet: PDFPageProxy, order: string, destination: Destination, signal: AbortSignal): Promise<Reading> {
  const viewport = sheet.getViewport({ scale: 1 })
  const bounds: (Bounds | undefined)[] = []
  let box: Bounds | undefined
  function extend(part: Part) {
    const [a,b,c,d,x,y] = part.transform
    if (b || c || a <= 0 || d <= 0 || !part.str.trim()) return
    const h = part.height
    const [x0,y0] = viewport.convertToViewportPoint(x, y - h * .25)
    const [x1,y1] = viewport.convertToViewportPoint(x + part.width, y + h)
    const left = Math.min(box?.left ?? 100, Math.max(0, Math.min(x0,x1) * 100 / viewport.width))
    const top = Math.min(box?.top ?? 100, Math.max(0, Math.min(y0,y1) * 100 / viewport.height))
    const right = Math.max(box ? box.left + box.width : 0, Math.min(100, Math.max(x0,x1) * 100 / viewport.width))
    const bottom = Math.max(box ? box.top + box.height : 0, Math.min(100, Math.max(y0,y1) * 100 / viewport.height))
    if (right > left && bottom > top) box = { left, top, width: right - left, height: bottom - top }
  }
  const reader = (sheet.streamTextContent({includeMarkedContent: false}) as
    ReadableStream<Awaited<ReturnType<PDFPageProxy['getTextContent']>>>).getReader()
  let items = 0, chars = 0, row = ''
  let previous: Part | undefined
  const lines: string[] = []
  function flush() {
    if (row.trim()) { lines.push(row.trim()); bounds.push(box) }
    box = undefined
    row = ''
    previous = undefined
  }
  const cancel = () => { void reader.cancel().catch(() => {}) }
  signal.addEventListener('abort', cancel, { once: true })
  try {
    while (true) {
      signal.throwIfAborted()
      const chunk = await reader.read()
      if (chunk.done) break
      for (const part of chunk.value.items) {
        if (++items > MAX_ITEMS || lines.length >= MAX_LINES ||
            ('str' in part && (chars += part.str.length) > MAX_CHARS)) {
          cancel()
          return {lines: [], suggestions: [], message: 'This page exceeds the text limit. Use manual entry.'}
        }
        if (!('str' in part)) continue
        const [a,b,c,d,x,y] = part.transform
        if (previous && part.str.trim()) {
          const size = Math.max(previous.height, part.height, 1)
          const gap = x - previous.transform[4] - previous.width
          if (b || c || a < 0 || d < 0 || Math.abs(y - previous.transform[5]) > size * 0.45 ||
              gap < -size || gap > size * 2) flush()
          else if (gap > size * 0.15 && !row.endsWith(' ') && !part.str.startsWith(' ')) row += ' '
        }
        extend(part)
        row += part.str
        if (part.str.trim()) previous = part
        if (part.hasEOL) flush()
      }
    }
    flush()
    signal.throwIfAborted()
    const reading = suggest(lines, sheet.pageNumber, order, destination)
    for (const s of reading.suggestions) s.bounds = bounds[s.line - 1]
    return reading
  } catch {
    signal.throwIfAborted()
    return {lines: [], suggestions: [], message: 'Text unavailable. Check the preview and use manual entry.'}
  } finally {
    signal.removeEventListener('abort', cancel)
    reader.releaseLock()
  }
}
