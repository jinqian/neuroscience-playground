import { describe, expect, test } from 'vitest'
import { adapted, afterEffect, hit, initial, noLearning, setCerebellum, setGoggles, throwDart, type PrismState } from './model'

const throwN = (s: PrismState, n: number) => { for (let i = 0; i < n; i++) s = throwDart(s); return s }
const last = (s: PrismState) => s.throws[s.throws.length - 1]

describe('prism goggles', () => {
  test('with goggles on, a healthy thrower\'s miss shrinks to a hit within 12 throws', () => {
    let s = setGoggles(initial(1), true)
    s = throwDart(s)
    expect(last(s).error).toBeGreaterThan(10)
    s = throwN(s, 11)
    expect(hit(last(s))).toBe(true)
    expect(adapted(s)).toBe(true)
  })
  test('taking the goggles off misses the other way, then fades', () => {
    let s = throwN(setGoggles(initial(2), true), 15)
    s = throwDart(setGoggles(s, false))
    expect(afterEffect(s)).toBe(true)
    expect(last(s).error).toBeLessThan(-5)
    s = throwN(s, 12)
    expect(hit(last(s))).toBe(true)
  })
  test('a damaged cerebellum still misses after 10 throws', () => {
    const s = throwN(setGoggles(setCerebellum(initial(3), 'damaged'), true), 10)
    expect(Math.abs(last(s).error)).toBeGreaterThanOrEqual(8)
    expect(noLearning(s)).toBe(true)
    expect(afterEffect(throwDart(setGoggles(s, false)))).toBe(false)
  })
  test('switching the cerebellum forgets the learned aim', () => {
    let s = throwN(setGoggles(initial(4), true), 15)
    expect(s.adapt).toBeGreaterThan(10)
    s = setCerebellum(s, 'damaged')
    expect(s.adapt).toBe(0)
    expect(s.throws).toEqual([])
  })
  test('the same seed gives the same throws', () => {
    expect(throwN(setGoggles(initial(7), true), 5).throws).toEqual(throwN(setGoggles(initial(7), true), 5).throws)
  })
})
