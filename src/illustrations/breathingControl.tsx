import { ArtSvg, INK, Label, type ArtProps } from './Region'

/** Breathing control: rhythm cells in the brainstem; carbon dioxide sensors near the brainstem; oxygen sensors in the neck arteries; nerves to the diaphragm. */
export function BreathingControlArt(art: ArtProps) {
  const arrow = (d: string) => <path d={d} fill="none" stroke={INK} strokeWidth="2.5" markerEnd="url(#br-head)" />
  return (
    <ArtSvg viewBox="-80 0 700 490" label="How the brainstem controls breathing">
      <defs>
        <marker id="br-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
        </marker>
      </defs>
      <path d="M140 30 C 60 40, 50 140, 120 170 L 260 170 C 320 150, 320 40, 220 26 Z" fill="#f4efff" stroke={INK} strokeWidth="2" />
      <rect x="196" y="150" width="44" height="90" rx="16" fill="#ffe1c7" stroke={INK} strokeWidth="2" />
      {[[210, 186], [226, 204], [212, 220]].map(([x, yy]) => <circle key={yy} cx={x} cy={yy} r="5" fill={INK} />)}
      <circle cx="252" cy="232" r="9" fill="#c8b6ff" stroke={INK} strokeWidth="2" />
      <path d="M190 260 L170 330" stroke="#e5484d" strokeWidth="6" strokeLinecap="round" />
      <circle cx="178" cy="300" r="9" fill="#9ff0b6" stroke={INK} strokeWidth="2" />
      <ellipse cx="160" cy="400" rx="52" ry="62" fill="#ffd6e0" stroke={INK} strokeWidth="2" />
      <ellipse cx="290" cy="400" rx="52" ry="62" fill="#ffd6e0" stroke={INK} strokeWidth="2" />
      <path d="M100 460 C 160 426, 290 426, 350 460" fill="none" stroke="#b5835a" strokeWidth="7" strokeLinecap="round" />
      {arrow('M232 240 C 320 300, 380 400, 336 448')}
      {arrow('M150 70 C 170 100, 190 120, 206 148')}
      {art.labels && (
        <g>
          <Label x={100} y={60} anchor="start" size={13}>cortex</Label>
          <Label x={-60} y={200} anchor="start" size={12}>you can hold your</Label>
          <Label x={-60} y={215} anchor="start" size={12}>breath, for a while</Label>
          <Label x={340} y={180} anchor="start" size={13}>brainstem (medulla and pons):</Label>
          <Label x={340} y={196} anchor="start" size={13}>sets the rhythm</Label>
          <Label x={340} y={232} anchor="start" size={13}>carbon dioxide sensors</Label>
          <Label x={340} y={248} anchor="start" size={12}>(the main drive)</Label>
          <Label x={160} y={290} anchor="end" size={13}>oxygen sensors</Label>
          <Label x={160} y={306} anchor="end" size={12}>in the neck arteries</Label>
          <Label x={380} y={360} anchor="start" size={13}>nerves to the diaphragm</Label>
          <Label x={225} y={482} size={13}>diaphragm</Label>
        </g>
      )}
    </ArtSvg>
  )
}
