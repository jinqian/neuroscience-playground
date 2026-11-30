import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import type { Lang } from '../../i18n/lang'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import { FieldsSim } from './FieldsSim'
import { FIELD_PATIENTS, type Cut } from './model'

const KEY = { 'nerve-left': 'cutNerveLeft', 'nerve-right': 'cutNerveRight', chiasm: 'cutChiasm', 'behind-left': 'cutBehindLeft', 'behind-right': 'cutBehindRight' } as const

const setup = (goalMet = false) => {
  const onGoalMet = vi.fn()
  const ui = (l: Lang) => <LanguageProvider lang={l} onLangChange={() => {}}><FieldsSim onGoalMet={onGoalMet} goalMet={goalMet} /></LanguageProvider>
  const r = render(ui('en'))
  const cut = (c: Cut) => fireEvent.click(screen.getByRole('button', { name: t(KEY[c], 'en') }))
  return { onGoalMet, cut, switchTo: (l: Lang) => r.rerender(ui(l)) }
}
const lost = (eye: 'left' | 'right') => document.querySelector(`[data-eye="${eye}"]`)?.getAttribute('data-lost')

describe('field cutter sim', () => {
  test('it starts on patient 1 with nothing lost', () => {
    setup()
    expect(screen.getByText(t('fieldsP1', 'en'))).toBeInTheDocument()
    expect([lost('left'), lost('right')]).toEqual(['none', 'none'])
  })

  test('tapping a cut shows its loss, as the person sees it', () => {
    const { cut } = setup()
    cut('behind-right')
    expect([lost('left'), lost('right')]).toEqual(['left', 'left'])
    cut('chiasm')
    expect([lost('left'), lost('right')]).toEqual(['left', 'right'])
  })

  test('a wrong cut explains itself and stays on the patient', () => {
    const { cut } = setup()
    cut('chiasm')
    expect(screen.getByRole('status')).toHaveTextContent(t('whyCutChiasm', 'en'))
    expect(screen.getByText(t('fieldsP1', 'en'))).toBeInTheDocument()
  })

  test('solving all four reaches the goal once', () => {
    const { cut, onGoalMet } = setup()
    for (const p of FIELD_PATIENTS) cut(p.answer)
    expect(onGoalMet).toHaveBeenCalledTimes(1)
    expect(screen.getByText(t('fieldsAllSolved', 'en'))).toBeInTheDocument()
  })

  test('coming back after the goal shows all solved', () => {
    const { onGoalMet } = setup(true)
    expect(screen.getByText(t('fieldsAllSolved', 'en'))).toBeInTheDocument()
    expect(onGoalMet).not.toHaveBeenCalled()
  })

  test('the pathway drawing says which eye is which', () => {
    setup()
    const pathway = document.querySelector('.fields__pathway')!
    expect(pathway.textContent).toContain('left eye')
    expect(pathway.textContent).toContain('right eye')
  })

  test('it works in Chinese', () => {
    const { switchTo } = setup()
    switchTo('zh')
    expect(screen.getByText(t('fieldsP1', 'zh'))).toBeInTheDocument()
  })
})
