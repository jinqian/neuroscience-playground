/**
 * Focus the eye: a "reduced eye" with one bending surface, in dioptres.
 * The real eye's cornea does most of the bending; here it is lumped together with the lens.
 */

export type Glasses = 'none' | 'minus' | 'plus'
/** A long eye is short-sighted; a short eye is long-sighted. */
export type EyeKind = 'normal' | 'long' | 'short'
/** `start`: the lens setting a task opens with (task 1 starts still rounded from close work). */
export type FocusTask = { id: 't1' | 't2' | 't3' | 't4'; eye: EyeKind; object: 'far' | 'near'; glasses: boolean; fix: Glasses; start: number }
export type Where = 'front' | 'on' | 'behind'

export const LENS_MIN = 0
export const LENS_MAX = 10
const BASE_POWER = 60
const NEAR_M = 0.25
const GLASSES: Record<Glasses, number> = { none: 0, minus: -3, plus: 3 }
/** Eye lengths (mm) chosen so the long and short eyes can't focus their task without the right glasses. */
export const EYE_LENGTH: Record<EyeKind, number> = { normal: 1000 / BASE_POWER, long: 17.4, short: 14.9 }
const TOLERANCE_MM = 0.15

export const TASKS: FocusTask[] = [
  { id: 't1', eye: 'normal', object: 'far', glasses: false, fix: 'none', start: 6 },
  { id: 't2', eye: 'normal', object: 'near', glasses: false, fix: 'none', start: 0 },
  { id: 't3', eye: 'long', object: 'far', glasses: true, fix: 'minus', start: 0 },
  { id: 't4', eye: 'short', object: 'near', glasses: true, fix: 'plus', start: 0 },
]

/** Where the rays meet, relative to the retina: above 0 behind it, below 0 in front of it. */
export function imageOffsetMm(eye: EyeKind, object: 'far' | 'near', lens: number, glasses: Glasses): number {
  const vergence = object === 'far' ? 0 : -1 / NEAR_M
  const power = BASE_POWER + lens + GLASSES[glasses] + vergence
  return 1000 / power - EYE_LENGTH[eye]
}

export function sharp(offsetMm: number): boolean {
  return Math.abs(offsetMm) <= TOLERANCE_MM
}

export function where(offsetMm: number): Where {
  return sharp(offsetMm) ? 'on' : offsetMm < 0 ? 'front' : 'behind'
}

export function taskSolvable(t: FocusTask, lens: number, glasses: Glasses): boolean {
  const g = t.glasses ? glasses : 'none'
  return sharp(imageOffsetMm(t.eye, t.object, lens, g))
}
