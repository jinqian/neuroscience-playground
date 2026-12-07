import { readFileSync } from 'node:fs'
import { load } from 'js-yaml'
import { describe, expect, it } from 'vitest'
import { t } from '../src/i18n/t'

const lab = load(readFileSync('content/lessons/u07/u07-lab-hammer.yaml', 'utf8')) as {
  intro: { id: string; body: { en: string }; verify?: boolean }[]
  simplified: { en: string }
}

describe('unit 7 wording', () => {
  it("patient A's damage is in the motor fibres, matching the loop that still carries the sensory signal", () => {
    expect(t('hamRightA', 'en')).toMatch(/motor neurons' fibres/)
    expect(t('hamRightA', 'en')).not.toMatch(/nerve to the thigh/)
  })

  it('the reinforcement mechanism is hedged and marked for checking', () => {
    expect(t('hamDone2', 'en')).toMatch(/seems to/)
    const c2 = lab.intro.find((c) => c.id === 'c2')!
    expect(c2.body.en).toMatch(/seems to/)
    expect(c2.verify).toBe(true)
  })

  it('spinal shock is tied to spinal injury, not to stroke', () => {
    expect(lab.simplified.en).not.toMatch(/stroke or a spinal injury, reflexes can be absent for days or weeks, \[\[spinal-shock\]\]/)
    expect(lab.simplified.en).toMatch(/spinal injury[^.]*\[\[spinal-shock\]\]/)
  })
})
