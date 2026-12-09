/**
 * Finger to nose: a reach from the nose (x = 0) to a target (x = 1), with a sideways drift y.
 * The arm is steered by a spring-and-brake rule. A healthy cerebellum predicts where the arm is now;
 * without it the steering acts on what the senses reported DELAY seconds ago, so it overshoots and
 * wobbles, and the wobble grows where the steering is busiest: near the target.
 */
export const DT = 0.01
export const DURATION = 2.5
export const DELAY = 0.12
export const TARGET_R = 0.05
/** Spring strength for a quick and a slow reach; the brake is set so a predicted reach never overshoots. */
const GAIN = { quick: 25, slow: 5 }
/** How much the arm's push forward or back nudges it sideways. */
const SIDE_PUSH = 0.02

export type Cerebellum = 'healthy' | 'damaged'
export type Speed = 'quick' | 'slow'
export type ReachPoint = { t: number; x: number; y: number }

export function simulateReach(c: Cerebellum, s: Speed): ReachPoint[] {
  const k = GAIN[s]
  const b = 2 * Math.sqrt(k)
  const lag = c === 'damaged' ? Math.round(DELAY / DT) : 0
  const steps = Math.round(DURATION / DT)
  const seen: { x: number; v: number; y: number; vy: number }[] = []
  const out: ReachPoint[] = []
  let x = 0, v = 0, y = 0, vy = 0
  for (let i = 0; i <= steps; i++) {
    seen.push({ x, v, y, vy })
    out.push({ t: i * DT, x, y })
    const e = seen[Math.max(0, seen.length - 1 - lag)]
    const ax = k * (1 - e.x) - b * e.v
    const ay = -k * e.y - b * e.vy + SIDE_PUSH * ax
    v += ax * DT
    x += v * DT
    vy += ay * DT
    y += vy * DT
  }
  return out
}

/** How far past the target the finger went, as a share of the reach. */
export function overshoot(path: ReachPoint[]): number {
  return Math.max(0, Math.max(...path.map((p) => p.x)) - 1)
}

/** The largest sideways drift while the finger is between `from` and `to` on its way out; past the target counts when `to` ≥ 1. */
export function wobble(path: ReachPoint[], from: number, to: number): number {
  let most = 0
  let arrived = false
  for (const p of path) {
    if (p.x >= 1) arrived = true
    const inside = arrived ? to >= 1 : p.x >= from && p.x < to
    if (inside) most = Math.max(most, Math.abs(p.y))
  }
  return most
}

export function landed(path: ReachPoint[]): boolean {
  const end = path[path.length - 1]
  return Math.abs(end.x - 1) <= TARGET_R && Math.abs(end.y) <= TARGET_R && overshoot(path) <= 0.08
}

export type ReachStep = 'healthy' | 'damaged' | 'slow'
export const REACH_STEPS: ReachStep[] = ['healthy', 'damaged', 'slow']
