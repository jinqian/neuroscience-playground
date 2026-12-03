import { ArtSvg, INK, Label } from './Region'

const SLOW = '#2f8f80'
const QUICK = '#ff5fa8'

/**
 * Nystagmus that beats to the right: the eye position (up = left, down = right) drifts slowly up to the
 * left, then jumps quickly down to the right. It is named after the quick jump.
 */
export function NystagmusArt() {
  const X0 = 90
  const TOP = 90
  const BOTTOM = 220
  const w = 110
  const cycles = 4
  return (
    <ArtSvg viewBox="0 0 600 310" label="An eye-position trace showing nystagmus that beats to the right">
      <defs>
        <marker id="ny-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
        </marker>
      </defs>
      <line x1={X0 - 10} x2={X0 - 10} y1={TOP - 20} y2={BOTTOM + 20} stroke={INK} strokeWidth="2" />
      <line x1={X0 - 10} x2={560} y1={BOTTOM + 20} y2={BOTTOM + 20} stroke={INK} strokeWidth="2" markerEnd="url(#ny-arrow)" />
      {Array.from({ length: cycles }, (_, i) => {
        const x = X0 + i * w
        return (
          <g key={i} strokeLinecap="round">
            <line x1={x} y1={BOTTOM} x2={x + w - 10} y2={TOP} stroke={SLOW} strokeWidth="4" />
            <line x1={x + w - 10} y1={TOP} x2={x + w} y2={BOTTOM} stroke={QUICK} strokeWidth="5" />
          </g>
        )
      })}
      <line x1="330" x2="360" y1="30" y2="30" stroke={SLOW} strokeWidth="4" strokeLinecap="round" />
      <line x1="330" x2="360" y1="56" y2="56" stroke={QUICK} strokeWidth="5" strokeLinecap="round" />
      <Label x={370} y={35} anchor="start" size={13}>slow drift</Label>
      <Label x={370} y={61} anchor="start" size={13}>quick reset</Label>
      <Label x={X0 - 18} y={TOP + 5} anchor="end" size={13}>left</Label>
      <Label x={X0 - 18} y={BOTTOM + 5} anchor="end" size={13}>right</Label>
      <Label x={540} y={BOTTOM + 44} anchor="end" size={13}>time</Label>
      <Label x={300} y={298}>beats right: named after the quick phase</Label>
    </ArtSvg>
  )
}
