import { applies, description, kinds } from './settlement'
import { useState } from 'react'
import {
  ArrowDownLeft, ArrowUpRight, Box, Camera, Check, ChevronDown, ChevronRight, CircleCheck,
  Copy, Download, Equal, FileText, GitPullRequest, Landmark, MessageCircle, Minus, Package,
  ReceiptText, Split, Timer, Undo2, Paperclip,
} from 'lucide-react'
import {
  candidate, followUp, ids, isAdjusted, linkCredits, money, reviewCase, shortDate, sourceIndex, withCredit,
  type Entry, type Snapshot, type CaseId, type Source,
} from './model'

type View = { data: Snapshot; inspect: (sources: string[]) => void }
type Actions = View & {
  id: CaseId
  change: (data: Snapshot, message: string) => void
  preview: boolean
  setPreview: (value: boolean) => void
}

function Waves() {
  return <svg className="waves" viewBox="0 0 620 200" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({ length: 29 }, (_, i) =>
      <path key={i} d={`M-10 ${208 + i*3} C180 ${205-i*3} 150 ${36+i*5} 340 ${108+i*3} S545 ${117-i*8} 645 ${-35+i*6}`} />
    )}
  </svg>
}

export function Overview({ data, inspect }: View) {
  const { timeline, totals, issues } = reviewCase(data)
  const promises = timeline.filter(e => e.type === 'promise' && e.status === 'confirmed')
  const credits = timeline.filter(e => e.type === 'refund' && e.status === 'confirmed')
  const percent = totals && (totals.difference < 0 ? 101 :
    Math.min(totals.difference > 0 ? 99 : 100, Math.round(100 * totals.received / totals.promised)))
  function metric(label: string, value: number | undefined, entries: Entry[], link?: string) {
    const sources = ids(entries)
    const decision = data.split?.decision
    if (decision && entries.some(e => e.type === 'promise')) {
      sources.push(...data.split!.rows.filter(row => applies(decision.choices[row.id])).map(row => row.id))
    }
    return <div className="metric">
      <span>{label}</span>
      {value === undefined || !sources.length ? <strong className="unknown">Unknown</strong> :
        <button data-metric={label} onClick={() => inspect(sources)} aria-label={label + ' ' + money(value) + ' · View sources'}>
          <strong>{money(value)}</strong>
          <span><FileText/>{link || sources.join(' · ')} <ArrowUpRight/></span>
        </button>}
    </div>
  }
  return <section aria-label="Refund overview" className="summary">
    <Waves/>
    <div className="math">
      {metric(data.split ? 'Cash expected' : 'Promised', data.split ? data.split.cash : promises.length === 1 ? promises[0].paise : undefined, promises)}
      {data.split?.cash === 0 ? <span>Check store credit and deductions below.</span> : <>
      <span className="operator"><Minus/></span>
      {metric('Received', totals?.received, credits)}
      <span className="operator">{totals && totals.difference < 0 ? <ChevronRight/> : <Equal/>}</span>
      {metric(totals?.difference === 0 ? data.split ? 'Cash matched' : 'Settled' : totals && totals.difference < 0 ? 'Extra received' : 'To clarify',
        totals ? Math.abs(totals.difference) : undefined, [...promises, ...credits], 'View sources')}
      </>}
    </div>
    <div className="progress">
      {percent !== null ? <>
        <div className="ring">
          <svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="37"/>
            <circle cx="42" cy="42" r="37" pathLength="100" strokeDasharray={Math.min(percent, 100) + ' 100'}/></svg>
          <b>{percent > 100 ? '100+' : percent}%</b>
        </div>
        <span>of {data.split ? 'cash' : 'refund'}<br/>received</span>
      </> : <><Timer/><span>{data.split?.cash === 0 ? 'No cash due' : issues.length ? 'Review needed' : 'Missing proof'}</span></>}
    </div>
  </section>
}

const contexts = { E02: ['Order delivered', Package], E03: ['Issue reported', Camera], E04: ['Return requested', MessageCircle] } as const
const events = {
  purchase: ['Order placed', ReceiptText], refund: ['Credit posted', Landmark],
  promise: ['Refund promised', MessageCircle], initiated: ['Refund initiated', Timer],
} as const

export function Thread({ data, inspect, attachments }: View & { attachments?: Record<string, unknown> }) {
  const [filter, setFilter] = useState('all')
  const manual = data.sources.some(s => s.id === 'O1')
  const byId = sourceIndex(data)
  const multiple = manual && data.events.filter(e => e.type === 'promise').length > 1
  const deciding = multiple && !data.events.some(e => e.type === 'promise' && e.status === 'excluded')
  const rows: { source: Source; entry?: Entry }[] = data.events.map(entry =>
    ({ source: byId.get(entry.citations[0].sourceId)!, entry }))
  rows.push(...data.sources.filter(s => s.id in contexts).map(source => ({ source })))
  const terms = new Map(data.split?.rows.map(row => [row.id,row]))
  rows.push(...Array.from(terms.keys(), id => ({ source: byId.get(id)! })))
  rows.sort((a, b) => b.source.date.localeCompare(a.source.date))
  const visible = rows.filter(r => filter === 'all' ||
    (filter === 'refunds' ? terms.has(r.source.id) || r.entry?.type === 'refund' || r.entry?.type === 'promise' : r.entry?.status === 'pending'))
  return <section className="card thread">
    <div className="card-head"><h2><GitPullRequest/>Evidence thread</h2>
      <label className="filter">
        <select aria-label="Filter evidence" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All events</option><option value="refunds">Refunds</option>{!manual && <option value="pending">Pending</option>}
        </select><ChevronDown/>
      </label>
    </div>
    <ol>{visible.map(({ source, entry }) => {
      const term = terms.get(source.id)
      const [title, Icon] = term ? [kinds[term.type].label, Split] as const : entry ? events[entry.type] : contexts[source.id as keyof typeof contexts] || ['Record', Box]
      const sources = entry ? ids([entry]) : [source.id]
      return <li key={source.id}>
        <button className="event" onClick={() => inspect(sources)}>
          <time dateTime={source.date}>{shortDate(source.date)}{manual && <small>{source.date.slice(0,4)}</small>}</time>
          <span className={'event-icon ' + (entry?.type || '')}><Icon/></span>
          <span className="event-body"><b>{title}{sources.some(id => attachments?.[id]) &&
            <Paperclip className="attachment-mark" aria-label="File attached" aria-hidden="false"/>}</b>
            <small>{source.label} <span className="source-tag">{sources.join(' + ')}</span></small></span>
          <span className="event-value">{term && <>{money(term.paise)}
            <small className="term-tag">{description(term.type, data.split?.decision?.choices[term.id])}</small>
            {source.corrected && <small>Buyer correction</small>}
          </>}{entry && <>
            {money(entry.paise)}
            {multiple && entry.type === 'promise' && <small className={'decision-badge ' + (deciding ? 'undecided' : entry.status)}>
              {deciding ? 'Review' : entry.status === 'excluded' ? 'Alternative' : 'Selected'}
            </small>}
            {manual && sources.length > 1 && <small>Counted once</small>}
            {entry.status === 'pending' ? <small>Pending</small> : isAdjusted(data, entry) && <small>{manual ? 'Buyer correction' : 'Buyer edit'}</small>}
          </>}</span>
          <ChevronRight/>
        </button>
      </li>
    })}</ol>
    {!visible.length && <p className="empty">No matching events. Choose All events to see the full thread.</p>}
  </section>
}

export function NextAction({ id, data, change, inspect, preview, setPreview }: Actions) {
  const { timeline, issues, totals, missing } = reviewCase(data)
  const pending = timeline.find(e => e.status === 'pending')
  const duplicate = issues.find(i => i.code === 'possible-repeat')
  const pair = timeline.filter(e => duplicate?.eventIds.includes(e.id))
  const canLink = pair.length === 2 && pair[0].paise === pair[1].paise && pair[0].date === pair[1].date
  const incoming = id === 'E' && !data.sources.some(s => s.id === candidate.id)
  const adjusted = timeline.find(e => isAdjusted(data, e))
  if (pending) return <section className="card action">
    <h2><Timer/>Confirm your edit</h2>
    <p>The comparison is paused. Check the original source before confirming the updated amount.</p>
    <button className="primary" data-review-edit onClick={() => inspect(ids([pending]))}>Review edit <ArrowUpRight/></button>
  </section>
  if (duplicate) return <section className="card action">
    <h2><Split/>Possible duplicate</h2>
    <p>{ids(pair).join(' and ')} share reference {pair[0].reference}. {canLink
      ? 'Do they show the same credit?' : 'The amounts differ. Check both sources before linking.'}</p>
    <div className="actions"><button className="outline" onClick={() => inspect(ids(pair))}>Compare</button>
      {canLink && <button className="primary" onClick={() =>
        change(linkCredits(data, pair[0].id, pair[1].id), 'Counted once. Both sources retained.')}>Count once</button>}</div>
  </section>
  if (incoming) {
    const projected = preview && totals ? reviewCase(withCredit(data)).totals : null
    const describe = (difference: number) => money(difference) + (difference < 0 ? ' extra' : '')
    return <section className={'card action' + (projected ? ' preview' : '')}>
      <h2><ArrowDownLeft/>{projected ? 'What-if preview' : 'New credit to review'}</h2>
      {projected && totals ? <>
        <p>With the extra {money(candidate.original!)} credit, the difference would change from
          {' '}<b>{describe(totals.difference)}</b> to <b>{describe(projected.difference)}</b>.</p>
        <small className="tip">Preview only. Your saved case and message stay unchanged.</small>
      </> : <div className="incoming">
        <div><b>{money(candidate.original!)}</b> <span className="source-tag">E07</span></div>
        <small>{shortDate(candidate.date)} · Bank statement · POST-2</small>
      </div>}
      <div className="actions">
        {totals && <button className="outline" aria-pressed={preview} onClick={() => setPreview(!preview)}>
          {preview ? <><Undo2/>Discard</> : <><Split/>What if?</>}
        </button>}
        <button className="primary" onClick={() => { setPreview(false); inspect(['E07']) }}>Review credit <ArrowUpRight/></button>
      </div>
    </section>
  }
  return <section className="card action">
    <h2>{adjusted ? <><Timer/>Buyer adjustment</> : totals ? <><CircleCheck/>Review complete</> : <><Timer/>Missing proof</>}</h2>
    {adjusted ? <><p>This amount differs from its source. Restore the original amount to use the follow-up.</p>
      <button className="outline" onClick={() => inspect(ids([adjusted]))}>Check adjustment</button></> :
      <p>{totals ? totals.difference === 0 ? 'The confirmed credits match the promise.' :
        'All current credits have been reviewed. Check the message before sharing it.' :
        missing.includes('Payment confirmation') ? 'Payment confirmation is missing. An initiation alone cannot establish what arrived.' :
        'A confirmed refund promise is missing. Ask for written confirmation.'}</p>}
  </section>
}

export function Draft({ data, inspect, output, copied, order }: View & { output: (copy: boolean) => void; copied: boolean; order?: string }) {
  const draft = followUp(data, order)
  const corrected = order && (data.events.some(e => e.status === 'confirmed' && isAdjusted(data, e)) ||
    data.split?.rows.some(r => sourceIndex(data).get(r.id)?.corrected))
  return <section className="card draft">
    <h2><MessageCircle/>Follow-up message</h2>
    {order && <small>Based on your confirmed records. Check before sharing.</small>}
    {draft ? <>
      <p>{draft.split(/(\[[^\]]+\])/).map((part, i) => part.startsWith('[')
        ? <button className="cite" key={i} onClick={() => inspect(part.slice(1,-1).split(', '))}>{part}</button> : part)}</p>
      <div className="actions">
        <button className="text-button" onClick={() => output(true)}>{copied ? <><Check/>Copied</> : <><Copy/>Copy message</>}</button>
        <button className="icon-button" aria-label="Download message as text" title="Download text" onClick={() => output(false)}><Download/></button>
      </div>
    </> : <p>{corrected ? 'Sharing paused. A buyer correction differs from the PDF. Check the marked record and correct it or replace it with matching evidence.' :
      order ? 'Resolve the evidence checklist before copying or downloading a message.' :
      'Resolve pending decisions and check that amounts match the original records to prepare a message.'}</p>}
  </section>
}
