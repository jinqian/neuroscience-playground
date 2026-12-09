import { describe, expect, test } from 'vitest'
import { ACTIONS, brakes, startDelay, through, type SwitchState } from './model'

const at = (dopamine: number, noGoLost = false): SwitchState => ({ wanted: 'cup', dopamine, noGoLost })

describe('the switchboard', () => {
  test('with normal dopamine only the wanted action gets through', () => {
    for (const a of ACTIONS) expect(through({ wanted: a, dopamine: 1, noGoLost: false })).toEqual([a])
  })
  test('less dopamine makes the wanted action slower, and below some level it doesn\'t get through', () => {
    expect(startDelay(at(0.7))!).toBeGreaterThan(startDelay(at(1))!)
    expect(startDelay(at(0.5))!).toBeGreaterThan(startDelay(at(0.7))!)
    expect(startDelay(at(0.1))).toBeNull()
    expect(through(at(0.1))).toEqual([])
  })
  test('less dopamine never lets an unwanted action through while no-go cells work', () => {
    for (let d = 0; d <= 1.0001; d += 0.05) expect(through(at(d)).filter((a) => a !== 'cup')).toEqual([])
  })
  test('losing the no-go cells lets an unwanted action through', () => {
    expect(through(at(1, true)).filter((a) => a !== 'cup').length).toBeGreaterThan(0)
  })
  test('dopamine never raises the wanted action\'s brake', () => {
    let last = Infinity
    for (let d = 0; d <= 1.0001; d += 0.05) {
      const b = brakes(at(d)).cup
      expect(b).toBeLessThanOrEqual(last)
      last = b
    }
  })
  test('the extremes give numbers, not NaN', () => {
    for (const s of [at(0), at(1), at(0, true), at(1, true)]) {
      for (const v of Object.values(brakes(s))) { expect(Number.isFinite(v)).toBe(true); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1) }
    }
  })
  test('with the no-go cells lost, an unwanted action is never released more than the wanted one', () => {
    for (let d = 0; d <= 1.0001; d += 0.05) {
      const b = brakes(at(d, true))
      expect(b.nose).toBeGreaterThanOrEqual(b.cup)
    }
  })
  test('with the no-go cells lost and no dopamine, nothing gets through', () => {
    expect(through(at(0, true))).toEqual([])
  })
})
