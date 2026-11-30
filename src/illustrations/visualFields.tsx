import { ArtSvg, INK, Label } from './Region'

export type EyeLoss = { left: boolean; right: boolean }

const R = 58
const DARK = '#2b2f38'

function lostName(l: EyeLoss): 'none' | 'left' | 'right' | 'both' {
  return l.left && l.right ? 'both' : l.left ? 'left' : l.right ? 'right' : 'none'
}

function Eye({ cx, cy = 78, loss, eye }: { cx: number; cy?: number; loss: EyeLoss; eye: 'left' | 'right' }) {
  return (
    <g data-eye={eye} data-lost={lostName(loss)}>
      <circle cx={cx} cy={cy} r={R} fill="#fff7d6" stroke={INK} strokeWidth="2" />
      {loss.left && <path d={`M${cx} ${cy - R}A${R} ${R} 0 0 0 ${cx} ${cy + R}Z`} fill={DARK} />}
      {loss.right && <path d={`M${cx} ${cy - R}A${R} ${R} 0 0 1 ${cx} ${cy + R}Z`} fill={DARK} />}
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={INK} strokeWidth="2" />
      <path d={`M${cx - 6} ${cy}H${cx + 6}M${cx} ${cy - 6}V${cy + 6}`} stroke="#e8505b" strokeWidth="2" />
    </g>
  )
}

/** What each eye still sees, as the person sees it: dark halves are lost. The left eye's view is on the left. */
export function VisualFieldsArt({ leftEye, rightEye }: { leftEye: EyeLoss; rightEye: EyeLoss }) {
  return (
    <ArtSvg viewBox="0 0 360 170" label="What each eye still sees">
      <Eye cx={90} loss={leftEye} eye="left" />
      <Eye cx={270} loss={rightEye} eye="right" />
      <Label x={90} y={162} size={16}>left eye</Label>
      <Label x={270} y={162} size={16}>right eye</Label>
    </ArtSvg>
  )
}

const A = { left: true, right: true }, N = { left: false, right: false }, L = { left: true, right: false }, Rt = { left: false, right: true }
const SMALL = 0.62

/** Three patterns of lost view, as the person sees them: one optic nerve, the crossing, and behind the crossing on the right. */
export function FieldPatternsArt() {
  const row = (y: number, l: EyeLoss, r: EyeLoss) => (
    <g transform={`translate(150 ${y}) scale(${SMALL})`}>
      <Eye cx={90} cy={0} loss={l} eye="left" />
      <Eye cx={230} cy={0} loss={r} eye="right" />
    </g>
  )
  return (
    <ArtSvg viewBox="0 0 470 300" label="Three patterns of lost view">
      <Label x={206} y={20} size={15}>left eye</Label>
      <Label x={293} y={20} size={15}>right eye</Label>
      {row(70, N, A)}
      {row(160, L, Rt)}
      {row(250, L, L)}
      <Label x={140} y={75} anchor="end" size={15}>right optic nerve</Label>
      <Label x={140} y={165} anchor="end" size={15}>the crossing</Label>
      <Label x={140} y={255} anchor="end" size={15}>behind it, right</Label>
    </ArtSvg>
  )
}
