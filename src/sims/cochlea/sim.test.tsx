import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import { progressStore } from '../../progress/store'
import { __setAudioContextFactory } from '../../sound/engine'
import { CochleaSim } from './CochleaSim'
import { hzToSlider, MYSTERY_HZ, placeOf } from './model'

beforeEach(() => progressStore.getState().reset())
afterEach(() => __setAudioContextFactory(null))

const setup = (goalMet = false) => {
  const onGoalMet = vi.fn()
  render(<LanguageProvider><CochleaSim onGoalMet={onGoalMet} goalMet={goalMet} /></LanguageProvider>)
  const setHz = (hz: number) => fireEvent.change(screen.getByRole('slider'), { target: { value: String(hzToSlider(hz)) } })
  const play = () => act(() => { fireEvent.click(screen.getByRole('button', { name: t('cochleaPlay', 'en') })) })
  /** Taps the strip segment whose centre is nearest a place. */
  const tapPlace = (x: number) => {
    const spots = screen.getAllByRole('button', { name: /^Spot \d+/ })
    const i = Math.min(spots.length - 1, Math.floor((1 - x) * spots.length))
    fireEvent.click(spots[i])
  }
  return { onGoalMet, setHz, play, tapPlace }
}

describe('cochlea sim', () => {
  test('with sound off the mystery pitch is shown as a number and the Lab can be finished', () => {
    progressStore.getState().setSound(false)
    const { onGoalMet, setHz, play, tapPlace } = setup()
    setHz(1000); play()
    expect(screen.getByRole('status')).toHaveTextContent(t('cochleaNotYetHigh', 'en'))
    setHz(6000); play()
    expect(screen.getByRole('status')).toHaveTextContent(t('cochleaDoneHigh', 'en'))
    setHz(200); play()
    expect(screen.getByRole('status')).toHaveTextContent(t('cochleaDoneLow', 'en'))
    const mystery = MYSTERY_HZ[1]
    expect(screen.getByText(t('cochleaMysteryNumber', 'en', { hz: '1,200' }))).toBeInTheDocument()
    tapPlace(placeOf(mystery))
    expect(screen.getByRole('status')).toHaveTextContent(t('cochleaDoneMystery', 'en'))
    fireEvent.click(screen.getByRole('button', { name: t('cochleaAmpOff', 'en') }))
    play()
    fireEvent.click(screen.getByRole('button', { name: t('cochleaAmpLouder', 'en') }))
    expect(screen.getByRole('status')).toHaveTextContent(t('cochleaAmpWrong', 'en'))
    fireEvent.click(screen.getByRole('button', { name: t('cochleaAmpBlur', 'en') }))
    expect(onGoalMet).toHaveBeenCalledTimes(1)
  })

  test('with sound on, the mystery tone plays but its wave is not drawn', () => {
    const freqs: number[] = []
    const param = () => ({ value: 0, setValueAtTime: (v: number) => freqs.push(v), linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} })
    __setAudioContextFactory(() => ({
      currentTime: 0, state: 'running', destination: {}, resume: () => Promise.resolve(),
      createOscillator: () => ({ type: 'sine', frequency: param(), connect: () => {}, start: () => {}, stop: () => {} }),
      createGain: () => ({ gain: { value: 0, setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }, connect: () => {} }),
    }))
    const { setHz, play } = setup()
    setHz(6000); play()
    setHz(200); play()
    expect(screen.queryByText(/The mystery tone is/)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: t('cochleaPlayMystery', 'en') }))
    expect(freqs).toContain(MYSTERY_HZ[1])
    expect(document.querySelector('[data-wave="mystery"]')).toBeNull()
  })

  test('a wrong tap on the mystery tone says so and stays on the task', () => {
    progressStore.getState().setSound(false)
    const { setHz, play, tapPlace } = setup()
    setHz(6000); play()
    setHz(200); play()
    tapPlace(0.95)
    expect(screen.getByRole('status')).toHaveTextContent(t('cochleaMissMystery', 'en'))
  })

  test('goalMet mounts finished', () => {
    const { onGoalMet } = setup(true)
    expect(screen.getByText(t('cochleaAllDone', 'en'))).toBeInTheDocument()
    expect(onGoalMet).not.toHaveBeenCalled()
  })
})

test('when the browser can\'t play sound, the Lab says so and shows the mystery pitch as a number (review I1)', () => {
  __setAudioContextFactory(() => { throw new Error('no audio') })
  const { setHz, play } = setup()
  setHz(6000); play()
  expect(screen.getByText(t('soundUnavailable', 'en'))).toBeInTheDocument()
  setHz(200); play()
  expect(screen.getByText(t('cochleaMysteryNumber', 'en', { hz: '1,200' }))).toBeInTheDocument()
})
