import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import { progressStore } from '../../progress/store'
import { ROOM_MAX, run, RUN_MINUTES, START } from './model'
import { ThermostatSim } from './ThermostatSim'

const realMatchMedia = window.matchMedia
const reduceMotion = (on: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
}
beforeEach(() => { progressStore.getState().reset(); reduceMotion(true) })
afterEach(() => { window.matchMedia = realMatchMedia; vi.useRealTimers() })

/** The texts keep non-breaking spaces before °C, which the default matcher would fold away. */
const raw = { normalizer: (x: string) => x.trim() }

const setup = (goalMet = false) => {
  const onGoalMet = vi.fn()
  const view = render(<LanguageProvider><ThermostatSim onGoalMet={onGoalMet} goalMet={goalMet} /></LanguageProvider>)
  const click = (key: Parameters<typeof t>[0]) => fireEvent.click(screen.getByRole('button', { name: t(key, 'en') }))
  const room = (v: number) => fireEvent.change(screen.getByRole('slider', { name: t('thRoomLabel', 'en') }), { target: { value: String(v) } })
  const target = (v: number) => fireEvent.change(screen.getByRole('slider', { name: t('thTargetLabel', 'en') }), { target: { value: String(v) } })
  const status = () => screen.getByRole('status').textContent ?? ''
  const readout = () => screen.getByTestId('thermo-readout').textContent ?? ''
  return { onGoalMet, click, room, target, status, readout, view }
}

const finishStep1 = (u: ReturnType<typeof setup>) => {
  u.room(5); u.click('thRun')
  expect(u.status()).toContain(t('thHoldCold', 'en'))
  u.room(35); u.click('thRun')
  expect(u.status()).toContain(t('thDone1', 'en'))
}

describe('the thermostat', () => {
  test('all three steps can be finished in calm view', () => {
    const u = setup()
    finishStep1(u)
    u.target(39); u.room(22); u.click('thRun')
    expect(screen.getByText(t('thStep2Ask', 'en'), raw)).toBeInTheDocument()
    u.click('thAnsRoom')
    expect(u.status()).toContain(t('thWrongFever', 'en'))
    u.click('thAnsTarget')
    expect(u.status()).toContain(t('thRightFever', 'en'))
    u.target(37); u.room(40); u.click('thHard'); u.click('thRun')
    u.click('thAnsTargetRose')
    expect(u.status()).toContain(t('thWrongHeat', 'en'))
    u.click('thAnsOverwhelmed')
    expect(u.onGoalMet).toHaveBeenCalledTimes(1)
    expect(screen.getByText(t('thAllDone', 'en'), raw)).toBeInTheDocument()
  })

  test('the fever step is not passed with a normal target', () => {
    const u = setup()
    finishStep1(u)
    u.room(22); u.click('thRun')
    expect(u.status()).toContain(t('thNeedFever', 'en'))
    expect(screen.getByText(t('thStep2', 'en'), raw)).toBeInTheDocument()
  })

  test('running twice and unmounting leaves no timers', () => {
    vi.useFakeTimers()
    reduceMotion(false)
    const { click, view } = setup()
    click('thRun')
    act(() => { vi.advanceTimersByTime(300) })
    click('thRun')
    act(() => { vi.advanceTimersByTime(5000) })
    expect(vi.getTimerCount()).toBe(0)
    click('thRun')
    view.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  test('changing the room mid-run shows the new settings\' result', () => {
    vi.useFakeTimers()
    reduceMotion(false)
    const { click, room, readout } = setup()
    click('thRun')
    act(() => { vi.advanceTimersByTime(300) })
    room(5)
    act(() => { vi.advanceTimersByTime(5000) })
    expect(readout()).toBe(t('thReadNone', 'en'))
    click('thRun')
    act(() => { vi.advanceTimersByTime(5000) })
    const cold = run(START, { room: 5, effort: 'rest', target: 37, flash: false }, RUN_MINUTES).final
    expect(readout()).toContain(cold.toFixed(1))
  })

  test('a hot room too hot to hold at rest says so, instead of asking for a hot room', () => {
    const u = setup()
    u.room(ROOM_MAX); u.click('thRun')
    expect(u.status()).toContain(t('thTooHot', 'en'))
  })

  test('after a hot flash ends, the readout says the body feels comfortable', () => {
    const u = setup()
    u.click('thFlash')
    expect(u.readout()).toContain(t('thFeelsOk', 'en'))
  })

  test('the room slider stops at the hottest room the model allows', () => {
    setup()
    expect(screen.getByRole('slider', { name: t('thRoomLabel', 'en') })).toHaveAttribute('max', String(ROOM_MAX))
  })

  test('goalMet mounts finished', () => {
    setup(true)
    expect(screen.getByText(t('thAllDone', 'en'), raw)).toBeInTheDocument()
  })
})
