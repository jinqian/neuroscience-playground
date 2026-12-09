/**
 * Tickle yourself: the brain predicts the touch from a copy of its own command and dulls what matches.
 * Ticklishness (0–1) grows with the mismatch between prediction and touch. Based on robot experiments
 * (Blakemore and colleagues, 1999–2000), in which ratings rose with delay up to about 200 ms and with
 * the angle between hand and brush; the exact curve here is a simplification.
 */
export type Who = 'self' | 'other'

const BASE = 0.15
const DELAY_PART = 0.55
const ANGLE_PART = 0.3
const DELAY_FULL_MS = 200
const ANGLE_FULL_DEG = 90
/** Your own stroke never tickles quite as much as someone else's. */
const SELF_MAX = 0.9
/** The gauge reading from which a stroke counts as ticklish. */
export const TICKLES_AT = 0.5

export function tickle(who: Who, delayMs: number, angleDeg: number): number {
  if (who === 'other') return 1
  const d = Math.min(Math.max(delayMs, 0), DELAY_FULL_MS) / DELAY_FULL_MS
  const a = Math.min(Math.max(angleDeg, 0), ANGLE_FULL_DEG) / ANGLE_FULL_DEG
  return Math.min(SELF_MAX, BASE + DELAY_PART * d + ANGLE_PART * a)
}

export type TickleStep = 'self' | 'delay' | 'other'
export const TICKLE_STEPS: TickleStep[] = ['self', 'delay', 'other']
