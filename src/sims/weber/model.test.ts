import { describe, expect, test } from 'vitest'
import { answer, BASES, dotLayout, nextTrial, ratio, seeded, startWeber, TRIALS_PER_ROUND, type WeberState } from './model'

/** A simulated observer whose true Weber fraction is 15%: right 75% of the time at +15%, guessing at 0. */
function observer(rand: () => number) {
  const alpha = 0.15 / Math.log(2) ** (1 / 3)
  return (extra: number, base: number) => rand() < 1 - 0.5 * Math.exp(-(((extra / base) / alpha) ** 3))
}

const repeat = (s: WeberState, n: number, correct: boolean) => {
  for (let i = 0; i < n; i++) s = answer(s, correct)
  return s
}

describe('Weber model', () => {
  test('a round starts at +50%', () => {
    const s = startWeber()
    expect(s.round).toBe(0)
    expect(s.rounds[0]).toMatchObject({ base: BASES[0], diffPct: 50, answered: 0, tested: [], threshold: null })
  })

  test('a right answer shrinks the difference, a wrong one grows it', () => {
    const s = startWeber()
    expect(answer(s, true).rounds[0].diffPct).toBeLessThan(50)
    expect(answer(s, false).rounds[0].diffPct).toBeGreaterThan(50)
  })

  test('the difference never drops below one dot or rises above +100%', () => {
    let s = startWeber()
    for (let i = 0; i < 6; i++) s = answer(s, true)
    expect(s.rounds[0].diffPct).toBeGreaterThanOrEqual(100 / BASES[0])
    let w = startWeber()
    for (let i = 0; i < 6; i++) w = answer(w, false)
    expect(w.rounds[0].diffPct).toBeLessThanOrEqual(100)
  })

  test('each round ends after its answers and records a threshold', () => {
    const s = repeat(startWeber(), TRIALS_PER_ROUND, true)
    expect(s.round).toBe(1)
    expect(s.rounds[0].threshold).toBeGreaterThanOrEqual(1)
    expect(s.rounds[1]).toMatchObject({ base: BASES[1], diffPct: 50, answered: 0 })
  })

  test('after three rounds the experiment is done, and more answers change nothing', () => {
    const s = repeat(startWeber(), TRIALS_PER_ROUND * 3, false)
    expect(s.done).toBe(true)
    expect(s.rounds.every((r) => r.threshold !== null)).toBe(true)
    expect(answer(s, true)).toBe(s)
  })

  test('ratio is threshold over base', () => {
    expect(ratio({ base: 40, diffPct: 10, answered: 7, tested: [], threshold: 4 })).toBeCloseTo(0.1)
    expect(ratio({ base: 40, diffPct: 10, answered: 2, tested: [], threshold: null })).toBeNull()
  })

  test('a trial has the bigger box on one side and the right counts', () => {
    const s = startWeber()
    const t = nextTrial(s, () => 0.9)
    expect(t.base).toBe(10)
    expect(t.other).toBe(15)
    expect(t.moreOn).toBe('right')
    expect(nextTrial(s, () => 0.1).moreOn).toBe('left')
  })

  test('the same seed gives the same dot layout, and every dot sits inside the box', () => {
    const a = dotLayout(160, 7, 200, 200, 4)
    expect(a).toEqual(dotLayout(160, 7, 200, 200, 4))
    expect(a).toHaveLength(160)
    for (const d of a) {
      expect(d.x).toBeGreaterThanOrEqual(4); expect(d.x).toBeLessThanOrEqual(196)
      expect(d.y).toBeGreaterThanOrEqual(4); expect(d.y).toBeLessThanOrEqual(196)
    }
    expect(seeded(3)()).toBe(seeded(3)())
  })

  test('a steady observer measures about the same ratio at every amount, near their true 15%', () => {
    const rand = seeded(42)
    const see = observer(rand)
    const ratios: number[][] = [[], [], []]
    for (let run = 0; run < 300; run++) {
      let s = startWeber()
      while (!s.done) {
        const t = nextTrial(s, rand)
        s = answer(s, see(t.other - t.base, t.base))
      }
      s.rounds.forEach((r, i) => ratios[i].push(ratio(r)!))
    }
    const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
    for (const xs of ratios) {
      expect(median(xs)).toBeGreaterThan(0.11)
      expect(median(xs)).toBeLessThan(0.21)
    }
  })

  test('the threshold comes from the differences tested in the second half of the round', () => {
    let s = startWeber()
    for (let i = 0; i < TRIALS_PER_ROUND; i++) s = answer(s, i % 2 === 0)
    const r = s.rounds[0]
    const late = r.tested.slice(Math.floor(TRIALS_PER_ROUND / 2))
    const geo = Math.exp(late.reduce((a, x) => a + Math.log(x), 0) / late.length)
    expect(r.tested).toHaveLength(TRIALS_PER_ROUND)
    expect(r.threshold).toBeCloseTo(Math.max(1, Math.round(geo * 10) / 10), 5)
  })
})
