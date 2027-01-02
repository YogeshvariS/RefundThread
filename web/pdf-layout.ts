import type { Bounds } from './pdf-text'

type Cell = { line: number; text: string; box: Bounds }
type Candidate = { line: number; text: string; excerpt: string; bounds?: Bounds; layout?: 'Table row' | 'Wrapped text' }

function joined(cells: Cell[], money: Cell, text: string, layout: Candidate['layout']): Candidate {
  const left = Math.min(...cells.map(c => c.box.left))
  const top = Math.min(...cells.map(c => c.box.top))
  const width = Math.max(...cells.map(c => c.box.left + c.box.width)) - left
  const height = Math.max(...cells.map(c => c.box.top + c.box.height)) - top
  return { line: money.line, text, excerpt: cells.map(c => c.text).join(' | '),
    layout, bounds: { left, top, width, height } }
}

const headers = [
  ['date', /^(?:posting |transaction )?date$/i],
  ['description', /^(?:description|details|particulars|narration|type)$/i],
  ['amount', /^amount(?:\s*(?:\(INR\)|INR|₹))?$/i],
  ['credit', /^credit(?:\s*(?:\(INR\)|INR|₹))?$/i],
  ['debit', /^debit(?:\s*(?:\(INR\)|INR|₹))?$/i],
  ['balance', /^(?:closing )?balance(?:\s*(?:\(INR\)|INR|₹))?$/i],
  ['balanceRef', /^balance (?:ref|reference|rrn|utr)$/i],
  ['reference', /^(?:reference|ref|utr|rrn|transaction id|txn id)$/i],
  ['status', /^status$/i],
] as const

function headings(row: Cell[]) {
  if (row.length < 3 || row.length > headers.length) return
  const columns = row.map(cell => headers.find(([, rule]) => rule.test(cell.text))?.[0])
  if (columns.includes(undefined) || new Set(columns).size !== columns.length ||
      columns.includes('amount') === columns.includes('credit') ||
      (columns.includes('balanceRef') && (columns.includes('balance') || columns.includes('reference'))) ||
      (columns.includes('debit') && !columns.includes('credit')) ||
      !columns.includes('description') || !columns.includes('date')) return
  return { row, columns }
}

function tableRow(row: Cell[], table: NonNullable<ReturnType<typeof headings>>) {
  const { columns, row: header } = table
  const credit = columns.includes('credit')
  const index = columns.indexOf(credit ? 'credit' : 'amount')
  const debit = columns.indexOf('debit')
  const balance = columns.indexOf('balance')
  // PDF.js may place a right-aligned balance beside a left-aligned reference
  // in one text run. Split only when the header and the value agree.
  const pair = columns.indexOf('balanceRef')
  const ref = pair >= 0 && /^(?:₹|INR)?\s*[-−]?[\d,.]+\s+([a-z0-9._/-]+)$/i.exec(row[pair].text)
  if (pair >= 0 && !ref) return
  // Keep the untouched cells in the excerpt. Never parse the balance as a payment.
  if (debit >= 0 && !/^(?:[-–—]|0(?:\.00?)?)$/.test(row[debit].text)) return
  if (balance >= 0 && !/^(?:₹|INR)?\s*[-−]?[\d,.]+$/i.test(row[balance].text)) return
  if (credit && !/\b(?:refund|credited|credit)\b/i.test(row[columns.indexOf('description')].text)) return
  const amount = row[index]
  const unit = /INR|₹/i.test(header[index].text)
  const bare = /^[\d,.]+$/.test(amount.text)
  if (bare && !unit || !/^(?:₹|INR|Rs\.?)?\s*\d[\d,.]*$/i.test(amount.text)) return
  const cells = row.map((cell, i) => {
    if (i === pair && ref) return 'Ref ' + ref[1]
    if (i === debit || i === balance) return ''
    if (i === index && bare) return 'INR ' + cell.text
    if (columns[i] === 'reference') return 'Ref ' + cell.text
    return cell.text
  })
  const status = columns.indexOf('status')
  if (status >= 0 && !/^(?:posted|credited|confirmed|approved|issued|deducted|charged)$/i.test(cells[status])) return
  if (credit && status >= 0 && !/^(?:posted|credited)$/i.test(cells[status])) return
  return joined(row, amount, cells.filter(Boolean).join(' | '), 'Table row')
}

const cue = /^(?:(?:we )?(?:confirm(?:ed)?|approved) (?:a )?refund|refund (?:confirmed|approved|posted|received)|credit posted|amount credited|store credit issued|voucher issued|(?:return |restocking )?fee charged|deduction)[: ]*$/i
const adjacent = (a: Cell, b: Cell) => Math.abs(a.box.left - b.box.left) <= 1.5 &&
  b.box.top - a.box.top <= 1.65 * Math.max(a.box.height, b.box.height)

// A continuation can qualify the preceding line. Never detach an adverse
// status and turn the remaining words into a positive payment suggestion.
const adverse = /^(?:status\s*[:–-]?\s*)?(?:pending|on hold|unposted|not\b|failed|void|reversed|declined|rejected|cancelled|canceled|in progress|processing|initiated|awaiting|provisional|subject to|disputed|chargeback)\b/i

// Reconstruct only aligned records. Anchor each citation to the original amount
// line so re-reading a page never creates a second ID for that same line.
export function candidates(lines: string[], bounds: (Bounds | undefined)[]) {
  const out: Candidate[] = []
  const rows: Cell[][] = []
  for (const [i, text] of lines.entries()) {
    const box = bounds[i]
    if (!box) { out.push({ text, excerpt: text, line: i + 1 }); continue }
    const cell = { line: i + 1, text, box }
    const row = rows.at(-1)
    if (row && Math.abs(row[0].box.top - box.top) <= .4 * Math.min(box.height, row[0].box.height)) row.push(cell)
    else rows.push([cell])
  }
  let table: ReturnType<typeof headings>
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i].sort((a,b) => a.box.left - b.box.left)
    const first = row[0]
    const header = headings(row)
    if (header) { table = header; continue }
    if (table && row.length > 1 && first.box.top > rows[i-1][0].box.top &&
        first.box.top - rows[i-1][0].box.top <= 3 * first.box.height) {
      const header = table.row
      if (row.length === header.length && row.every(({box},j) => {
        const h = header[j].box
        return Math.abs(box.left - h.left) <= 2 || Math.abs(box.left + box.width - h.left - h.width) <= 2
      })) {
        const entry = tableRow(row, table)
        if (entry) out.push(entry)
      }
      continue
    }
    table = undefined
    const next = rows[i+1]
    if (row.length > 1 && row.some(c => adverse.test(c.text))) continue
    if (row.length === 1 && next?.length === 1 && adjacent(first,next[0]) && adverse.test(next[0].text)) continue
    if (row.length === 1 && next?.length === 1 && adjacent(first,next[0]) &&
        next[0].line === first.line + 1 && cue.test(first.text) && /^(?:₹|INR|Rs\.?)\s*\d/i.test(next[0].text)) {
      const parts = [first,next[0]]
      i++
      const ref = rows[i+1]
      if (ref?.length === 1 && adjacent(next[0], ref[0]) && ref[0].line === next[0].line + 1 &&
          /^(?:ref(?:erence)?|utr|rrn|txn id|transaction id)\b/i.test(ref[0].text)) parts.push(rows[++i][0])
      const after = rows[i+1]
      if (after?.length === 1 && adjacent(parts.at(-1)!,after[0]) && adverse.test(after[0].text)) continue
      out.push(joined(parts, next[0], parts.map(p => p.text).join(' '), 'Wrapped text'))
      continue
    }
    for (const c of row) out.push({ text: c.text, excerpt: c.text, line: c.line, bounds: c.box })
  }
  return out.sort((a,b) => a.line - b.line)
}
