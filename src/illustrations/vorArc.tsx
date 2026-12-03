import { ArtSvg, INK, Label } from './Region'

/**
 * The horizontal vestibulo-ocular reflex in three neurons, seen from above. The head turns to its left:
 * the left horizontal canal fires faster (1), a cell in the left vestibular nucleus (2) crosses the
 * midline to an eye-muscle motor neuron on the right (3), which pulls the right eye outwards, to the right.
 */
export function VorArcArt() {
  const neuron = (cx: number, cy: number, fill: string, n: string) => (
    <g>
      <circle cx={cx} cy={cy} r="15" fill={fill} stroke={INK} strokeWidth="2" />
      <text x={cx} y={cy + 5} textAnchor="middle" className="art-label" style={{ fontSize: 14 }}>{n}</text>
    </g>
  )
  return (
    <ArtSvg viewBox="0 0 600 420" label="The three-neuron reflex arc from the inner ear to an eye muscle">
      <defs>
        <marker id="vor-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="context-stroke" />
        </marker>
      </defs>
      <ellipse cx="300" cy="196" rx="200" ry="150" fill="#fff6ec" stroke={INK} strokeWidth="2" />
      <line x1="300" y1="46" x2="300" y2="346" stroke={INK} strokeDasharray="5 6" opacity=".35" />
      {/* eyes, near the front of the head (top) */}
      <ellipse cx="236" cy="96" rx="34" ry="24" fill="#fff" stroke={INK} strokeWidth="2" />
      <ellipse cx="364" cy="96" rx="34" ry="24" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="250" cy="90" r="10" fill={INK} />
      <circle cx="378" cy="90" r="10" fill={INK} />
      {/* the right eye's outer muscle */}
      <path d="M398 100 Q420 118 430 150" fill="none" stroke="#e2725b" strokeWidth="10" strokeLinecap="round" />
      {/* left horizontal canal */}
      <circle cx="162" cy="226" r="24" fill="none" stroke="#2f8f80" strokeWidth="8" />
      {/* brainstem */}
      <rect x="236" y="214" width="128" height="88" rx="24" fill="#ece6fb" stroke={INK} strokeWidth="2" />
      {/* the three neurons */}
      <path d="M196 240 L246 252" stroke="#f5b400" strokeWidth="4" fill="none" markerEnd="url(#vor-arrow)" />
      <path d="M266 258 Q300 250 330 236" stroke="#8b6fd6" strokeWidth="4" fill="none" markerEnd="url(#vor-arrow)" />
      <path d="M352 228 Q430 200 432 158" stroke="#e2725b" strokeWidth="4" fill="none" markerEnd="url(#vor-arrow)" />
      {neuron(186, 236, '#ffe08a', '1')}
      {neuron(262, 258, '#d9ccff', '2')}
      {neuron(344, 232, '#ffc4b5', '3')}
      {/* motion arrows */}
      <path d="M370 36 Q300 4 230 36" fill="none" stroke="#ff5fa8" strokeWidth="4" markerEnd="url(#vor-arrow)" />
      <path d="M220 130 Q300 150 360 130" fill="none" stroke="#2f8f80" strokeWidth="3" markerEnd="url(#vor-arrow)" />
      <Label x={130} y={30} size={13}>head turns left</Label>
      <Label x={300} y={170} size={13}>eyes turn right</Label>
      <Label x={20} y={384} anchor="start" size={13}>1 nerve cell from the inner ear</Label>
      <Label x={320} y={384} anchor="start" size={13}>2 vestibular nucleus cell</Label>
      <Label x={20} y={410} anchor="start" size={13}>3 eye-muscle motor neuron</Label>
      <Label x={162} y={188} size={13}>left canal</Label>
      <Label x={300} y={362} size={12}>midline</Label>
    </ArtSvg>
  )
}
