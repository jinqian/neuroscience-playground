import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { expect, test } from 'vitest'
import { parseContent } from '../src/content/parse'
import { registryOptions } from '../src/content/registries'
import { validateContent } from '../src/content/validate'
import { nodeStates } from '../src/progress/access'

const root = join(__dirname, '..')

function yamlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) return yamlFiles(p)
    return p.endsWith('.yaml') ? [p] : []
  })
}

test('the real content folder parses and validates with zero errors', () => {
  const files = Object.fromEntries(
    yamlFiles(join(root, 'content')).map((p) => [relative(root, p).split('\\').join('/'), readFileSync(p, 'utf8')]),
  )
  const { bundle, errors } = parseContent(files)
  const all = bundle ? [...errors, ...validateContent(bundle, registryOptions())] : errors
  const report = all.map((e) => `${e.file} — ${e.path}: ${e.message}`).join('\n')
  expect(report).toBe('')
})

test('every unit with one Case at the end still gates it on all its Bites', () => {
  const files = Object.fromEntries(
    yamlFiles(join(root, 'content')).map((p) => [relative(root, p).split('\\').join('/'), readFileSync(p, 'utf8')]),
  )
  const { bundle } = parseContent(files)
  for (const u of bundle!.units) {
    const cases = u.lessons.filter((id) => bundle!.lessons[id]?.type === 'case')
    if (cases.length !== 1) continue
    const caseId = cases[0]
    const bites = u.lessons.filter((id) => bundle!.lessons[id]?.type === 'bite')
    const lastBite = bites[bites.length - 1]
    const someDone = new Set(bites.filter((b) => b !== lastBite))
    expect(u.lessons[u.lessons.length - 1], u.id).toBe(caseId)
    expect(nodeStates(u, bundle!.lessons, someDone)[caseId], u.id).toBe('locked')
    expect(nodeStates(u, bundle!.lessons, new Set(bites))[caseId], u.id).not.toBe('locked')
  }
})
