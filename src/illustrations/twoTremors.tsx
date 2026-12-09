import { ArtSvg, INK, Label, type ArtProps } from './Region'

/** Two tremors side by side: a basal ganglia tremor at rest that stills on reaching, and a cerebellar tremor that grows near a target. */
export function TwoTremorsArt(art: ArtProps) {
  const zig = Array.from({ length: 14 }, (_, i) => {
    const x = 340 + i * 16
    const amp = 2 + i * 1.4
    return `${x},${200 + (i % 2 ? -amp : amp)}`
  }).join(' ')
  return (
    <ArtSvg viewBox="0 0 600 340" label="A tremor at rest beside a tremor that grows near a target">
      <line x1="300" x2="300" y1="20" y2="300" stroke={INK} strokeWidth="1" opacity=".3" />
      <rect x="40" y="220" width="200" height="16" rx="8" fill="#e7e1d6" stroke={INK} strokeWidth="1.5" />
      <ellipse cx="110" cy="206" rx="34" ry="16" fill="#f2c9a0" stroke={INK} strokeWidth="2" />
      <path d="M68 182 l-8 -8 M76 176 l-6 -10 M150 182 l8 -8 M142 176 l6 -10" stroke="#ff5fa8" strokeWidth="3" strokeLinecap="round" />
      <path d="M150 140 C 180 110, 200 100, 230 96" fill="none" stroke="#9ff0b6" strokeWidth="3" strokeDasharray="6 5" />
      <circle cx="236" cy="96" r="12" fill="#f2c9a0" stroke={INK} strokeWidth="2" />
      <circle cx="560" cy="200" r="14" fill="none" stroke="#f5d77a" strokeWidth="3" strokeDasharray="4 3" />
      <circle cx="330" cy="200" r="10" fill="#f2c9a0" stroke={INK} strokeWidth="2" />
      <polyline points={zig} fill="none" stroke="#ff5fa8" strokeWidth="3" strokeLinejoin="round" />
      <Label x={150} y={40} size={15}>basal ganglia (Parkinson's)</Label>
      <Label x={450} y={40} size={15}>cerebellum</Label>
      {art.labels && (
        <g>
          <Label x={110} y={270} size={13}>shakes at rest</Label>
          <Label x={190} y={70} size={13}>stills on reaching</Label>
          <Label x={450} y={270} size={13}>shakes more near the target</Label>
          <Label x={560} y={170} size={13}>target</Label>
        </g>
      )}
    </ArtSvg>
  )
}
