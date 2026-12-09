import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import { progressStore } from '../../progress/store'
import { SwitchSim } from './SwitchSim'

const realMatchMedia = window.matchMedia
const reduceMotion = (on: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
}
beforeEach(() => { progressStore.getState().reset(); reduceMotion(true) })
afterEach(() => { window.matchMedia = realMatchMedia; vi.useRealTimers() })

const setup = (goalMet = false) => {
  const onGoalMet = vi.fn()
  const view = render(<LanguageProvider><SwitchSim onGoalMet={onGoalMet} goalMet={goalMet} /></LanguageProvider>)
  const click = (key: Parameters<typeof t>[0]) => fireEvent.click(screen.getByRole('button', { name: t(key, 'en') }))
  const dopamine = (v: number) => fireEvent.change(screen.getByRole('slider', { name: t('swDopamineLabel', 'en') }), { target: { value: String(v) } })
  const noGo = () => fireEvent.click(screen.getByRole('checkbox', { name: t('swNoGoLost', 'en') }))
  const status = () => screen.getByRole('status').textContent ?? ''
  const readout = () => screen.getByTestId('switch-readout').textContent ?? ''
  return { onGoalMet, click, dopamine, noGo, status, readout, view }
}

describe('the switchboard', () => {
  test('all three steps can be finished in calm view', () => {
    const { onGoalMet, click, dopamine, noGo, status } = setup()
    click('swGo')
    expect(status()).toContain(t('swDone1', 'en'))
    dopamine(90)
    click('swGo')
    expect(status()).toContain(t('swNeedLowDa', 'en'))
    dopamine(50)
    click('swGo')
    click('swAnsExtra')
    expect(status()).toContain(t('swWrongSlow', 'en'))
    click('swAnsSlow')
    expect(status()).toContain(t('swRightSlow', 'en'))
    dopamine(100)
    noGo()
    click('swGo')
    click('swAnsPd')
    expect(status()).toContain(t('swWrongHd', 'en'))
    click('swAnsHd')
    expect(onGoalMet).toHaveBeenCalledTimes(1)
    expect(screen.getByText(t('swAllDone', 'en'))).toBeInTheDocument()
  })

  test('step 3 doesn\'t pass at low dopamine', () => {
    const { click, dopamine, noGo, status } = setup()
    click('swGo')
    dopamine(40)
    click('swGo')
    click('swAnsSlow')
    noGo()
    click('swGo')
    expect(status()).toContain(t('swNeedDaUp', 'en'))
    expect(screen.getByText(t('swStep3', 'en'))).toBeInTheDocument()
  })

  test('pressing Go twice and unmounting leaves no timers', () => {
    vi.useFakeTimers()
    reduceMotion(false)
    const { click, view } = setup()
    click('swGo')
    act(() => { vi.advanceTimersByTime(300) })
    click('swGo')
    act(() => { vi.advanceTimersByTime(3000) })
    expect(vi.getTimerCount()).toBe(0)
    click('swGo')
    view.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  test('changing dopamine mid-round shows the new settings\' result', () => {
    vi.useFakeTimers()
    reduceMotion(false)
    const { click, dopamine, readout } = setup()
    click('swGo')
    act(() => { vi.advanceTimersByTime(300) })
    dopamine(10)
    act(() => { vi.advanceTimersByTime(3000) })
    expect(readout()).toBe(t('swNone', 'en'))
    click('swGo')
    act(() => { vi.advanceTimersByTime(3000) })
    expect(readout()).toContain(t('swResultNone', 'en'))
  })

  test('goalMet mounts finished', () => {
    setup(true)
    expect(screen.getByText(t('swAllDone', 'en'))).toBeInTheDocument()
  })
})
