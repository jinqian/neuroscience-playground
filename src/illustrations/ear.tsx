import { ArtSvg, INK, Label, Region, type ArtProps } from './Region'

export const EAR_REGIONS = ['pinna', 'ear-canal', 'eardrum', 'ossicles', 'cochlea', 'auditory-nerve']

/** Points along a spiral, for drawing the coiled cochlea. */
function spiral(cx: number, cy: number, r0: number, r1: number, turns: number): string {
  const pts: string[] = []
  const n = 120
  for (let i = 0; i <= n; i++) {
    const f = i / n
    const a = f * turns * 2 * Math.PI
    const r = r1 - (r1 - r0) * f
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`)
  }
  return `M${pts.join(' L')}`
}

/** A cut through the ear: outer ear on the left, middle ear, then the inner ear. */
export function EarAnatomyArt(art: ArtProps) {
  return (
    <ArtSvg viewBox="0 0 600 320" label="The outer, middle and inner ear in cross-section">
      <rect x={150} y={44} width={450} height={260} rx={18} fill="#efe6d8" />
      <rect x={268} y={104} width={84} height={112} rx={14} fill="#e3f2ff" stroke={INK} strokeWidth="1.5" />
      <path d="M298 214 L262 300" stroke={INK} strokeWidth="21" strokeLinecap="round" />
      <path d="M298 214 L262 300" stroke="#e3f2ff" strokeWidth="17" strokeLinecap="round" />
      <Region id="pinna" label="Pinna (outer ear)" art={art}>
        <path d="M104 64 Q24 76 36 160 Q44 236 104 262 Q84 206 92 160 Q84 110 104 64 Z" fill="#ffd2b0" stroke={INK} strokeWidth="2" />
      </Region>
      <Region id="ear-canal" label="Ear canal" art={art}>
        <path d="M96 140 L258 146 L258 174 L96 182 Z" fill="#fff3e6" stroke={INK} strokeWidth="2" />
      </Region>
      <Region id="eardrum" label="Eardrum" art={art}>
        <ellipse cx={262} cy={160} rx={6} ry={30} fill="#f3b6c4" stroke={INK} strokeWidth="2" />
      </Region>
      <Region id="ossicles" label="Ossicles" art={art}>
        <path d="M268 136 Q282 120 294 132 L286 166 Q276 170 270 160 Z" fill="#fff8ec" stroke={INK} strokeWidth="2" />
        <path d="M292 126 Q308 116 320 128 L314 146 Q302 150 296 140 Z" fill="#fff8ec" stroke={INK} strokeWidth="2" />
        <path d="M318 142 L344 142 L344 162 L318 162 L326 152 Z" fill="#fff8ec" stroke={INK} strokeWidth="2" />
      </Region>
      <Region id="cochlea" label="Cochlea" art={art}>
        <circle cx={430} cy={176} r={58} fill="#f9d4dc" stroke={INK} strokeWidth="2" />
        <path d={spiral(430, 176, 6, 52, 2.6)} fill="none" stroke="#c76b83" strokeWidth="5" strokeLinecap="round" />
      </Region>
      <Region id="auditory-nerve" label="Auditory nerve" art={art}>
        <path d="M452 150 Q520 110 592 92 L592 120 Q528 136 466 172 Z" fill="#f5d77a" stroke={INK} strokeWidth="2" />
      </Region>
      <path d="M346 152 L374 152" stroke={INK} strokeWidth="2" />
      {art.labels && (
        <g>
          <Label x={100} y={30}>outer ear</Label>
          <Label x={310} y={30}>middle ear</Label>
          <Label x={470} y={30}>inner ear</Label>
          <Label x={70} y={290}>pinna</Label>
          <Label x={176} y={130}>ear canal</Label>
          <Label x={262} y={212} anchor="end">eardrum</Label>
          <Label x={310} y={98}>ossicles</Label>
          <Label x={430} y={262}>cochlea</Label>
          <Label x={548} y={156}>auditory nerve</Label>
          <Label x={232} y={296} anchor="end">Eustachian tube</Label>
        </g>
      )}
    </ArtSvg>
  )
}
