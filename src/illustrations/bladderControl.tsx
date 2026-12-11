import { ArtSvg, INK, Label, type ArtProps } from './Region'

/** Bladder control: stretch signals rise; a centre in the pons coordinates emptying (bladder squeezes, sphincter relaxes); the cortex chooses when. */
export function BladderControlArt(art: ArtProps) {
  const arrow = (d: string, c = INK) => <path d={d} fill="none" stroke={c} strokeWidth="2.5" markerEnd="url(#bl-head)" />
  return (
    <ArtSvg viewBox="-70 0 670 470" label="How the brain controls the bladder">
      <defs>
        <marker id="bl-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
        </marker>
      </defs>
      <rect x="200" y="20" width="200" height="48" rx="12" fill="#c8b6ff" stroke={INK} strokeWidth="2" />
      <rect x="220" y="110" width="160" height="44" rx="12" fill="#ffe1c7" stroke={INK} strokeWidth="2" />
      <rect x="284" y="154" width="32" height="170" rx="14" fill="#f4efff" stroke={INK} strokeWidth="2" />
      <path d="M240 330 C 200 340, 200 420, 300 424 C 400 420, 400 340, 360 330 C 330 322, 270 322, 240 330 Z" fill="#ffd28a" stroke={INK} strokeWidth="2.5" />
      <rect x="286" y="424" width="28" height="20" rx="6" fill="#e5484d" stroke={INK} strokeWidth="2" />
      {arrow('M300 68 L300 106')}
      {arrow('M290 324 C 250 300, 230 240, 230 160', '#1f8a5b')}
      {arrow('M316 250 C 360 280, 360 320, 340 338')}
      {art.labels && (
        <g>
          <Label x={300} y={50} size={14}>cortex: chooses when</Label>
          <Label x={300} y={138} size={13}>pons centre</Label>
          <Label x={420} y={130} anchor="start" size={12}>coordinates emptying</Label>
          <Label x={335} y={240} anchor="start" size={12}>spinal cord</Label>
          <Label x={150} y={230} anchor="end" size={12}>stretch:</Label>
          <Label x={150} y={246} anchor="end" size={12}>the bladder is full</Label>
          <Label x={210} y={386} anchor="end" size={13}>bladder muscle squeezes</Label>
          <Label x={330} y={460} anchor="start" size={12}>sphincter relaxes</Label>
        </g>
      )}
    </ArtSvg>
  )
}
