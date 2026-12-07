import { ArtSvg, INK, Label } from './Region'

/** Bursts along a time line: `phase` 0 starts at once, 1 starts half a cycle later. */
function Bursts({ y, phase, fill }: { y: number; phase: number; fill: string }) {
  return (
    <g>
      <line x1="120" x2="560" y1={y} y2={y} stroke={INK} strokeWidth="1.5" opacity=".4" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={124 + i * 110 + phase * 55} y={y - 14} width={46} height={28} rx={8} fill={fill} stroke={INK} strokeWidth="1.5" />
      ))}
    </g>
  )
}

/** A central pattern generator: two half-centres that hold each other back, driven by a steady go signal. */
export function WalkingRhythmArt() {
  return (
    <ArtSvg viewBox="0 0 600 340" label="Two groups of spinal neurons that hold each other back, making an alternating walking rhythm">
      <defs>
        <marker id="wr-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
        </marker>
      </defs>
      <rect x="190" y="14" width="220" height="34" rx="10" fill="#d9ccff" stroke={INK} strokeWidth="1.5" />
      <Label x={300} y={36} size={13}>steady go signal</Label>
      <line x1="270" x2="200" y1="48" y2="92" stroke={INK} strokeWidth="2" markerEnd="url(#wr-arrow)" />
      <line x1="330" x2="400" y1="48" y2="92" stroke={INK} strokeWidth="2" markerEnd="url(#wr-arrow)" />
      <circle cx="180" cy="120" r="34" fill="#ff5fa8" stroke={INK} strokeWidth="2" />
      <circle cx="420" cy="120" r="34" fill="#4cc9f0" stroke={INK} strokeWidth="2" />
      <Label x={180} y={125} size={13}>left</Label>
      <Label x={420} y={125} size={13}>right</Label>
      <path d="M216 108 C 270 92, 330 92, 380 108" fill="none" stroke={INK} strokeWidth="2" />
      <line x1="372" x2="386" y1="100" y2="116" stroke={INK} strokeWidth="3" />
      <path d="M384 134 C 330 150, 270 150, 220 134" fill="none" stroke={INK} strokeWidth="2" />
      <line x1="214" x2="228" y1="126" y2="142" stroke={INK} strokeWidth="3" />
      <Label x={300} y={174} size={13}>each side holds the other back</Label>
      <Bursts y={226} phase={0} fill="#ff5fa8" />
      <Bursts y={276} phase={1} fill="#4cc9f0" />
      <Label x={108} y={231} anchor="end" size={13}>left leg</Label>
      <Label x={108} y={281} anchor="end" size={13}>right leg</Label>
      <Label x={560} y={322} anchor="end" size={13}>time</Label>
    </ArtSvg>
  )
}
