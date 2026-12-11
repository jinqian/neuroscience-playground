import { describe, expect, it } from 'vitest'
import { ROOM_MAX, RUN_MINUTES, responses, run, START, type ThermoSettings } from './model'

const base: ThermoSettings = { room: 22, effort: 'rest', target: 37, flash: false }
const within = (trace: number[], c: number, d: number) => trace.every((x) => Math.abs(x - c) <= d)

describe('thermostat model', () => {
  it('with a normal target the core stays within half a degree in a cold room and a hot room', () => {
    for (const room of [5, 10, 32, 35]) {
      expect(within(run(START, { ...base, room }, RUN_MINUTES).trace, 37, 0.5)).toBe(true)
    }
  })

  it('cold brings shivering and narrow vessels; heat brings sweating and wide vessels', () => {
    const cold = run(START, { ...base, room: 0 }, RUN_MINUTES).last
    expect(cold.shiver).toBeGreaterThan(0)
    expect(cold.skinFlow).toBeLessThan(0.5)
    expect(cold.sweat).toBe(0)
    const hot = run(START, { ...base, room: 35 }, RUN_MINUTES).last
    expect(hot.sweat).toBeGreaterThan(0)
    expect(hot.skinFlow).toBeGreaterThan(0.5)
    expect(hot.shiver).toBe(0)
  })

  it('at the step-1 cold threshold of 10 °C the body shivers', () => {
    expect(run(START, { ...base, room: 10 }, RUN_MINUTES).last.shiver).toBeGreaterThan(0)
  })

  it('the hottest room the Lab offers, with hard work, stays below 44 °C after an hour', () => {
    expect(run(START, { ...base, room: ROOM_MAX, effort: 'hard' }, RUN_MINUTES).final).toBeLessThan(44)
    expect(run(START, { ...base, room: ROOM_MAX, effort: 'hard' }, RUN_MINUTES).final).toBeGreaterThan(40)
  })

  it('a raised target makes the body shiver and feel cold above 37 °C', () => {
    const r = run(START, { ...base, target: 39 }, RUN_MINUTES)
    expect(r.shiveredAbove37).toBe(true)
    expect(r.feltColdAbove37).toBe(true)
    expect(r.final).toBeGreaterThan(38.5)
    expect(r.final).toBeLessThan(39.5)
    expect(run(START, base, RUN_MINUTES).shiveredAbove37).toBe(false)
  })

  it('a hot room with hard work passes 40 °C with sweating at its maximum', () => {
    const r = run(START, { ...base, room: 38, effort: 'hard' }, RUN_MINUTES)
    expect(r.final).toBeGreaterThan(40)
    expect(r.maxSweat).toBe(1)
    // The same work in a mild room is hot but not heatstroke, and a hot room at rest is held.
    expect(run(START, { ...base, room: 22, effort: 'hard' }, RUN_MINUTES).final).toBeLessThan(39)
    expect(run(START, { ...base, room: 38 }, RUN_MINUTES).final).toBeLessThan(38)
  })

  it('a hot flash brings flushing and sweating at 37 °C without changing the target, and stops when it ends', () => {
    const s = { ...base, flash: true }
    const r = run(START, s, RUN_MINUTES)
    expect(r.flushedAt37).toBe(true)
    expect(s.target).toBe(37)
    expect(r.last.sweat).toBe(0)
    expect(run(START, base, RUN_MINUTES).flushedAt37).toBe(false)
  })

  it('the extremes give finite numbers and responses within 0 to 1', () => {
    for (const room of [0, 45]) for (const effort of ['rest', 'hard'] as const) for (const target of [37, 40]) for (const flash of [false, true]) {
      const r = run(START, { room, effort, target, flash }, RUN_MINUTES)
      expect(r.trace.every(Number.isFinite)).toBe(true)
      for (const v of Object.values(responses(r.final, { room, effort, target, flash }))) {
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(1)
      }
    }
  })
})
