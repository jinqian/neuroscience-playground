import { useCallback, useEffect, useRef, useState } from 'react'
import type { Lang } from '../../i18n/lang'
import { useLang } from '../../i18n/LanguageProvider'
import { t, type UiKey } from '../../i18n/t'
import type { SimProps } from '../../lab/types'
import { CalmSwitch, useCalmView } from '../calm'
import { feels, FLASH_MINUTES, responses, ROOM_MAX, run, RUN_MINUTES, START, THERMO_STEPS, type Effort, type ThermoRun, type ThermoSettings } from './model'

const STEP_TEXT: Record<(typeof THERMO_STEPS)[number], UiKey> = { hold: 'thStep1', fever: 'thStep2', heatstroke: 'thStep3' }
const FEEL_TEXT = { cold: 'thFeelsCold', comfortable: 'thFeelsOk', hot: 'thFeelsHot' } as const
/** A run: the hour plays out over about two and a half seconds. */
const FRAME_MS = 50
const FRAME_STEP = 1 / 50
/** The thermometer's scale. */
const T_MIN = 35, T_MAX = 43

type Run = { id: number; s: ThermoSettings; result: ThermoRun; t: number }
type Game = { stage: number; asking: boolean; cold: boolean; hot: boolean; feedback: { ok: boolean; key: UiKey } | null }
type FeverAns = 'target' | 'room' | 'weak'
type HeatAns = 'overwhelmed' | 'rose' | 'nosweat'

const held = (r: ThermoRun) => r.trace.every((x) => Math.abs(x - 37) <= 0.5)
const fmt = (n: number, lang: Lang) => (lang === 'fr' ? n.toFixed(1).replace('.', ',') : n.toFixed(1))

/** Moves the Lab on when a finished run meets the current step. */
function judgeRun(g: Game, s: ThermoSettings, r: ThermoRun): Game {
  const step = THERMO_STEPS[g.stage]
  if (g.asking) return g
  if (step === 'hold') {
    if (s.target !== 37 || s.effort !== 'rest' || s.flash) return { ...g, feedback: { ok: false, key: 'thNeedNormal' } }
    const cold = g.cold || (s.room <= 10 && held(r))
    const hot = g.hot || (s.room >= 32 && held(r))
    if (cold && hot) return { ...g, stage: 1, cold, hot, feedback: { ok: true, key: 'thDone1' } }
    if (cold !== g.cold) return { ...g, cold, feedback: { ok: true, key: 'thHoldCold' } }
    if (hot !== g.hot) return { ...g, hot, feedback: { ok: true, key: 'thHoldHot' } }
    if (s.room >= 32 && !held(r)) return { ...g, feedback: { ok: false, key: 'thTooHot' } }
    return { ...g, feedback: { ok: false, key: 'thNeedRoom' } }
  }
  if (step === 'fever') {
    if (s.target < 38.5 || s.effort !== 'rest' || s.flash || s.room < 15 || s.room > 30) return { ...g, feedback: { ok: false, key: 'thNeedFever' } }
    if (r.shiveredAbove37 && r.feltColdAbove37) return { ...g, asking: true, feedback: null }
    return g
  }
  if (s.target !== 37 || s.effort !== 'hard' || s.flash || s.room < 38) return { ...g, feedback: { ok: false, key: 'thNeedHeat' } }
  if (r.final > 40 && r.maxSweat === 1) return { ...g, asking: true, feedback: null }
  return g
}

function Body({ current, settings, live, calm }: { current: Run | null; settings: ThermoSettings; live: number; calm: boolean }) {
  const { lang } = useLang()
  const s = current?.s ?? settings
  const now = { ...s, flash: !!current && s.flash && current.t * RUN_MINUTES < FLASH_MINUTES }
  const r = current ? responses(live, now) : null
  const y = (c: number) => 250 - ((Math.min(T_MAX, Math.max(T_MIN, c)) - T_MIN) / (T_MAX - T_MIN)) * 200
  const skin = r ? (r.skinFlow > 0.5 ? '#ff8a8a' : r.skinFlow < 0.5 ? '#c9d6ff' : '#f2c6a8') : '#f2c6a8'
  const roomFill = s.room <= 10 ? '#20345a' : s.room >= 32 ? '#5a2a20' : '#2a2740'
  const wobble = r && r.shiver > 0 && !calm ? 'thermo__body thermo__body--shiver' : 'thermo__body'
  const trace = current?.result.trace.slice(0, Math.max(1, Math.round(current.t * (current.result.trace.length - 1)) + 1)) ?? []
  const tx = (i: number) => 40 + (i / (current ? current.result.trace.length - 1 : 1)) * 380
  return (
    <svg viewBox="0 0 440 400" className="thermo__board" role="img" aria-label={t('thView', lang)}>
      <rect x="20" y="20" width="260" height="250" rx="12" fill={roomFill} />
      <text x="30" y="40" className="thermo__label">{t('thRoom', lang, { n: s.room })}</text>
      <g className={wobble}>
        <circle cx="150" cy="95" r="26" fill={skin} />
        <rect x="118" y="124" width="64" height="90" rx="22" fill={skin} />
        <rect x="124" y="210" width="20" height="50" rx="8" fill={skin} />
        <rect x="156" y="210" width="20" height="50" rx="8" fill={skin} />
      </g>
      {r && r.sweat > 0 && [0, 1, 2].slice(0, 1 + Math.round(r.sweat * 2)).map((i) => (
        <path key={i} d={`M${196 + i * 14} ${110 + i * 18} q5 9 0 12 q-5 -3 0 -12`} className="thermo__drop" />
      ))}
      {r && <text x="150" y="58" textAnchor="middle" className="thermo__label thermo__label--feel">{t(FEEL_TEXT[feels(live, now)], lang)}</text>}
      <rect x="320" y="40" width="26" height="220" rx="13" className="thermo__tube" />
      <rect x="326" y={y(current ? live : START)} width="14" height={256 - y(current ? live : START)} rx="7" className="thermo__mercury" />
      <line x1="312" x2="356" y1={y(s.target)} y2={y(s.target)} className="thermo__target" />
      <text x="360" y={y(s.target) + 4} className="thermo__label">{t('thTargetMark', lang)} {fmt(s.target, lang)}</text>
      <text x="360" y={y(current ? live : START) + 18} className="thermo__label thermo__label--core">{t('thCore', lang)} {fmt(current ? live : START, lang)}</text>
      {[36, 38, 40, 42].map((c) => <text key={c} x="300" y={y(c) + 4} textAnchor="end" className="thermo__label thermo__label--small">{c}</text>)}
      <rect x="40" y="290" width="380" height="90" rx="8" className="thermo__chart" />
      <line x1="40" x2="420" y1={290 + (1 - (s.target - T_MIN) / (T_MAX - T_MIN)) * 90} y2={290 + (1 - (s.target - T_MIN) / (T_MAX - T_MIN)) * 90} className="thermo__target" />
      {trace.length > 1 && (
        <polyline points={trace.map((c, i) => `${tx(i)},${290 + (1 - (Math.min(T_MAX, Math.max(T_MIN, c)) - T_MIN) / (T_MAX - T_MIN)) * 90}`).join(' ')} className="thermo__line" />
      )}
    </svg>
  )
}

/** The thermostat: the hypothalamus holds the core near its target, until the target moves or the heat wins. */
export function ThermostatSim({ onGoalMet, goalMet: reached }: SimProps) {
  const { lang } = useLang()
  const [calm, setCalm] = useCalmView()
  const [settings, setSettings] = useState<ThermoSettings>({ room: 22, effort: 'rest', target: 37, flash: false })
  const [current, setCurrent] = useState<Run | null>(null)
  const [g, setG] = useState<Game>({ stage: reached ? THERMO_STEPS.length : 0, asking: false, cold: false, hot: false, feedback: null })
  const goalSent = useRef(reached)
  const nextId = useRef(1)
  const judged = useRef(0)
  const latest = useRef(current)
  const done = g.stage >= THERMO_STEPS.length
  const step = THERMO_STEPS[g.stage]

  useEffect(() => {
    if (done && !goalSent.current) { goalSent.current = true; onGoalMet() }
  }, [done, onGoalMet])
  useEffect(() => { latest.current = current })

  const finish = useCallback((r: Run) => {
    if (judged.current === r.id) return
    judged.current = r.id
    setG((x) => judgeRun(x, r.s, r.result))
  }, [])

  const runId = current?.id
  const running = !!current && current.t < 1
  useEffect(() => {
    if (calm || !running || runId === undefined) return
    const id = setInterval(() => {
      const r = latest.current
      if (!r || r.id !== runId) return
      const next = { ...r, t: Math.min(1, r.t + FRAME_STEP) }
      latest.current = next
      setCurrent(next)
      if (next.t >= 1) finish(next)
    }, FRAME_MS)
    return () => clearInterval(id)
  }, [calm, running, runId, finish])

  const start = (flash: boolean) => {
    const s = { ...settings, flash }
    const r: Run = { id: nextId.current++, s, result: run(START, s, RUN_MINUTES), t: calm ? 1 : 0 }
    setCurrent(r)
    if (calm) finish(r)
  }
  const change = (patch: Partial<ThermoSettings>) => { setSettings((x) => ({ ...x, ...patch })); setCurrent(null) }
  const changeCalm = (on: boolean) => {
    setCalm(on)
    if (on && current && current.t < 1) { const r = { ...current, t: 1 }; setCurrent(r); finish(r) }
  }
  const answerFever = (a: FeverAns) => setG((x) => (a === 'target'
    ? { ...x, asking: false, stage: 2, feedback: { ok: true, key: 'thRightFever' } }
    : { ...x, feedback: { ok: false, key: 'thWrongFever' } }))
  const answerHeat = (a: HeatAns) => setG((x) => (a === 'overwhelmed'
    ? { ...x, asking: false, stage: 3, feedback: { ok: true, key: 'thRightHeat' } }
    : { ...x, feedback: { ok: false, key: 'thWrongHeat' } }))

  const trace = current?.result.trace
  const live = current && trace ? trace[Math.round(current.t * (trace.length - 1))] : START
  let readout = t('thReadNone', lang)
  if (current && current.t >= 1) {
    const r = current.result
    readout = t('thResult', lang, { n: fmt(r.final, lang), feel: t(FEEL_TEXT[feels(r.final, { ...current.s, flash: false })], lang) })
    const doing: UiKey[] = []
    if (r.last.shiver > 0) doing.push('thShiver')
    if (r.last.sweat > 0) doing.push('thSweat')
    if (r.last.skinFlow < 0.5) doing.push('thNarrow')
    if (r.last.skinFlow > 0.5) doing.push('thWide')
    if (doing.length) readout += `${lang === 'zh' ? '' : ' '}${t('thDoing', lang, { list: doing.map((k) => t(k, lang)).join(lang === 'zh' ? '、' : ', ') })}`
  }

  return (
    <div className="sim thermo">
      {done ? (
        <p className="lesion__case lesion__case--done">{t('thAllDone', lang)}</p>
      ) : (
        <div className="lesion__case">
          <span className="bench__eyebrow">{t('chairStepCount', lang, { n: g.stage + 1, total: THERMO_STEPS.length })}</span>
          <p>{t(g.asking ? (step === 'fever' ? 'thStep2Ask' : 'thStep3Ask') : STEP_TEXT[step], lang)}</p>
        </div>
      )}

      <div className="chair__top"><CalmSwitch calm={calm} onChange={changeCalm} /></div>

      <Body current={current} settings={settings} live={live} calm={calm} />
      <p className="sim__readout" data-testid="thermo-readout">{readout}</p>

      <div className="chair__controls">
        <button type="button" className="btn btn--primary" onClick={() => start(false)}>{t('thRun', lang)}</button>
        <button type="button" className="btn btn--secondary" onClick={() => start(true)}>{t('thFlash', lang)}</button>
        <div className="seg" role="group" aria-label={t('thEffort', lang)}>
          {(['rest', 'hard'] as Effort[]).map((e) => (
            <button key={e} type="button" aria-pressed={settings.effort === e} onClick={() => change({ effort: e })}>{t(e === 'rest' ? 'thRest' : 'thHard', lang)}</button>
          ))}
        </div>
      </div>
      <div className="tickle__sliders">
        <label className="recruit__slider">
          <span>{t('thRoom', lang, { n: settings.room })}</span>
          <input type="range" min={0} max={ROOM_MAX} step={1} value={settings.room} aria-label={t('thRoomLabel', lang)}
            onChange={(e) => change({ room: Number(e.target.value) })} />
        </label>
        <label className="recruit__slider">
          <span>{t('thTarget', lang, { n: fmt(settings.target, lang) })}</span>
          <input type="range" min={37} max={40} step={0.5} value={settings.target} aria-label={t('thTargetLabel', lang)}
            onChange={(e) => change({ target: Number(e.target.value) })} />
        </label>
      </div>

      {g.asking && step === 'fever' && (
        <div className="seg seg--stack" role="group" aria-label={t('thStep2Ask', lang)}>
          <button type="button" onClick={() => answerFever('room')}>{t('thAnsRoom', lang)}</button>
          <button type="button" onClick={() => answerFever('target')}>{t('thAnsTarget', lang)}</button>
          <button type="button" onClick={() => answerFever('weak')}>{t('thAnsWeak', lang)}</button>
        </div>
      )}
      {g.asking && step === 'heatstroke' && (
        <div className="seg seg--stack" role="group" aria-label={t('thStep3Ask', lang)}>
          <button type="button" onClick={() => answerHeat('rose')}>{t('thAnsTargetRose', lang)}</button>
          <button type="button" onClick={() => answerHeat('overwhelmed')}>{t('thAnsOverwhelmed', lang)}</button>
          <button type="button" onClick={() => answerHeat('nosweat')}>{t('thAnsNoSweat', lang)}</button>
        </div>
      )}
      <p className={g.feedback?.ok ? 'lesion__ok' : 'sim__wrong'} role="status">{g.feedback ? t(g.feedback.key, lang) : ''}</p>
    </div>
  )
}
