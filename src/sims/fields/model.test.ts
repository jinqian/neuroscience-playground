import { describe, expect, test } from 'vitest'
import { allSolved, cutAt, FIELD_PATIENTS, fieldLoss, type FieldsState } from './model'

const none = { left: false, right: false }
const start: FieldsState = { index: 0, solved: [] }

describe('visual field model', () => {
  test('no cut, nothing lost', () => {
    expect(fieldLoss(null)).toEqual({ leftEye: none, rightEye: none })
  })

  test('a nerve cut blinds that eye only', () => {
    expect(fieldLoss('nerve-right')).toEqual({ leftEye: none, rightEye: { left: true, right: true } })
    expect(fieldLoss('nerve-left')).toEqual({ leftEye: { left: true, right: true }, rightEye: none })
  })

  test("a chiasm cut takes each eye's outer half", () => {
    expect(fieldLoss('chiasm')).toEqual({ leftEye: { left: true, right: false }, rightEye: { left: false, right: true } })
  })

  test('a right cut behind the chiasm takes the left half of view in both eyes', () => {
    const half = { left: true, right: false }
    expect(fieldLoss('behind-right')).toEqual({ leftEye: half, rightEye: half })
    const other = { left: false, right: true }
    expect(fieldLoss('behind-left')).toEqual({ leftEye: other, rightEye: other })
  })

  test('patients follow the spec', () => {
    expect(FIELD_PATIENTS.map((p) => [p.id, p.answer])).toEqual([['f1', 'nerve-right'], ['f2', 'chiasm'], ['f3', 'behind-right'], ['f4', 'behind-left']])
  })

  test('a right cut solves and moves on; a wrong cut changes nothing', () => {
    expect(cutAt(start, 'nerve-right')).toEqual({ state: { index: 1, solved: ['f1'] }, correct: true })
    const miss = cutAt(start, 'chiasm')
    expect(miss.correct).toBe(false)
    expect(miss.state).toBe(start)
  })

  test('after all four, nothing changes', () => {
    let s = start
    for (const p of FIELD_PATIENTS) s = cutAt(s, p.answer).state
    expect(allSolved(s)).toBe(true)
    expect(cutAt(s, 'chiasm')).toEqual({ state: s, correct: false })
  })
})
