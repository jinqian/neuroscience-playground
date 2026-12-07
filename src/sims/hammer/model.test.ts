import { describe, expect, it } from 'vitest'
import { damageLevel, grade, kickAngle, LOOP, reached, spreads } from './model'

describe('reflex hammer model', () => {
  it('a healthy kick is normal, and stays normal when reinforced but bigger', () => {
    expect(grade(kickAngle('healthy', false))).toBe('normal')
    expect(grade(kickAngle('healthy', true))).toBe('normal')
    expect(kickAngle('healthy', true)).toBeGreaterThan(kickAngle('healthy', false))
    expect(spreads('healthy')).toBe(false)
    expect(reached('healthy')).toEqual(LOOP)
  })

  it('patient A has no kick, even reinforced, and the loop stops at the motor neuron', () => {
    expect(grade(kickAngle('a', false))).toBe('absent')
    expect(grade(kickAngle('a', true))).toBe('absent')
    expect(reached('a').at(-1)).toBe('motor')
    expect(reached('a')).not.toContain('kick')
  })

  it("patient B's kick is brisk and spreads", () => {
    expect(grade(kickAngle('b', false))).toBe('brisk')
    expect(grade(kickAngle('b', true))).toBe('brisk')
    expect(spreads('b')).toBe(true)
    expect(reached('b')).toEqual(LOOP)
  })

  it('grade boundaries', () => {
    expect(grade(0)).toBe('absent')
    expect(grade(9)).toBe('reduced')
    expect(grade(10)).toBe('normal')
    expect(grade(35)).toBe('normal')
    expect(grade(36)).toBe('brisk')
  })

  it('A is lower and B upper motor neuron damage', () => {
    expect(damageLevel('a')).toBe('lower')
    expect(damageLevel('b')).toBe('upper')
  })
})
