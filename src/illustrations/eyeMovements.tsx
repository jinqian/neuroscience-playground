import { ArtSvg, INK, Label } from './Region'

/** A pair of eyes seen from the front, looking a little left or right (dx) or inwards (inward). */
function Eyes({ cx, cy, dx = 0, inward = 0 }: { cx: number; cy: number; dx?: number; inward?: number }) {
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={cx + s * 34} cy={cy} rx="26" ry="16" fill="#fff" stroke={INK} strokeWidth="2" />
          <circle cx={cx + s * 34 + dx - s * inward} cy={cy} r="9" fill={INK} />
        </g>
      ))}
    </g>
  )
}

/** Four kinds of eye movement, each in its own panel. */
export function EyeMovementsArt() {
  const pink = '#ff5fa8'
  return (
    <ArtSvg viewBox="0 0 600 420" label="Four kinds of eye movement">
      <defs>
        <marker id="em-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="context-stroke" />
        </marker>
      </defs>
      <line x1="300" y1="10" x2="300" y2="410" stroke={INK} opacity=".15" />
      <line x1="10" y1="210" x2="590" y2="210" stroke={INK} opacity=".15" />

      {/* saccade: a quick jump from one point to another */}
      <circle cx="60" cy="50" r="7" fill="#ffc93c" stroke={INK} />
      <circle cx="240" cy="50" r="7" fill="#ffc93c" stroke={INK} />
      <path d="M72 50 L226 50" stroke={pink} strokeWidth="4" strokeDasharray="2 8" strokeLinecap="round" markerEnd="url(#em-arrow)" />
      <Eyes cx={150} cy={110} dx={10} />
      <Label x={150} y={168}>saccade</Label>
      <Label x={150} y={190} size={12}>a quick jump</Label>

      {/* smooth pursuit: following a moving target */}
      <circle cx="530" cy="50" r="9" fill="#4cc9f0" stroke={INK} />
      <path d="M360 50 Q440 30 516 48" stroke={pink} strokeWidth="4" fill="none" markerEnd="url(#em-arrow)" />
      <Eyes cx={450} cy={110} dx={8} />
      <Label x={450} y={168}>smooth pursuit</Label>
      <Label x={450} y={190} size={12}>following a moving target</Label>

      {/* vergence: both eyes turn in for something near */}
      <circle cx="150" cy="250" r="7" fill="#ffc93c" stroke={INK} />
      <path d="M116 318 L146 260 M184 318 L154 260" stroke={pink} strokeWidth="3" fill="none" />
      <Eyes cx={150} cy={330} inward={10} />
      <Label x={150} y={380}>vergence</Label>
      <Label x={150} y={402} size={12}>both eyes turn in for something near</Label>

      {/* VOR: the head turns one way, the eyes the other */}
      <path d="M392 262 Q450 236 508 262" stroke="#2f8f80" strokeWidth="4" fill="none" markerEnd="url(#em-arrow)" />
      <path d="M508 300 Q450 280 392 300" stroke={pink} strokeWidth="4" fill="none" markerEnd="url(#em-arrow)" />
      <Eyes cx={450} cy={330} dx={-10} />
      <Label x={384} y={262} anchor="end" size={13}>head</Label>
      <Label x={384} y={302} anchor="end" size={13}>eyes</Label>
      <Label x={450} y={380}>vestibulo-ocular reflex</Label>
      <Label x={450} y={402} size={12}>the eyes undo the head's turn</Label>
    </ArtSvg>
  )
}
