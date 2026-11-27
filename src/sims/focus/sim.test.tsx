import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import type { Lang } from '../../i18n/lang'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import { FocusSim } from './FocusSim'

const setup = (goalMet = false) => {
  const onGoalMet = vi.fn()
  const ui = (l: Lang) => <LanguageProvider lang={l} onLangChange={() => {}}><FocusSim onGoalMet={onGoalMet} goalMet={goalMet} /></LanguageProvider>
  const r = render(ui('en'))
  const lens = (v: number) => fireEvent.change(screen.getByRole('slider', { name: t('focusLens', 'en') }), { target: { value: String(v) } })
  const check = () => fireEvent.click(screen.getByRole('button', { name: t('focusCheck', 'en') }))
  const glasses = (k: 'glassesNone' | 'glassesMinus' | 'glassesPlus') => fireEvent.click(screen.getByRole('button', { name: t(k, 'en') }))
  const solveAll = () => {
    lens(0); check(); lens(4); check()
    glasses('glassesMinus'); lens(0.5); check()
    glasses('glassesPlus'); lens(8); check()
  }
  return { onGoalMet, lens, check, glasses, solveAll, switchTo: (l: Lang) => r.rerender(ui(l)) }
}
const status = () => screen.getByRole('status')

describe('focus sim', () => {
  test('it starts on task 1 with no glasses choice', () => {
    setup()
    expect(screen.getByText(t('focusT1', 'en'))).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: t('glassesPick', 'en') })).toBeNull()
  })

  test('task 1 opens out of focus, and checking then says which way', () => {
    const { check } = setup()
    expect(screen.getByText(t('focusFront', 'en'))).toBeInTheDocument()
    check()
    expect(status()).toHaveTextContent(`${t('focusNotYet', 'en')} ${t('focusFront', 'en')}`)
  })

  test('moving the slider changes the live line from in front to sharp', () => {
    const { lens } = setup()
    lens(0)
    expect(screen.getByText(t('focusOn', 'en'))).toBeInTheDocument()
  })

  test('checking when blurry says not yet', () => {
    const { lens, check } = setup()
    lens(3); check()
    expect(status()).toHaveTextContent(t('focusNotYet', 'en'))
    expect(screen.getByText(t('focusT1', 'en'))).toBeInTheDocument()
  })

  test('task 1 solves at a relaxed lens and moves to task 2', () => {
    const { check, lens } = setup()
    lens(0); check()
    expect(status()).toHaveTextContent(t('focusSolvedT1', 'en'))
    expect(screen.getByText(t('focusT2', 'en'))).toBeInTheDocument()
    expect(screen.getByText(t('focusBehind', 'en'))).toBeInTheDocument()
  })

  test('task 3 offers glasses; the wrong glasses explain themselves', () => {
    const { check, lens, glasses } = setup()
    lens(0); check(); lens(4); check()
    expect(screen.getByRole('group', { name: t('glassesPick', 'en') })).toBeInTheDocument()
    glasses('glassesPlus'); check()
    expect(status()).toHaveTextContent(t('whyPlusWrong', 'en'))
    expect(screen.getByText(t('focusT3', 'en'))).toBeInTheDocument()
  })

  test('solving all four reaches the goal once', () => {
    const { solveAll, onGoalMet } = setup()
    solveAll()
    expect(onGoalMet).toHaveBeenCalledTimes(1)
    expect(screen.getByText(t('focusAllSolved', 'en'))).toBeInTheDocument()
  })

  test('coming back after the goal shows all solved', () => {
    setup(true)
    expect(screen.getByText(t('focusAllSolved', 'en'))).toBeInTheDocument()
  })

  test('it works in French', () => {
    const { switchTo } = setup()
    switchTo('fr')
    expect(screen.getByText(t('focusT1', 'fr'))).toBeInTheDocument()
  })
})
