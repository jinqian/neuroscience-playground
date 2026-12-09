/**
 * Prism goggles: the goggles shift the view sideways, so throws miss to that side. After each throw a healthy
 * cerebellum moves the aim by a share of the miss, so the throws come back to the centre; with the goggles off,
 * the corrected aim misses the other way (the after-effect) until it is unlearned. A damaged cerebellum barely
 * learns. Angles are in degrees; positive means right of the target.
 */
export const SHIFT = 15
export const HIT = 3
export const SCATTER = 1.5
export const RATE = { healthy: 0.3, damaged: 0.02 } as const
/** How far the other way the first throw without goggles must miss to show the after-effect. */
export const AFTER_EFFECT = -5

export type Cerebellum = 'healthy' | 'damaged'
export type Throw = { error: number; goggles: boolean; cerebellum: Cerebellum }
export type PrismState = { goggles: boolean; cerebellum: Cerebellum; adapt: number; throws: Throw[]; seed: number }

export function initial(seed = 1): PrismState {
  return { goggles: false, cerebellum: 'healthy', adapt: 0, throws: [], seed }
}

/** A small repeatable random number generator (mulberry32): returns a value in [0, 1) and the next seed. */
function random(seed: number): [number, number] {
  const next = (seed + 0x6d2b79f5) >>> 0
  let x = next
  x = Math.imul(x ^ (x >>> 15), x | 1)
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
  return [((x ^ (x >>> 14)) >>> 0) / 4294967296, next]
}

export function throwDart(s: PrismState): PrismState {
  const [r, seed] = random(s.seed)
  const aimError = (s.goggles ? SHIFT : 0) - s.adapt
  const error = aimError + (r * 2 - 1) * SCATTER
  return {
    ...s,
    seed,
    adapt: s.adapt + RATE[s.cerebellum] * aimError,
    throws: [...s.throws, { error, goggles: s.goggles, cerebellum: s.cerebellum }],
  }
}

export function setGoggles(s: PrismState, on: boolean): PrismState {
  return { ...s, goggles: on }
}

/** A different cerebellum is a different person: the learned aim and the throws start afresh. */
export function setCerebellum(s: PrismState, c: Cerebellum): PrismState {
  return { ...s, cerebellum: c, adapt: 0, throws: [] }
}

export const hit = (t: Throw) => Math.abs(t.error) <= HIT

export function adapted(s: PrismState): boolean {
  const last3 = s.throws.slice(-3)
  return last3.length === 3 && last3.every((t) => t.cerebellum === 'healthy' && t.goggles && hit(t))
}

export function afterEffect(s: PrismState): boolean {
  const t = s.throws[s.throws.length - 1]
  return !!t && t.cerebellum === 'healthy' && !t.goggles && t.error <= AFTER_EFFECT
}

export function noLearning(s: PrismState): boolean {
  const last10 = s.throws.slice(-10)
  return last10.length === 10 && last10.every((t) => t.cerebellum === 'damaged' && t.goggles)
}

export type PrismStep = 'adapt' | 'after' | 'damaged'
export const PRISM_STEPS: PrismStep[] = ['adapt', 'after', 'damaged']
