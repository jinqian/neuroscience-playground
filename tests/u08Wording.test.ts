import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { uiEn } from '../src/i18n/ui.en'

const root = join(__dirname, '..')

test('the after-effect answer doesn\'t open with a direction word', () => {
  expect(uiEn.prismRightAfter).not.toMatch(/^Right\b/)
})

test('the Chinese Purkinje card says hundreds of thousands of parallel fibres', () => {
  expect(readFileSync(join(root, 'content/lessons/u08/u08-b02.yaml'), 'utf8')).toContain('数以十万计')
})

test('the slow-reach claim about patients is hedged', () => {
  expect(uiEn.reachDone3).not.toMatch(/often learn/)
})
