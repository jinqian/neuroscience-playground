import { ArtSvg, INK, Label } from './Region'

/** Spike marks along a line: more marks means faster firing. */
function Spikes({ x, y, w, n }: { x: number; y: number; w: number; n: number }) {
  return (
    <g stroke={INK} strokeWidth="2">
      <line x1={x} x2={x + w} y1={y} y2={y} opacity=".3" />
      {Array.from({ length: n }, (_, i) => {
        const sx = x + ((i + 0.5) * w) / n
        return <line key={i} x1={sx} x2={sx} y1={y} y2={y - 18} />
      })}
    </g>
  )
}

/** A hair cell: a body with a staircase of hairs, the tallest on the right. `bend` tilts the bundle (degrees). */
function Cell({ cx, bend }: { cx: number; bend: number }) {
  const heights = [26, 34, 42, 50, 60]
  return (
    <g>
      <rect x={cx - 34} y={110} width={68} height={86} rx={22} fill="#ffe1c7" stroke={INK} strokeWidth="2" />
      <circle cx={cx} cy={164} r={12} fill="#f3b38c" stroke={INK} strokeWidth="1.5" />
      <path d={`M${cx} 196 L${cx} 226`} stroke="#f5d77a" strokeWidth="7" strokeLinecap="round" />
      <g transform={`rotate(${bend} ${cx} 112)`}>
        {heights.map((h, i) => (
          <line key={i} x1={cx - 20 + i * 10} x2={cx - 20 + i * 10} y1={112} y2={112 - h} stroke={i === heights.length - 1 ? '#8b6fd6' : INK}
            strokeWidth={i === heights.length - 1 ? 4 : 3} strokeLinecap="round" />
        ))}
      </g>
    </g>
  )
}

/** One hair cell three times: bent towards its tallest hair, at rest, and bent away; with its firing below. */
export function HairCellArt() {
  return (
    <ArtSvg viewBox="0 0 600 320" label="One hair cell at rest and bent each way, with its firing rate">
      <Cell cx={100} bend={22} />
      <Cell cx={300} bend={0} />
      <Cell cx={500} bend={-22} />
      <path d="M70 34 Q100 20 130 34" fill="none" stroke="#ff5fa8" strokeWidth="3" markerEnd="url(#hc-arrow)" />
      <path d="M530 34 Q500 20 470 34" fill="none" stroke="#ff5fa8" strokeWidth="3" markerEnd="url(#hc-arrow)" />
      <defs>
        <marker id="hc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#ff5fa8" />
        </marker>
      </defs>
      <Spikes x={40} y={262} w={120} n={14} />
      <Spikes x={240} y={262} w={120} n={7} />
      <Spikes x={440} y={262} w={120} n={2} />
      <Label x={100} y={290}>faster</Label>
      <Label x={300} y={290}>steady</Label>
      <Label x={500} y={290}>slower</Label>
      <Label x={100} y={312} size={13}>bent towards the tallest hair</Label>
      <Label x={300} y={312} size={13}>at rest</Label>
      <Label x={500} y={312} size={13}>bent away from it</Label>
    </ArtSvg>
  )
}
