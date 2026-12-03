import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import { progressStore } from '../../progress/store'
import { ChairSim } from './ChairSim'

const realMatchMedia = window.matchMedia
beforeEach(() => {
  progressStore.getState().reset()
  // The device asks for reduced motion, so the Lab opens in calm view.
  window.matchMedia = ((q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
})
afterEach(() => { window.matchMedia = realMatchMedia; vi.useRealTimers() })

const setup = (goalMet = false) => {
  const onGoalMet = vi.fn()
  const view = render(<LanguageProvider><ChairSim onGoalMet={onGoalMet} goalMet={goalMet} /></LanguageProvider>)
  const click = (key: Parameters<typeof t>[0]) => fireEvent.click(screen.getByRole('button', { name: t(key, 'en') }))
  const seconds = (n: number) => { for (let i = 0; i < n; i++) click('calmNext') }
  return { onGoalMet, click, seconds, view }
}

describe('spin the chair', () => {
  test('all four steps can be finished in calm view', () => {
    const { onGoalMet, click, seconds } = setup()
    expect(screen.getByRole('checkbox', { name: t('calmView', 'en') })).toBeChecked()
    click('chairSpinLeft')
    expect(screen.getByText(t('chairDone1', 'en'))).toBeInTheDocument()
    seconds(15)
    click('chairStop')
    expect(screen.getByText(t('chairDone2', 'en'))).toBeInTheDocument()
    click('chairBeatRight')
    expect(screen.getByText(t('chairDone3', 'en'))).toBeInTheDocument()
    click('chairPatient')
    expect(screen.getByRole('button', { name: t('chairSpinLeft', 'en') })).toBeDisabled()
    click('chairEarLeft')
    expect(onGoalMet).toHaveBeenCalledTimes(1)
    expect(screen.getByText(t('chairAllDone', 'en'))).toBeInTheDocument()
  })

  test('stopping before the eyes settle does not pass step 2', () => {
    const { click, seconds } = setup()
    click('chairSpinLeft')
    seconds(2)
    click('chairStop')
    expect(screen.getByRole('status')).toHaveTextContent(t('chairNotSettled', 'en'))
    expect(screen.queryByRole('button', { name: t('chairBeatRight', 'en') })).toBeNull()
  })

  test('the beat question is not shown before a settled stop', () => {
    const { click } = setup()
    expect(screen.queryByRole('button', { name: t('chairBeatRight', 'en') })).toBeNull()
    click('chairSpinLeft')
    expect(screen.queryByRole('button', { name: t('chairBeatRight', 'en') })).toBeNull()
  })

  test('a wrong beat answer explains, and a right spin expects a left beat', () => {
    const { click, seconds } = setup()
    click('chairSpinLeft')
    click('chairSpinRight')
    seconds(15)
    click('chairStop')
    click('chairBeatRight')
    expect(screen.getByRole('status')).toHaveTextContent(t('chairWrongBeat', 'en'))
    click('chairBeatLeft')
    expect(screen.getByText(t('chairDone3', 'en'))).toBeInTheDocument()
  })

  test('with calm view off the Lab runs on its own, and closing it stops the clock', () => {
    vi.useFakeTimers()
    const { click, view } = setup()
    fireEvent.click(screen.getByRole('checkbox', { name: t('calmView', 'en') }))
    expect(screen.queryByRole('button', { name: t('calmNext', 'en') })).toBeNull()
    click('chairSpinLeft')
    act(() => { vi.advanceTimersByTime(15000) })
    click('chairStop')
    expect(screen.getByText(t('chairDone2', 'en'))).toBeInTheDocument()
    view.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  test('a finished Lab keeps running when revisited with calm view off', () => {
    vi.useFakeTimers()
    window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
    const { click } = setup(true)
    click('chairSpinLeft')
    expect(screen.getByText(t('chairBrainReads', 'en', { turn: t('chairTurnLeft', 'en') }))).toBeInTheDocument()
    act(() => { vi.advanceTimersByTime(15000) })
    expect(screen.getByText(t('chairBrainReads', 'en', { turn: t('chairTurnNone', 'en') }))).toBeInTheDocument()
  })

  test('the spin buttons are off while the beat question is asked', () => {
    const { click, seconds } = setup()
    click('chairSpinLeft')
    seconds(15)
    click('chairStop')
    expect(screen.getByRole('button', { name: t('chairSpinLeft', 'en') })).toBeDisabled()
    expect(screen.getByRole('button', { name: t('chairSpinRight', 'en') })).toBeDisabled()
    click('chairBeatRight')
    click('chairPatient')
    click('chairHealthy')
    expect(screen.getByRole('button', { name: t('chairSpinLeft', 'en') })).toBeEnabled()
  })

  test('goalMet mounts finished', () => {
    setup(true)
    expect(screen.getByText(t('chairAllDone', 'en'))).toBeInTheDocument()
  })
})
