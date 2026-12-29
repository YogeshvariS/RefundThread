import { Keyboard, LampDesk } from 'lucide-react'
import type { CaseId } from './model'

function Bud({ transform }: { transform: string }) {
  return <g transform={transform}>
    <rect x="-4.5" y="-2" rx="4.5" width="9" height="28" fill="url(#stem)"/>
    <ellipse cy="1" rx="10" ry="11" fill="url(#bud)"/>
    <ellipse cx="-5" cy="0" rx="5.7" ry="7" fill="#172538" stroke="#8695a0" strokeWidth=".7"/>
    <ellipse cx="-6" cy="0" rx="3" ry="4.5" fill="#090f19"/>
    <path d="M4 -6 Q7 -4 7 0" stroke="#effffd" strokeWidth="1.4" fill="none" strokeLinecap="round"/>
    <path d="M-2 22H2" stroke="#39dcc2" strokeLinecap="round" strokeWidth="1.3"/>
  </g>
}

export function Product({ id }: { id: CaseId }) {
  return <div className="product" aria-hidden="true">
    {id === 'C' ? <LampDesk/> : id === 'B' ? <Keyboard/> :
      <svg viewBox="0 0 70 70">
        <defs>
          <linearGradient id="stem"><stop stopColor="#0c1824"/><stop offset=".55" stopColor="#304657"/><stop offset="1" stopColor="#0c151e"/></linearGradient>
          <radialGradient id="bud" cx=".65" cy=".2" r=".8"><stop stopColor="#647689"/><stop offset=".65" stopColor="#223347"/><stop offset="1" stopColor="#101d2c"/></radialGradient>
        </defs>
        <Bud transform="translate(20 25) rotate(-22)"/>
        <Bud transform="translate(49 21) rotate(26) scale(-1 1)"/>
      </svg>}
  </div>
}
