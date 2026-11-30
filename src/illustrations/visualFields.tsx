import { ArtSvg, INK, Label } from './Region'

export type EyeLoss = { left: boolean; right: boolean }

const R = 58
const DARK = '#2b2f38'

function lostName(l: EyeLoss): 'none' | 'left' | 'right' | 'both' {
  return l.left && l.right ? 'both' : l.left ? 'left' : l.right ? 'right' : 'none'
}

function Eye({ cx, loss, eye }: { cx: number; loss: EyeLoss; eye: 'left' | 'right' }) {
  const cy = 78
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

/** The pattern a crossing under pressure leaves: each eye loses its outer half. */
export function ChiasmFieldsArt() {
  return <VisualFieldsArt leftEye={{ left: true, right: false }} rightEye={{ left: false, right: true }} />
}
