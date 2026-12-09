import { ArtSvg, INK, Label, type ArtProps } from './Region'

const BASE = [20, 46, 74, 100, 128, 154, 182, 210, 236, 264, 290, 318, 346, 372, 400]

/** A dopamine cell's firing in three situations: a burst when things go better than expected, no change when as expected, a pause when worse. */
export function DopamineSignalArt(art: ArtProps) {
  const rows: { y: number; text: string; spikes: number[] }[] = [
    { y: 70, text: 'better than expected', spikes: [...BASE.filter((x) => x < 200), 206, 212, 218, 224, 230, 236, 242, ...BASE.filter((x) => x > 250)] },
    { y: 170, text: 'as expected', spikes: BASE },
    { y: 270, text: 'worse than expected', spikes: BASE.filter((x) => x < 200 || x > 290) },
  ]
  return (
    <ArtSvg viewBox="0 0 600 330" label="A dopamine cell fires more when things go better than expected, the same when as expected, and less when worse">
      {rows.map((r) => (
        <g key={r.text} transform="translate(170 0)">
          <line x1="0" x2="420" y1={r.y} y2={r.y} stroke={INK} strokeWidth="1" opacity=".4" />
          {r.spikes.map((x, i) => <line key={i} x1={x} x2={x} y1={r.y} y2={r.y - 30} stroke="#c77dff" strokeWidth="3" strokeLinecap="round" />)}
        </g>
      ))}
      <line x1="370" x2="370" y1="20" y2="290" stroke="#f5a623" strokeWidth="2" strokeDasharray="5 4" />
      {rows.map((r) => <Label key={r.text} x={160} y={r.y - 8} anchor="end" size={14}>{r.text}</Label>)}
      {art.labels && (
        <g>
          <Label x={370} y={312} size={13}>the outcome arrives</Label>
          <Label x={396} y={28} anchor="start" size={13}>burst</Label>
          <Label x={416} y={262} size={13}>pause</Label>
        </g>
      )}
    </ArtSvg>
  )
}
