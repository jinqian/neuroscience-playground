import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { LanguageProvider } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import { progressStore } from '../../progress/store'
import { PrismSim } from './PrismSim'

const realMatchMedia = window.matchMedia
const reduceMotion = (on: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
}
beforeEach(() => { progressStore.getState().reset(); reduceMotion(true) })
afterEach(() => { window.matchMedia = realMatchMedia })

const setup = (goalMet = false) => {
  const onGoalMet = vi.fn()
  const view = render(<LanguageProvider><PrismSim onGoalMet={onGoalMet} goalMet={goalMet} /></LanguageProvider>)
  const click = (key: Parameters<typeof t>[0]) => fireEvent.click(screen.getByRole('button', { name: t(key, 'en') }))
  const inGroup = (group: Parameters<typeof t>[0], key: Parameters<typeof t>[0]) =>
    fireEvent.click(within(screen.getByRole('group', { name: t(group, 'en') })).getByRole('button', { name: t(key, 'en') }))
  const status = () => screen.getByRole('status').textContent ?? ''
  return { onGoalMet, click, inGroup, status, view }
}

describe('prism goggles', () => {
  test('all three steps can be finished in calm view', () => {
    const { onGoalMet, click, inGroup, status } = setup()
    inGroup('prismGoggles', 'prismOn')
    for (let i = 0; i < 20 && !status().includes(t('prismDone1', 'en')); i++) click('prismThrow')
    expect(status()).toContain(t('prismDone1', 'en'))
    inGroup('prismGoggles', 'prismOff')
    click('prismThrow')
    click('prismAfterRight')
    expect(status()).toContain(t('prismWrongAfter', 'en'))
    click('prismAfterLeft')
    expect(status()).toContain(t('prismRightAfter', 'en'))
    inGroup('reachCerebellum', 'reachDamaged')
    inGroup('prismGoggles', 'prismOn')
    for (let i = 0; i < 10; i++) click('prismThrow')
    click('prismDamagedNoLearn')
    expect(onGoalMet).toHaveBeenCalledTimes(1)
    expect(screen.getByText(t('prismAllDone', 'en'))).toBeInTheDocument()
  })

  test('damaged throws don\'t count towards step 1', () => {
    const { click, inGroup } = setup()
    inGroup('reachCerebellum', 'reachDamaged')
    inGroup('prismGoggles', 'prismOn')
    for (let i = 0; i < 30; i++) click('prismThrow')
    inGroup('prismGoggles', 'prismOff')
    for (let i = 0; i < 5; i++) click('prismThrow')
    expect(screen.getByText(t('prismStep1', 'en'))).toBeInTheDocument()
  })

  test('goalMet mounts finished', () => {
    setup(true)
    expect(screen.getByText(t('prismAllDone', 'en'))).toBeInTheDocument()
  })
})
