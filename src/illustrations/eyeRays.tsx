import { ArtSvg, INK, Label } from './Region'

type Props = {
  /** Eye length in mm (normal ≈ 16.7). */
  eyeLengthMm: number
  object: 'far' | 'near'
  /** Extra lens power, 0–10 D: drawn as a rounder lens. */
  lens: number
  /** Where the rays meet, in mm from the retina (above 0 behind it). */
  offsetMm: number
  glasses: 'none' | 'minus' | 'plus'
}

const CORNEA_X = 230
const LENS_X = 262
const MID_Y = 130
const PX_PER_MM = 40
const RAYS = [92, 130, 168]

/** Exaggerated so a slightly long or short eye is easy to see. */
const eyePx = (mm: number) => 300 + (mm - 1000 / 60) * PX_PER_MM

/** A side view of an eye with three rays from an object, meeting in front of, on or behind the retina. */
export function EyeRaysArt({ eyeLengthMm, object, lens, offsetMm, glasses }: Props) {
  const retinaX = CORNEA_X + eyePx(eyeLengthMm)
  const atLensY = (y: number) => (glasses === 'none' ? y : y + (MID_Y - y) * (glasses === 'plus' ? 0.18 : -0.18))
  const imgX = Math.max(LENS_X + 40, Math.min(retinaX + 140, retinaX + offsetMm * PX_PER_MM))
  const cx = (CORNEA_X + retinaX) / 2
  const rx = (retinaX - CORNEA_X) / 2
  // Where each ray, after the lens, crosses the retina: a single point when sharp, a spread when blurred.
  const hits = RAYS.map((y) => { const l = atLensY(y); return l + ((MID_Y - l) * (retinaX - LENS_X)) / (imgX - LENS_X) })
  const spread = [Math.min(...hits), Math.max(...hits)]
  const start = (y: number) => (object === 'far' ? `M10 ${y}` : `M40 ${MID_Y}`)
  /** Glasses bend each ray a little: gathering (+) towards the middle, spreading (−) away from it. */
  const GLASSES_X = 150
  const bendAt = (y: number) => (object === 'far' ? y : MID_Y + ((y - MID_Y) * (GLASSES_X - 40)) / (LENS_X - 40))
  const ray = (y: number) => glasses === 'none'
    ? `${start(y)}L${LENS_X} ${y}`
    : `${start(y)}L${GLASSES_X} ${bendAt(y)}L${LENS_X} ${atLensY(y)}`
  return (
    <ArtSvg viewBox="0 0 640 270" label="An eye focusing light from an object" data-where={offsetMm < 0 ? 'front' : 'behind'}>
      <ellipse cx={cx} cy={MID_Y} rx={rx} ry={100} fill="#f7f8fb" stroke={INK} strokeWidth="2.5" />
      <path d={`M${CORNEA_X + 8} ${MID_Y - 62}Q${CORNEA_X - 22} ${MID_Y} ${CORNEA_X + 8} ${MID_Y + 62}`} fill="#dff3ff" stroke={INK} strokeWidth="2" />
      <path d={`M${cx + rx / 2} ${MID_Y - 86.6}A${rx} 100 0 0 1 ${cx + rx / 2} ${MID_Y + 86.6}`} fill="none" stroke="#e8505b" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx={LENS_X} cy={MID_Y} rx={7 + lens * 1.3} ry={46} fill="#cfe8ff" stroke={INK} strokeWidth="2" />
      {object === 'near' && <circle cx={40} cy={MID_Y} r={7} fill="#f5b700" stroke={INK} strokeWidth="1.5" />}
      {glasses !== 'none' && (
        <path d={glasses === 'plus' ? 'M150 70Q166 130 150 190Q134 130 150 70Z' : 'M142 70H158Q148 130 158 190H142Q152 130 142 70Z'}
          fill="#e9f5ff" stroke={INK} strokeWidth="2" />
      )}
      <g fill="none" stroke="#f5b700" strokeWidth="2.5" strokeLinecap="round">
        {RAYS.map((y) => <path key={y} d={`${ray(y)}L${imgX} ${MID_Y}`} />)}
        {imgX < retinaX && RAYS.map((y, i) => <path key={`p${y}`} d={`M${imgX} ${MID_Y}L${retinaX} ${hits[i]}`} />)}
      </g>
      {imgX > retinaX && <circle cx={imgX} cy={MID_Y} r={5} fill="none" stroke="#f5b700" strokeWidth="2" strokeDasharray="3 3" />}
      <path d={`M${retinaX} ${spread[0] - 3}V${spread[1] + 3}`} stroke="#ff5fa8" strokeWidth="7" strokeLinecap="round" />
      <Label x={CORNEA_X - 6} y={44} size={17}>cornea</Label>
      <Label x={LENS_X + 12} y={252} size={17}>lens</Label>
      <Label x={retinaX - 6} y={252} size={17}>retina</Label>
      {object === 'far' ? <Label x={60} y={60} size={17}>far object</Label> : <Label x={40} y={160} size={17}>near object</Label>}
      {glasses !== 'none' && <Label x={150} y={214} size={17}>glasses</Label>}
    </ArtSvg>
  )
}
