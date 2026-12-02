import { envelope, placeOf } from '../sims/cochlea/model'
import { ArtSvg, Label } from './Region'

const X0 = 40
const X1 = 560
const xAt = (place: number) => X0 + (1 - place) * (X1 - X0)
const MID = 160

function wave(freq: number): string {
  const pts: string[] = []
  for (let i = 0; i <= 160; i++) {
    const p = i / 160
    pts.push(`${xAt(p).toFixed(1)},${(120 - 70 * envelope(freq, true, p)).toFixed(1)}`)
  }
  return `M${pts.join(' L')}`
}

/** The cochlea unrolled: high pitches peak at the narrow base, low pitches at the wide apex. */
export function CochleaStripArt() {
  const half = (p: number) => 5 + 14 * (1 - p)
  return (
    <ArtSvg viewBox="0 0 600 230" label="The cochlea unrolled, with a high tone peaking at the base and a low tone at the apex">
      <path d={`M${xAt(1)},${MID - half(1)} L${xAt(0)},${MID - half(0)} L${xAt(0)},${MID + half(0)} L${xAt(1)},${MID + half(1)} Z`}
        fill="#f9d4dc" stroke="#c76b83" strokeWidth="2" />
      <path d={wave(4000)} fill="none" stroke="#1cb0f6" strokeWidth="3.5" />
      <path d={wave(250)} fill="none" stroke="#ff8a3d" strokeWidth="3.5" />
      <Label x={xAt(placeOf(4000))} y={40}>4,000 Hz</Label>
      <Label x={xAt(placeOf(250))} y={40}>250 Hz</Label>
      <Label x={X0} y={204} anchor="start">base: narrow, stiff</Label>
      <Label x={X1} y={204} anchor="end">apex: wide, floppy</Label>
      <Label x={300} y={226} size={12}>from the middle ear → to the far end</Label>
    </ArtSvg>
  )
}
