import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { load } from 'js-yaml'
import { expect, test } from 'vitest'
import { parseContent } from '../src/content/parse'
import { nodeStates } from '../src/progress/access'
import { createProgressStore } from '../src/progress/store'

function yamlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) return yamlFiles(p)
    return p.endsWith('.yaml') ? [p] : []
  })
}

const root = join(__dirname, '..')
type Final = { kind: string; candidates?: string[]; answer: string; explanations: Record<string, unknown> }

test('the case\'s answer is the pituitary and every candidate is explained', () => {
  const f = (load(readFileSync(join(root, 'content/lessons/u09/u09-case-growing.yaml'), 'utf8')) as { final: Final }).final
  expect(f.kind).toBe('tap3d')
  expect(f.answer).toBe('pituitary')
  expect([...(f.candidates ?? [])].sort()).toEqual(['hypothalamus', 'optic-chiasm', 'pituitary', 'thalamus'])
  expect(Object.keys(f.explanations).sort()).toEqual([...(f.candidates ?? [])].sort())
})

test('in the real unit the case opens only when every Bite is done, and gives the badge', () => {
  const files = Object.fromEntries(yamlFiles(join(root, 'content')).map((p) => [relative(root, p).split('\\').join('/'), readFileSync(p, 'utf8')]))
  const { bundle } = parseContent(files)
  const u = bundle!.units.find((x) => x.id === 'u09')!
  expect(u.lessons).toHaveLength(12)
  expect(u.lessons[u.lessons.length - 1]).toBe('u09-case-growing')
  const bites = u.lessons.filter((id) => bundle!.lessons[id]?.type === 'bite')
  expect(bites).toHaveLength(10)
  expect(nodeStates(u, bundle!.lessons, new Set(bites.slice(0, -1)))['u09-case-growing']).toBe('locked')
  expect(nodeStates(u, bundle!.lessons, new Set(bites))['u09-case-growing']).not.toBe('locked')

  const store = createProgressStore(null)
  const caseIds = Object.values(bundle!.lessons).filter((l) => l.type === 'case').map((l) => l.id)
  store.getState().setUnits(bundle!.units, caseIds)
  for (const id of u.lessons.slice(0, -1)) store.getState().completeLesson(bundle!.lessons[id], [], new Date())
  expect(store.getState().badges).not.toContain('u09')
  store.getState().completeLesson(bundle!.lessons['u09-case-growing'], [], new Date())
  expect(store.getState().badges).toContain('u09')
})
