import { describe, expect, test } from 'vitest'
import { answer, BASES, dotLayout, nextTrial, ratio, seeded, startWeber, TRIALS_PER_ROUND, type WeberState } from './model'

const repeat = (s: WeberState, n: number, correct: boolean) => {
  for (let i = 0; i < n; i++) s = answer(s, correct)
  return s
}

describe('Weber model', () => {
  test('a round starts at +50%', () => {
    const s = startWeber()
    expect(s.round).toBe(0)
    expect(s.rounds[0]).toMatchObject({ base: BASES[0], diffPct: 50, answered: 0, threshold: null })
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

  test('each round ends after seven answers and records a threshold', () => {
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
    expect(ratio({ base: 40, diffPct: 10, answered: 7, threshold: 4 })).toBeCloseTo(0.1)
    expect(ratio({ base: 40, diffPct: 10, answered: 2, threshold: null })).toBeNull()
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
})
