import { ArtSvg, INK, Label, type ArtProps } from './Region'

const LOOP = '#ff5fa8'

/**
 * Why the cerebellum works on its own side, seen from behind (their left on our left): the right cerebellum talks to
 * the left thalamus and motor cortex (first crossing), whose command crosses back in the lower brainstem to the right arm.
 */
export function DoubleCrossingArt(art: ArtProps) {
  return (
    <ArtSvg viewBox="0 0 600 460" label="The right cerebellum works on the right arm, through two crossings">
      <path d="M300 40 C 200 22, 120 70, 130 130 C 140 182, 230 190, 300 176 C 370 190, 460 182, 470 130 C 480 70, 400 22, 300 40 Z"
        fill="#f4efff" stroke={INK} strokeWidth="2" />
      <line x1="300" x2="300" y1="40" y2="176" stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" />
      <path d="M176 76 C 200 54, 240 46, 270 48" fill="none" stroke="#c8b6ff" strokeWidth="14" strokeLinecap="round" />
      <ellipse cx="268" cy="140" rx="22" ry="14" fill="#9ad1ff" stroke={INK} strokeWidth="1.5" />
      <rect x="276" y="186" width="48" height="96" rx="18" fill="#ffe1c7" stroke={INK} strokeWidth="2" />
      <path d="M330 226 C 380 206, 450 210, 470 250 C 488 290, 430 316, 370 300 C 346 292, 332 270, 330 250 Z" fill="#f6d6ff" stroke={INK} strokeWidth="2" />
      <path d="M270 226 C 220 206, 150 210, 130 250 C 112 290, 170 316, 230 300 C 254 292, 268 270, 270 250 Z" fill="#f6d6ff" stroke={INK} strokeWidth="2" opacity=".5" />
      <rect x="284" y="282" width="32" height="120" rx="14" fill="#fff1b8" stroke={INK} strokeWidth="2" />
      <path d="M410 262 C 380 240, 340 210, 300 190 C 284 176, 276 162, 270 150" fill="none" stroke={LOOP} strokeWidth="4" strokeLinecap="round" />
      <path d="M262 132 C 250 110, 240 80, 234 56" fill="none" stroke={LOOP} strokeWidth="4" strokeLinecap="round" />
      <path d="M232 60 C 250 120, 280 180, 290 230 C 296 252, 306 262, 310 276 L 310 330 C 330 340, 380 344, 440 360" fill="none" stroke="#8b6fd6" strokeWidth="4" strokeLinecap="round" />
      <path d="M440 360 L 520 380" stroke="#f2c9a0" strokeWidth="18" strokeLinecap="round" />
      <circle cx="300" cy="196" r="7" fill={LOOP} stroke={INK} strokeWidth="1.5" />
      <circle cx="300" cy="262" r="7" fill="#8b6fd6" stroke={INK} strokeWidth="1.5" />
      <Label x={66} y={110} size={13}>their left</Label>
      <Label x={534} y={110} size={13}>their right</Label>
      <Label x={20} y={450} anchor="start" size={12}>seen from behind</Label>
      {art.labels && (
        <g>
          <Label x={160} y={40} anchor="end" size={13}>motor cortex</Label>
          <Label x={238} y={145} anchor="end" size={13}>thalamus</Label>
          <Label x={480} y={226} anchor="start" size={13}>right cerebellum</Label>
          <Label x={264} y={204} anchor="end" size={13}>1st crossing</Label>
          <Label x={250} y={350} anchor="end" size={13}>2nd crossing</Label>
          <line x1="254" x2="296" y1="344" y2="268" stroke={INK} strokeWidth="1" />
          <Label x={520} y={408} anchor="end" size={13}>right arm: same side</Label>
        </g>
      )}
    </ArtSvg>
  )
}
