import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { load } from 'js-yaml'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { parseContent } from '../src/content/parse'
import { LanguageProvider } from '../src/i18n/LanguageProvider'
import { BG_CIRCUIT_REGIONS, BgCircuitArt } from '../src/illustrations/bgCircuit'
import { nodeStates } from '../src/progress/access'

function yamlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) return yamlFiles(p)
    return p.endsWith('.yaml') ? [p] : []
  })
}

const root = join(__dirname, '..')
type Final = { kind: string; figure?: string; candidates?: string[]; answer: string; explanations: Record<string, unknown> }
const finalOf = (id: string) => (load(readFileSync(join(root, `content/lessons/u08/${id}.yaml`), 'utf8')) as { final: Final }).final

test('case 2\'s answer is the caudate and every candidate is explained', () => {
  const f = finalOf('u08-case-dance')
  expect(f.kind).toBe('tap3d')
  expect(f.answer).toBe('caudate')
  // The globus pallidus is hidden inside the putamen in 3D, so it isn't offered as a 3D candidate.
  expect([...(f.candidates ?? [])].sort()).toEqual(['caudate', 'cerebellum', 'putamen', 'thalamus'])
  expect(Object.keys(f.explanations).sort()).toEqual([...(f.candidates ?? [])].sort())
})

test('case 3\'s answer is the left substantia nigra and every region is explained', () => {
  const f = finalOf('u08-case-tremor')
  expect(f.kind).toBe('tap2d')
  expect(f.figure).toBe('bg-circuit')
  expect(f.answer).toBe('substantia-nigra-left')
  expect(Object.keys(f.explanations).sort()).toEqual([...BG_CIRCUIT_REGIONS].sort())
})

test('the circuit figure puts their left on our left', () => {
  const html = renderToStaticMarkup(<LanguageProvider lang="en"><BgCircuitArt onTap={() => {}} /></LanguageProvider>)
  const meanX = (label: string) => {
    const group = html.split(`aria-label="${label}"`)[1].split('</g>')[0]
    const d = / d="([^"]+)"/.exec(group)![1]
    const xs = [...d.matchAll(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g)].map((m) => Number(m[1]))
    return xs.reduce((a, b) => a + b, 0) / xs.length
  }
  expect(meanX('Left substantia nigra')).toBeLessThan(meanX('Right substantia nigra'))
  expect(meanX('Left substantia nigra')).toBeLessThan(300)
})

test('in the real unit, Case 2 opens before Case 3', () => {
  const files = Object.fromEntries(yamlFiles(join(root, 'content')).map((p) => [relative(root, p).split('\\').join('/'), readFileSync(p, 'utf8')]))
  const { bundle } = parseContent(files)
  const u = bundle!.units.find((x) => x.id === 'u08')!
  const bites = u.lessons.filter((id) => bundle!.lessons[id]?.type === 'bite')
  expect(u.lessons[u.lessons.length - 1]).toBe('u08-case-tremor')
  const firstEleven = new Set(bites.filter((b) => Number(b.slice(5)) <= 11))
  expect(firstEleven.size).toBe(11)
  let st = nodeStates(u, bundle!.lessons, firstEleven)
  expect(st['u08-case-dance']).not.toBe('locked')
  expect(st['u08-case-tremor']).toBe('locked')
  st = nodeStates(u, bundle!.lessons, new Set(bites))
  expect(st['u08-case-tremor']).not.toBe('locked')
})
