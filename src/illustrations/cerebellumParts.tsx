import { ArtSvg, INK, Label, type ArtProps } from './Region'

/** The cerebellum from behind and below: the midline vermis, the strips beside it, the large hemispheres and the small flocculonodular lobe. */
export function CerebellumPartsArt(art: ArtProps) {
  return (
    <ArtSvg viewBox="0 0 600 400" label="The parts of the cerebellum and what each one handles">
      <path d="M300 70 C 160 50, 70 110, 80 190 C 90 270, 200 300, 300 280 C 400 300, 510 270, 520 190 C 530 110, 440 50, 300 70 Z"
        fill="#f6d6ff" stroke={INK} strokeWidth="2" />
      <path d="M232 74 C 214 140, 214 220, 236 286 L 260 284 C 244 220, 244 140, 258 72 Z" fill="#e9b8ff" stroke={INK} strokeWidth="1.5" />
      <path d="M368 74 C 386 140, 386 220, 364 286 L 340 284 C 356 220, 356 140, 342 72 Z" fill="#e9b8ff" stroke={INK} strokeWidth="1.5" />
      <path d="M276 70 C 268 140, 268 220, 278 282 L 322 282 C 332 220, 332 140, 324 70 Z" fill="#c77dff" stroke={INK} strokeWidth="1.5" />
      {[110, 150, 190, 230].map((y) => (
        <path key={y} d={`M96 ${y} C 160 ${y - 14}, 220 ${y - 10}, 276 ${y}`} fill="none" stroke={INK} strokeWidth="1" opacity=".35" />
      ))}
      {[110, 150, 190, 230].map((y) => (
        <path key={`r${y}`} d={`M324 ${y} C 380 ${y - 10}, 440 ${y - 14}, 504 ${y}`} fill="none" stroke={INK} strokeWidth="1" opacity=".35" />
      ))}
      <ellipse cx="256" cy="312" rx="22" ry="14" fill="#ffd28a" stroke={INK} strokeWidth="1.5" />
      <ellipse cx="344" cy="312" rx="22" ry="14" fill="#ffd28a" stroke={INK} strokeWidth="1.5" />
      <ellipse cx="300" cy="306" rx="16" ry="12" fill="#ffd28a" stroke={INK} strokeWidth="1.5" />
      {art.labels && (
        <g>
          <Label x={300} y={28} size={14}>vermis (midline): trunk, posture, walking</Label>
          <line x1="300" x2="300" y1="34" y2="84" stroke={INK} strokeWidth="1" />
          <Label x={590} y={56} anchor="end" size={14}>beside it: arms and legs</Label>
          <line x1="470" x2="372" y1="62" y2="120" stroke={INK} strokeWidth="1" />
          <Label x={20} y={350} anchor="start" size={14}>hemispheres: planning and timing</Label>
          <Label x={20} y={368} anchor="start" size={14}>of skilled movement</Label>
          <line x1="110" x2="150" y1="336" y2="250" stroke={INK} strokeWidth="1" />
          <Label x={590} y={392} anchor="end" size={14}>flocculonodular lobe: balance and the eyes</Label>
          <line x1="430" x2="362" y1="378" y2="322" stroke={INK} strokeWidth="1" />
          <Label x={20} y={392} anchor="start" size={12}>seen from behind and below</Label>
        </g>
      )}
    </ArtSvg>
  )
}
