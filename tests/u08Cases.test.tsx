import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { load } from 'js-yaml'
import { expect, test } from 'vitest'

const root = join(__dirname, '..')
type Final = { kind: string; figure?: string; candidates?: string[]; answer: string; explanations: Record<string, unknown> }
const finalOf = (id: string) => (load(readFileSync(join(root, `content/lessons/u08/${id}.yaml`), 'utf8')) as { final: Final }).final

test('case 2\'s answer is the caudate and every candidate is explained', () => {
  const f = finalOf('u08-case-dance')
  expect(f.kind).toBe('tap3d')
  expect(f.answer).toBe('caudate')
  expect([...(f.candidates ?? [])].sort()).toEqual(['caudate', 'cerebellum', 'globus-pallidus', 'putamen', 'thalamus'])
  expect(Object.keys(f.explanations).sort()).toEqual([...(f.candidates ?? [])].sort())
})
