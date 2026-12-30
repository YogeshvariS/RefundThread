import { BookOpen, ChevronDown, FolderOpen, Layers, ShieldCheck } from 'lucide-react'

export function Navigation({ manual, home, demos, guide }: {
  manual?: boolean
  home: () => void
  demos: () => void
  guide: () => void
}) {
  return <header><div className="wrap bar">
    <div className="brand"><img src="/mark.svg" width="36" height="36" alt=""/>Refund<span>Thread</span></div>
    <nav aria-label="Workspace">
      <button aria-current={manual ? 'page' : undefined} onClick={home}><FolderOpen/>My cases</button>
      <button aria-current={!manual ? 'page' : undefined} onClick={demos}><Layers/>Demo cases<ChevronDown/></button>
    </nav>
    <div className="privacy"><ShieldCheck/>Local only</div>
    <button className="guide" aria-label="Quick guide" onClick={guide}><BookOpen/><span>Quick guide</span></button>
  </div></header>
}
