import { act, render, renderHook } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { useCalmView, useTicker } from './calm'

const realMatchMedia = window.matchMedia
afterEach(() => {
  window.matchMedia = realMatchMedia
  vi.useRealTimers()
})

function stubReducedMotion(reduce: boolean) {
  window.matchMedia = ((q: string) => ({ matches: reduce && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
}

test('calm view starts on when the device asks for reduced motion', () => {
  stubReducedMotion(true)
  const { result } = renderHook(() => useCalmView())
  expect(result.current[0]).toBe(true)
})

test('calm view starts off otherwise', () => {
  stubReducedMotion(false)
  const { result } = renderHook(() => useCalmView())
  expect(result.current[0]).toBe(false)
  act(() => result.current[1](true))
  expect(result.current[0]).toBe(true)
})

test('the ticker runs while running and stops on unmount', () => {
  vi.useFakeTimers()
  const onTick = vi.fn()
  function T({ running }: { running: boolean }) { useTicker(onTick, running, 100); return null }
  const { rerender, unmount } = render(<T running={false} />)
  act(() => { vi.advanceTimersByTime(300) })
  expect(onTick).toHaveBeenCalledTimes(0)
  rerender(<T running />)
  act(() => { vi.advanceTimersByTime(300) })
  expect(onTick).toHaveBeenCalledTimes(3)
  unmount()
  act(() => { vi.advanceTimersByTime(300) })
  expect(onTick).toHaveBeenCalledTimes(3)
})
