import { ArtSvg, INK, Label } from './Region'

const STEPS = [
  { x: 60, fill: '#fff1a8' }, { x: 190, fill: '#cfe8ff' }, { x: 320, fill: '#ffd0e6' }, { x: 450, fill: '#e6d3f5' }, { x: 580, fill: '#d9f2b4' },
]

/** Five steps from something in the world to what we experience. */
export function PerceptionRoadArt() {
  return (
    <ArtSvg viewBox="0 0 640 170" label="The road from a stimulus to a perception">
      {STEPS.map((s, i) => (
        <g key={s.x}>
          <circle cx={s.x} cy={70} r={42} fill={s.fill} stroke={INK} strokeWidth="2" />
          {i < STEPS.length - 1 && <path d={`M${s.x + 46} 70H${s.x + 84}l-8 -6m8 6l-8 6`} fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />}
        </g>
      ))}
      <Label x={60} y={76} size={15}>light</Label>
      <Label x={190} y={76} size={15}>eye</Label>
      <Label x={320} y={76} size={15}>signals</Label>
      <Label x={450} y={76} size={15}>brain</Label>
      <Label x={580} y={75} size={12}>"a red apple"</Label>
      <Label x={60} y={140} size={16}>stimulus</Label>
      <Label x={190} y={140} size={16}>receptor</Label>
      <Label x={320} y={140} size={16}>nerve signal</Label>
      <Label x={450} y={140} size={16}>interpretation</Label>
      <Label x={580} y={140} size={16}>perception</Label>
    </ArtSvg>
  )
}
