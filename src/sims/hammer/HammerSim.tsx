import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../i18n/LanguageProvider'
import { t, type UiKey } from '../../i18n/t'
import type { SimProps } from '../../lab/types'
import { CalmSwitch, useCalmView } from '../calm'
import {
  damageLevel, grade, HAMMER_STEPS, kickAngle, reached, spreads, type Grade, type Level, type LoopStep, type Patient,
} from './model'

const STEP_TEXT: Record<(typeof HAMMER_STEPS)[number], UiKey> = { 'tap-healthy': 'hamStep1', reinforce: 'hamStep2', classify: 'hamStep3' }
const GRADE_TEXT: Record<Grade, UiKey> = { absent: 'hamGradeAbsent', reduced: 'hamGradeReduced', normal: 'hamGradeNormal', brisk: 'hamGradeBrisk' }
const PATIENT_TEXT: Record<Patient, UiKey> = { healthy: 'hamHealthy', a: 'hamPatientA', b: 'hamPatientB' }
/** Milliseconds between loop steps lighting up; the leg stays up for HOLD steps after the loop completes. */
const STEP_MS = 150
const HOLD = 4

type Run = { id: number; patient: Patient; reinforced: boolean; lit: number }
type Feedback = { ok: boolean; key: UiKey } | null

/** A seated leg from the side: thigh level, lower leg hanging from the knee, kicking forward (to the right). */
function Leg({ angle, ghost, tapping, label }: { angle: number; ghost: boolean; tapping: boolean; label: string }) {
  const shin = (a: number, cls: string) => (
    <g transform={`rotate(${-a} 140 100)`} className={cls}>
      <line x1="140" y1="100" x2="140" y2="190" className="hammer__limb" />
      <path d="M134 192 L170 192" className="hammer__foot" />
    </g>
  )
  return (
    <svg viewBox="0 0 270 220" className="hammer__leg" role="img" aria-label={label}>
      <rect x="10" y="104" width="110" height="14" rx="4" className="hammer__seat" />
      <rect x="20" y="118" width="10" height="90" className="hammer__seat" />
      <line x1="30" y1="90" x2="140" y2="100" className="hammer__limb" />
      <circle cx="146" cy="100" r="9" className="hammer__kneecap" />
      {ghost && angle > 0 && shin(0, 'hammer__ghost')}
      {shin(angle, '')}
      <g transform={`rotate(${tapping ? -28 : 0} 210 150)`} className="hammer__tool">
        <line x1="210" y1="150" x2="166" y2="118" />
        <rect x="150" y="106" width="22" height="14" rx="5" transform="rotate(-36 161 113)" />
      </g>
    </svg>
  )
}

/** The stretch reflex loop as a diagram; steps the signal has reached are lit. */
function Loop({ lit, broken }: { lit: Set<LoopStep>; broken: boolean }) {
  const { lang } = useLang()
  const on = (s: LoopStep) => (lit.has(s) ? ' hammer__on' : '')
  return (
    <svg viewBox="-84 0 484 290" className="hammer__loop" role="img" aria-label={t('hamLoop', lang)}>
      <rect x="150" y="10" width="120" height="80" rx="30" className="hammer__cord" />
      <text x="210" y="30" textAnchor="middle" className="hammer__label">{t('hamLoopCord', lang)}</text>
      <path d="M110 186 C 60 140, 90 62, 189 56" className={`hammer__fibre${on('sensory')}`} />
      <text x="96" y="118" textAnchor="start" className="hammer__label">{t('hamLoopSensory', lang)}</text>
      <path d="M195 56 C 330 40, 370 250, 252 246" className={`hammer__fibre hammer__fibre--inhib${on('relax')}`} />
      <path d="M236 62 C 290 92, 282 150, 232 186" className={`hammer__fibre hammer__fibre--motor${on('muscle')}`} />
      <circle cx="195" cy="56" r="7" className={`hammer__node${on('synapse')}`} />
      <text x="180" y="78" textAnchor="middle" className="hammer__label">{t('hamLoopSynapse', lang)}</text>
      <circle cx="236" cy="62" r="9" className={`hammer__node${on('motor')}`} />
      <text x="280" y="44" textAnchor="start" className="hammer__label">{t('hamLoopMotor', lang)}</text>
      {broken && (
        <g className="hammer__break">
          <path d="M264 116 L284 136 M284 116 L264 136" />
          <text x="226" y="132" textAnchor="end" className="hammer__label hammer__label--break">{t('hamLoopBreak', lang)}</text>
        </g>
      )}
      <ellipse cx="160" cy="192" rx="90" ry="14" className={`hammer__muscle${on('muscle')}`} />
      <ellipse cx="110" cy="192" rx="13" ry="6" className={`hammer__spindle${on('spindle')}`} />
      <text x="62" y="196" textAnchor="end" className="hammer__label">{t('hamLoopSpindle', lang)}</text>
      <text x="160" y="222" textAnchor="middle" className="hammer__label">{t('hamLoopMuscle', lang)}</text>
      <ellipse cx="160" cy="248" rx="90" ry="12" className={`hammer__muscle hammer__muscle--back${on('relax')}`} />
      <text x="160" y="280" textAnchor="middle" className="hammer__label">{t('hamLoopRelax', lang)}</text>
    </svg>
  )
}

/** The reflex hammer: tap the knee, follow the stretch reflex round its loop, and tell lower from upper damage. */
export function HammerSim({ onGoalMet, goalMet: reachedGoal }: SimProps) {
  const { lang } = useLang()
  const [calm, setCalm] = useCalmView()
  const [patient, setPatient] = useState<Patient>('healthy')
  const [reinforced, setReinforced] = useState(false)
  const [run, setRun] = useState<Run | null>(null)
  const [tapped, setTapped] = useState<Set<Patient>>(new Set())
  const [judged, setJudged] = useState<Set<'a' | 'b'>>(new Set())
  const [stage, setStage] = useState(reachedGoal ? HAMMER_STEPS.length : 0)
  const [feedback, setFeedback] = useState<Feedback>(null)
  const goalSent = useRef(reachedGoal)
  const nextId = useRef(1)
  const done = stage >= HAMMER_STEPS.length
  const current = HAMMER_STEPS[stage]

  useEffect(() => {
    if (done && !goalSent.current) { goalSent.current = true; onGoalMet() }
  }, [done, onGoalMet])

  const runId = run?.id
  const steps = run ? reached(run.patient).length : 0
  const running = !!run && run.lit < steps + HOLD
  useEffect(() => {
    if (calm || !running || runId === undefined) return
    const id = setInterval(() => {
      setRun((r) => (r && r.id === runId ? { ...r, lit: r.lit + 1 } : r))
    }, STEP_MS)
    return () => clearInterval(id)
  }, [calm, running, runId])

  const tap = () => {
    const full = reached(patient).length + HOLD
    setRun({ id: nextId.current++, patient, reinforced, lit: calm ? full : 0 })
    setTapped((s) => new Set(s).add(patient))
    if (current === 'tap-healthy' && patient === 'healthy' && !reinforced) { setFeedback({ ok: true, key: 'hamDone1' }); setStage(1) }
    else if (current === 'reinforce' && patient === 'healthy' && reinforced) { setFeedback({ ok: true, key: 'hamDone2' }); setStage(2) }
  }

  const choosePatient = (p: Patient) => {
    if (p === patient) return
    setPatient(p)
    setRun(null)
  }

  const judge = (p: 'a' | 'b', level: Level) => {
    if (level !== damageLevel(p)) { setFeedback({ ok: false, key: p === 'a' ? 'hamWrongA' : 'hamWrongB' }); return }
    const next = new Set(judged).add(p)
    setJudged(next)
    setFeedback({ ok: true, key: p === 'a' ? 'hamRightA' : 'hamRightB' })
    if (next.size === 2) setStage(3)
  }

  const path = run ? reached(run.patient) : []
  const lit = new Set(path.slice(0, run ? run.lit : 0))
  const complete = !!run && run.lit >= path.length
  const kicking = !!run && lit.has('kick') && (calm || run.lit < path.length + HOLD)
  const angle = kicking && run ? kickAngle(run.patient, run.reinforced) : 0
  const tapping = !!run && !calm && run.lit < 2

  const readout = complete && run
    ? `${t('hamKick', lang, { grade: t(GRADE_TEXT[grade(kickAngle(run.patient, run.reinforced))], lang), n: kickAngle(run.patient, run.reinforced) })}${spreads(run.patient) ? ` ${t('hamSpreads', lang)}` : ''}`
    : t('hamNoTap', lang)

  return (
    <div className="sim hammer">
      {done ? (
        <p className="lesion__case lesion__case--done">{t('hamAllDone', lang)}</p>
      ) : (
        <div className="lesion__case">
          <span className="bench__eyebrow">{t('chairStepCount', lang, { n: stage + 1, total: HAMMER_STEPS.length })}</span>
          <p>{t(STEP_TEXT[current], lang)}</p>
        </div>
      )}

      <div className="chair__top"><CalmSwitch calm={calm} onChange={setCalm} /></div>

      <div className="hammer__board">
        <Leg angle={angle} ghost={calm} tapping={tapping} label={t('hamLeg', lang)} />
        <Loop lit={lit} broken={!!run && run.patient === 'a' && complete} />
      </div>
      <p className="sim__readout" data-testid="hammer-readout">{readout}</p>

      <div className="chair__controls">
        <button type="button" className="btn btn--primary" onClick={tap}>{t('hamTap', lang)}</button>
        <button type="button" className="btn btn--secondary" aria-pressed={reinforced} onClick={() => setReinforced((r) => !r)}>
          {t('hamReinforce', lang)}
        </button>
        <div className="seg" role="group" aria-label={t('hamWho', lang)}>
          {(['healthy', 'a', 'b'] as Patient[]).map((p) => (
            <button key={p} type="button" aria-pressed={patient === p} onClick={() => choosePatient(p)}>{t(PATIENT_TEXT[p], lang)}</button>
          ))}
        </div>
      </div>

      {current === 'classify' && (['a', 'b'] as const).filter((p) => tapped.has(p) && !judged.has(p)).map((p) => {
        const who = t(PATIENT_TEXT[p], lang)
        return (
          <div key={p} className="seg" role="group" aria-label={`${who}: ${t('hamWhere', lang)}`}>
            <button type="button" onClick={() => judge(p, 'lower')}>{t('hamLowerFor', lang, { who })}</button>
            <button type="button" onClick={() => judge(p, 'upper')}>{t('hamUpperFor', lang, { who })}</button>
          </div>
        )
      })}
      <p className={feedback?.ok ? 'lesion__ok' : 'sim__wrong'} role="status">{feedback ? t(feedback.key, lang) : ''}</p>
    </div>
  )
}
