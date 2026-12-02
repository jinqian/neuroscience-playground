import { describe, expect, test } from 'vitest'
import { checkPlay, checkTap, envelope, freqAt, HIGH_X, LOW_X, MAX_HZ, MIN_HZ, MYSTERY_HZ, pickMystery, placeOf, TOLERANCE } from './model'

describe('pitch-to-place map', () => {
  test('placeOf/freqAt invert each other', () => {
    for (const f of [100, 250, 500, 1000, 2000, 4000, 8000]) expect(Math.abs(freqAt(placeOf(f)) - f) / f).toBeLessThan(0.005)
  })
  test('100 and 8000 Hz land inside (0,1), low pitch near the apex', () => {
    expect(placeOf(MIN_HZ)).toBeGreaterThan(0)
    expect(placeOf(MAX_HZ)).toBeLessThan(1)
    expect(placeOf(MIN_HZ)).toBeLessThan(placeOf(MAX_HZ))
  })
  test('5000 Hz passes high, 600 Hz passes low, 1000 Hz passes neither', () => {
    expect(checkPlay('high', 5000)).toBe(true)
    expect(checkPlay('low', 600)).toBe(true)
    expect(checkPlay('high', 1000)).toBe(false)
    expect(checkPlay('low', 1000)).toBe(false)
    expect(placeOf(5000)).toBeGreaterThanOrEqual(HIGH_X)
    expect(placeOf(600)).toBeLessThanOrEqual(LOW_X)
  })
})

describe('the travelling wave', () => {
  const xs = Array.from({ length: 1001 }, (_, i) => i / 1000)
  const peakAt = (f: number, amp: boolean) => xs.reduce((best, x) => (envelope(f, amp, x) > envelope(f, amp, best) ? x : best), 0)
  const widthAt = (f: number, amp: boolean) => {
    const top = envelope(f, amp, peakAt(f, amp))
    return xs.filter((x) => envelope(f, amp, x) >= top / 2).length / 1000
  }
  test('the envelope peaks at placeOf(freq)', () => {
    for (const f of [200, 1000, 5000]) expect(Math.abs(peakAt(f, true) - placeOf(f))).toBeLessThan(0.005)
  })
  test('without the amplifier the peak is lower and wider', () => {
    const f = 1000
    expect(envelope(f, false, placeOf(f))).toBeLessThan(envelope(f, true, placeOf(f)) / 2)
    expect(widthAt(f, false)).toBeGreaterThan(widthAt(f, true) * 2)
  })
  test('the wave falls off steeply past the peak, towards the apex', () => {
    const p = placeOf(2000)
    expect(envelope(2000, true, p - 0.05)).toBeLessThan(envelope(2000, true, p + 0.05))
  })
})

describe('the mystery tone', () => {
  test('a tap within 0.1 of the mystery place passes, 0.15 away fails', () => {
    const p = placeOf(1200)
    expect(TOLERANCE).toBe(0.1)
    expect(checkTap(1200, p + 0.09)).toBe(true)
    expect(checkTap(1200, p - 0.15)).toBe(false)
  })
  test('the default pick is the middle mystery pitch; a random pick is one of them', () => {
    expect(pickMystery()).toBe(MYSTERY_HZ[1])
    expect(MYSTERY_HZ).toContain(pickMystery(() => 0.99))
  })
})
