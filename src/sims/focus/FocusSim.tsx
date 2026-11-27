import { useEffect, useRef, useState } from 'react'
import { EyeRaysArt } from '../../illustrations/eyeRays'
import { useLang } from '../../i18n/LanguageProvider'
import { t, type UiKey } from '../../i18n/t'
import type { SimProps } from '../../lab/types'
import { Button } from '../../ui/Button'
import { EYE_LENGTH, imageOffsetMm, LENS_MAX, LENS_MIN, TASKS, taskSolvable, where, type Glasses } from './model'

const DESC: Record<string, UiKey> = { t1: 'focusT1', t2: 'focusT2', t3: 'focusT3', t4: 'focusT4' }
const SOLVED: Record<string, UiKey> = { t1: 'focusSolvedT1', t2: 'focusSolvedT2', t3: 'focusSolvedT3', t4: 'focusSolvedT4' }
const WHERE: Record<string, UiKey> = { front: 'focusFront', on: 'focusOn', behind: 'focusBehind' }
const GLASSES: Record<Glasses, UiKey> = { none: 'glassesNone', minus: 'glassesMinus', plus: 'glassesPlus' }

type Feedback = { kind: 'solved'; id: string } | { kind: 'not-yet' } | { kind: 'wrong-glasses'; glasses: Glasses }

/** Four eyes to bring into focus: a relaxed lens, a rounded lens, and two that need glasses. */
export function FocusSim({ onGoalMet, goalMet: reached }: SimProps) {
  const { lang } = useLang()
  const [index, setIndex] = useState(reached ? TASKS.length : 0)
  const [lens, setLens] = useState(TASKS[0].start)
  const [glasses, setGlasses] = useState<Glasses>('none')
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const goalSent = useRef(reached)
  const done = index >= TASKS.length

  useEffect(() => {
    if (done && !goalSent.current) { goalSent.current = true; onGoalMet() }
  }, [done, onGoalMet])

  const task = TASKS[Math.min(index, TASKS.length - 1)]
  const worn = task.glasses ? glasses : 'none'
  const offset = imageOffsetMm(task.eye, task.object, lens, worn)

  const check = () => {
    if (done) return
    if (taskSolvable(task, lens, worn)) {
      setFeedback({ kind: 'solved', id: task.id })
      setIndex((i) => i + 1)
      setLens(TASKS[index + 1]?.start ?? 0)
      setGlasses('none')
    } else if (task.glasses && worn !== 'none' && worn !== task.fix) {
      setFeedback({ kind: 'wrong-glasses', glasses: worn })
    } else {
      setFeedback({ kind: 'not-yet' })
    }
  }

  const message = !feedback ? ''
    : feedback.kind === 'solved' ? t(SOLVED[feedback.id], lang)
    : feedback.kind === 'wrong-glasses' ? t(feedback.glasses === 'minus' ? 'whyMinusWrong' : 'whyPlusWrong', lang)
    : `${t('focusNotYet', lang)} ${t(WHERE[where(offset)], lang)}`

  return (
    <div className="sim focus">
      {done ? (
        <p className="lesion__case lesion__case--done">{t('focusAllSolved', lang)}</p>
      ) : (
        <>
          <div className="lesion__case">
            <span className="bench__eyebrow">{t('focusTask', lang, { n: index + 1, total: TASKS.length })}</span>
            <p>{t(DESC[task.id], lang)}</p>
          </div>
          <div className="unfold__art">
            <EyeRaysArt eyeLengthMm={EYE_LENGTH[task.eye]} object={task.object} lens={lens} offsetMm={offset} glasses={worn} />
          </div>
          <label className="sim__label focus__slider">
            <span>{t('focusLens', lang)}</span>
            <input type="range" min={LENS_MIN} max={LENS_MAX} step={0.5} value={lens} aria-label={t('focusLens', lang)}
              onChange={(e) => { setLens(Number(e.target.value)); setFeedback(null) }} />
          </label>
          {task.glasses && (
            <div className="chips" role="group" aria-label={t('glassesPick', lang)}>
              {(['none', 'minus', 'plus'] as const).map((g) => (
                <button key={g} type="button" className="chip" aria-pressed={glasses === g} onClick={() => { setGlasses(g); setFeedback(null) }}>{t(GLASSES[g], lang)}</button>
              ))}
            </div>
          )}
          <p className="artery__deficit" aria-live="polite">{t(WHERE[where(offset)], lang)}</p>
          <Button onClick={check}>{t('focusCheck', lang)}</Button>
        </>
      )}
      <p className={feedback?.kind === 'solved' ? 'lesion__ok' : 'sim__wrong'} role="status">{message}</p>
    </div>
  )
}
