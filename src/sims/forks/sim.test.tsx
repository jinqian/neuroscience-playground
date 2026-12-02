import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import { progressStore } from '../../progress/store'
import { ForksSim } from './ForksSim'
import { FORK_PATIENTS } from './model'

beforeEach(() => { progressStore.getState().reset(); progressStore.getState().setSound(false) })

const setup = (goalMet = false) => {
  const onGoalMet = vi.fn()
  render(<LanguageProvider><ForksSim onGoalMet={onGoalMet} goalMet={goalMet} /></LanguageProvider>)
  const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
  const answer = (ear: 'left' | 'right', kind: 'conductive' | 'sensorineural') => {
    click(t(ear === 'left' ? 'forksEarLeft' : 'forksEarRight', 'en'))
    click(t(kind === 'conductive' ? 'forksConductive' : 'forksSensorineural', 'en'))
    click(t('forksCheck', 'en'))
  }
  return { onGoalMet, click, answer }
}

describe('tuning-fork sim', () => {
  test('striking the fork on the head reports Weber in words', () => {
    const { click } = setup()
    click(t('forksAtTop', 'en'))
    expect(screen.getByText(t('forksWeberSays', 'en', { side: t('forksSideLeft', 'en') }))).toBeInTheDocument()
  })

  test('solving all four patients meets the goal, with sound off', () => {
    const { onGoalMet, answer } = setup()
    for (const p of FORK_PATIENTS) answer(p.ear, p.kind)
    expect(onGoalMet).toHaveBeenCalledTimes(1)
    expect(screen.getByText(t('forksAllSolved', 'en'))).toBeInTheDocument()
  })

  test('a wrong answer after only Weber suggests a Rinne', () => {
    const { click, answer } = setup()
    click(t('forksAtTop', 'en'))
    answer('right', 'sensorineural')
    expect(screen.getByRole('status')).toHaveTextContent(t('forksSuggest', 'en', { test: t('forksTestRinneLeft', 'en') }))
  })

  test('a wrong answer contradicted by a test names that result', () => {
    const { click, answer } = setup()
    click(t('forksAtTop', 'en'))
    answer('left', 'sensorineural')
    expect(screen.getByRole('status')).toHaveTextContent(t('forksNotWeber', 'en', { side: t('forksSideLeft', 'en') }))
  })

  test('goalMet mounts finished', () => {
    const { onGoalMet } = setup(true)
    expect(screen.getByText(t('forksAllSolved', 'en'))).toBeInTheDocument()
    expect(onGoalMet).not.toHaveBeenCalled()
  })
})
