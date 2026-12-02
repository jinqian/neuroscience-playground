import { ArtSvg, INK, Label } from './Region'

const STEPS = ['outer ear', 'middle ear', 'cochlea', 'nerve', 'brain'] as const
const FILL = ['#fff3e6', '#e3f2ff', '#f9d4dc', '#fbe9a6', '#ece6fa']

function Chain({ y, blocked }: { y: number; blocked: [number, number] }) {
  return (
    <g>
      {STEPS.map((s, i) => (
        <g key={s}>
          <rect x={20 + i * 116} y={y} width={96} height={46} rx={12} fill={FILL[i]} stroke={INK} strokeWidth="2"
            opacity={i >= blocked[0] && i <= blocked[1] ? 1 : 0.85} />
          <Label x={68 + i * 116} y={y + 28} size={13}>{s}</Label>
          {i < STEPS.length - 1 && <path d={`M${118 + i * 116} ${y + 23} l16 0`} stroke={INK} strokeWidth="2" markerEnd="url(#loss-arrow)" />}
        </g>
      ))}
      <rect x={16 + blocked[0] * 116} y={y - 6} width={(blocked[1] - blocked[0]) * 116 + 104} height={58} rx={14}
        fill="none" stroke="#e8505b" strokeWidth="4" strokeDasharray="8 6" />
    </g>
  )
}

/** Two kinds of hearing loss: sound can't get in, or the cochlea or nerve fails. */
export function HearingLossArt() {
  return (
    <ArtSvg viewBox="0 0 600 240" label="Conductive loss blocks sound in the outer or middle ear; sensorineural loss is in the cochlea or the nerve">
      <defs>
        <marker id="loss-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0L10 5L0 10Z" fill={INK} />
        </marker>
      </defs>
      <Label x={20} y={30} anchor="start">conductive: sound can't get in</Label>
      <Chain y={44} blocked={[0, 1]} />
      <Label x={20} y={150} anchor="start">sensorineural: the cochlea or nerve fails</Label>
      <Chain y={164} blocked={[2, 3]} />
    </ArtSvg>
  )
}
