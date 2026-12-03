import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../i18n/LanguageProvider'
import { t, type UiKey } from '../../i18n/t'
import type { SimProps } from '../../lab/types'
import { CalmSwitch, TICK_MS, TICK_S, TICKS_PER_SECOND, useCalmView, useTicker } from '../calm'
import {
  beat, EYE_LIMIT, expectedBeatAfterStop, initial, rates, REST, setSpin, settled, SPIN, step, STEPS,
  type ChairState, type Side,
} from './model'

const STEP_TEXT: Record<(typeof STEPS)[number], UiKey> = {
  'spin-left': 'chairStep1', 'stop-settled': 'chairStep2', 'which-beat': 'chairStep3', 'patient-ear': 'chairStep4',
}
const RATE_MAX = 240
const TRACE_W = 300
const TRACE_H = 120
const TRACE_N = 80

type Feedback = { ok: boolean; key: UiKey } | null

/** The person on the chair, from above: nose up, their left on the screen's left. */
function ChairPicture({ s, label }: { s: ChairState; label: string }) {
  const pupil = (-s.eye / EYE_LIMIT) * 4
  return (
    <svg viewBox="0 0 200 200" className="chair__svg" role="img" aria-label={label}>
      <circle cx="100" cy="100" r="84" className="chair__floor" />
      <g transform={`rotate(${-s.angle} 100 100)`}>
        <circle cx="100" cy="112" r="56" className="chair__seat" />
        <ellipse cx="100" cy="108" rx="48" ry="26" className="chair__shoulders" />
        <circle cx="100" cy="96" r="30" className="chair__head" />
        <path d="M94 66 L100 56 L106 66 Z" className="chair__nose" />
        <ellipse cx="88" cy="76" rx="7" ry="5" className="chair__eye" />
        <ellipse cx="112" cy="76" rx="7" ry="5" className="chair__eye" />
        <circle cx={88 + pupil} cy="76" r="3" className="chair__pupil" />
        <circle cx={112 + pupil} cy="76" r="3" className="chair__pupil" />
      </g>
    </svg>
  )
}

function RateBars({ s }: { s: ChairState }) {
  const { lang } = useLang()
  const r = rates(s)
  const bar = (side: Side, value: number) => (
    <div className="chair__bar" key={side}>
      <div className="chair__bar-track">
        <div className="chair__bar-rest" style={{ bottom: `${(REST / RATE_MAX) * 100}%` }} title={t('chairRest', lang)} />
        <div className={`chair__bar-fill chair__bar-fill--${side}`} style={{ height: `${Math.min(100, (value / RATE_MAX) * 100)}%` }} />
      </div>
      <span className="chair__bar-name">{t(side === 'left' ? 'chairLeftNerve' : 'chairRightNerve', lang)}</span>
      <span className="chair__bar-value">{t('chairRate', lang, { n: Math.round(value) })}</span>
    </div>
  )
  return <div className="chair__bars">{bar('left', r.left)}{bar('right', r.right)}</div>
}

/** Eye position over time: up is left, down is right; time runs to the right. */
function EyeTrace({ s }: { s: ChairState }) {
  const { lang } = useLang()
  const y = (eye: number) => TRACE_H / 2 - (eye / EYE_LIMIT) * (TRACE_H / 2 - 10)
  const pts = s.trace.map((e, i) => `${((i + TRACE_N - s.trace.length) / (TRACE_N - 1)) * TRACE_W},${y(e).toFixed(1)}`)
  return (
    <figure className="chair__trace">
      <svg viewBox={`-48 0 ${TRACE_W + 54} ${TRACE_H}`} role="img" aria-label={t('chairTrace', lang)}>
        <line x1="0" x2={TRACE_W} y1={TRACE_H / 2} y2={TRACE_H / 2} className="chair__mid" />
        <text x="-4" y="14" textAnchor="end" className="chair__axis">{t('chairTraceLeft', lang)}</text>
        <text x="-4" y={TRACE_H - 6} textAnchor="end" className="chair__axis">{t('chairTraceRight', lang)}</text>
        {pts.length > 1 && <polyline points={pts.join(' ')} className="chair__line" />}
      </svg>
      <figcaption>{t('chairTrace', lang)}</figcaption>
    </figure>
  )
}

/** Spin the chair: push–pull canals, a sense of turning that fades, and nystagmus after stopping. */
export function ChairSim({ onGoalMet, goalMet: reached }: SimProps) {
  const { lang } = useLang()
  const [calm, setCalm] = useCalmView()
  const [s, setS] = useState(() => initial())
  const [stage, setStage] = useState(reached ? STEPS.length : 0)
  const [feedback, setFeedback] = useState<Feedback>(null)
  const goalSent = useRef(reached)
  const done = stage >= STEPS.length
  const current = STEPS[stage]

  useEffect(() => {
    if (done && !goalSent.current) { goalSent.current = true; onGoalMet() }
  }, [done, onGoalMet])

  useTicker(() => setS((x) => step(x, TICK_S)), !calm, TICK_MS)

  const nextSecond = () => setS((x) => {
    for (let i = 0; i < TICKS_PER_SECOND; i++) x = step(x, TICK_S)
    return x
  })

  const advance = (key: UiKey) => { setFeedback({ ok: true, key }); setStage((n) => n + 1) }

  const spin = (v: number) => {
    const next = setSpin(s, v)
    setS(next)
    if (current === 'spin-left') {
      if (v > 0 && rates(next).left > rates(next).right) advance('chairDone1')
      else setFeedback({ ok: false, key: 'chairNotLeft' })
    }
  }

  const stop = () => {
    if (current === 'stop-settled') {
      if (s.chair === 0) { setFeedback({ ok: false, key: 'chairSpinFirst' }); return }
      if (!settled(s)) { setFeedback({ ok: false, key: 'chairNotSettled' }); return }
      setS(setSpin(s, 0))
      advance('chairDone2')
      return
    }
    setS(setSpin(s, 0))
  }

  const answerBeat = (b: Side | null) => {
    if (s.lastSpin && b === expectedBeatAfterStop(s.lastSpin)) advance('chairDone3')
    else setFeedback({ ok: false, key: 'chairWrongBeat' })
  }

  const answerEar = (ear: Side) => {
    if (ear === 'left') advance('chairDone4')
    else setFeedback({ ok: false, key: 'chairWrongEar' })
  }

  const choosePatient = (patient: boolean) => {
    if (patient === s.patient) return
    setS(initial(patient))
  }

  const turn: UiKey = beat(s) === 'left' ? 'chairTurnLeft' : beat(s) === 'right' ? 'chairTurnRight' : 'chairTurnNone'

  return (
    <div className="sim chair">
      {done ? (
        <p className="lesion__case lesion__case--done">{t('chairAllDone', lang)}</p>
      ) : (
        <div className="lesion__case">
          <span className="bench__eyebrow">{t('chairStepCount', lang, { n: stage + 1, total: STEPS.length })}</span>
          <p>{t(STEP_TEXT[current], lang)}</p>
        </div>
      )}

      <div className="chair__top">
        <CalmSwitch calm={calm} onChange={setCalm} />
        {calm && <button type="button" className="btn btn--secondary" onClick={nextSecond}>{t('calmNext', lang)}</button>}
      </div>
      {calm && <p className="calm-note">{t('calmNote', lang)}</p>}

      <div className="chair__board">
        <ChairPicture s={s} label={t('chairPicture', lang)} />
        <RateBars s={s} />
        <EyeTrace s={s} />
      </div>
      <p className="sim__readout">{t('chairBrainReads', lang, { turn: t(turn, lang) })}</p>

      <div className="chair__controls">
        <button type="button" className="btn btn--secondary" disabled={s.patient || current === 'which-beat'} onClick={() => spin(SPIN)}>{t('chairSpinLeft', lang)}</button>
        <button type="button" className="btn btn--secondary" disabled={s.patient || current === 'which-beat'} onClick={() => spin(-SPIN)}>{t('chairSpinRight', lang)}</button>
        <button type="button" className="btn btn--primary" disabled={s.patient} onClick={stop}>{t('chairStop', lang)}</button>
        <div className="seg" role="group" aria-label={t('chairWho', lang)}>
          <button type="button" aria-pressed={!s.patient} onClick={() => choosePatient(false)}>{t('chairHealthy', lang)}</button>
          <button type="button" aria-pressed={s.patient} onClick={() => choosePatient(true)}>{t('chairPatient', lang)}</button>
        </div>
      </div>
      {s.patient && <p className="calm-note">{t('chairPatientNote', lang)}</p>}

      {current === 'which-beat' && (
        <div className="seg" role="group" aria-label={t('chairWhichBeat', lang)}>
          <button type="button" onClick={() => answerBeat('left')}>{t('chairBeatLeft', lang)}</button>
          <button type="button" onClick={() => answerBeat('right')}>{t('chairBeatRight', lang)}</button>
          <button type="button" onClick={() => answerBeat(null)}>{t('chairBeatNone', lang)}</button>
        </div>
      )}
      {current === 'patient-ear' && s.patient && (
        <div className="seg" role="group" aria-label={t('chairWhichEar', lang)}>
          <button type="button" onClick={() => answerEar('left')}>{t('chairEarLeft', lang)}</button>
          <button type="button" onClick={() => answerEar('right')}>{t('chairEarRight', lang)}</button>
        </div>
      )}
      <p className={feedback?.ok ? 'lesion__ok' : 'sim__wrong'} role="status">{feedback ? t(feedback.key, lang) : ''}</p>
    </div>
  )
}
