import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { ContentProvider } from '../content/ContentProvider'
import { LanguageProvider } from '../i18n/LanguageProvider'
import { progressStore } from '../progress/store'
import { fixtureBundle } from '../test/fixtures'
import App from './App'
import { PathScreen } from './PathScreen'

beforeEach(() => progressStore.getState().reset())

const realMatchMedia = window.matchMedia
afterEach(() => { window.matchMedia = realMatchMedia })

function setWide(wide: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: wide, media: query, onchange: null,
    addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

function renderPath(entry = '/') {
  return render(
    <LanguageProvider>
      <ContentProvider bundle={fixtureBundle()}>
        <MemoryRouter initialEntries={[entry]}>
          <PathScreen />
        </MemoryRouter>
      </ContentProvider>
    </LanguageProvider>,
  )
}

test('path shows unit banners and node states', () => {
  renderPath()
  expect(screen.getByText('Unit 1 · Meet the Cells')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Meet the neuron/ })).toHaveAttribute('data-state', 'current')
  expect(screen.getByRole('button', { name: /No two alike/ })).toHaveAttribute('data-state', 'locked')
})

test('a unit without lessons says coming soon', () => {
  renderPath()
  expect(screen.getByText('Unit 3 · Brain Map')).toBeInTheDocument()
  expect(screen.getByText('Coming soon')).toBeInTheDocument()
})

test('content errors show file, path and message instead of the app (Review Focus 5)', () => {
  render(<App loaded={{ errors: [{ file: 'content/lessons/u01/x.yaml', path: 'questions[0].answer', message: 'unknown option "z"' }] }} />)
  expect(screen.getByText(/content\/lessons\/u01\/x\.yaml/)).toBeInTheDocument()
  expect(screen.getByText(/questions\[0\]\.answer/)).toBeInTheDocument()
  expect(screen.getByText(/unknown option "z"/)).toBeInTheDocument()
  expect(screen.queryByText('Unit 1 · Meet the Cells')).not.toBeInTheDocument()
})

test('App renders the path when content is valid', () => {
  render(<App loaded={{ bundle: fixtureBundle(), errors: [] }} />)
  expect(screen.getByText('Unit 1 · Meet the Cells')).toBeInTheDocument()
})

function mainArea(container: HTMLElement) {
  const section = container.querySelector('.path-unit')
  if (!(section instanceof HTMLElement)) throw new Error('no .path-unit section')
  return within(section)
}

test('desktop path lists units and shows only the selected unit', () => {
  setWide(true)
  const { container } = renderPath()
  const nav = screen.getByRole('navigation', { name: 'Units' })
  const buttons = within(nav).getAllByRole('button')
  expect(buttons).toHaveLength(2)
  expect(buttons[0]).toHaveAttribute('aria-current', 'true')
  expect(buttons[1]).not.toHaveAttribute('aria-current')
  expect(screen.getByRole('link', { name: /Meet the neuron/ })).toHaveAttribute('data-state', 'current')
  expect(mainArea(container).queryByText('Coming soon')).not.toBeInTheDocument()
})

test('clicking a unit shows it', () => {
  setWide(true)
  const { container } = renderPath()
  const nav = screen.getByRole('navigation', { name: 'Units' })
  fireEvent.click(within(nav).getAllByRole('button')[1])
  expect(mainArea(container).getByText('Coming soon')).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /Meet the neuron/ })).not.toBeInTheDocument()
  expect(within(nav).getAllByRole('button')[1]).toHaveAttribute('aria-current', 'true')
})

test('?unit= picks the unit and an unknown one falls back', () => {
  setWide(true)
  const first = renderPath('/?unit=u03')
  expect(mainArea(first.container).getByText('Coming soon')).toBeInTheDocument()
  first.unmount()
  renderPath('/?unit=zzz')
  const nav = screen.getByRole('navigation', { name: 'Units' })
  expect(within(nav).getAllByRole('button')[0]).toHaveAttribute('aria-current', 'true')
})

test('narrow screens keep the column', () => {
  setWide(false)
  renderPath()
  expect(screen.queryByRole('navigation', { name: 'Units' })).not.toBeInTheDocument()
  expect(screen.getByText('Unit 1 · Meet the Cells')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /No two alike/ })).toHaveAttribute('data-state', 'locked')
})
