import { describe, expect, test } from 'vitest'
import { FORK_PATIENTS, judge, rinne, weber, type Patient } from './model'

const p = (ear: Patient['ear'], kind: Patient['kind']): Patient => ({ id: 'x', ear, kind })

describe('the tuning-fork rules', () => {
  test('Weber goes to the bad ear in conductive loss and the good ear in sensorineural loss', () => {
    expect(weber(p('left', 'conductive'))).toBe('left')
    expect(weber(p('left', 'sensorineural'))).toBe('right')
    expect(weber(p('right', 'conductive'))).toBe('right')
    expect(weber(p('right', 'sensorineural'))).toBe('left')
  })
  test('Rinne is bone-longer only on the conductive ear', () => {
    expect(rinne(p('left', 'conductive'), 'left')).toBe('bone')
    expect(rinne(p('left', 'conductive'), 'right')).toBe('air')
    expect(rinne(p('left', 'sensorineural'), 'left')).toBe('air')
    expect(rinne(p('right', 'sensorineural'), 'right')).toBe('air')
  })
  test('the four patients are the spec\'s, in order', () => {
    expect(FORK_PATIENTS.map((x) => `${x.ear} ${x.kind}`)).toEqual(['left conductive', 'right sensorineural', 'right conductive', 'left sensorineural'])
  })
})

describe('judging an answer', () => {
  const lc = p('left', 'conductive')
  test('a correct answer is ok', () => {
    expect(judge(lc, { ear: 'left', kind: 'conductive' }, [])).toEqual({ ok: true })
  })
  test('a wrong answer contradicted by a run test names it', () => {
    expect(judge(lc, { ear: 'left', kind: 'sensorineural' }, ['weber'])).toEqual({ ok: false, contradicts: 'weber' })
  })
  test('with nothing run, a wrong answer gets a suggestion, not a contradiction', () => {
    const v = judge(lc, { ear: 'right', kind: 'conductive' }, [])
    expect(v.ok).toBe(false)
    expect('suggest' in v).toBe(true)
  })
  test('Weber alone can\'t tell left conductive from right sensorineural: judge suggests a Rinne', () => {
    expect(judge(lc, { ear: 'right', kind: 'sensorineural' }, ['weber'])).toEqual({ ok: false, suggest: 'rinne-left' })
  })
  test('every wrong answer can be told apart from every patient by some test', () => {
    for (const patient of FORK_PATIENTS) {
      for (const ear of ['left', 'right'] as const) for (const kind of ['conductive', 'sensorineural'] as const) {
        if (ear === patient.ear && kind === patient.kind) continue
        expect(judge(patient, { ear, kind }, []).ok).toBe(false)
        expect(judge(patient, { ear, kind }, ['weber', 'rinne-left', 'rinne-right'])).toHaveProperty('contradicts')
      }
    }
  })
})
