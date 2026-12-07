/**
 * Squeeze: ten motor units recruited by effort. Effort and force are in %, unit 0 is the smallest.
 * In normal order the smallest unit has the lowest threshold (the size principle).
 */
import { TICK_S } from '../calm'

export const N_UNITS = 10
/** The biggest unit is this many times stronger than the smallest. */
export const RATIO = 50
const growth = RATIO ** (1 / (N_UNITS - 1))
const raw = Array.from({ length: N_UNITS }, (_, i) => growth ** i)
const rawSum = raw.reduce((a, b) => a + b, 0)
/** Full strength of each unit, rising steeply, adding up to 100. */
export const STRENGTHS: number[] = raw.map((x) => (x * 100) / rawSum)
/** Recruitment thresholds (effort %) in normal order. */
export const THRESHOLDS: number[] = Array.from({ length: N_UNITS }, (_, i) => 2 + 9 * i)
/** A unit joins at this share of its strength (its lowest firing rate). */
export const MIN_FRAC = 0.3
/** Effort above threshold over which a unit's firing rises to full. */
export const RAMP = 17
/** Units from this index up are fast and pale; below 4 they are slow and red. */
export const FAST_FROM = 6
const SLOW_UNTIL = 4
export const FATIGUE_FLOOR = 0.2
const RECOVERY = 0.1
export const EGG_MIN = 5
export const EGG_MAX = 10
export const EGG_HOLD_S = 3
export const TIRED_BELOW = 0.7
const TRACE_N = 80

export type Order = 'small-first' | 'big-first'
export type RecruitState = {
  effort: number
  order: Order
  fatigue: number[]
  inBandTicks: number
  peak: number
  t: number
  trace: number[]
}

/** How fast a unit tires per second while active. */
export function fatigueRate(i: number): number {
  return i >= FAST_FROM ? 0.08 : i >= SLOW_UNTIL ? 0.03 : 0.003
}

export function threshold(i: number, order: Order): number {
  return order === 'small-first' ? THRESHOLDS[i] : THRESHOLDS[N_UNITS - 1 - i]
}

export function unitForce(i: number, effort: number, order: Order, fatigue: number[]): number {
  const thr = threshold(i, order)
  if (effort < thr) return 0
  const rate = MIN_FRAC + (1 - MIN_FRAC) * Math.min(1, (effort - thr) / RAMP)
  return STRENGTHS[i] * fatigue[i] * rate
}

export function initial(): RecruitState {
  return { effort: 0, order: 'small-first', fatigue: Array<number>(N_UNITS).fill(1), inBandTicks: 0, peak: 0, t: 0, trace: [] }
}

export function setEffort(s: RecruitState, e: number): RecruitState {
  const effort = Math.max(0, Math.min(100, e))
  return { ...s, effort, peak: effort < 100 ? 0 : s.peak }
}

export function setOrder(s: RecruitState, order: Order): RecruitState {
  return { ...s, order, fatigue: Array<number>(N_UNITS).fill(1), inBandTicks: 0, peak: 0 }
}

export function force(s: RecruitState): number {
  let f = 0
  for (let i = 0; i < N_UNITS; i++) f += unitForce(i, s.effort, s.order, s.fatigue)
  return f
}

export function active(s: RecruitState): boolean[] {
  return Array.from({ length: N_UNITS }, (_, i) => s.effort >= threshold(i, s.order))
}

const inBand = (f: number) => f >= EGG_MIN && f <= EGG_MAX

export function step(s: RecruitState, dt: number): RecruitState {
  const on = active(s)
  const fatigue = s.fatigue.map((x, i) =>
    on[i] ? Math.max(FATIGUE_FLOOR, x - fatigueRate(i) * dt) : Math.min(1, x + RECOVERY * dt))
  const next = { ...s, fatigue, t: s.t + dt }
  const f = force(next)
  return {
    ...next,
    inBandTicks: inBand(f) ? s.inBandTicks + 1 : 0,
    peak: s.effort === 100 ? Math.max(s.peak, force(s)) : 0,
    trace: [...s.trace, f].slice(-TRACE_N),
  }
}

export function eggHeld(s: RecruitState): boolean {
  return s.order === 'small-first' && s.inBandTicks * TICK_S >= EGG_HOLD_S - 1e-9
}

/** A light effort that already overshoots the egg band. */
export function eggBroken(s: RecruitState): boolean {
  return s.effort <= EGG_MAX && force(s) > EGG_MAX
}

export function squeezeTired(s: RecruitState): boolean {
  return s.effort === 100 && s.peak > 0 && force(s) < TIRED_BELOW * s.peak
}

export type RecruitTask = 'egg' | 'big-first' | 'squeeze'
export const RECRUIT_TASKS: RecruitTask[] = ['egg', 'big-first', 'squeeze']
