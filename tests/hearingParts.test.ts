import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { load } from 'js-yaml'
import { expect, test } from 'vitest'
import type { Structure } from '../src/content/schema'
import { resolvePick } from '../src/brain/visual'

const structures = load(readFileSync(join(__dirname, '../content/structures.yaml'), 'utf8')) as Structure[]
const glb = readFileSync(join(__dirname, '../public/models/brain.glb')).toString('latin1')

test('the hearing relays exist in 3D', () => {
  for (const [id, nodes] of [['inferior-colliculus', ['inferior-colliculus_L', 'inferior-colliculus_R']], ['mgn', ['mgn_L', 'mgn_R']]] as const) {
    const s = structures.find((x) => x.id === id)
    expect(s, id).toBeDefined()
    expect(s!.meshNodes).toEqual(nodes)
    for (const n of nodes) expect(glb.includes(`"name":"${n}"`), n).toBe(true)
  }
})

test('a tap on a hearing relay counts as its larger part', () => {
  expect(resolvePick(structures, 'inferior-colliculus', 'brainstem')).toBe('brainstem')
  expect(resolvePick(structures, 'mgn', 'thalamus')).toBe('thalamus')
  expect(resolvePick(structures, 'mgn', 'mgn')).toBe('mgn')
})
