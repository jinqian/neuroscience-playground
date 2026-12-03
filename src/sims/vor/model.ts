/**
 * The vestibulo-ocular reflex, seen from above. The head turns left and right in a steady rhythm;
 * the eyes counter-turn by `gain × head turn`. When the gain is not what the eyes need, the image
 * moves on the retina ("slip"). Strong magnifying glasses make the world move more for each turn of
 * the head, so the eyes need a bigger gain. Practice lets the cerebellum close part of the gap.
 */

export const HEAD_AMP = 20 // deg
/** 0.4 Hz, so that whole-second steps in the calm view land on different head positions. */
export const HEAD_HZ = 0.4
export const TOL = 0.05
/** Fraction of the remaining gap the cerebellum closes in one practice session. */
export const LEARN = 0.3
export const GAIN_MIN = 0
export const GAIN_MAX = 2
/** Needed gain with strong magnifying glasses, like those used in experiments (exaggerated, see the Lab). */
export const MAGNIFIED_GAIN = 1.5

const W = 2 * Math.PI * HEAD_HZ

export function headAngle(t: number): number {
  return HEAD_AMP * Math.sin(W * t)
}

export function headSpeed(t: number): number {
  return HEAD_AMP * W * Math.cos(W * t)
}

export function neededGain(glasses: boolean): number {
  return glasses ? MAGNIFIED_GAIN : 1
}

export function eyeAngle(t: number, gain: number): number {
  return -gain * headAngle(t)
}

/**
 * How fast the image moves on the retina (deg/s). Positive when the eyes turn too little: the gaze is
 * carried along with the head, so the image slides the other way, against the head's turn.
 */
export function slip(t: number, gain: number, glasses: boolean): number {
  return headSpeed(t) * (neededGain(glasses) - gain)
}

/** Slip at the head's fastest moment. */
export function peakSlip(gain: number, glasses: boolean): number {
  return HEAD_AMP * W * (neededGain(glasses) - gain)
}

/** One practice session: the cerebellum moves the gain part of the way towards what is needed. */
export function practise(gain: number, glasses: boolean): number {
  return gain + LEARN * (neededGain(glasses) - gain)
}

export type VorTask = 'steady' | 'glasses' | 'learn'
export const VOR_TASKS: VorTask[] = ['steady', 'glasses', 'learn']

/** Whether the gain is close enough to what the eyes need that the image counts as steady. */
export function isSteady(gain: number, glasses: boolean): boolean {
  return Math.abs(gain - neededGain(glasses)) <= TOL + 1e-9
}

export function checkTask(task: VorTask, gain: number, glasses: boolean): boolean {
  return glasses === (task !== 'steady') && isSteady(gain, glasses)
}
