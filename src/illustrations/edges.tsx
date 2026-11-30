import { ArtSvg, INK, Label } from './Region'

const GREYS = ['#3a3a3a', '#5a5a5a', '#7a7a7a', '#9a9a9a', '#bababa', '#dadada']
const STEP = 80
const X0 = 60

/**
 * Even grey steps. Cells that hold their neighbours back report extra contrast at each border,
 * which is why each step looks lighter at one edge and darker at the other.
 */
export function EdgesArt() {
  const level = (i: number) => 236 - i * 14
  const there = GREYS.map((_, i) => `H${X0 + (i + 1) * STEP}V${level(i + 1)}`).join('')
  let seen = `M${X0} ${level(0)}`
  GREYS.forEach((_, i) => {
    const a = X0 + i * STEP
    const y = level(i)
    seen += `L${a + 14} ${y - (i ? 8 : 0)}L${a + STEP - 14} ${y}L${a + STEP} ${y + (i < GREYS.length - 1 ? 8 : 0)}`
  })
  return (
    <ArtSvg viewBox="0 0 600 270" label="Grey steps and what the cells report">
      {GREYS.map((g, i) => <rect key={g} x={X0 + i * STEP} y={20} width={STEP} height={100} fill={g} />)}
      <rect x={X0} y={20} width={STEP * GREYS.length} height={100} fill="none" stroke={INK} strokeWidth="1.5" />
      <path d={`M${X0} ${level(0)}${there}`.replace(/V\d+$/, '')} fill="none" stroke="#9aa0aa" strokeWidth="2.5" strokeDasharray="6 5" />
      <path d={seen} fill="none" stroke="#ff5fa8" strokeWidth="3" strokeLinejoin="round" />
      <Label x={300} y={142} size={15}>even steps of grey</Label>
      <Label x={X0} y={262} anchor="start" size={15}>- - what is there</Label>
      <Label x={330} y={262} anchor="start" size={15}>— what the cells report</Label>
    </ArtSvg>
  )
}
