import { ArtSvg, INK, Label, type ArtProps } from './Region'

type Stage = 'wake' | 'rem' | 'n1' | 'n2' | 'n3'
const LEVEL: Record<Stage, number> = { wake: 60, rem: 100, n1: 140, n2: 180, n3: 220 }
/** A typical night: [hour, stage from that hour]. Deep sleep comes early; dream (REM) sleep grows towards morning. */
const NIGHT: [number, Stage][] = [
  [0, 'wake'], [0.15, 'n1'], [0.3, 'n2'], [0.55, 'n3'], [1.1, 'n2'], [1.3, 'rem'], [1.45, 'n2'], [1.75, 'n3'], [2.4, 'n2'],
  [2.8, 'rem'], [3.05, 'n2'], [3.5, 'n3'], [3.75, 'n2'], [4.3, 'rem'], [4.75, 'n2'], [5.7, 'rem'], [6.3, 'n2'], [6.9, 'rem'], [7.7, 'wake'], [8, 'wake'],
]
const x = (h: number) => 120 + h * 58

/** A night's sleep: cycles of about 90 minutes, deep sleep early, longer spells of dream sleep towards morning. */
export function SleepNightArt(art: ArtProps) {
  const d = NIGHT.map(([h, s], i) => `${i ? `L${x(h)} ${LEVEL[NIGHT[i - 1][1]]} ` : 'M'}${x(h)} ${LEVEL[s]}`).join(' ')
  return (
    <ArtSvg viewBox="0 0 640 320" label="A night's sleep stages over eight hours">
      <rect x="120" y="44" width="464" height="196" rx="8" fill="#fbfaff" stroke={INK} strokeWidth="1.5" />
      {NIGHT.slice(0, -1).map(([h, s], i) => s === 'rem' && (
        <rect key={i} x={x(h)} y={LEVEL.rem - 10} width={x(NIGHT[i + 1][0]) - x(h)} height="20" fill="#ff5fa8" opacity="0.35" />
      ))}
      <path d={d} fill="none" stroke="#5b3fd1" strokeWidth="3" strokeLinejoin="round" />
      {[0, 2, 4, 6, 8].map((h) => <text key={h} x={x(h)} y="258" textAnchor="middle" className="art-label" style={{ fontSize: 11 }}>{h}</text>)}
      {art.labels && (
        <g>
          <Label x={112} y={LEVEL.wake + 4} anchor="end" size={12}>awake</Label>
          <Label x={112} y={LEVEL.rem + 4} anchor="end" size={12}>dream (REM)</Label>
          <Label x={112} y={LEVEL.n1 + 4} anchor="end" size={12}>light sleep</Label>
          <Label x={112} y={LEVEL.n2 + 4} anchor="end" size={12}>deeper</Label>
          <Label x={112} y={LEVEL.n3 + 4} anchor="end" size={12}>deepest</Label>
          <Label x={352} y={278} size={12}>hours asleep</Label>
          <Label x={x(1.2)} y={36} size={12}>deep sleep early in the night</Label>
          <Label x={x(6.3)} y={36} size={12}>more dream sleep towards morning</Label>
          <Label x={352} y={306} size={12}>each cycle lasts about 90 minutes</Label>
        </g>
      )}
    </ArtSvg>
  )
}
