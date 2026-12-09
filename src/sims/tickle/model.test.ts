import { describe, expect, test } from 'vitest'
import { tickle, TICKLES_AT } from './model'

describe('tickle yourself', () => {
  test('your own stroke tickles less than someone else\'s', () => {
    for (let d = 0; d <= 300; d += 10) for (let a = 0; a <= 90; a += 15) expect(tickle('self', d, a)).toBeLessThan(tickle('other', d, a))
  })
  test('ticklishness rises with delay up to 200 ms, then levels off', () => {
    expect(tickle('self', 100, 0)).toBeGreaterThan(tickle('self', 0, 0))
    expect(tickle('self', 200, 0)).toBeGreaterThan(tickle('self', 100, 0))
    expect(tickle('self', 300, 0)).toBe(tickle('self', 200, 0))
  })
  test('ticklishness rises with the angle', () => {
    expect(tickle('self', 0, 45)).toBeGreaterThan(tickle('self', 0, 0))
    expect(tickle('self', 0, 90)).toBeGreaterThan(tickle('self', 0, 45))
  })
  test('no delay and no angle stays below the tickle level, 200 ms of delay passes it', () => {
    expect(tickle('self', 0, 0)).toBeLessThan(TICKLES_AT)
    expect(tickle('self', 200, 0)).toBeGreaterThanOrEqual(TICKLES_AT)
  })
  test('a 90° angle alone is enough to tickle', () => {
    expect(tickle('self', 0, 90)).toBeGreaterThanOrEqual(TICKLES_AT)
  })
})
