import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import { progressStore } from '../../progress/store'
import { TickleSim } from './TickleSim'

const realMatchMedia = window.matchMedia
const reduceMotion = (on: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
}
beforeEach(() => { progressStore.getState().reset(); reduceMotion(true) })
afterEach(() => { window.matchMedia = realMatchMedia; vi.useRealTimers() })

const setup = (goalMet = false) => {
  const onGoalMet = vi.fn()
  const view = render(<LanguageProvider><TickleSim onGoalMet={onGoalMet} goalMet={goalMet} /></LanguageProvider>)
  const click = (key: Parameters<typeof t>[0]) => fireEvent.click(screen.getByRole('button', { name: t(key, 'en') }))
  const slide = (key: Parameters<typeof t>[0], v: number) => fireEvent.change(screen.getByRole('slider', { name: t(key, 'en') }), { target: { value: String(v) } })
  return { onGoalMet, click, slide, view }
}

describe('tickle yourself', () => {
  test('all three steps can be finished in calm view', () => {
    const { onGoalMet, click, slide } = setup()
    click('tickleStroke')
    expect(screen.getByRole('status')).toHaveTextContent(t('tickleDone1', 'en'))
    slide('tickleDelayLabel', 50)
    click('tickleStroke')
    expect(screen.getByRole('status')).toHaveTextContent(t('tickleNotYet', 'en'))
    slide('tickleDelayLabel', 200)
    click('tickleStroke')
    expect(screen.getByRole('status')).toHaveTextContent(t('tickleDone2', 'en'))
    click('tickleOther')
    click('tickleStroke')
    click('tickleWhySkin')
    expect(screen.getByRole('status')).toHaveTextContent(t('tickleWrongWhy', 'en'))
    click('tickleWhyCopy')
    expect(onGoalMet).toHaveBeenCalledTimes(1)
    expect(screen.getByText(t('tickleAllDone', 'en'))).toBeInTheDocument()
  })

  test('step 2 doesn\'t pass with someone else stroking', () => {
    const { click, slide } = setup()
    click('tickleStroke')
    slide('tickleDelayLabel', 300)
    click('tickleOther')
    click('tickleStroke')
    expect(screen.getByRole('status')).toHaveTextContent(t('tickleNeedSelf', 'en'))
    expect(screen.getByText(t('tickleStep2', 'en'))).toBeInTheDocument()
  })

  test('stroking and unmounting leaves no timers', () => {
    vi.useFakeTimers()
    reduceMotion(false)
    const { click, view } = setup()
    click('tickleStroke')
    click('tickleStroke')
    view.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  test('step 1 with a delay set says to set it back to zero', () => {
    const { click, slide } = setup()
    slide('tickleDelayLabel', 100)
    click('tickleStroke')
    expect(screen.getByRole('status')).toHaveTextContent(t('tickleNeedZero', 'en'))
  })

  test('goalMet mounts finished', () => {
    setup(true)
    expect(screen.getByText(t('tickleAllDone', 'en'))).toBeInTheDocument()
  })
})
