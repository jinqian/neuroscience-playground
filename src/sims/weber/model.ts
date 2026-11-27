/**
 * Weber's law: which box has more dots? The difference shrinks a little after a right answer and grows more after a
 * wrong one. With these steps a round settles where the learner is right about 3 times in 4, a usual definition of
 * the smallest noticeable difference for a two-box choice.
 */

export const BASES = [10, 40, 160] as const
export const TRIALS_PER_ROUND = 10
const START_PCT = 50
/** 0.25·ln(GROW) = 0.75·ln(1/SHRINK): the step settles at 75% right. */
const SHRINK = 0.8
const GROW = 1.95

export type Trial = { base: number; other: number; moreOn: 'left' | 'right' }
/** `tested`: the extra dots shown on each trial so far. */
export type Round = { base: number; diffPct: number; answered: number; tested: number[]; threshold: number | null }
export type WeberState = { round: number; rounds: Round[]; done: boolean }

export function startWeber(): WeberState {
  return { round: 0, rounds: BASES.map((base) => ({ base, diffPct: START_PCT, answered: 0, tested: [], threshold: null })), done: false }
}

/** Extra dots for a round at its current difference: at least one. */
function extra(r: Round): number {
  return Math.max(1, Math.round((r.base * r.diffPct) / 100))
}

export function nextTrial(s: WeberState, rand: () => number): Trial {
  const r = s.rounds[Math.min(s.round, s.rounds.length - 1)]
  return { base: r.base, other: r.base + extra(r), moreOn: rand() < 0.5 ? 'left' : 'right' }
}

export function answer(s: WeberState, correct: boolean): WeberState {
  if (s.done) return s
  const r = s.rounds[s.round]
  const minPct = 100 / r.base
  const diffPct = correct ? Math.max(minPct, r.diffPct * SHRINK) : Math.min(100, r.diffPct * GROW)
  const answered = r.answered + 1
  const tested = [...r.tested, extra(r)]
  const finished = answered >= TRIALS_PER_ROUND
  const next: Round = { ...r, diffPct, answered, tested, threshold: finished ? settled(tested) : null }
  const rounds = s.rounds.map((x, i) => (i === s.round ? next : x))
  if (!finished) return { ...s, rounds }
  const round = s.round + 1
  return { round: Math.min(round, s.rounds.length - 1), rounds, done: round >= s.rounds.length }
}

/** The geometric mean of the differences tested in the second half of a round, once the steps have settled. */
function settled(tested: number[]): number {
  const late = tested.slice(Math.floor(tested.length / 2))
  const geo = Math.exp(late.reduce((a, x) => a + Math.log(x), 0) / late.length)
  return Math.max(1, Math.round(geo * 10) / 10)
}

export function ratio(r: Round): number | null {
  return r.threshold === null ? null : r.threshold / r.base
}

/** A small repeatable random number generator (mulberry32). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Dots of radius r scattered inside a w×h box, kept apart where there is room. Same seed, same layout. */
export function dotLayout(n: number, seed: number, w: number, h: number, r: number): { x: number; y: number }[] {
  const rand = seeded(seed)
  const dots: { x: number; y: number }[] = []
  while (dots.length < n) {
    let p = { x: 0, y: 0 }
    for (let tries = 0; tries < 30; tries++) {
      p = { x: r + rand() * (w - 2 * r), y: r + rand() * (h - 2 * r) }
      if (dots.every((d) => Math.hypot(d.x - p.x, d.y - p.y) >= 2 * r + 1)) break
    }
    dots.push(p)
  }
  return dots
}
