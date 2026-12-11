import { ArtSvg, INK, Label, type ArtProps } from './Region'

const x = (h: number) => 60 + (h / 24) * 500

/** Two forces: sleep pressure builds while awake and drains in sleep; the body clock's daily wave keeps us alert by day. Light sets the clock. */
export function SleepClockArt(art: ArtProps) {
  // Hours from 07:00; sleep from 23:00 to 07:00 (hours 16–24).
  const pressure = `M${x(0)} 200 C ${x(8)} 160, ${x(12)} 120, ${x(16)} 90 C ${x(18)} 140, ${x(21)} 185, ${x(24)} 200`
  const clock = Array.from({ length: 49 }, (_, i) => {
    const h = i / 2
    return `${i ? 'L' : 'M'}${x(h)} ${150 - 50 * Math.sin(((h - 1) / 24) * 2 * Math.PI)}`
  }).join(' ')
  return (
    <ArtSvg viewBox="0 0 620 440" label="Sleep pressure and the body clock over a day">
      <rect x={x(16)} y="50" width={x(24) - x(16)} height="170" fill="#2a2740" opacity="0.15" />
      <rect x="60" y="50" width="500" height="170" rx="6" fill="none" stroke={INK} strokeWidth="1.5" />
      <path d={pressure} fill="none" stroke="#5b3fd1" strokeWidth="3.5" />
      <path d={clock} fill="none" stroke="#e59b00" strokeWidth="3" strokeDasharray="8 5" />
      {[[0, '07:00'], [8, '15:00'], [16, '23:00'], [24, '07:00']].map(([h, s]) => (
        <text key={String(h)} x={x(Number(h))} y="238" textAnchor="middle" className="art-label" style={{ fontSize: 11 }}>{s}</text>
      ))}
      <circle cx="90" cy="342" r="22" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="98" cy="342" r="8" fill={INK} />
      <path d="M114 342 L210 342" stroke={INK} strokeWidth="2.5" />
      <rect x="210" y="320" width="150" height="44" rx="12" fill="#ffb3c7" stroke={INK} strokeWidth="2" />
      <path d="M360 342 L430 342" stroke={INK} strokeWidth="2.5" />
      <rect x="430" y="320" width="150" height="44" rx="12" fill="#c8b6ff" stroke={INK} strokeWidth="2" />
      <path d="M70 262 L100 262" stroke="#5b3fd1" strokeWidth="3.5" />
      <path d="M70 282 L100 282" stroke="#e59b00" strokeWidth="3" strokeDasharray="8 5" />
      {art.labels && (
        <g>
          <Label x={x(8)} y={40} size={12}>day</Label>
          <Label x={x(20)} y={40} size={12}>night</Label>
          <Label x={108} y={266} anchor="start" size={12}>sleep pressure builds</Label>
          <Label x={330} y={266} anchor="start" size={12}>(caffeine blocks the signal)</Label>
          <Label x={108} y={286} anchor="start" size={12}>body clock: alert by day</Label>
          <Label x={160} y={334} size={11}>light</Label>
          <Label x={285} y={340} size={12}>body clock</Label>
          <Label x={285} y={356} size={11}>above the chiasm</Label>
          <Label x={505} y={340} size={12}>pineal gland</Label>
          <Label x={505} y={356} size={11}>melatonin in the dark</Label>
          <Label x={310} y={410} size={12}>light reaching the eyes sets the clock to the day</Label>
        </g>
      )}
    </ArtSvg>
  )
}
