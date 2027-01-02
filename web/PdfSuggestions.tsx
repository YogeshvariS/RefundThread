import { ArrowRight, FileSearch, FileText } from 'lucide-react'
import { kinds } from './settlement'
import { money } from './model'
import { pdfCorrection, type ManualCase, type Proof } from './manual'
import type { Reading } from './pdf-text'

export type PdfSource = NonNullable<Proof['pdf']>

export function excerptLocation(pdf: PdfSource) {
  return 'Page ' + pdf.page + ' · Text line ' + pdf.line + (pdf.layout ? ' · ' + pdf.layout : '')
}

export function Excerpt({ pdf, proof }: { pdf: PdfSource; proof?: Proof }) {
  const changed = proof && pdfCorrection(proof)
  return <div className="excerpt">
    <b><FileText/>{excerptLocation(pdf)}</b>
    <blockquote>{pdf.excerpt}</blockquote>
    {proof && !pdf.date && <small>Date supplied by buyer</small>}
    {proof?.type === 'refund' && !pdf.reference && <small>Reference supplied by buyer</small>}
    {changed && <small className="correction">Buyer correction · The PDF suggestion differs. Review the original before sharing.</small>}
  </div>
}

type Props = {
  reading: Reading
  documentId: string
  item: ManualCase
  activeLine?: number
  locate: (source: PdfSource) => void
  choose: (source: PdfSource) => void
}

export function Suggestions({ reading, documentId, item, choose, activeLine, locate }: Props) {
  const { lines, suggestions, message } = reading
  const used = new Map(item.records.filter(p => p.pdf?.documentId === documentId)
    .map(p => [p.pdf!.page + '/' + p.pdf!.line, p.id]))
  return <section className="pdf-suggestions" aria-label="PDF suggestions">
    <h3><FileSearch/>Page suggestions <span>{suggestions.length}</span></h3>
    {suggestions.length > 0 && <p>Choose one record to check. Nothing is saved until you confirm it.</p>}
    {message && <p role="status">{message}</p>}
    {suggestions.map(s => {
      const saved = used.get(s.page + '/' + s.line)
      const {label, name} = kinds[s.type]
      return <div className="suggestion" key={s.line} data-current={activeLine === s.line}>
        <div><b>{label}</b><strong>{money(s.paise)}</strong></div>
        {s.bounds ? <button className="line-link" aria-pressed={activeLine === s.line}
          onClick={() => locate({ ...s, documentId })}><FileText/>Page {s.page} · Show line {s.line}</button> :
          <small>Page {s.page} · Text line {s.line}</small>}
        {s.layout && <small>{s.layout} · Check all fields against the page</small>}
        <blockquote>{s.excerpt}</blockquote>
        <div className="pdf-fields">
          <span>{s.date || 'Date needed'}</span>
          {s.type === 'refund' && <span>{s.reference || 'Reference needed'}</span>}
          <span>{s.order ? 'Order ' + s.order : 'Check order'}</span>
        </div>
        {saved ? <b className="saved-pdf">Already saved as {saved}</b> :
          <button className="outline" onClick={() => choose({ ...s, documentId })}>
            Check {name}<ArrowRight/>
          </button>}
      </div>
    })}
    {lines.length > 0 && <details>
      <summary>Extracted page text ({lines.length} lines)</summary>
      <ol tabIndex={0}>{lines.map((text, i) => <li key={i}>{text}</li>)}</ol>
    </details>}
  </section>
}
