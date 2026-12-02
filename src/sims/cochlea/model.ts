/**
 * The cochlea unrolled. Positions run from 0 at the apex (wide, floppy, low pitches) to 1 at the
 * base (narrow, stiff, high pitches), using the Greenwood map for the human cochlea.
 */

/** Lowest and highest pitch the Lab plays. */
export const MIN_HZ = 100
export const MAX_HZ = 8000

/** Place of a pitch along the cochlea, from the apex (0) to the base (1). */
export function placeOf(freq: number): number {
  return Math.log10(freq / 165.4 + 0.88) / 2.1
}

/** Pitch that peaks at a place along the cochlea. */
export function freqAt(x: number): number {
  return 165.4 * (10 ** (2.1 * x) - 0.88)
}

/**
 * Height of the travelling wave (0..1) at place x for a tone. The wave grows gently from the base
 * up to its peak and then dies away steeply on the apex side. The outer hair cells (the amplifier)
 * make the peak tall and narrow; without them it is low and broad.
 */
export function envelope(freq: number, amplifier: boolean, x: number): number {
  const p = placeOf(freq)
  const peak = amplifier ? 1 : 0.3
  const baseSide = amplifier ? 0.12 : 0.3
  const apexSide = amplifier ? 0.03 : 0.1
  const d = x >= p ? (x - p) / baseSide : (p - x) / apexSide
  return peak * Math.exp(-(d * d))
}

export type Task = 'high' | 'low' | 'mystery' | 'amplifier'
export const TASKS: Task[] = ['high', 'low', 'mystery', 'amplifier']

/** A high tone peaks in the base third; a low tone in the apex third. */
export const HIGH_X = 2 / 3
export const LOW_X = 1 / 3
/** How close a tap must be to the mystery tone's place, as a fraction of the length. */
export const TOLERANCE = 0.1
export const MYSTERY_HZ = [500, 1200, 3000]

export function pickMystery(rand?: () => number): number {
  if (!rand) return MYSTERY_HZ[1]
  return MYSTERY_HZ[Math.min(MYSTERY_HZ.length - 1, Math.floor(rand() * MYSTERY_HZ.length))]
}

/** Whether playing this pitch completes the "high" or "low" task. */
export function checkPlay(task: Task, freq: number): boolean {
  if (task === 'high') return placeOf(freq) >= HIGH_X
  if (task === 'low') return placeOf(freq) <= LOW_X
  return false
}

/** Whether a tap at place x finds the mystery tone. */
export function checkTap(mysteryHz: number, x: number): boolean {
  return Math.abs(x - placeOf(mysteryHz)) <= TOLERANCE
}

/** The question after hearing the cochlea without its amplifier. */
export const AMP_OPTIONS = ['amp-blur', 'amp-louder', 'amp-nothing'] as const
export type AmpOption = (typeof AMP_OPTIONS)[number]
export const AMP_ANSWER: AmpOption = 'amp-blur'

/** Slider position (0..1) ↔ pitch, on a log scale. */
export function sliderToHz(s: number): number {
  return Math.round(MIN_HZ * (MAX_HZ / MIN_HZ) ** s)
}
export function hzToSlider(f: number): number {
  return Math.log(f / MIN_HZ) / Math.log(MAX_HZ / MIN_HZ)
}
