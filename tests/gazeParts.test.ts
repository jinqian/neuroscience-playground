import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { load } from 'js-yaml'
import { expect, test } from 'vitest'
import type { Structure } from '../src/content/schema'
import { resolvePick } from '../src/brain/visual'

const structures = load(readFileSync(join(__dirname, '../content/structures.yaml'), 'utf8')) as Structure[]
const glb = readFileSync(join(__dirname, '../public/models/brain.glb')).toString('latin1')

test('the superior colliculi exist in 3D', () => {
  const s = structures.find((x) => x.id === 'superior-colliculus')
  expect(s).toBeDefined()
  expect(s!.meshNodes).toEqual(['superior-colliculus_L', 'superior-colliculus_R'])
  for (const n of s!.meshNodes) expect(glb.includes(`"name":"${n}"`), n).toBe(true)
})

test('a tap on a superior colliculus counts as the brainstem when the brainstem is asked for', () => {
  expect(resolvePick(structures, 'superior-colliculus', 'brainstem')).toBe('brainstem')
  expect(resolvePick(structures, 'superior-colliculus', 'superior-colliculus')).toBe('superior-colliculus')
})
