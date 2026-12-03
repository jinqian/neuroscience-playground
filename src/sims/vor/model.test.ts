import { expect, test } from 'vitest'
import { checkTask, eyeAngle, headAngle, headSpeed, neededGain, peakSlip, practise, slip } from './model'

test('at the needed gain there is no slip, and the eyes counter-turn exactly', () => {
  for (const t of [0, 0.3, 0.7, 1.2]) {
    expect(slip(t, 1, false)).toBeCloseTo(0)
    expect(eyeAngle(t, 1) + headAngle(t)).toBeCloseTo(0)
  }
})

test('too low a gain carries the gaze with the head (positive slip), too high the other way', () => {
  const t = 0.1
  expect(Math.sign(headSpeed(t))).toBe(1)
  expect(slip(t, 0.6, false)).toBeGreaterThan(0)
  expect(slip(t, 1.4, false)).toBeLessThan(0)
})

test('magnifying glasses need gain 1.5', () => {
  expect(neededGain(false)).toBe(1)
  expect(neededGain(true)).toBe(1.5)
  expect(peakSlip(1.5, true)).toBeCloseTo(0)
  expect(peakSlip(1, true)).toBeGreaterThan(0)
})

test('each practice closes 30% of the gap; seven presses from 1 reach 1.5 within 0.05, six do not', () => {
  expect(practise(1, true)).toBeCloseTo(1.15)
  let g = 1
  for (let i = 0; i < 6; i++) g = practise(g, true)
  expect(checkTask('learn', g, true)).toBe(false)
  g = practise(g, true)
  expect(checkTask('learn', g, true)).toBe(true)
})

test('steady needs gain 1 with no glasses', () => {
  expect(checkTask('steady', 1.03, false)).toBe(true)
  expect(checkTask('steady', 1.5, true)).toBe(false)
  expect(checkTask('steady', 1, true)).toBe(false)
  expect(checkTask('steady', 0.9, false)).toBe(false)
  expect(checkTask('glasses', 1.5, true)).toBe(true)
  expect(checkTask('glasses', 1.5, false)).toBe(false)
})

test('gain 0 and 2 give finite slip', () => {
  for (const g of [0, 2]) for (const gl of [false, true]) expect(Number.isFinite(peakSlip(g, gl))).toBe(true)
  expect(peakSlip(0, false)).toBeGreaterThan(0)
  expect(peakSlip(2, false)).toBeLessThan(0)
})
