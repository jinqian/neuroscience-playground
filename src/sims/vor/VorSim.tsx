import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../i18n/LanguageProvider'
import { t, type UiKey } from '../../i18n/t'
import type { SimProps } from '../../lab/types'
import { CalmSwitch, TICK_MS, TICK_S, useCalmView, useTicker } from '../calm'
import {
  checkTask, eyeAngle, isSteady, MAGNIFIED_GAIN, GAIN_MAX, GAIN_MIN, headAngle, neededGain, peakSlip, practise, slip, VOR_TASKS,
} from './model'

const TASK_TEXT: Record<(typeof VOR_TASKS)[number], UiKey> = {
  steady: 'vorTaskSteady', glasses: 'vorTaskGlasses', learn: 'vorTaskLearn',
}
const START_GAIN = 0.6
/** Pixels per degree the image moves across the view. */
const PX_PER_DEG = 3

type Feedback = { ok: boolean; text: string } | null

/** The head from above, nose up. Positive angles turn it to the left (anticlockwise). */
function HeadPicture({ head, eye, label }: { head: number; eye: number; label: string }) {
  const gaze = head + eye
  return (
    <svg viewBox="0 0 200 200" className="vor__svg" role="img" aria-label={label}>
      <line x1="100" y1="110" x2="100" y2="8" className="vor__target-line" />
      <circle cx="100" cy="8" r="5" className="vor__target" />
      <g transform={`rotate(${-gaze} 100 110)`}>
        <line x1="100" y1="110" x2="100" y2="20" className="vor__gaze" />
      </g>
      <g transform={`rotate(${-head} 100 110)`}>
        <ellipse cx="100" cy="120" rx="44" ry="50" className="vor__head" />
        <path d="M93 72 L100 60 L107 72 Z" className="vor__nose" />
        <ellipse cx="84" cy="88" rx="9" ry="6" className="vor__eye" />
        <ellipse cx="116" cy="88" rx="9" ry="6" className="vor__eye" />
        <circle cx={84 - eye * 0.25} cy="86" r="3.5" className="vor__pupil" />
        <circle cx={116 - eye * 0.25} cy="86" r="3.5" className="vor__pupil" />
      </g>
    </svg>
  )
}

/** What the eye sees: a letter that stays still, or drifts and smears with slip. Calm view shows an arrow instead of a smear. */
function EyeView({ offset, slipNow, calm, label }: { offset: number; slipNow: number; calm: boolean; label: string }) {
  const x = 100 + offset * PX_PER_DEG
  const blur = calm ? 0 : Math.min(6, Math.abs(slipNow) / 12)
  // The letter sits at 100 + offset·PX_PER_DEG, so it moves across the view at slip·PX_PER_DEG.
  const arrow = Math.max(-80, Math.min(80, slipNow * 1.5))
  return (
    <figure className="vor__view">
      <svg viewBox="0 0 200 140" role="img" aria-label={label}>
        <defs>
          <filter id="vor-smear" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter>
        </defs>
        <rect x="1" y="1" width="198" height="138" rx="12" className="vor__frame" />
        <text x={x} y="96" textAnchor="middle" className="vor__letter" filter={blur > 0.2 ? 'url(#vor-smear)' : undefined}>E</text>
        {calm && Math.abs(arrow) > 2 && (
          <g className="vor__arrow">
            <line x1={100} x2={100 + arrow} y1="122" y2="122" />
            <path d={`M${100 + arrow} 122 l${arrow > 0 ? -8 : 8} -6 v12 Z`} />
          </g>
        )}
      </svg>
      <figcaption>{label}</figcaption>
    </figure>
  )
}

/** Tune the reflex that keeps the eyes steady as the head turns; then let the cerebellum do it. */
export function VorSim({ onGoalMet, goalMet: reached }: SimProps) {
  const { lang } = useLang()
  const [calm, setCalm] = useCalmView()
  const [time, setTime] = useState(0)
  // A finished Lab shows where the learning ended: magnifying glasses on, the gain retuned.
  const [gain, setGain] = useState(reached ? MAGNIFIED_GAIN : START_GAIN)
  const [glasses, setGlasses] = useState(reached)
  const [task, setTask] = useState(reached ? VOR_TASKS.length : 0)
  const [sessions, setSessions] = useState(0)
  const [feedback, setFeedback] = useState<Feedback>(null)
  const goalSent = useRef(reached)
  const done = task >= VOR_TASKS.length
  const current = VOR_TASKS[task]
  const learning = current === 'learn'
  const fmt = (n: number, digits = 2) =>
    new Intl.NumberFormat(lang === 'zh' ? 'zh-CN' : lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n)

  useEffect(() => {
    if (done && !goalSent.current) { goalSent.current = true; onGoalMet() }
  }, [done, onGoalMet])

  useTicker(() => setTime((x) => x + TICK_S), !calm, TICK_MS)

  const say = (ok: boolean, key: UiKey, vars?: Record<string, string | number>) => setFeedback({ ok, text: t(key, lang, vars) })

  const check = () => {
    if (current !== 'steady' && current !== 'glasses') return
    if (current === 'steady' && glasses) { say(false, 'vorGlassesOff'); return }
    if (current === 'glasses' && !glasses) { say(false, 'vorGlassesNeeded'); return }
    if (checkTask(current, gain, glasses)) {
      if (current === 'steady') {
        say(true, 'vorDoneSteady')
        setGlasses(true)
      } else {
        say(true, 'vorDoneGlasses')
        setGain(1)
        setSessions(0)
      }
      setTask((n) => n + 1)
      return
    }
    say(false, gain < neededGain(glasses) ? 'vorSlipAgainst' : 'vorSlipWith')
  }

  const practiseOnce = () => {
    if (!learning) return
    const g = practise(gain, true)
    const n = sessions + 1
    setGain(g)
    setSessions(n)
    if (checkTask('learn', g, true)) {
      say(true, 'vorDoneLearn')
      setTask((k) => k + 1)
    } else {
      say(true, 'vorSession', { n, g: fmt(g) })
    }
  }

  const head = headAngle(time)
  const eye = eyeAngle(time, gain)
  const offset = (neededGain(glasses) - gain) * head
  const slipNow = slip(time, gain, glasses)
  const peak = peakSlip(gain, glasses)
  const state: UiKey = isSteady(gain, glasses) ? 'vorSteadyNow' : peak > 0 ? 'vorSlipNowAgainst' : 'vorSlipNowWith'

  return (
    <div className="sim vor">
      {done ? (
        <p className="lesion__case lesion__case--done">{t('vorAllDone', lang)}</p>
      ) : (
        <div className="lesion__case">
          <span className="bench__eyebrow">{t('vorTaskCount', lang, { n: task + 1, total: VOR_TASKS.length })}</span>
          <p>{t(TASK_TEXT[current], lang)}</p>
        </div>
      )}

      <div className="chair__top">
        <CalmSwitch calm={calm} onChange={setCalm} />
        {calm && <button type="button" className="btn btn--secondary" onClick={() => setTime((x) => x + 1)}>{t('calmNext', lang)}</button>}
      </div>
      {calm && <p className="calm-note">{t('calmNote', lang)}</p>}

      <div className="vor__board">
        <HeadPicture head={head} eye={eye} label={t('vorHead', lang)} />
        <EyeView offset={offset} slipNow={slipNow} calm={calm} label={t('vorSees', lang)} />
      </div>
      <p className="sim__readout">
        {t(state, lang)} {t('vorSlip', lang, { n: fmt(Math.abs(peak), 0) })}
      </p>

      <label className="vor__gain">
        <span className="sim__label">{t('vorGain', lang, { g: fmt(gain) })}</span>
        <input type="range" min={GAIN_MIN} max={GAIN_MAX} step={0.01} value={gain} disabled={learning || done}
          onChange={(e) => setGain(Number(e.target.value))} />
      </label>
      <div className="chair__controls">
        <span id="vor-glasses" className="vor__glasses-label">{t('vorGlasses', lang)}</span>
        <div className="seg" role="group" aria-labelledby="vor-glasses">
          <button type="button" aria-pressed={!glasses} disabled={learning || done} onClick={() => setGlasses(false)}>{t('vorGlassesNone', lang)}</button>
          <button type="button" aria-pressed={glasses} disabled={learning || done} onClick={() => setGlasses(true)}>{t('vorGlassesOn', lang)}</button>
        </div>
        {!done && !learning && <button type="button" className="btn btn--primary" onClick={check}>{t('vorCheck', lang)}</button>}
        {learning && <button type="button" className="btn btn--primary" onClick={practiseOnce}>{t('vorPractise', lang)}</button>}
      </div>
      <p className={feedback?.ok ? 'lesion__ok' : 'sim__wrong'} role="status">{feedback?.text ?? ''}</p>
      <p className="calm-note">{t('vorEveryday', lang)}</p>
    </div>
  )
}
