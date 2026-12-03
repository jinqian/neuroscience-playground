import { expect, test } from 'vitest'
import { beat, EYE_LIMIT, expectedBeatAfterStop, initial, rates, sensed, setSpin, settled, SPIN, step, TAU, type ChairState } from './model'

const run = (s: ChairState, seconds: number) => {
  for (let i = 0; i < Math.round(seconds / 0.1); i++) s = step(s, 0.1)
  return s
}

test('spinning left raises the left canal and lowers the right', () => {
  const s = setSpin(initial(), SPIN)
  const r = rates(s)
  expect(r.left).toBeGreaterThan(rates(initial()).left)
  expect(r.right).toBeLessThan(rates(initial()).right)
  expect(beat(s)).toBe('left')
})

test('steady spinning fades: after 5·TAU the canal is settled', () => {
  const s = setSpin(initial(), SPIN)
  expect(settled(s)).toBe(false)
  const later = run(s, 5 * TAU)
  expect(settled(later)).toBe(true)
  expect(beat(later)).toBe(null)
})

test('stopping after a left spin makes the eyes beat right, and after a right spin left', () => {
  const left = setSpin(run(setSpin(initial(), SPIN), 5 * TAU), 0)
  expect(beat(left)).toBe('right')
  expect(expectedBeatAfterStop('left')).toBe('right')
  const right = setSpin(run(setSpin(initial(), -SPIN), 5 * TAU), 0)
  expect(beat(right)).toBe('left')
  expect(expectedBeatAfterStop('right')).toBe('left')
})

test('the slow phase drifts against the sensed turn and the quick phase resets with it', () => {
  // After a left spin the brain senses turning right: the eyes drift left (+) slowly, then jump right (−).
  const s = run(setSpin(run(setSpin(initial(), SPIN), 5 * TAU), 0), 2)
  const tail = s.trace.slice(-20)
  const d = tail.slice(1).map((v, i) => v - tail[i])
  const slow = d.filter((x) => x > 0)
  const quick = d.filter((x) => x < 0)
  expect(slow.length).toBeGreaterThan(quick.length)
  expect(quick.length).toBeGreaterThan(0)
  expect(Math.min(...quick)).toBeLessThan(-EYE_LIMIT)
  expect(Math.max(...slow)).toBeLessThan(EYE_LIMIT)
})

test('left spin straight into right: the canal jumps by 2·SPIN, rates stay ≥ 0, sensed follows the floored rates', () => {
  const a = run(setSpin(initial(), SPIN), 5 * TAU)
  const b = setSpin(a, -SPIN)
  expect(b.canal - a.canal).toBe(-2 * SPIN)
  const r = rates(b)
  expect(r.left).toBe(0)
  expect(r.right).toBeGreaterThan(0)
  expect(sensed(b)).toBeGreaterThan(b.canal)
  expect(sensed(b)).toBeLessThan(0)
})

test("the patient's left canal is silent, the eyes beat right, and spinning does nothing", () => {
  const p = initial(true)
  expect(rates(p).left).toBe(0)
  expect(rates(p).right).toBeGreaterThan(0)
  expect(beat(p)).toBe('right')
  expect(beat(run(p, 30))).toBe('right')
  expect(setSpin(p, SPIN)).toEqual(p)
})
