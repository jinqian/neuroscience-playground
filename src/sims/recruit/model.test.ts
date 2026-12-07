import { describe, expect, it } from 'vitest'
import { TICK_S } from '../calm'
import {
  active, EGG_MAX, EGG_MIN, eggBroken, eggHeld, force, initial, N_UNITS, setEffort, setOrder, squeezeTired, step,
  STRENGTHS, unitForce, type Order, type RecruitState,
} from './model'

const run = (s: RecruitState, seconds: number) => {
  for (let i = 0; i < Math.round(seconds / TICK_S); i++) s = step(s, TICK_S)
  return s
}
const ones = () => Array<number>(N_UNITS).fill(1)

describe('recruitment model', () => {
  it('strengths rise steeply and add up to 100', () => {
    expect(STRENGTHS.reduce((a, b) => a + b, 0)).toBeCloseTo(100, 6)
    for (let i = 1; i < N_UNITS; i++) expect(STRENGTHS[i]).toBeGreaterThan(STRENGTHS[i - 1])
    expect(STRENGTHS[N_UNITS - 1] / STRENGTHS[0]).toBeCloseTo(50, 6)
  })

  it('small units join first: at 30% effort only the smallest units are active', () => {
    const a = active(setEffort(initial(), 30))
    expect(a.slice(0, 4)).toEqual([true, true, true, true])
    expect(a.slice(4).some(Boolean)).toBe(false)
  })

  it('no force below threshold, none at effort 0 in either order, never negative', () => {
    for (const order of ['small-first', 'big-first'] as Order[]) {
      let s = setOrder(initial(), order)
      expect(force(s)).toBe(0)
      for (const e of [...Array.from({ length: 101 }, (_, i) => i), ...Array.from({ length: 101 }, (_, i) => 100 - i)]) {
        s = setEffort(s, e)
        for (let i = 0; i < N_UNITS; i++) expect(unitForce(i, e, order, s.fatigue)).toBeGreaterThanOrEqual(0)
        expect(force(s)).toBeGreaterThanOrEqual(0)
      }
      expect(force(s)).toBe(0)
    }
    expect(unitForce(9, 82, 'small-first', ones())).toBe(0)
  })

  it('a unit joins at 30% of its strength', () => {
    expect(unitForce(9, 83, 'small-first', ones())).toBeCloseTo(0.3 * STRENGTHS[9], 6)
    expect(unitForce(9, 100, 'small-first', ones())).toBeCloseTo(STRENGTHS[9], 6)
  })

  it('the egg can be held with small units first', () => {
    const fits = Array.from({ length: 101 }, (_, e) => force(setEffort(initial(), e))).filter((f) => f >= EGG_MIN && f <= EGG_MAX)
    expect(fits.length).toBeGreaterThan(3)
  })

  it('with big units first the first unit already breaks the egg', () => {
    const s = setOrder(initial(), 'big-first')
    const first = Array.from({ length: 101 }, (_, e) => force(setEffort(s, e))).find((f) => f > 0)!
    expect(first).toBeGreaterThan(EGG_MAX)
    const e = Array.from({ length: 101 }, (_, i) => i).find((i) => force(setEffort(s, i)) > 0)!
    expect(eggBroken(setEffort(s, e))).toBe(true)
    expect(eggBroken(setEffort(initial(), e))).toBe(false)
  })

  it('fast units tire, slow ones barely', () => {
    const s = run(setEffort(initial(), 100), 10)
    expect(s.fatigue[9]).toBeLessThanOrEqual(0.4)
    expect(s.fatigue[0]).toBeGreaterThanOrEqual(0.95)
  })

  it('a full squeeze falls below 70% within 8 s', () => {
    let s = run(setEffort(initial(), 100), TICK_S)
    expect(squeezeTired(s)).toBe(false)
    s = run(s, 8)
    expect(squeezeTired(s)).toBe(true)
  })

  it('letting go of a full squeeze is not tiring', () => {
    const s = setEffort(run(setEffort(initial(), 100), 1), 50)
    expect(squeezeTired(run(s, TICK_S))).toBe(false)
  })

  it('tired units recover at rest', () => {
    const tired = run(setEffort(initial(), 100), 10)
    const rested = run(setEffort(tired, 0), 15)
    expect(rested.fatigue[9]).toBeGreaterThan(tired.fatigue[9])
    expect(rested.fatigue[9]).toBeCloseTo(1, 6)
  })

  it('the egg hold restarts when the force leaves the band', () => {
    let s = setEffort(initial(), 40)
    expect(force(s)).toBeGreaterThanOrEqual(EGG_MIN)
    expect(force(s)).toBeLessThanOrEqual(EGG_MAX)
    s = run(s, 2)
    expect(eggHeld(s)).toBe(false)
    s = run(setEffort(s, 60), TICK_S)
    s = run(setEffort(s, 40), 2)
    expect(eggHeld(s)).toBe(false)
    s = run(s, 1.1)
    expect(eggHeld(s)).toBe(true)
  })

  it('the egg cannot be held with big units first', () => {
    const s = run(setEffort(setOrder(initial(), 'big-first'), 40), 4)
    expect(eggHeld(s)).toBe(false)
  })
})
