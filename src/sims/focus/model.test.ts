import { describe, expect, test } from 'vitest'
import { imageOffsetMm, LENS_MAX, LENS_MIN, sharp, TASKS, taskSolvable, where } from './model'

const steps = Array.from({ length: (LENS_MAX - LENS_MIN) * 2 + 1 }, (_, i) => LENS_MIN + i / 2)
const anySharp = (eye: Parameters<typeof imageOffsetMm>[0], object: 'far' | 'near', g: Parameters<typeof imageOffsetMm>[3]) =>
  steps.some((l) => sharp(imageOffsetMm(eye, object, l, g)))

describe('focus model', () => {
  test('a normal eye sees far with a relaxed lens', () => {
    expect(sharp(imageOffsetMm('normal', 'far', 0, 'none'))).toBe(true)
    expect(sharp(imageOffsetMm('normal', 'far', 3, 'none'))).toBe(false)
  })

  test('a normal eye needs about +4 D for a near object', () => {
    expect(sharp(imageOffsetMm('normal', 'near', 0, 'none'))).toBe(false)
    expect(imageOffsetMm('normal', 'near', 0, 'none')).toBeGreaterThan(0)
    expect(sharp(imageOffsetMm('normal', 'near', 4, 'none'))).toBe(true)
  })

  test("a long eye can't focus far without glasses, but can with minus glasses", () => {
    expect(anySharp('long', 'far', 'none')).toBe(false)
    expect(anySharp('long', 'far', 'minus')).toBe(true)
  })

  test("a short eye can't focus near even at full effort, but can with plus glasses", () => {
    expect(anySharp('short', 'near', 'none')).toBe(false)
    expect(imageOffsetMm('short', 'near', LENS_MAX, 'none')).toBeGreaterThan(0)
    expect(anySharp('short', 'near', 'plus')).toBe(true)
  })

  test('the wrong glasses make the long eye worse', () => {
    expect(Math.abs(imageOffsetMm('long', 'far', 0, 'plus'))).toBeGreaterThan(Math.abs(imageOffsetMm('long', 'far', 0, 'none')))
    expect(anySharp('long', 'far', 'plus')).toBe(false)
  })

  test('where() says front, on or behind', () => {
    expect(where(-0.5)).toBe('front')
    expect(where(0.05)).toBe('on')
    expect(where(0.5)).toBe('behind')
  })

  test('the four tasks follow the spec, and each is solvable only with its fix', () => {
    expect(TASKS[0].start).toBeGreaterThan(0)
    expect(sharp(imageOffsetMm('normal', 'far', TASKS[0].start, 'none'))).toBe(false)
    expect(TASKS.map((t) => [t.id, t.eye, t.object, t.glasses, t.fix])).toEqual([
      ['t1', 'normal', 'far', false, 'none'], ['t2', 'normal', 'near', false, 'none'],
      ['t3', 'long', 'far', true, 'minus'], ['t4', 'short', 'near', true, 'plus'],
    ])
    for (const t of TASKS) {
      expect(steps.some((l) => taskSolvable(t, l, t.fix))).toBe(true)
      for (const g of ['none', 'minus', 'plus'] as const) if (g !== t.fix && t.glasses) expect(steps.some((l) => taskSolvable(t, l, g))).toBe(false)
    }
  })
})
