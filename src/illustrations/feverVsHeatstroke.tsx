import { ArtSvg, INK, Label, type ArtProps } from './Region'

const y = (c: number) => 250 - (c - 36) * 40

function Chart({ x, target, core }: { x: number; target: string; core: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="40" y="50" width="230" height="210" rx="8" fill="#fbfaff" stroke={INK} strokeWidth="1.5" />
      {[37, 38, 39, 40, 41].map((c) => <line key={c} x1="40" x2="270" y1={y(c)} y2={y(c)} stroke="#e4e0f0" />)}
      {[37, 39, 41].map((c) => <text key={c} x="34" y={y(c) + 4} textAnchor="end" className="art-label" style={{ fontSize: 11 }}>{c}</text>)}
      <path d={target} fill="none" stroke="#c9a400" strokeWidth="3" strokeDasharray="7 5" />
      <path d={core} fill="none" stroke="#e5484d" strokeWidth="3.5" />
    </g>
  )
}

/** Fever: the target jumps up and the core follows. Heatstroke: the target stays at 37 °C while the core climbs away from it. */
export function FeverVsHeatstrokeArt(art: ArtProps) {
  return (
    <ArtSvg viewBox="0 0 620 340" label="Fever and heatstroke compared: the target and the core temperature over time">
      <Chart x={0} target={`M40 ${y(37)} L100 ${y(37)} L100 ${y(39)} L270 ${y(39)}`} core={`M40 ${y(37)} L100 ${y(37)} C 140 ${y(37)}, 150 ${y(38.9)}, 200 ${y(38.95)} L270 ${y(39)}`} />
      <Chart x={300} target={`M40 ${y(37)} L270 ${y(37)}`} core={`M40 ${y(37)} L90 ${y(37.1)} C 150 ${y(37.6)}, 210 ${y(39.4)}, 270 ${y(40.8)}`} />
      {art.labels && (
        <g>
          <Label x={155} y={34} size={15}>fever</Label>
          <Label x={455} y={34} size={15}>heatstroke</Label>
          <Label x={50} y={y(40.2)} anchor="start" size={12}>the target jumps</Label>
          <Label x={150} y={y(37.6)} anchor="start" size={12}>shivering,</Label>
          <Label x={150} y={y(37.6) + 15} anchor="start" size={12}>feels cold</Label>
          <Label x={350} y={y(37) + 18} anchor="start" size={12}>the target stays at 37 °C</Label>
          <Label x={350} y={y(40.6)} anchor="start" size={12}>sweating as hard as it can</Label>
          <Label x={155} y={290} size={13}>time</Label>
          <Label x={455} y={290} size={13}>time</Label>
          <Label x={310} y={322} size={13}>dashed: the hypothalamus's target · solid: the core temperature</Label>
        </g>
      )}
    </ArtSvg>
  )
}
