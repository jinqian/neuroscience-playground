import { useCallback, useEffect, useRef, useState } from 'react'
import { useLang } from '../../i18n/LanguageProvider'
import { t, type UiKey } from '../../i18n/t'
import type { SimProps } from '../../lab/types'
import { CalmSwitch, useCalmView } from '../calm'
import { ACTIONS, brakes, SLOW_MS, startDelay, SWITCH_STEPS, THROUGH, through, type Action, type SwitchState } from './model'

const STEP_TEXT: Record<(typeof SWITCH_STEPS)[number], UiKey> = { select: 'swStep1', 'low-dopamine': 'swStep2', 'no-go': 'swStep3' }
const ACTION_TEXT: Record<Action, UiKey> = { cup: 'swCup', nose: 'swNose', foot: 'swFoot' }
/** A round: the brakes slide from full to their new level over about a second. */
const FRAME_MS = 50
const FRAME_STEP = 0.05

type Round = { id: number; s: SwitchState; t: number }
type Game = { stage: number; asking: boolean; feedback: { ok: boolean; key: UiKey } | null }
type SlowAns = 'slow' | 'extra' | 'weak'
type DiseaseAns = 'hd' | 'pd' | 'stroke'

/** Moves the Lab on when a finished round meets the current step. */
function judgeRound(g: Game, s: SwitchState): Game {
  const step = SWITCH_STEPS[g.stage]
  if (g.asking) return g
  const got = through(s)
  if (step === 'select') {
    if (s.dopamine < 1 || s.noGoLost) return { ...g, feedback: { ok: false, key: 'swNeedNormal' } }
    if (got.length === 1 && got[0] === s.wanted) return { ...g, stage: 1, feedback: { ok: true, key: 'swDone1' } }
    return g
  }
  if (step === 'low-dopamine') {
    if (s.noGoLost) return { ...g, feedback: { ok: false, key: 'swNeedNoGoIntact' } }
    const delay = startDelay(s)
    if (delay !== null && delay <= SLOW_MS) return { ...g, feedback: { ok: false, key: 'swNeedLowDa' } }
    return { ...g, asking: true, feedback: null }
  }
  if (step === 'no-go') {
    if (!s.noGoLost) return { ...g, feedback: { ok: false, key: 'swNeedNoGoLost' } }
    if (s.dopamine < 0.8) return { ...g, feedback: { ok: false, key: 'swNeedDaUp' } }
    if (got.some((a) => a !== s.wanted)) return { ...g, asking: true, feedback: null }
  }
  return g
}

function Board({ round, settings }: { round: Round | null; settings: SwitchState }) {
  const { lang } = useLang()
  const s = round?.s ?? settings
  const final = brakes(s)
  const shown = (a: Action) => (round ? 1 + (final[a] - 1) * Math.min(1, round.t) : 1)
  const xs = [80, 210, 340]
  return (
    <svg viewBox="0 0 420 360" className="switch__board" role="img" aria-label={t('swView', lang)}>
      <text x="210" y="18" textAnchor="middle" className="switch__label">{t('swCortex', lang)}</text>
      {ACTIONS.map((a, i) => {
        const b = shown(a)
        const on = !!round && b <= THROUGH
        return (
          <g key={a}>
            <circle cx={xs[i]} cy="46" r="18" className={on ? 'switch__lamp switch__lamp--on' : 'switch__lamp'} />
            <text x={xs[i]} y="84" textAnchor="middle" className={a === s.wanted ? 'switch__label switch__label--wanted' : 'switch__label'}>{t(ACTION_TEXT[a], lang)}</text>
            <line x1={xs[i]} y1="94" x2={xs[i]} y2="196" className="switch__path" />
            <rect x={xs[i] - 22} y="110" width="44" height="64" rx="6" className="switch__brake-slot" />
            <rect x={xs[i] - 22} y={110 + 64 * (1 - b)} width="44" height={64 * b} rx="6" className="switch__brake" />
            <line x1={xs[i] - 26} x2={xs[i] + 26} y1={110 + 64 * (1 - THROUGH)} y2={110 + 64 * (1 - THROUGH)} className="switch__mark" />
          </g>
        )
      })}
      <rect x="40" y="196" width="340" height="22" rx="8" className="switch__thalamus" />
      <text x="210" y="212" textAnchor="middle" className="switch__label switch__label--dark">{t('swThalamus', lang)}</text>
      <g transform="translate(0 236)">
        <circle cx="70" cy="14" r="11" className="switch__go" />
        <text x="88" y="19" className="switch__label">{t('swGoCells', lang)}</text>
        <circle cx="250" cy="14" r="11" className={s.noGoLost ? 'switch__nogo switch__nogo--lost' : 'switch__nogo'} />
        {s.noGoLost && <path d="M241 5 L259 23 M259 5 L241 23" className="switch__cross" />}
        <text x="268" y="19" className="switch__label">{t('swNoGoCells', lang)}</text>
        <text x="120" y="44" className="switch__label switch__label--small">{t('swNigra', lang)}</text>
        <rect x="120" y="50" width={180 * s.dopamine} height="10" rx="5" className="switch__da" />
        <rect x="120" y="50" width="180" height="10" rx="5" className="switch__da-track" />
        <rect x="20" y="78" width="14" height="14" rx="3" className="switch__brake" />
        <text x="40" y="90" className="switch__label switch__label--small">{t('swBrake', lang)}</text>
        <line x1="20" x2="34" y1="107" y2="107" className="switch__mark" />
        <text x="40" y="112" className="switch__label switch__label--small">{t('swMark', lang)}</text>
      </g>
    </svg>
  )
}

/** The switchboard: the basal ganglia release one movement's brake; dopamine and the no-go cells decide how well. */
export function SwitchSim({ onGoalMet, goalMet: reached }: SimProps) {
  const { lang } = useLang()
  const [calm, setCalm] = useCalmView()
  const [settings, setSettings] = useState<SwitchState>({ wanted: 'cup', dopamine: 1, noGoLost: false })
  const [round, setRound] = useState<Round | null>(null)
  const [g, setG] = useState<Game>({ stage: reached ? SWITCH_STEPS.length : 0, asking: false, feedback: null })
  const goalSent = useRef(reached)
  const nextId = useRef(1)
  const judged = useRef(0)
  const latest = useRef(round)
  const done = g.stage >= SWITCH_STEPS.length
  const current = SWITCH_STEPS[g.stage]

  useEffect(() => {
    if (done && !goalSent.current) { goalSent.current = true; onGoalMet() }
  }, [done, onGoalMet])
  useEffect(() => { latest.current = round })

  const finish = useCallback((r: Round) => {
    if (judged.current === r.id) return
    judged.current = r.id
    setG((x) => judgeRound(x, r.s))
  }, [])

  const roundId = round?.id
  const running = !!round && round.t < 1
  useEffect(() => {
    if (calm || !running || roundId === undefined) return
    const id = setInterval(() => {
      const r = latest.current
      if (!r || r.id !== roundId) return
      const next = { ...r, t: Math.min(1, r.t + FRAME_STEP) }
      latest.current = next
      setRound(next)
      if (next.t >= 1) finish(next)
    }, FRAME_MS)
    return () => clearInterval(id)
  }, [calm, running, roundId, finish])

  const runRound = () => {
    const r: Round = { id: nextId.current++, s: settings, t: calm ? 1 : 0 }
    setRound(r)
    if (calm) finish(r)
  }
  const change = (patch: Partial<SwitchState>) => { setSettings((x) => ({ ...x, ...patch })); setRound(null) }
  const changeCalm = (on: boolean) => {
    setCalm(on)
    if (on && round && round.t < 1) { const r = { ...round, t: 1 }; setRound(r); finish(r) }
  }
  const answerSlow = (a: SlowAns) => setG((x) => (a === 'slow'
    ? { ...x, asking: false, stage: 2, feedback: { ok: true, key: 'swRightSlow' } }
    : { ...x, feedback: { ok: false, key: 'swWrongSlow' } }))
  const answerDisease = (a: DiseaseAns) => setG((x) => (a === 'hd'
    ? { ...x, asking: false, stage: 3, feedback: { ok: true, key: 'swRightHd' } }
    : { ...x, feedback: { ok: false, key: 'swWrongHd' } }))

  let readout = t('swNone', lang)
  if (round && round.t >= 1) {
    const got = through(round.s)
    const delay = startDelay(round.s)
    readout = got.length ? t('swResult', lang, { list: got.map((a) => t(ACTION_TEXT[a], lang)).join(', ') }) : t('swResultNone', lang)
    if (delay !== null) readout += ` ${t('swDelay', lang, { n: delay })}`
  }

  return (
    <div className="sim switch">
      {done ? (
        <p className="lesion__case lesion__case--done">{t('swAllDone', lang)}</p>
      ) : (
        <div className="lesion__case">
          <span className="bench__eyebrow">{t('chairStepCount', lang, { n: g.stage + 1, total: SWITCH_STEPS.length })}</span>
          <p>{t(g.asking ? (current === 'low-dopamine' ? 'swStep2Ask' : 'swStep3Ask') : STEP_TEXT[current], lang)}</p>
        </div>
      )}

      <div className="chair__top"><CalmSwitch calm={calm} onChange={changeCalm} /></div>

      <Board round={round} settings={settings} />
      <p className="sim__readout" data-testid="switch-readout">{readout}</p>

      <div className="chair__controls">
        <button type="button" className="btn btn--primary" onClick={runRound}>{t('swGo', lang)}</button>
        <div className="seg" role="group" aria-label={t('swWant', lang)}>
          {ACTIONS.map((a) => (
            <button key={a} type="button" aria-pressed={settings.wanted === a} onClick={() => change({ wanted: a })}>{t(ACTION_TEXT[a], lang)}</button>
          ))}
        </div>
      </div>
      <div className="tickle__sliders">
        <label className="recruit__slider">
          <span>{t('swDopamine', lang, { n: Math.round(settings.dopamine * 100) })}</span>
          <input type="range" min={0} max={100} step={5} value={Math.round(settings.dopamine * 100)} aria-label={t('swDopamineLabel', lang)}
            onChange={(e) => change({ dopamine: Number(e.target.value) / 100 })} />
        </label>
        <label className="calm-switch">
          <input type="checkbox" checked={settings.noGoLost} onChange={(e) => change({ noGoLost: e.target.checked })} />
          <span>{t('swNoGoLost', lang)}</span>
        </label>
      </div>

      {g.asking && current === 'low-dopamine' && (
        <div className="seg seg--stack" role="group" aria-label={t('swStep2Ask', lang)}>
          <button type="button" onClick={() => answerSlow('extra')}>{t('swAnsExtra', lang)}</button>
          <button type="button" onClick={() => answerSlow('slow')}>{t('swAnsSlow', lang)}</button>
          <button type="button" onClick={() => answerSlow('weak')}>{t('swAnsWeak', lang)}</button>
        </div>
      )}
      {g.asking && current === 'no-go' && (
        <div className="seg seg--stack" role="group" aria-label={t('swStep3Ask', lang)}>
          <button type="button" onClick={() => answerDisease('pd')}>{t('swAnsPd', lang)}</button>
          <button type="button" onClick={() => answerDisease('hd')}>{t('swAnsHd', lang)}</button>
          <button type="button" onClick={() => answerDisease('stroke')}>{t('swAnsStroke', lang)}</button>
        </div>
      )}
      <p className={g.feedback?.ok ? 'lesion__ok' : 'sim__wrong'} role="status">{g.feedback ? t(g.feedback.key, lang) : ''}</p>
    </div>
  )
}
