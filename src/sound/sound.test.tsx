import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { ContentProvider } from '../content/ContentProvider'
import { LanguageProvider } from '../i18n/LanguageProvider'
import { CardView } from '../lesson/CardView'
import { defaultProgress, loadProgress, saveProgress, STORAGE_KEY } from '../progress/storage'
import { progressStore } from '../progress/store'
import { fixtureBundle } from '../test/fixtures'
import { __setAudioContextFactory, MAX_GAIN, playTone } from './engine'
import { SoundButton } from './SoundButton'
import { SoundSwitch } from './SoundSwitch'

type Call = { kind: string; args: unknown[] }

/** A fake audio context that records frequencies, gain ramps and how many contexts were made. */
function fakeAudio() {
  const log: Call[] = []
  let contexts = 0
  const param = (name: string) => ({
    value: 0,
    setValueAtTime: (...a: unknown[]) => log.push({ kind: `${name}.set`, args: a }),
    linearRampToValueAtTime: (...a: unknown[]) => log.push({ kind: `${name}.linear`, args: a }),
    exponentialRampToValueAtTime: (...a: unknown[]) => log.push({ kind: `${name}.exp`, args: a }),
    cancelScheduledValues: () => {},
  })
  const node = () => ({ connect: () => {}, disconnect: () => {} })
  const factory = () => {
    contexts += 1
    return {
      currentTime: 0, state: 'running', destination: node(),
      resume: () => Promise.resolve(),
      createOscillator: () => ({ ...node(), type: 'sine', frequency: param('freq'), start: () => log.push({ kind: 'start', args: [] }), stop: () => {}, onended: null }),
      createGain: () => ({ ...node(), gain: param('gain') }),
    }
  }
  return { log, factory, contexts: () => contexts }
}

beforeEach(() => progressStore.getState().reset())
afterEach(() => __setAudioContextFactory(null))

const wrap = (ui: React.ReactNode) => render(
  <LanguageProvider><ContentProvider bundle={fixtureBundle()}><MemoryRouter>{ui}</MemoryRouter></ContentProvider></LanguageProvider>,
)

test('playTone uses one context, caps gain at 0.15, and ramps in and out', () => {
  const a = fakeAudio()
  __setAudioContextFactory(a.factory)
  expect(playTone(440, 500)).toBe(true)
  expect(playTone(880, 500)).toBe(true)
  expect(a.contexts()).toBe(1)
  expect(MAX_GAIN).toBeLessThanOrEqual(0.15)
  const gains = a.log.filter((c) => c.kind.startsWith('gain.')).map((c) => c.args[0] as number)
  expect(Math.max(...gains)).toBeLessThanOrEqual(MAX_GAIN)
  expect(a.log.filter((c) => c.kind === 'gain.linear').length).toBeGreaterThanOrEqual(2)
  expect(a.log.filter((c) => c.kind === 'freq.set').map((c) => c.args[0])).toEqual([440, 880])
})

test('with no AudioContext, playTone returns false and the button says sound is unavailable', () => {
  __setAudioContextFactory(() => { throw new Error('no audio') })
  expect(playTone(440, 500)).toBe(false)
  wrap(<SoundButton id="tone-high" />)
  fireEvent.click(screen.getByRole('button', { name: /High tone/ }))
  expect(screen.getByText(/Sound isn't available/)).toBeInTheDocument()
})

test('the switch turns sound off: the button is disabled and nothing plays', () => {
  const a = fakeAudio()
  __setAudioContextFactory(a.factory)
  wrap(<><SoundSwitch /><SoundButton id="tone-high" /></>)
  const sw = screen.getByRole('button', { name: 'Sound' })
  expect(sw).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(sw)
  expect(sw).toHaveAttribute('aria-pressed', 'false')
  expect(progressStore.getState().sound).toBe(false)
  const play = screen.getByRole('button', { name: /High tone/ })
  expect(play).toBeDisabled()
  expect(screen.getByText(/Sound is off/)).toBeInTheDocument()
  expect(a.log.filter((c) => c.kind === 'start')).toHaveLength(0)
})

test('the sound setting is saved, and old saves without it load as on', () => {
  const mem = new Map<string, string>()
  const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v) } }
  saveProgress(storage, { ...defaultProgress(), sound: false })
  expect(loadProgress(storage).sound).toBe(false)
  const old = { ...defaultProgress() } as Record<string, unknown>
  delete old.sound
  mem.set(STORAGE_KEY, JSON.stringify(old))
  expect(loadProgress(storage).sound).toBe(true)
})

test('a card with sound: tone-high shows a play button that plays 4000 Hz, with a volume tip first', () => {
  const a = fakeAudio()
  __setAudioContextFactory(a.factory)
  wrap(<CardView card={{ id: 'c1', body: { en: 'Listen.' }, sound: 'tone-high' }} />)
  expect(screen.getByText(/low volume or headphones/)).toBeInTheDocument()
  act(() => { fireEvent.click(screen.getByRole('button', { name: /High tone/ })) })
  expect(a.log.filter((c) => c.kind === 'freq.set').map((c) => c.args[0])).toEqual([4000])
})
