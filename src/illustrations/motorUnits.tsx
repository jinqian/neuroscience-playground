import { ArtSvg, INK, Label } from './Region'

/** One motor neuron in the spinal cord, its axon branching to `n` fibres. */
function Unit({ cx, r, n, fill }: { cx: number; r: number; n: number; fill: string }) {
  const top = 160
  const spread = 200
  return (
    <g>
      <circle cx={cx} cy={60} r={r} fill="#f5d77a" stroke={INK} strokeWidth="2" />
      <line x1={cx} x2={cx} y1={60 + r} y2={130} stroke="#f5d77a" strokeWidth={r / 3} strokeLinecap="round" />
      {Array.from({ length: n }, (_, i) => {
        const fx = cx - spread / 2 + ((i + 0.5) * spread) / n
        return (
          <g key={i}>
            <path d={`M${cx} 130 Q${fx} 140 ${fx} ${top}`} fill="none" stroke="#f5d77a" strokeWidth="2" />
            <rect x={fx - 5} y={top} width={10} height={100} rx={5} fill={fill} stroke={INK} strokeWidth="1.2" />
          </g>
        )
      })}
    </g>
  )
}

/** A small motor unit (a small neuron, a few slow fibres) beside a big one (a big neuron, many fast fibres). */
export function MotorUnitsArt() {
  return (
    <ArtSvg viewBox="0 0 600 340" label="A small motor unit with few fibres beside a big motor unit with many">
      <rect x={20} y={20} width={560} height={84} rx={16} fill="#fff8dc" stroke={INK} strokeWidth="1.5" strokeDasharray="5 4" />
      <Label x={36} y={40} anchor="start" size={13}>spinal cord</Label>
      <Unit cx={150} r={11} n={4} fill="#c2394f" />
      <Unit cx={440} r={22} n={14} fill="#f6dcd2" />
      <Label x={150} y={290}>small unit</Label>
      <Label x={150} y={312} size={13}>few slow fibres: weak, tireless</Label>
      <Label x={440} y={290}>big unit</Label>
      <Label x={440} y={312} size={13}>many fast fibres: strong, tires</Label>
      <Label x={300} y={336} size={13}>one motor unit = one motor neuron + all the fibres it drives</Label>
    </ArtSvg>
  )
}
