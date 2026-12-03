import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n/LanguageProvider'
import { t } from '../i18n/t'

/** One tick of a moving Lab: 100 ms of screen time, 0.1 s of model time. "Next second" runs ten. */
export const TICK_MS = 100
export const TICK_S = 0.1
export const TICKS_PER_SECOND = 10

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/** Whether a Lab shows its calm view: nothing moves on its own. On at first when the device asks for reduced motion. */
export function useCalmView(): [boolean, (on: boolean) => void] {
  const [calm, setCalm] = useState(prefersReducedMotion)
  return [calm, setCalm]
}

/** Calls onTick every `ms` while running; stops when running turns false or the Lab closes. */
export function useTicker(onTick: () => void, running: boolean, ms: number): void {
  const latest = useRef(onTick)
  useEffect(() => { latest.current = onTick })
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => latest.current(), ms)
    return () => clearInterval(id)
  }, [running, ms])
}

/** The calm-view switch shown in Labs built on motion. */
export function CalmSwitch({ calm, onChange }: { calm: boolean; onChange: (on: boolean) => void }) {
  const { lang } = useLang()
  return (
    <label className="calm-switch">
      <input type="checkbox" checked={calm} onChange={(e) => onChange(e.target.checked)} />
      <span>{t('calmView', lang)}</span>
    </label>
  )
}
