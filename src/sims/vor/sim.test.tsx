import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import { progressStore } from '../../progress/store'
import { VorSim } from './VorSim'

const realMatchMedia = window.matchMedia
beforeEach(() => {
  progressStore.getState().reset()
  window.matchMedia = ((q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
})
afterEach(() => { window.matchMedia = realMatchMedia })

const setup = (goalMet = false) => {
  const onGoalMet = vi.fn()
  render(<LanguageProvider><VorSim onGoalMet={onGoalMet} goalMet={goalMet} /></LanguageProvider>)
  const click = (key: Parameters<typeof t>[0]) => fireEvent.click(screen.getByRole('button', { name: t(key, 'en') }))
  const slider = () => screen.getByRole('slider')
  const setGain = (g: number) => fireEvent.change(slider(), { target: { value: String(g) } })
  return { onGoalMet, click, slider, setGain }
}

describe('reflex tuner', () => {
  test('all three tasks can be finished in calm view', () => {
    const { onGoalMet, click, slider, setGain } = setup()
    expect(screen.getByRole('checkbox', { name: t('calmView', 'en') })).toBeChecked()
    click('calmNext')
    setGain(1)
    click('vorCheck')
    expect(screen.getByText(t('vorDoneSteady', 'en'))).toBeInTheDocument()
    expect(screen.getByRole('button', { name: t('vorGlassesOn', 'en') })).toHaveAttribute('aria-pressed', 'true')
    setGain(1.5)
    click('vorCheck')
    expect(screen.getByText(t('vorDoneGlasses', 'en'))).toBeInTheDocument()
    expect(slider()).toBeDisabled()
    for (let i = 0; i < 6; i++) click('vorPractise')
    expect(onGoalMet).not.toHaveBeenCalled()
    click('vorPractise')
    expect(onGoalMet).toHaveBeenCalledTimes(1)
    expect(screen.getByText(t('vorAllDone', 'en'))).toBeInTheDocument()
  })

  test('the slider is locked in task 3, which starts again from gain 1', () => {
    const { click, slider, setGain } = setup()
    setGain(1); click('vorCheck')
    setGain(1.5); click('vorCheck')
    expect(slider()).toBeDisabled()
    expect(slider()).toHaveValue('1')
    click('vorPractise')
    expect(slider()).toHaveValue('1.15')
  })

  test('steady does not pass with the glasses on', () => {
    const { click, setGain } = setup()
    click('vorGlassesOn')
    setGain(1.5)
    click('vorCheck')
    expect(screen.getByRole('status')).toHaveTextContent(t('vorGlassesOff', 'en'))
  })

  test('a gain too low says the image slides against the head, too high with it', () => {
    const { click, setGain } = setup()
    setGain(0.7)
    click('vorCheck')
    expect(screen.getByRole('status')).toHaveTextContent(t('vorSlipAgainst', 'en'))
    setGain(1.4)
    click('vorCheck')
    expect(screen.getByRole('status')).toHaveTextContent(t('vorSlipWith', 'en'))
  })

  test('a finished tuner mounts steady, with the glasses on', () => {
    setup(true)
    expect(screen.getByText(new RegExp(t('vorSteadyNow', 'en')))).toBeInTheDocument()
    expect(screen.getByRole('button', { name: t('vorGlassesOn', 'en') })).toHaveAttribute('aria-pressed', 'true')
  })

  test('the readout and Check agree at the edge of the tolerance', () => {
    const { click, setGain } = setup()
    setGain(0.95)
    expect(screen.getByText(new RegExp(t('vorSteadyNow', 'en')))).toBeInTheDocument()
    click('vorCheck')
    expect(screen.getByText(t('vorDoneSteady', 'en'))).toBeInTheDocument()
  })

  test('goalMet mounts finished', () => {
    setup(true)
    expect(screen.getByText(t('vorAllDone', 'en'))).toBeInTheDocument()
  })
})
