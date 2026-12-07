import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import { progressStore } from '../../progress/store'
import { HammerSim } from './HammerSim'

const realMatchMedia = window.matchMedia
const reduceMotion = (on: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
}
beforeEach(() => { progressStore.getState().reset(); reduceMotion(true) })
afterEach(() => { window.matchMedia = realMatchMedia; vi.useRealTimers() })

const setup = (goalMet = false) => {
  const onGoalMet = vi.fn()
  const view = render(<LanguageProvider><HammerSim onGoalMet={onGoalMet} goalMet={goalMet} /></LanguageProvider>)
  const click = (key: Parameters<typeof t>[0]) => fireEvent.click(screen.getByRole('button', { name: t(key, 'en') }))
  const readout = () => screen.getByTestId('hammer-readout').textContent ?? ''
  return { onGoalMet, click, readout, view }
}

describe('the reflex hammer', () => {
  test('all three steps can be finished in calm view', () => {
    const { onGoalMet, click, readout } = setup()
    click('hamTap')
    expect(readout()).toContain(t('hamGradeNormal', 'en'))
    expect(screen.getByText(t('hamDone1', 'en'))).toBeInTheDocument()
    click('hamReinforce')
    click('hamTap')
    expect(readout()).toContain(t('hamGradeNormal', 'en'))
    expect(screen.getByText(t('hamDone2', 'en'))).toBeInTheDocument()
    click('hamPatientA')
    click('hamTap')
    expect(readout()).toContain(t('hamGradeAbsent', 'en'))
    fireEvent.click(screen.getByRole('button', { name: t('hamUpperFor', 'en', { who: t('hamPatientA', 'en') }) }))
    expect(screen.getByRole('status')).toHaveTextContent(t('hamWrongA', 'en'))
    fireEvent.click(screen.getByRole('button', { name: t('hamLowerFor', 'en', { who: t('hamPatientA', 'en') }) }))
    click('hamPatientB')
    click('hamTap')
    expect(readout()).toContain(t('hamGradeBrisk', 'en'))
    expect(readout()).toContain(t('hamSpreads', 'en'))
    fireEvent.click(screen.getByRole('button', { name: t('hamUpperFor', 'en', { who: t('hamPatientB', 'en') }) }))
    expect(onGoalMet).toHaveBeenCalledTimes(1)
    expect(screen.getByText(t('hamAllDone', 'en'))).toBeInTheDocument()
  })

  test('a patient can only be judged after their knee is tapped', () => {
    const { click } = setup()
    click('hamTap'); click('hamReinforce'); click('hamTap')
    click('hamPatientA')
    expect(screen.queryByRole('button', { name: t('hamLowerFor', 'en', { who: t('hamPatientA', 'en') }) })).toBeNull()
  })

  test('switching patient mid-kick shows the new patient\'s readout', () => {
    vi.useFakeTimers()
    reduceMotion(false)
    const { click, readout } = setup()
    click('hamPatientB')
    click('hamTap')
    act(() => { vi.advanceTimersByTime(300) })
    click('hamPatientA')
    act(() => { vi.advanceTimersByTime(3000) })
    expect(readout()).not.toContain(t('hamGradeBrisk', 'en'))
    click('hamTap')
    act(() => { vi.advanceTimersByTime(3000) })
    expect(readout()).toContain(t('hamGradeAbsent', 'en'))
  })

  test('tapping twice mid-kick and unmounting leaves no timers', () => {
    vi.useFakeTimers()
    reduceMotion(false)
    const { click, readout, view } = setup()
    click('hamTap')
    act(() => { vi.advanceTimersByTime(200) })
    click('hamTap')
    act(() => { vi.advanceTimersByTime(3000) })
    expect(readout()).toContain(t('hamGradeNormal', 'en'))
    expect(vi.getTimerCount()).toBe(0)
    click('hamTap')
    view.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  test('goalMet mounts finished', () => {
    setup(true)
    expect(screen.getByText(t('hamAllDone', 'en'))).toBeInTheDocument()
  })
})
