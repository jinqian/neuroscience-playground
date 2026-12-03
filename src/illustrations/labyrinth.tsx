import { ArtSvg, INK, Label, Region, type ArtProps } from './Region'

export const LABYRINTH_REGIONS = ['anterior-canal', 'posterior-canal', 'horizontal-canal', 'utricle', 'saccule', 'cochlea', 'vestibular-nerve']

const CANAL = '#7fd3c4'
/** The cochlea's coil: about two and a half turns, winding in towards the centre. */
const SPIRAL = Array.from({ length: 91 }, (_, i) => {
  const a = (i / 90) * 5 * Math.PI
  const r = 40 - (i / 90) * 34
  return `${(444 + r * Math.cos(a)).toFixed(1)},${(300 + r * Math.sin(a)).toFixed(1)}`
}).join(' ')
const CANAL_EDGE = '#2f8f80'

/** A canal drawn as a tube, with a wide invisible stroke so a finger can tap it. */
function Canal({ d, ampulla }: { d: string; ampulla: [number, number] }) {
  return (
    <>
      <path d={d} fill="none" stroke="transparent" strokeWidth="30" />
      <path d={d} fill="none" stroke={CANAL_EDGE} strokeWidth="16" strokeLinecap="round" />
      <path d={d} fill="none" stroke={CANAL} strokeWidth="11" strokeLinecap="round" />
      <ellipse cx={ampulla[0]} cy={ampulla[1]} rx="13" ry="10" fill={CANAL} stroke={CANAL_EDGE} strokeWidth="2" />
    </>
  )
}

/**
 * The right inner ear seen from the side, as if looking at the person's right cheek: their face is to
 * our right (front), the back of their head to our left. Three canals at right angles, the utricle and
 * saccule in the middle, the cochlea in front and below, and the vestibular nerve heading to the brainstem.
 */
export function LabyrinthArt(art: ArtProps) {
  return (
    <ArtSvg viewBox="0 0 600 420" label="The right inner ear seen from the side: three canals, two otolith organs and the cochlea">
      <Region id="vestibular-nerve" label="Vestibular nerve" art={art}>
        <path d="M300 262 Q292 330 236 392" fill="none" stroke="transparent" strokeWidth="28" />
        <path d="M300 262 Q292 330 236 392" fill="none" stroke="#f5d77a" strokeWidth="12" strokeLinecap="round" />
      </Region>
      <Region id="cochlea" label="Cochlea" art={art}>
        <path d="M338 262 Q380 268 398 282" fill="none" stroke={CANAL_EDGE} strokeWidth="9" strokeLinecap="round" />
        <circle cx="444" cy="300" r="52" fill="#f9d4dc" stroke={INK} strokeWidth="2" />
        <polyline points={SPIRAL} fill="none" stroke="#c76b83" strokeWidth="3" strokeLinejoin="round" />
      </Region>
      <Region id="posterior-canal" label="Posterior canal" art={art}>
        <Canal d="M268 214 C236 150 150 96 104 150 C60 204 108 300 196 292 C236 288 262 268 276 250" ampulla={[270, 236]} />
      </Region>
      <Region id="horizontal-canal" label="Horizontal canal" art={art}>
        <Canal d="M266 204 C226 178 168 176 156 200 C146 224 200 238 262 226" ampulla={[256, 202]} />
      </Region>
      <Region id="anterior-canal" label="Anterior canal" art={art}>
        <Canal d="M296 186 C276 110 330 30 410 52 C486 74 470 170 332 196" ampulla={[324, 194]} />
      </Region>
      <Region id="utricle" label="Utricle" art={art}>
        <ellipse cx="298" cy="214" rx="36" ry="21" fill="#d9ccff" stroke={INK} strokeWidth="2" />
        <path d="M274 212 h48" stroke="#8b6fd6" strokeWidth="3" strokeDasharray="2 4" strokeLinecap="round" />
      </Region>
      <Region id="saccule" label="Saccule" art={art}>
        <ellipse cx="318" cy="252" rx="22" ry="18" fill="#c8b6ff" stroke={INK} strokeWidth="2" />
        <path d="M318 238 v28" stroke="#8b6fd6" strokeWidth="3" strokeDasharray="2 4" strokeLinecap="round" />
      </Region>
      {art.labels && (
        <g>
          <Label x={440} y={30}>anterior canal</Label>
          <Label x={84} y={110}>posterior canal</Label>
          <Label x={180} y={256} size={13}>horizontal canal</Label>
          <Label x={354} y={234} anchor="start" size={13}>utricle</Label>
          <Label x={330} y={296} anchor="start" size={13}>saccule</Label>
          <Label x={520} y={300} anchor="start">cochlea</Label>
          <Label x={232} y={412}>vestibular nerve</Label>
        </g>
      )}
      <g>
        <Label x={572} y={150} size={13}>front</Label>
        <Label x={28} y={300} size={13}>back</Label>
      </g>
    </ArtSvg>
  )
}
