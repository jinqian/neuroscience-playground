import { ArtSvg, INK, Label } from './Region'

/** A muscle fibre as a striped tube. */
function Fibre({ x, y, w, h, fill, stripe }: { x: number; y: number; w: number; h: number; fill: string; stripe: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} stroke={INK} strokeWidth="2" />
      {Array.from({ length: Math.floor(w / 14) - 1 }, (_, i) => (
        <line key={i} x1={x + 14 + i * 14} x2={x + 14 + i * 14} y1={y + 5} y2={y + h - 5} stroke={stripe} strokeWidth="2" />
      ))}
    </g>
  )
}

/** Force over a long hold: flat for slow fibres, high then falling for fast ones. */
function Hold({ x, d, stroke }: { x: number; d: string; stroke: string }) {
  return (
    <g transform={`translate(${x} 176)`}>
      <line x1="0" x2="0" y1="0" y2="70" stroke={INK} strokeWidth="1.5" />
      <line x1="0" x2="200" y1="70" y2="70" stroke={INK} strokeWidth="1.5" />
      <path d={d} fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
    </g>
  )
}

/** Slow (red) and fast (pale) muscle fibres side by side, with how their force holds up. */
export function FibreTypesArt() {
  return (
    <ArtSvg viewBox="0 0 600 330" label="A slow red fibre and a fast pale fibre, with how long each keeps its force">
      <Label x={150} y={30}>slow fibre</Label>
      <Label x={450} y={30}>fast fibre</Label>
      <Fibre x={60} y={56} w={180} h={34} fill="#c2394f" stripe="#8e2236" />
      <Fibre x={340} y={50} w={220} h={46} fill="#f6dcd2" stripe="#d9b3a6" />
      <Label x={150} y={120} size={13}>red: rich in myoglobin</Label>
      <Label x={150} y={140} size={13}>uses oxygen, tires slowly</Label>
      <Label x={450} y={120} size={13}>pale: strong and quick</Label>
      <Label x={450} y={140} size={13}>tires fast</Label>
      <Hold x={50} d="M4 26 L196 30" stroke="#c2394f" />
      <Hold x={350} d="M4 6 C 60 10, 110 40, 196 62" stroke="#d98b7a" />
      <Label x={150} y={270} size={13}>force over a long hold</Label>
      <Label x={450} y={270} size={13}>force over a long hold</Label>
      <Label x={150} y={310} size={13}>posture, long walks</Label>
      <Label x={450} y={310} size={13}>sprints, jumps</Label>
    </ArtSvg>
  )
}
