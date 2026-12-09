import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import { progressStore } from '../../progress/store'
import { ReachSim } from './ReachSim'

const realMatchMedia = window.matchMedia
const reduceMotion = (on: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
}
beforeEach(() => { progressStore.getState().reset(); reduceMotion(true) })
afterEach(() => { window.matchMedia = realMatchMedia; vi.useRealTimers() })

const setup = (goalMet = false) => {
  const onGoalMet = vi.fn()
  const view = render(<LanguageProvider><ReachSim onGoalMet={onGoalMet} goalMet={goalMet} /></LanguageProvider>)
  const click = (key: Parameters<typeof t>[0]) => fireEvent.click(screen.getByRole('button', { name: t(key, 'en') }))
  const readout = () => screen.getByTestId('reach-readout').textContent ?? ''
  return { onGoalMet, click, readout, view }
}

describe('finger to nose', () => {
  test('all three steps can be finished in calm view', () => {
    const { onGoalMet, click, readout } = setup()
    click('reachGo')
    expect(readout()).toContain(t('reachLanded', 'en'))
    expect(screen.getByText(t('reachDone1', 'en'))).toBeInTheDocument()
    click('reachDamaged')
    click('reachGo')
    expect(readout()).toContain(t('reachMissed', 'en'))
    click('reachWhenStart')
    expect(screen.getByRole('status')).toHaveTextContent(t('reachWrongWhen', 'en'))
    click('reachWhenTarget')
    expect(screen.getByRole('status')).toHaveTextContent(t('reachRightWhen', 'en'))
    click('reachSlow')
    click('reachGo')
    expect(onGoalMet).toHaveBeenCalledTimes(1)
    expect(screen.getByText(t('reachAllDone', 'en'))).toBeInTheDocument()
  })

  test('reaching again mid-reach and unmounting leaves no timers', () => {
    vi.useFakeTimers()
    reduceMotion(false)
    const { click, view } = setup()
    click('reachGo')
    act(() => { vi.advanceTimersByTime(100) })
    click('reachGo')
    act(() => { vi.advanceTimersByTime(5000) })
    expect(vi.getTimerCount()).toBe(0)
    click('reachGo')
    view.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  test('switching to damaged mid-reach draws the damaged path', () => {
    vi.useFakeTimers()
    reduceMotion(false)
    const { click, readout } = setup()
    click('reachGo')
    act(() => { vi.advanceTimersByTime(200) })
    click('reachDamaged')
    act(() => { vi.advanceTimersByTime(5000) })
    expect(readout()).not.toContain(t('reachLanded', 'en'))
    click('reachGo')
    act(() => { vi.advanceTimersByTime(5000) })
    expect(readout()).toContain(t('reachMissed', 'en'))
  })

  test('turning Calm view on mid-reach finishes the reach', () => {
    vi.useFakeTimers()
    reduceMotion(false)
    const { click, readout } = setup()
    click('reachGo')
    act(() => { vi.advanceTimersByTime(200) })
    fireEvent.click(screen.getByRole('checkbox', { name: t('calmView', 'en') }))
    expect(readout()).toContain(t('reachLanded', 'en'))
    expect(screen.getByRole('status')).toHaveTextContent(t('reachDone1', 'en'))
  })

  test('a slow reach in steps 1 and 2 says to reach quickly', () => {
    const { click } = setup()
    click('reachSlow')
    click('reachGo')
    expect(screen.getByRole('status')).toHaveTextContent(t('reachNeedQuick', 'en'))
    click('reachQuick')
    click('reachGo')
    click('reachDamaged')
    click('reachSlow')
    click('reachGo')
    expect(screen.getByRole('status')).toHaveTextContent(t('reachNeedQuick', 'en'))
  })

  test('goalMet mounts finished', () => {
    setup(true)
    expect(screen.getByText(t('reachAllDone', 'en'))).toBeInTheDocument()
  })
})
