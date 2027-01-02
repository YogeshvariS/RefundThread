import { useMemo, useState } from 'react'
import { ArrowRight, Check, ChevronRight, FolderOpen, Plus, Search, ShieldCheck, ShoppingBag, SlidersHorizontal } from 'lucide-react'
import { describeCase, snapshotOf, type ManualCase } from './manual'
import { money, reviewCase } from './model'

function EmptyArt() {
  return <svg className="empty-art" viewBox="0 0 270 188" aria-hidden="true">
    <defs>
      <linearGradient id="file" x2="1" y2="1"><stop stopColor="#18496b"/><stop offset="1" stopColor="#102a45"/></linearGradient>
      <linearGradient id="fold" x2=".4" y2="1"><stop stopColor="#27b69e"/><stop offset="1" stopColor="#00796f"/></linearGradient>
    </defs>
    <ellipse cx="133" cy="169" rx="98" ry="9" fill="#d6eae8"/>
    <circle cx="137" cy="91" r="83" fill="#e6f6f2"/>
    <path d="M15 114C-9 72 85 55 140 43S261 31 248 59M19 119c24 14 196 6 236-49" fill="none" stroke="#68bbae" strokeWidth="1.5" strokeDasharray="5 5"/>
    <g transform="rotate(-6 140 105)">
      <path d="M53 55Q53 45 64 45H100L114 59H198Q207 59 207 68V151Q207 161 197 161H65Q53 161 53 150Z" fill="url(#file)"/>
      <g transform="rotate(12 134 90)">
        <rect x="93" y="21" width="96" height="119" rx="8" fill="white" stroke="#bdded9"/>
        <rect x="105" y="32" width="29" height="29" rx="8" fill="#ddf7ef"/>
        <text x="114" y="53" fontSize="20" fontWeight="700" fill="#007469">₹</text>
        <path d="M142 41H174M142 51H161M107 73H174M107 84H156" fill="none" stroke="#bdd3df" strokeWidth="5" strokeLinecap="round"/>
      </g>
      <path d="M53 149L69 92Q72 83 82 83H218Q226 83 223 95L208 153Q206 161 195 161H65Q50 161 53 149Z" fill="url(#fold)"/>
      <path d="M72 95L58 149M84 88H214" stroke="#65dfc6" strokeWidth="2" strokeLinecap="round"/>
      <path d="M109 129L119 118Q127 108 136 118T153 118L161 109" fill="none" stroke="#a3f3de" strokeWidth="5" strokeLinecap="round"/>
    </g>
    <circle cx="207" cy="141" r="24" fill="#fff" stroke="#d0ebe6" strokeWidth="3"/>
    <path d="M197 141L204 148L218 133" fill="none" stroke="#00796f" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M37 30V48M28 39H46M224 22V34M218 28H230" stroke="#2cae99" strokeWidth="3" strokeLinecap="round"/>
  </svg>
}

export function Dashboard({ rows, create, demo }: { rows: ManualCase[]; create: () => void; demo: () => void }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All statuses')
  const summaries = useMemo(() => rows.map(item => ({
    item, status: describeCase(item), result: reviewCase(snapshotOf(item)).totals,
  })), [rows])
  const shown = summaries.filter(({item, status}) => {
    return (filter === 'All statuses' || filter === status) &&
      [item.title, item.seller, item.order].some(s => s.toLowerCase().includes(query.trim().toLowerCase()))
  })
  return <>
    <div className="dashboard-title">
      <div><h1>My cases</h1><p>Track refunds and review the records behind each payment.</p></div>
      <button className="primary" onClick={create}><Plus/>New case</button>
    </div>
    {!rows.length ? <section className="card first-case">
      <EmptyArt/>
      <h2>Start with one order</h2>
      <p>Record what the seller promised, add the credits you received and see what’s left to clarify.</p>
      <div className="actions">
        <button className="primary" onClick={create}><Plus/>Create your first case</button>
        <button className="outline" onClick={demo}>Explore a demo<ArrowRight/></button>
      </div>
    </section> : <section className="card case-list">
      <div className="search-tools">
        <label><Search/><input type="search" placeholder="Search product, seller or order ID" aria-label="Search cases"
          value={query} onChange={e => setQuery(e.target.value)}/></label>
        <label><SlidersHorizontal/>
          <select aria-label="Filter by status" value={filter} onChange={e => setFilter(e.target.value)}>
            {['All statuses','Decision needed','Needs evidence','To review','Matched','No cash due','Closed'].map(f => <option key={f}>{f}</option>)}
          </select>
        </label>
      </div>
      <div className="list-labels"><span>Order</span><span>Status</span><span>Difference</span><span>Updated</span></div>
      {shown.map(({item, status, result}) => {
        return <a className="saved-row" key={item.id} href={'#case/' + item.id}>
          <div className="row-info">
            <span className="item-icon"><ShoppingBag/></span>
            <div><b>{item.title}</b><small>{item.seller} · #{item.order}</small></div>
          </div>
          <span className="state" data-state={status}>{status === 'Matched' && <Check/>}{status}</span>
          <b>{status === 'No cash due' ? '—' : result ? money(result.difference) + (result.difference < 0 ? ' extra' : '') : 'Unknown'}</b>
          <time>{new Date(item.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</time>
          <ChevronRight/>
        </a>
      })}
      {!shown.length && <div className="no-cases"><FolderOpen/>No matching cases
        <button className="text-button" onClick={() => { setQuery(''); setFilter('All statuses') }}>Clear filters</button>
      </div>}
    </section>}
    <footer><ShieldCheck/>Cases stay in this browser profile. Use fictional data for this prototype.</footer>
  </>
}
