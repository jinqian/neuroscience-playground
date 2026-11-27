import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import type { Lang } from '../../i18n/lang'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import { TRIALS_PER_ROUND } from './model'
import { WeberSim } from './WeberSim'

const setup = (goalMet = false) => {
  const onGoalMet = vi.fn()
  const ui = (l: Lang) => <LanguageProvider lang={l} onLangChange={() => {}}><WeberSim onGoalMet={onGoalMet} goalMet={goalMet} rand={() => 0.1} /></LanguageProvider>
  const r = render(ui('en'))
  const tap = (box: 'weberLeft' | 'weberRight') => fireEvent.click(screen.getByRole('button', { name: t(box, 'en') }))
  return { onGoalMet, tap, switchTo: (l: Lang) => r.rerender(ui(l)) }
}

describe('Weber sim', () => {
  test('it starts on round 1, trial 1', () => {
    setup()
    expect(screen.getByText(t('weberRound', 'en', { n: 1, total: 3 }))).toBeInTheDocument()
    expect(screen.getByText(t('weberTrial', 'en', { n: 1, total: TRIALS_PER_ROUND }))).toBeInTheDocument()
    expect(document.querySelectorAll('circle').length).toBe(10 + 15)
  })

  test('a tap reports right or wrong with the counts', () => {
    const { tap } = setup()
    tap('weberLeft')
    expect(screen.getByRole('status')).toHaveTextContent(t('weberYes', 'en', { a: 15, b: 10 }))
    tap('weberRight')
    expect(screen.getByRole('status')).toHaveTextContent(t('weberNo', 'en', { a: 13, b: 10 }).split(':')[0])
    expect(screen.getByText(t('weberTrial', 'en', { n: 3, total: TRIALS_PER_ROUND }))).toBeInTheDocument()
  })

  test('21 taps finish the experiment, show the chart and reach the goal once', () => {
    const { tap, onGoalMet } = setup()
    for (let i = 0; i < TRIALS_PER_ROUND * 3; i++) tap('weberLeft')
    expect(onGoalMet).toHaveBeenCalledTimes(1)
    expect(screen.getByText(t('weberDone', 'en'))).toBeInTheDocument()
    expect(screen.getByRole('img', { name: t('weberChart', 'en') })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: t('weberLeft', 'en') })).toBeNull()
  })

  test('coming back after the goal shows the finished note', () => {
    setup(true)
    expect(screen.getByText(t('weberDone', 'en'))).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: t('weberLeft', 'en') })).toBeNull()
  })

  test('it works in Chinese', () => {
    const { switchTo } = setup()
    switchTo('zh')
    expect(screen.getByText(t('weberPrompt', 'zh'))).toBeInTheDocument()
  })
})
