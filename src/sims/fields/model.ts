/**
 * Cut the pathway: where along the visual pathway a cut falls decides which part of the view goes dark.
 * Halves are as the person sees them: "left" is the left half of the view.
 */

export const CUTS = ['nerve-left', 'nerve-right', 'chiasm', 'behind-left', 'behind-right'] as const
export type Cut = (typeof CUTS)[number]
export type Half = 'left' | 'right'
export type EyeLoss = { left: boolean; right: boolean }

const NONE: EyeLoss = { left: false, right: false }
const ALL: EyeLoss = { left: true, right: true }
const only = (h: Half): EyeLoss => ({ left: h === 'left', right: h === 'right' })

/** Which halves of each eye's view a cut takes away. */
export function fieldLoss(cut: Cut | null): { leftEye: EyeLoss; rightEye: EyeLoss } {
  switch (cut) {
    case 'nerve-left': return { leftEye: ALL, rightEye: NONE }
    case 'nerve-right': return { leftEye: NONE, rightEye: ALL }
    // The crossing fibres come from the inner half of each retina, which sees the outer half of the view.
    case 'chiasm': return { leftEye: only('left'), rightEye: only('right') }
    // Behind the crossing, each side carries the opposite half of the view from both eyes.
    case 'behind-left': return { leftEye: only('right'), rightEye: only('right') }
    case 'behind-right': return { leftEye: only('left'), rightEye: only('left') }
    default: return { leftEye: NONE, rightEye: NONE }
  }
}

export type FieldPatient = { id: 'f1' | 'f2' | 'f3' | 'f4'; answer: Cut }
export const FIELD_PATIENTS: FieldPatient[] = [
  { id: 'f1', answer: 'nerve-right' },
  { id: 'f2', answer: 'chiasm' },
  { id: 'f3', answer: 'behind-right' },
  { id: 'f4', answer: 'behind-left' },
]

export type FieldsState = { index: number; solved: FieldPatient['id'][] }

export function allSolved(s: FieldsState): boolean {
  return s.solved.length === FIELD_PATIENTS.length
}

/** Says the damage is at this cut, for the current patient. Only a right answer changes the state. */
export function cutAt(s: FieldsState, cut: Cut): { state: FieldsState; correct: boolean } {
  const p = FIELD_PATIENTS[s.index]
  if (allSolved(s) || p.answer !== cut) return { state: s, correct: false }
  return { state: { index: Math.min(s.index + 1, FIELD_PATIENTS.length - 1), solved: [...s.solved, p.id] }, correct: true }
}
