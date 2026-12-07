import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../i18n/LanguageProvider'
import { t, type UiKey } from '../../i18n/t'
import type { SimProps } from '../../lab/types'
import { CalmSwitch, TICK_MS, TICK_S, TICKS_PER_SECOND, useCalmView, useTicker } from '../calm'
import {
  active, EGG_MAX, EGG_MIN, eggBroken, eggHeld, force, initial, N_UNITS, RECRUIT_TASKS, setEffort, setOrder,
  squeezeTired, step, STRENGTHS, type RecruitState,
} from './model'

const TASK_TEXT: Record<(typeof RECRUIT_TASKS)[number], UiKey> = { egg: 'recTask1', 'big-first': 'recTask2', squeeze: 'recTask3' }
const TRACE_W = 300
const TRACE_H = 110
const TRACE_N = 80

type Feedback = { ok: boolean; key: UiKey } | null
type Tired = 'small' | 'big' | 'same'
type Game = { s: RecruitState; stage: number; asking: boolean; feedback: Feedback }

/** Moves the Lab on when the current task's condition is met. */
function checkTasks(g: Game): Game {
  const task = RECRUIT_TASKS[g.stage]
  if (task === 'egg' && eggHeld(g.s)) return { ...g, stage: 1, feedback: { ok: true, key: 'recDone1' } }
  if (task === 'big-first' && g.s.order === 'big-first' && g.s.effort > 0 && eggBroken(g.s)) {
    return { ...g, stage: 2, feedback: { ok: true, key: 'recDone2' } }
  }
  if (task === 'squeeze' && !g.asking && g.s.order === 'small-first' && squeezeTired(g.s)) return { ...g, asking: true }
  return g
}

/** Red for the smallest, slow units, fading to pale for the biggest, fast ones. */
function unitColour(i: number): string {
  const k = i / (N_UNITS - 1)
  const mix = (a: number, b: number) => Math.round(a + (b - a) * k)
  return `rgb(${mix(214, 246)}, ${mix(58, 226)}, ${mix(72, 214)})`
}

/** A thumb and finger pinching an egg (or a rubber ball): it flattens as the force grows, and cracks past the egg band. */
function Grip({ f, egg, label }: { f: number; egg: boolean; label: string }) {
  const squash = egg ? Math.min(f, EGG_MAX + 4) / 100 : f / 100
  const rx = 34 - squash * (egg ? 40 : 16)
  const ry = (egg ? 44 : 38) + squash * (egg ? 8 : 10)
  const cracked = egg && f > EGG_MAX
  return (
    <svg viewBox="0 0 200 160" className="recruit__grip" role="img" aria-label={label}>
      <ellipse cx="100" cy="80" rx={rx} ry={ry} className={egg ? 'recruit__egg' : 'recruit__ball'} />
      {cracked && <path d="M84 62 L96 74 L88 84 L102 96 L96 106" className="recruit__crack" />}
      <rect x={100 - rx - 58} y="62" width="60" height="36" rx="18" className="recruit__thumb" />
      <rect x={100 + rx - 2} y="62" width="60" height="36" rx="18" className="recruit__thumb" />
    </svg>
  )
}

function Units({ s }: { s: RecruitState }) {
  const { lang } = useLang()
  const on = active(s)
  const maxR = 26
  const xs: number[] = []
  let x = 6
  for (let i = 0; i < N_UNITS; i++) {
    const r = maxR * Math.sqrt(STRENGTHS[i] / STRENGTHS[N_UNITS - 1])
    x += r
    xs.push(x)
    x += r + 6
  }
  return (
    <figure className="recruit__units">
      <svg viewBox={`0 0 ${x} 70`} role="img" aria-label={t('recUnits', lang)}>
        {xs.map((cx, i) => {
          const r = maxR * Math.sqrt(STRENGTHS[i] / STRENGTHS[N_UNITS - 1])
          return (
            <circle key={i} cx={cx} cy={36} r={r} fill={unitColour(i)} stroke="#0d0b1a" strokeWidth="1.5"
              opacity={on[i] ? 0.25 + 0.75 * s.fatigue[i] : 0.12} className={on[i] ? 'recruit__unit--on' : undefined} />
          )
        })}
      </svg>
      <figcaption>
        <span>{t('recSmall', lang)}</span>
        <span>{t('recBig', lang)}</span>
      </figcaption>
    </figure>
  )
}

function ForceTrace({ s }: { s: RecruitState }) {
  const { lang } = useLang()
  const y = (f: number) => TRACE_H - 6 - (f / 100) * (TRACE_H - 12)
  const pts = s.trace.map((f, i) => `${((i + TRACE_N - s.trace.length) / (TRACE_N - 1)) * TRACE_W},${y(f).toFixed(1)}`)
  return (
    <figure className="chair__trace">
      <svg viewBox={`0 0 ${TRACE_W} ${TRACE_H}`} role="img" aria-label={t('recTrace', lang)}>
        {pts.length > 1 && <polyline points={pts.join(' ')} className="chair__line" />}
      </svg>
      <figcaption>{t('recTrace', lang)}</figcaption>
    </figure>
  )
}

/** Squeeze: motor units recruited smallest first, the egg that needs a light touch, and fast units that tire. */
export function RecruitSim({ onGoalMet, goalMet: reached }: SimProps) {
  const { lang } = useLang()
  const [calm, setCalm] = useCalmView()
  const [g, setG] = useState<Game>(() => ({ s: initial(), stage: reached ? RECRUIT_TASKS.length : 0, asking: false, feedback: null }))
  const { s, stage, asking, feedback } = g
  const goalSent = useRef(reached)
  const done = stage >= RECRUIT_TASKS.length
  const current = RECRUIT_TASKS[stage]
  const f = force(s)

  useEffect(() => {
    if (done && !goalSent.current) { goalSent.current = true; onGoalMet() }
  }, [done, onGoalMet])

  const update = (fn: (x: RecruitState) => RecruitState) => setG((x) => checkTasks({ ...x, s: fn(x.s) }))

  useTicker(() => update((x) => step(x, TICK_S)), !calm, TICK_MS)

  const nextSecond = () => update((x) => {
    for (let i = 0; i < TICKS_PER_SECOND; i++) x = step(x, TICK_S)
    return x
  })

  const answerTired = (a: Tired) => setG((x) => a === 'big'
    ? { ...x, asking: false, feedback: { ok: true, key: 'recDone3' }, stage: 3 }
    : { ...x, feedback: { ok: false, key: 'recWrongTired' } })

  const showEgg = current === 'egg' || current === 'big-first' || (current === 'squeeze' && s.order === 'big-first')
  let eggNote: string | null = null
  if (showEgg && s.effort > 0) {
    if (f > EGG_MAX) eggNote = t('recEggBroken', lang)
    else if (f < EGG_MIN) eggNote = t('recEggSlips', lang)
    else eggNote = t('recEggHolding', lang, { s: (s.inBandTicks * TICK_S).toFixed(1) })
  }
  if (current === 'squeeze' && !asking && s.order === 'small-first' && s.effort > 0 && s.effort < 100) eggNote = t('recKeepFull', lang)

  return (
    <div className="sim recruit">
      {done ? (
        <p className="lesion__case lesion__case--done">{t('recAllDone', lang)}</p>
      ) : (
        <div className="lesion__case">
          <span className="bench__eyebrow">{t('chairStepCount', lang, { n: stage + 1, total: RECRUIT_TASKS.length })}</span>
          <p>{t(asking ? 'recTask3Ask' : TASK_TEXT[current], lang)}</p>
        </div>
      )}

      <div className="chair__top">
        <CalmSwitch calm={calm} onChange={setCalm} />
        {calm && <button type="button" className="btn btn--secondary" onClick={nextSecond}>{t('calmNext', lang)}</button>}
      </div>
      {calm && <p className="calm-note">{t('calmNote', lang)}</p>}

      <div className="recruit__board">
        <Grip f={f} egg={showEgg} label={t('recGrip', lang)} />
        <div className="recruit__right">
          <Units s={s} />
          <div className="recruit__force">
            <div className="recruit__force-track">
              {showEgg && (
                <div className="recruit__band" style={{ left: `${EGG_MIN}%`, width: `${EGG_MAX - EGG_MIN}%` }} title={t('recEggBand', lang)} />
              )}
              <div className="recruit__force-fill" style={{ width: `${Math.min(100, f)}%` }} />
            </div>
            <span className="sim__readout">{t('recForce', lang, { n: f.toFixed(1) })}</span>
          </div>
          <ForceTrace s={s} />
        </div>
      </div>

      <div className="recruit__controls">
        <label className="recruit__slider">
          <span>{t('recEffortValue', lang, { n: s.effort })}</span>
          <input type="range" min={0} max={100} step={1} value={s.effort} aria-label={t('recEffort', lang)}
            onChange={(e) => { const v = Number(e.target.value); update((x) => setEffort(x, v)) }} />
        </label>
        {(stage >= 1 || done) && (
          <label className="calm-switch">
            <input type="checkbox" checked={s.order === 'big-first'}
              onChange={(e) => { const o = e.target.checked ? 'big-first' : 'small-first'; update((x) => setOrder(x, o)) }} />
            <span>{t('recBigFirst', lang)}</span>
          </label>
        )}
      </div>
      {eggNote && <p className="calm-note">{eggNote}</p>}

      {asking && (
        <div className="seg" role="group" aria-label={t('recWhichTired', lang)}>
          <button type="button" onClick={() => answerTired('small')}>{t('recTiredSmall', lang)}</button>
          <button type="button" onClick={() => answerTired('big')}>{t('recTiredBig', lang)}</button>
          <button type="button" onClick={() => answerTired('same')}>{t('recTiredSame', lang)}</button>
        </div>
      )}
      <p className={feedback?.ok ? 'lesion__ok' : 'sim__wrong'} role="status">{feedback ? t(feedback.key, lang) : ''}</p>
    </div>
  )
}
