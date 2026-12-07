import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import { progressStore } from '../../progress/store'
import { RecruitSim } from './RecruitSim'

const realMatchMedia = window.matchMedia
const reduceMotion = (on: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
}
beforeEach(() => { progressStore.getState().reset(); reduceMotion(true) })
afterEach(() => { window.matchMedia = realMatchMedia; vi.useRealTimers() })

const setup = (goalMet = false) => {
  const onGoalMet = vi.fn()
  const view = render(<LanguageProvider><RecruitSim onGoalMet={onGoalMet} goalMet={goalMet} /></LanguageProvider>)
  const click = (key: Parameters<typeof t>[0]) => fireEvent.click(screen.getByRole('button', { name: t(key, 'en') }))
  const seconds = (n: number) => { for (let i = 0; i < n; i++) click('calmNext') }
  const effort = (n: number) => fireEvent.change(screen.getByRole('slider', { name: t('recEffort', 'en') }), { target: { value: String(n) } })
  return { onGoalMet, click, seconds, effort, view }
}

describe('squeeze', () => {
  test('all three tasks can be finished in calm view', () => {
    const { onGoalMet, click, seconds, effort } = setup()
    expect(screen.getByRole('checkbox', { name: t('calmView', 'en') })).toBeChecked()
    effort(40)
    seconds(3)
    expect(screen.getByText(t('recDone1', 'en'))).toBeInTheDocument()
    effort(0)
    fireEvent.click(screen.getByRole('checkbox', { name: t('recBigFirst', 'en') }))
    effort(3)
    expect(screen.getByText(t('recDone2', 'en'))).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: t('recBigFirst', 'en') })).toBeChecked()
    effort(100)
    seconds(8)
    expect(screen.queryByText(t('recTask3Ask', 'en'))).toBeNull()
    fireEvent.click(screen.getByRole('checkbox', { name: t('recBigFirst', 'en') }))
    seconds(8)
    expect(screen.getByText(t('recTask3Ask', 'en'))).toBeInTheDocument()
    click('recTiredSmall')
    expect(screen.getByRole('status')).toHaveTextContent(t('recWrongTired', 'en'))
    click('recTiredBig')
    expect(onGoalMet).toHaveBeenCalledTimes(1)
    expect(screen.getByText(t('recAllDone', 'en'))).toBeInTheDocument()
  })

  test('letting go of a full squeeze does not pass task 3', () => {
    const { seconds, effort } = setup()
    effort(40); seconds(3)
    effort(0)
    fireEvent.click(screen.getByRole('checkbox', { name: t('recBigFirst', 'en') }))
    effort(3)
    fireEvent.click(screen.getByRole('checkbox', { name: t('recBigFirst', 'en') }))
    effort(100)
    seconds(1)
    effort(0)
    seconds(1)
    expect(screen.queryByText(t('recTask3Ask', 'en'))).toBeNull()
    expect(screen.queryByRole('button', { name: t('recTiredBig', 'en') })).toBeNull()
  })

  test('with big units first, any effort that cracks the egg passes task 2', () => {
    const { seconds, effort } = setup()
    effort(40); seconds(3)
    effort(0)
    fireEvent.click(screen.getByRole('checkbox', { name: t('recBigFirst', 'en') }))
    effort(50)
    expect(screen.getByText(t('recDone2', 'en'))).toBeInTheDocument()
  })

  test('goalMet mounts finished', () => {
    setup(true)
    expect(screen.getByText(t('recAllDone', 'en'))).toBeInTheDocument()
  })

  test('unmounting with the timer running stops it', () => {
    vi.useFakeTimers()
    reduceMotion(false)
    const { view, effort } = setup()
    effort(40)
    act(() => { vi.advanceTimersByTime(3200) })
    expect(screen.getByText(t('recDone1', 'en'))).toBeInTheDocument()
    view.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
