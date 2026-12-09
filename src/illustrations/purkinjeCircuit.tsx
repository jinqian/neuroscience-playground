import { ArtSvg, INK, Label, type ArtProps } from './Region'

/**
 * The cerebellar circuit: a mossy fibre feeds granule cells, whose parallel fibres cross a Purkinje cell's flat fan
 * by the hundred thousand; a single climbing fibre from the inferior olive wraps the Purkinje cell; the Purkinje
 * cell's output inhibits a deep cerebellar nucleus.
 */
export function PurkinjeCircuitArt(art: ArtProps) {
  const fan = [-90, -60, -30, 0, 30, 60, 90]
  return (
    <ArtSvg viewBox="0 0 600 440" label="A Purkinje cell with its two inputs and its output">
      {fan.map((dx) => (
        <path key={dx} d={`M300 250 C ${300 + dx * 0.4} 200, ${300 + dx * 0.9} 150, ${300 + dx * 1.3} 70`} fill="none" stroke="#c77dff" strokeWidth="4" strokeLinecap="round" />
      ))}
      {[90, 120, 150, 180].map((y) => (
        <line key={y} x1="120" x2="520" y1={y} y2={y} stroke="#4cc9f0" strokeWidth="2" />
      ))}
      <circle cx="300" cy="262" r="20" fill="#c77dff" stroke={INK} strokeWidth="2" />
      <path d="M300 282 L300 360" stroke="#c77dff" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="300" cy="382" rx="46" ry="20" fill="#ffd28a" stroke={INK} strokeWidth="2" />
      <text x="324" y="352" className="art-label" style={{ fontSize: 22, fontWeight: 900 }}>−</text>
      {[150, 180, 210].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={300} r="9" fill="#9ff0b6" stroke={INK} strokeWidth="1.5" />
          <line x1={x} x2={x} y1={291} y2={90 + i * 30} stroke="#4cc9f0" strokeWidth="2" />
        </g>
      ))}
      <path d="M60 400 C 100 360, 130 320, 150 306 M140 312 L 180 306 L 206 306" fill="none" stroke="#ff9f43" strokeWidth="4" strokeLinecap="round" />
      <path d="M560 420 C 480 390, 340 340, 318 290 C 312 270, 336 250, 318 220 C 306 196, 332 170, 318 140 C 310 120, 326 100, 322 80"
        fill="none" stroke="#ff5fa8" strokeWidth="4" strokeLinecap="round" />
      {art.labels && (
        <g>
          <Label x={300} y={40} size={14}>Purkinje cell's flat fan of dendrites</Label>
          <Label x={590} y={208} anchor="end" size={13}>parallel fibres:</Label>
          <Label x={590} y={226} anchor="end" size={13}>many, each weak</Label>
          <Label x={136} y={304} anchor="end" size={13}>granule cells</Label>
          <Label x={74} y={410} anchor="start" size={13}>mossy fibre in</Label>
          <Label x={590} y={300} anchor="end" size={13}>one climbing fibre</Label>
          <Label x={590} y={318} anchor="end" size={13}>from the inferior olive: strong</Label>
          <Label x={300} y={428} size={13}>deep cerebellar nucleus</Label>
          <Label x={286} y={346} anchor="end" size={13}>output: inhibits</Label>
        </g>
      )}
    </ArtSvg>
  )
}
