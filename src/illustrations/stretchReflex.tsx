import { ArtSvg, INK, Label } from './Region'

/**
 * The stretch reflex: a tap stretches the front thigh muscle; its spindle's sensory fibre synapses
 * directly on that muscle's motor neuron (one synapse), and through an interneuron holds back the
 * motor neuron of the back thigh muscle.
 */
export function StretchReflexArt() {
  return (
    <ArtSvg viewBox="0 0 600 400" label="The stretch reflex loop, with the opposing muscle held back">
      <defs>
        <marker id="sr-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
        </marker>
      </defs>
      <ellipse cx="300" cy="86" rx="110" ry="62" fill="#fff1b8" stroke={INK} strokeWidth="2" />
      <Label x={300} y={40} size={13}>spinal cord</Label>
      <path d="M120 270 C 90 180, 150 90, 270 80" fill="none" stroke="#4cc9f0" strokeWidth="5" strokeLinecap="round" />
      <circle cx="276" cy="80" r="6" fill="#4cc9f0" stroke={INK} strokeWidth="1.5" />
      <circle cx="330" cy="76" r="13" fill="#f5d77a" stroke={INK} strokeWidth="2" />
      <path d="M330 89 C 380 150, 360 230, 300 262" fill="none" stroke="#f5d77a" strokeWidth="5" strokeLinecap="round" />
      <path d="M276 86 C 280 104, 300 114, 318 116" fill="none" stroke="#4cc9f0" strokeWidth="3" />
      <circle cx="322" cy="116" r="8" fill="#ff5fa8" stroke={INK} strokeWidth="1.5" />
      <circle cx="364" cy="112" r="11" fill="#f5d77a" stroke={INK} strokeWidth="2" />
      <line x1="330" x2="350" y1="116" y2="114" stroke="#ff5fa8" strokeWidth="3" />
      <path d="M372 120 C 470 170, 470 300, 340 334" fill="none" stroke="#f5d77a" strokeWidth="4" strokeDasharray="7 5" strokeLinecap="round" />
      <ellipse cx="230" cy="272" rx="140" ry="20" fill="#ffb3c7" stroke={INK} strokeWidth="2" />
      <ellipse cx="128" cy="272" rx="18" ry="8" fill="#4cc9f0" stroke={INK} strokeWidth="1.5" />
      <ellipse cx="230" cy="338" rx="140" ry="18" fill="#ffd9e3" stroke={INK} strokeWidth="2" />
      <path d="M60 230 L104 258" stroke={INK} strokeWidth="2.5" markerEnd="url(#sr-arrow)" />
      <Label x={12} y={222} anchor="start" size={13}>tap stretches</Label>
      <Label x={60} y={308} anchor="start" size={13}>muscle spindle</Label>
      <Label x={130} y={150} anchor="end" size={13}>sensory fibre</Label>
      <Label x={418} y={70} anchor="start" size={13}>motor neuron</Label>
      <line x1="416" x2="344" y1="66" y2="74" stroke={INK} strokeWidth="1" />
      <Label x={300} y={170} anchor="end" size={13}>interneuron</Label>
      <line x1="300" x2="318" y1="160" y2="124" stroke={INK} strokeWidth="1" />
      <Label x={378} y={246} anchor="start" size={13}>+ contract</Label>
      <Label x={470} y={300} anchor="start" size={13}>− relax</Label>
      <Label x={230} y={277} size={13}>front of thigh</Label>
      <Label x={230} y={343} size={13}>back of thigh</Label>
      <Label x={300} y={388} size={13}>one synapse from stretch to contraction</Label>
    </ArtSvg>
  )
}
