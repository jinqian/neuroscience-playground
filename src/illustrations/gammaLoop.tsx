import { ArtSvg, INK, Label } from './Region'

/** A shortened muscle with its spindle: slack and silent without gamma, taut and signalling with it. */
function Panel({ x, gamma }: { x: number; gamma: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="20" y="90" width="220" height="70" rx="35" fill="#ffb3c7" stroke={INK} strokeWidth="2" />
      <rect x="60" y="112" width="140" height="26" rx="13" fill="#fff" stroke={INK} strokeWidth="1.5" />
      {gamma ? (
        <>
          <rect x="62" y="114" width="30" height="22" rx="11" fill="#8b6fd6" />
          <rect x="168" y="114" width="30" height="22" rx="11" fill="#8b6fd6" />
          <line x1="92" x2="168" y1="125" y2="125" stroke="#4cc9f0" strokeWidth="4" />
        </>
      ) : (
        <path d="M66 125 q8 -9 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#4cc9f0" strokeWidth="4" />
      )}
      <line x1="130" x2="130" y1="112" y2="60" stroke="#4cc9f0" strokeWidth="3" />
      <g stroke={INK} strokeWidth="2">
        <line x1="130" x2="230" y1="40" y2="40" opacity=".3" />
        {(gamma ? [0, 1, 2, 3, 4, 5, 6, 7] : []).map((i) => (
          <line key={i} x1={140 + i * 12} x2={140 + i * 12} y1="40" y2="24" />
        ))}
      </g>
    </g>
  )
}

/** Alpha–gamma co-activation: gamma keeps the spindle taut while alpha shortens the muscle. */
export function GammaLoopArt() {
  return (
    <ArtSvg viewBox="0 0 600 260" label="A shortened muscle's spindle: slack without gamma, taut with gamma">
      <Panel x={10} gamma={false} />
      <Panel x={310} gamma />
      <Label x={140} y={196}>alpha only</Label>
      <Label x={140} y={218} size={13}>spindle goes slack: silent</Label>
      <Label x={440} y={196}>alpha and gamma</Label>
      <Label x={440} y={218} size={13}>spindle ends tighten: still signalling</Label>
      <Label x={300} y={250} size={13}>both muscles have shortened by the same amount</Label>
    </ArtSvg>
  )
}
