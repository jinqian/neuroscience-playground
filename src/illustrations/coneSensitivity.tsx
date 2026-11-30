import { useId } from 'react'
import { ArtSvg, INK, Label } from './Region'

const X0 = 60, X1 = 560, Y0 = 210, H = 170
const x = (nm: number) => X0 + ((nm - 400) / 300) * (X1 - X0)
/** A smooth bell over wavelength, peaking at `peak` nm. Shapes are schematic. */
const curve = (peak: number, width = 45) => {
  const pts: string[] = []
  for (let nm = 400; nm <= 700; nm += 5) pts.push(`${x(nm).toFixed(1)},${(Y0 - H * Math.exp(-(((nm - peak) / width) ** 2))).toFixed(1)}`)
  return pts.join(' ')
}

/** How strongly each kind of cone (and the rods) responds across the colours of light. */
export function ConeSensitivityArt() {
  const grad = useId()
  return (
    <ArtSvg viewBox="0 0 620 280" label="How the three cones respond to light of different colours">
      <defs>
        <linearGradient id={grad} x1="0" x2="1">
          {/* Offsets are (nm − 400) / 300: violet 400, blue 460, cyan 495, green 530, yellow 580, orange 610, red 650+. */}
          <stop offset="0" stopColor="#7b2cbf" /><stop offset="0.2" stopColor="#3a5bff" /><stop offset="0.32" stopColor="#1fb7c6" />
          <stop offset="0.43" stopColor="#4cc34c" /><stop offset="0.6" stopColor="#ffd21e" /><stop offset="0.7" stopColor="#ff8a1e" /><stop offset="0.83" stopColor="#e5262b" /><stop offset="1" stopColor="#c81e24" />
        </linearGradient>
      </defs>
      <path d={`M${X0} 36V${Y0}H${X1}`} fill="none" stroke={INK} strokeWidth="1.5" />
      <rect x={X0} y={Y0 + 6} width={X1 - X0} height={14} fill={`url(#${grad})`} />
      <polyline points={curve(498, 50)} fill="none" stroke="#6b7280" strokeWidth="2.5" strokeDasharray="6 5" />
      <polyline points={curve(420, 35)} fill="none" stroke="#3a5bff" strokeWidth="3.5" />
      <polyline points={curve(530)} fill="none" stroke="#2f9e44" strokeWidth="3.5" />
      <polyline points={curve(560)} fill="none" stroke="#e5262b" strokeWidth="3.5" />
      {[400, 500, 600, 700].map((nm) => <text key={nm} x={x(nm)} y={Y0 + 38} textAnchor="middle" className="art-label">{nm}</text>)}
      <Label x={x(420)} y={30} size={16}>S cones</Label>
      <Label x={x(492)} y={30} anchor="end" size={16}>rods</Label>
      <Label x={x(530)} y={30} size={16}>M cones</Label>
      <Label x={x(572)} y={30} anchor="start" size={16}>L cones</Label>
      <Label x={(X0 + X1) / 2} y={272} size={16}>wavelength (nm)</Label>
    </ArtSvg>
  )
}
