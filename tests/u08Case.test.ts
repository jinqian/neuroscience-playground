import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { load } from 'js-yaml'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { LanguageProvider } from '../src/i18n/LanguageProvider'
import { CEREBELLUM_BACK_REGIONS, CerebellumBackArt } from '../src/illustrations/cerebellumBack'

const root = join(__dirname, '..')

test('the wobble Case\'s answer is the right cerebellar hemisphere and every region is explained', () => {
  const c = load(readFileSync(join(root, 'content/lessons/u08/u08-case-wobble.yaml'), 'utf8')) as {
    final: { kind: string; figure: string; answer: string; explanations: Record<string, unknown> }
  }
  expect(c.final.kind).toBe('tap2d')
  expect(c.final.figure).toBe('cerebellum-back')
  expect(c.final.answer).toBe('cerebellum-right')
  expect(Object.keys(c.final.explanations).sort()).toEqual([...CEREBELLUM_BACK_REGIONS].sort())
})

test('the figure puts their right on our right', () => {
  const html = renderToStaticMarkup(createElement(LanguageProvider, { lang: 'en', children: createElement(CerebellumBackArt, { onTap: () => {} }) }))
  const meanX = (label: string) => {
    const group = html.split(`aria-label="${label}"`)[1].split('</g>')[0]
    const d = / d="([^"]+)"/.exec(group)![1]
    const xs = [...d.matchAll(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g)].map((m) => Number(m[1]))
    return xs.reduce((a, b) => a + b, 0) / xs.length
  }
  expect(meanX('Right half of the cerebellum')).toBeGreaterThan(300)
  expect(meanX('Left half of the cerebellum')).toBeLessThan(300)
  expect(meanX('Right motor strip')).toBeGreaterThan(meanX('Left motor strip'))
})
