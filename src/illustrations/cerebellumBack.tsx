import { ArtSvg, INK, Label, Region, type ArtProps } from './Region'

export const CEREBELLUM_BACK_REGIONS = ['motor-strip-left', 'motor-strip-right', 'cerebellum-left', 'cerebellum-right', 'vermis', 'brainstem']

/** The brain from behind (their left on our left): both motor strips across the top, and below, the two halves of the cerebellum with the vermis between them, around the brainstem. */
export function CerebellumBackArt(art: ArtProps) {
  return (
    <ArtSvg viewBox="0 0 600 460" label="The brain from behind, with both motor strips and both halves of the cerebellum">
      <path d="M300 40 C 190 24, 110 80, 116 170 C 122 240, 210 262, 296 250 L 296 44 Z" fill="#f4efff" stroke={INK} strokeWidth="2" />
      <path d="M304 40 C 410 24, 490 80, 484 170 C 478 240, 390 262, 304 250 L 304 44 Z" fill="#f4efff" stroke={INK} strokeWidth="2" />
      <Region id="motor-strip-left" label="Left motor strip" art={art}>
        <path d="M150 104 C 190 64, 240 48, 290 50" fill="none" stroke="transparent" strokeWidth="34" />
        <path d="M150 104 C 190 64, 240 48, 290 50" fill="none" stroke="#c8b6ff" strokeWidth="16" strokeLinecap="round" />
      </Region>
      <Region id="motor-strip-right" label="Right motor strip" art={art}>
        <path d="M450 104 C 410 64, 360 48, 310 50" fill="none" stroke="transparent" strokeWidth="34" />
        <path d="M450 104 C 410 64, 360 48, 310 50" fill="none" stroke="#c8b6ff" strokeWidth="16" strokeLinecap="round" />
      </Region>
      <Region id="brainstem" label="Brainstem" art={art}>
        <rect x="274" y="250" width="52" height="150" rx="20" fill="#ffe1c7" stroke={INK} strokeWidth="2" />
      </Region>
      <Region id="cerebellum-left" label="Left half of the cerebellum" art={art}>
        <path d="M272 272 C 210 252, 130 262, 120 318 C 112 368, 190 392, 262 372 C 270 350, 272 300, 272 272 Z" fill="#f6d6ff" stroke={INK} strokeWidth="2" />
      </Region>
      <Region id="cerebellum-right" label="Right half of the cerebellum" art={art}>
        <path d="M328 272 C 390 252, 470 262, 480 318 C 488 368, 410 392, 338 372 C 330 350, 328 300, 328 272 Z" fill="#f6d6ff" stroke={INK} strokeWidth="2" />
      </Region>
      <Region id="vermis" label="Vermis (midline)" art={art}>
        <path d="M276 274 C 268 310, 270 350, 282 384 L 318 384 C 330 350, 332 310, 324 274 Z" fill="#c77dff" stroke={INK} strokeWidth="2" />
      </Region>
      <Label x={66} y={150} size={13}>their left</Label>
      <Label x={534} y={150} size={13}>their right</Label>
      <Label x={20} y={450} anchor="start" size={12}>seen from behind</Label>
      {art.labels && (
        <g>
          <Label x={300} y={24} size={13}>motor strips</Label>
          <Label x={120} y={420} size={13}>left half</Label>
          <Label x={480} y={420} size={13}>right half</Label>
          <Label x={216} y={438} anchor="end" size={13}>vermis</Label>
          <line x1="220" x2="290" y1="432" y2="376" stroke={INK} strokeWidth="1" />
          <Label x={384} y={438} anchor="start" size={13}>brainstem</Label>
          <line x1="380" x2="318" y1="432" y2="394" stroke={INK} strokeWidth="1" />
        </g>
      )}
    </ArtSvg>
  )
}
