import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { load } from 'js-yaml'
import { expect, test } from 'vitest'
import type { Structure } from '../src/content/schema'
import { resolvePick } from '../src/brain/visual'

const structures = load(readFileSync(join(__dirname, '../content/structures.yaml'), 'utf8')) as Structure[]

test('the visual pathway parts exist in 3D', () => {
  for (const id of ['optic-nerve', 'optic-chiasm', 'optic-tract', 'lgn', 'pituitary']) {
    const s = structures.find((x) => x.id === id)
    expect(s, id).toBeDefined()
    expect(s!.meshNodes.length, id).toBeGreaterThan(0)
  }
})

test('a tap on the LGN counts as the thalamus', () => {
  expect(resolvePick(structures, 'lgn', 'thalamus')).toBe('thalamus')
  expect(resolvePick(structures, 'lgn', 'lgn')).toBe('lgn')
})
