import { ArtSvg, INK, Label } from './Region'

const LEVELS = [
  { y: 20, text: 'planning areas', fill: '#d9ccff' },
  { y: 84, text: 'motor strip', fill: '#c8b6ff' },
  { y: 148, text: 'brainstem', fill: '#ffe1c7' },
  { y: 212, text: 'spinal cord', fill: '#fff1b8' },
  { y: 276, text: 'motor neuron', fill: '#f5d77a' },
  { y: 340, text: 'muscle', fill: '#ffb3c7' },
]
const X = 170
const W = 200
const H = 40

/** The motor hierarchy: plans flow down from the cortex to the muscle; the cerebellum and basal ganglia tune it from the side. */
export function MotorHierarchyArt() {
  return (
    <ArtSvg viewBox="-20 0 660 400" label="The motor hierarchy, from planning areas in the cortex down to the muscle">
      <defs>
        <marker id="mh-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
        </marker>
      </defs>
      {LEVELS.map((l, i) => (
        <g key={l.text}>
          <rect x={X} y={l.y} width={W} height={H} rx={12} fill={l.fill} stroke={INK} strokeWidth="2" />
          <Label x={X + W / 2} y={l.y + 26}>{l.text}</Label>
          {i < LEVELS.length - 1 && (
            <line x1={X + W / 2} x2={X + W / 2} y1={l.y + H} y2={l.y + 62} stroke={INK} strokeWidth="2.5" markerEnd="url(#mh-arrow)" />
          )}
        </g>
      ))}
      <path d="M392 104 h14 v128 h-14" fill="none" stroke="#8b6fd6" strokeWidth="3" />
      <Label x={416} y={160} anchor="start" size={14}>upper motor neurons</Label>
      <Label x={416} y={180} anchor="start" size={13}>brain → spinal cord</Label>
      <path d="M392 242 h14 v118 h-14" fill="none" stroke="#ff5fa8" strokeWidth="3" />
      <Label x={416} y={290} anchor="start" size={14}>lower motor neurons</Label>
      <Label x={416} y={310} anchor="start" size={13}>spinal cord → muscle</Label>
      <rect x={-6} y={70} width={142} height={36} rx={10} fill="#e8f7f3" stroke={INK} strokeWidth="1.5" strokeDasharray="5 4" />
      <Label x={65} y={93} size={13}>basal ganglia</Label>
      <rect x={-6} y={150} width={142} height={36} rx={10} fill="#e8f7f3" stroke={INK} strokeWidth="1.5" strokeDasharray="5 4" />
      <Label x={65} y={173} size={13}>cerebellum</Label>
      <line x1={136} x2={166} y1={92} y2={104} stroke={INK} strokeWidth="2" strokeDasharray="4 3" markerEnd="url(#mh-arrow)" />
      <line x1={136} x2={166} y1={162} y2={118} stroke={INK} strokeWidth="2" strokeDasharray="4 3" markerEnd="url(#mh-arrow)" />
      <Label x={65} y={214} size={13}>tune from the side</Label>
    </ArtSvg>
  )
}
