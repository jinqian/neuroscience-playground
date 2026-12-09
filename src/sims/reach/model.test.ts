import { describe, expect, test } from 'vitest'
import { landed, overshoot, simulateReach, wobble } from './model'

describe('finger to nose', () => {
  test('a healthy reach lands with almost no overshoot', () => {
    const p = simulateReach('healthy', 'quick')
    expect(overshoot(p)).toBeLessThanOrEqual(0.03)
    expect(landed(p)).toBe(true)
  })
  test('a damaged quick reach overshoots', () => {
    const p = simulateReach('damaged', 'quick')
    expect(overshoot(p)).toBeGreaterThanOrEqual(0.15)
    expect(landed(p)).toBe(false)
  })
  test('the damaged wobble is worst near the target', () => {
    const p = simulateReach('damaged', 'quick')
    expect(wobble(p, 0.7, 2)).toBeGreaterThan(2 * wobble(p, 0, 0.3))
  })
  test('a slow damaged reach lands', () => {
    expect(landed(simulateReach('damaged', 'slow'))).toBe(true)
  })
  test('the healthy reach is the same at either speed in where it ends', () => {
    expect(landed(simulateReach('healthy', 'quick'))).toBe(true)
    expect(landed(simulateReach('healthy', 'slow'))).toBe(true)
  })
})
