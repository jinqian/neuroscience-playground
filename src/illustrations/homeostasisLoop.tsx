import { ArtSvg, INK, Label, type ArtProps } from './Region'

/** The homeostasis loop: a target, a sensor reporting the real value, a comparison, and a correction that pushes the value back. */
export function HomeostasisLoopArt(art: ArtProps) {
  const arrow = (d: string) => <path d={d} fill="none" stroke={INK} strokeWidth="2.5" markerEnd="url(#hl-head)" />
  return (
    <ArtSvg viewBox="0 0 600 340" label="A loop that keeps a value near its target">
      <defs>
        <marker id="hl-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
        </marker>
      </defs>
      <rect x="30" y="40" width="170" height="56" rx="12" fill="#f5d77a" stroke={INK} strokeWidth="2" />
      <circle cx="300" cy="68" r="46" fill="#c8b6ff" stroke={INK} strokeWidth="2" />
      <rect x="200" y="250" width="200" height="56" rx="12" fill="#ffb3a7" stroke={INK} strokeWidth="2" />
      {arrow('M200 68 L250 68')}
      {arrow('M400 278 C 520 278, 520 80, 350 68')}
      {arrow('M290 116 L290 246')}
      {art.labels && (
        <g>
          <Label x={115} y={66} size={15}>target</Label>
          <Label x={115} y={86} size={13}>about 37 °C</Label>
          <Label x={300} y={73} size={15}>compare</Label>
          <Label x={300} y={284} size={15}>body temperature</Label>
          <Label x={500} y={170} anchor="start" size={13}>sensors</Label>
          <Label x={500} y={186} anchor="start" size={13}>report it</Label>
          <Label x={280} y={170} anchor="end" size={13}>correction:</Label>
          <Label x={280} y={186} anchor="end" size={13}>shiver or sweat</Label>
          <Label x={300} y={330} size={13}>the correction always pushes against the difference</Label>
        </g>
      )}
    </ArtSvg>
  )
}
