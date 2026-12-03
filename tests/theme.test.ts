import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'

const css = readFileSync(join(__dirname, '../src/ui/theme.css'), 'utf8')

test("the app-wide toggles keep their purple accent; the Labs' pink stays inside the Labs", () => {
  expect(css).toMatch(/\.toggle input \{[^}]*accent-color: var\(--purple-deep\)/)
})
