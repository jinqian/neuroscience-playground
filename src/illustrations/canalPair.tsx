import { ArtSvg, INK, Label } from './Region'

function Spikes({ x, y, w, n }: { x: number; y: number; w: number; n: number }) {
  return (
    <g stroke={INK} strokeWidth="2">
      <line x1={x} x2={x + w} y1={y} y2={y} opacity=".3" />
      {Array.from({ length: n }, (_, i) => {
        const sx = x + ((i + 0.5) * w) / n
        return <line key={i} x1={sx} x2={sx} y1={y} y2={y - 16} />
      })}
    </g>
  )
}

/**
 * The two horizontal canals seen from above while the head turns to its left. The head faces up the
 * page, so its left is our left. The left canal fires faster, the right slower; the brain reads the difference.
 */
export function CanalPairArt() {
  return (
    <ArtSvg viewBox="0 0 600 340" label="Both horizontal canals seen from above while the head turns left">
      <defs>
        <marker id="cp-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#ff5fa8" />
        </marker>
      </defs>
      <ellipse cx="300" cy="150" rx="120" ry="104" fill="#ffe1c7" stroke={INK} strokeWidth="2" />
      <path d="M288 48 L300 30 L312 48 Z" fill="#f3b38c" stroke={INK} strokeWidth="1.5" />
      <path d="M380 40 Q300 0 220 40" fill="none" stroke="#ff5fa8" strokeWidth="4" markerEnd="url(#cp-arrow)" />
      <circle cx="214" cy="150" r="26" fill="none" stroke="#2f8f80" strokeWidth="9" />
      <circle cx="386" cy="150" r="26" fill="none" stroke="#2f8f80" strokeWidth="9" />
      <path d="M232 168 Q260 220 292 236" fill="none" stroke="#ff5fa8" strokeWidth="6" strokeLinecap="round" />
      <path d="M368 168 Q340 220 308 236" fill="none" stroke="#4cc9f0" strokeWidth="6" strokeLinecap="round" />
      <rect x="270" y="230" width="60" height="30" rx="10" fill="#d9ccff" stroke={INK} strokeWidth="2" />
      <Spikes x={30} y={300} w={160} n={14} />
      <Spikes x={410} y={300} w={160} n={3} />
      <Label x={300} y={90} size={13}>head turns left</Label>
      <Label x={130} y={110}>left canal</Label>
      <Label x={470} y={110}>right canal</Label>
      <Label x={110} y={326} size={13}>fires faster</Label>
      <Label x={490} y={326} size={13}>fires slower</Label>
      <Label x={300} y={286} size={13}>the brain reads the difference</Label>
    </ArtSvg>
  )
}
