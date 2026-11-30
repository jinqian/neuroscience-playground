import { ArtSvg, INK, Label } from './Region'

/** A slice of retina: light crosses the front layers to reach the rods and cones at the back; the signal travels back out. */
export function RetinaLayersArt() {
  const ys = [80, 138, 196]
  return (
    <ArtSvg viewBox="0 0 620 276" label="The layers of the retina">
      <rect x={455} y={30} width={40} height={200} fill="#5b3d2e" />
      <g stroke="#f5b700" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M20 109H420M410 101l10 8-10 8" />
        <path d="M20 167H420M410 159l10 8-10 8" />
      </g>
      {ys.map((y) => (
        <g key={y}>
          <path d={`M150 ${y}H260M260 ${y}H380`} stroke="#9aa0aa" strokeWidth="2" />
          <circle cx={150} cy={y} r={16} fill="#ffd0e6" stroke={INK} strokeWidth="1.5" />
          <ellipse cx={265} cy={y} rx={10} ry={16} fill="#cfe8ff" stroke={INK} strokeWidth="1.5" />
          <rect x={372} y={y - 22} width={12} height={44} rx={5} fill="#c9b8ff" stroke={INK} strokeWidth="1.5" />
          <path d={`M398 ${y - 18}L420 ${y}L398 ${y + 18}Z`} fill="#b5e3a1" stroke={INK} strokeWidth="1.5" />
        </g>
      ))}
      <path d="M134 80Q100 80 96 50V26" fill="none" stroke="#e8505b" strokeWidth="3" />
      <path d="M90 34l6 -10 6 10" fill="none" stroke="#e8505b" strokeWidth="3" />
      <path d="M360 246H170M180 238l-10 8 10 8" fill="none" stroke="#e8505b" strokeWidth="3" strokeLinecap="round" />
      <Label x={50} y={101} size={15}>light</Label>
      <Label x={150} y={46} size={15}>ganglion cells</Label>
      <Label x={265} y={228} size={15}>bipolar cells</Label>
      <Label x={396} y={40} size={15}>rods and cones</Label>
      <Label x={540} y={252} size={15}>back of the eye</Label>
      <Label x={265} y={266} size={15}>signal</Label>
      <Label x={20} y={14} anchor="start" size={15}>to the optic nerve</Label>
    </ArtSvg>
  )
}
