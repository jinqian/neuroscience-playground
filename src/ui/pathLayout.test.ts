import { expect, test } from 'vitest'
import type { Unit } from '../content/schema'
import { defaultUnitId, pathHome, unitProgress, windingCells } from './pathLayout'

const t = (s: string) => ({ en: s, fr: s, zh: s })
const unit = (id: string, number: number, lessons: string[]): Unit => ({ id, number, title: t(id), nickname: t(id), color: '#000', module: id, lessons })
const u01 = unit('u01', 1, ['a'])
const u02 = unit('u02', 2, ['b', 'c'])
const u03 = unit('u03', 3, [])
const units = [u01, u02, u03]

test('windingCells winds every other row and links to the next node', () => {
  expect(windingCells(7, 3)).toEqual([
    { row: 1, col: 1, link: 'right' }, { row: 1, col: 2, link: 'right' }, { row: 1, col: 3, link: 'down' },
    { row: 2, col: 3, link: 'left' }, { row: 2, col: 2, link: 'left' }, { row: 2, col: 1, link: 'down' },
    { row: 3, col: 1, link: null },
  ])
  expect(windingCells(0, 4)).toEqual([])
  expect(windingCells(3, 3).at(-1)).toEqual({ row: 1, col: 3, link: null })
})

test('defaultUnitId honours a real requested unit, else the first unfinished unit with lessons', () => {
  expect(defaultUnitId(units, new Set(), 'u02')).toBe('u02')
  expect(defaultUnitId(units, new Set(), 'nope')).toBe('u01')
  expect(defaultUnitId(units, new Set(['a']), null)).toBe('u02')
  expect(defaultUnitId(units, new Set(['a', 'b', 'c']), null)).toBe('u01')
})

test('unitProgress counts completed lessons of the unit only', () => {
  expect(unitProgress(u02, new Set(['a', 'b']))).toEqual({ done: 1, total: 2 })
})

test('pathHome points at the unit holding a lesson, else the plain path', () => {
  expect(pathHome(units, 'c')).toBe('/?unit=u02')
  expect(pathHome(units, 'missing')).toBe('/')
  expect(pathHome(units, undefined)).toBe('/')
})
