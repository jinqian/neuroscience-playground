import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../../i18n/LanguageProvider'
import { t, type UiKey } from '../../i18n/t'
import type { SimProps } from '../../lab/types'
import { CalmSwitch, useCalmView } from '../calm'
import {
  landed, overshoot, REACH_STEPS, simulateReach, TARGET_R, type Cerebellum, type ReachPoint, type Speed,
} from './model'

const STEP_TEXT: Record<(typeof REACH_STEPS)[number], UiKey> = { healthy: 'reachStep1', damaged: 'reachStep2', slow: 'reachStep3' }
/** Screen time between frames, and how many model points each frame shows (about 1.7 s for a whole reach). */
const FRAME_MS = 20
const POINTS_PER_FRAME = 3
/** Where the reach is drawn: the nose tip, the reach length, and how much larger sideways drift is drawn. */
const X0 = 78
const LEN = 260
const MID_Y = 100
const SIDE_SCALE = 500

type Run = { id: number; c: Cerebellum; s: Speed; shown: number }
type When = 'start' | 'middle' | 'target'
type Game = { stage: number; asking: boolean; feedback: { ok: boolean; key: UiKey } | null }

const px = (p: ReachPoint) => X0 + p.x * LEN
const py = (p: ReachPoint) => Math.max(8, Math.min(192, MID_Y + p.y * SIDE_SCALE))
const line = (pts: ReachPoint[]) => pts.map((p) => `${px(p).toFixed(1)},${py(p).toFixed(1)}`).join(' ')

/** Moves the Lab on when a finished reach meets the current step. */
function judgeReach(g: Game, c: Cerebellum, s: Speed, path: ReachPoint[]): Game {
  const step = REACH_STEPS[g.stage]
  if (step === 'healthy' && c === 'healthy') {
    if (s === 'quick' && landed(path)) return { ...g, stage: 1, feedback: { ok: true, key: 'reachDone1' } }
    return { ...g, feedback: { ok: false, key: 'reachNeedQuick' } }
  }
  if (step === 'damaged' && !g.asking && c === 'damaged') {
    if (s === 'quick') return { ...g, asking: true, feedback: null }
    return { ...g, feedback: { ok: false, key: 'reachNeedQuick' } }
  }
  if (step === 'slow' && c === 'damaged') {
    if (s === 'slow' && landed(path)) return { ...g, stage: 3, feedback: { ok: true, key: 'reachDone3' } }
    return { ...g, feedback: { ok: false, key: 'reachSlowMissed' } }
  }
  return g
}

function SpeedTrace({ path }: { path: ReachPoint[] }) {
  const { lang } = useLang()
  const speeds = path.slice(1).map((p, i) => Math.hypot(p.x - path[i].x, p.y - path[i].y))
  const top = Math.max(1e-6, ...speeds)
  const pts = speeds.map((v, i) => `${((i / Math.max(1, speeds.length - 1)) * 300).toFixed(1)},${(56 - (v / top) * 50).toFixed(1)}`)
  return (
    <figure className="chair__trace">
      <svg viewBox="0 0 300 60" role="img" aria-label={t('reachSpeedTrace', lang)}>
        {pts.length > 1 && <polyline points={pts.join(' ')} className="chair__line" />}
      </svg>
      <figcaption>{t('reachSpeedTrace', lang)}</figcaption>
    </figure>
  )
}

/** Finger to nose: a healthy reach lands; without the cerebellum's prediction it overshoots and trembles near the target. */
export function ReachSim({ onGoalMet, goalMet: reached }: SimProps) {
  const { lang } = useLang()
  const [calm, setCalm] = useCalmView()
  const [cerebellum, setCerebellum] = useState<Cerebellum>('healthy')
  const [speed, setSpeed] = useState<Speed>('quick')
  const [run, setRun] = useState<Run | null>(null)
  const [g, setG] = useState<Game>({ stage: reached ? REACH_STEPS.length : 0, asking: false, feedback: null })
  const goalSent = useRef(reached)
  const nextId = useRef(1)
  const judged = useRef(0)
  const done = g.stage >= REACH_STEPS.length
  const current = REACH_STEPS[g.stage]

  useEffect(() => {
    if (done && !goalSent.current) { goalSent.current = true; onGoalMet() }
  }, [done, onGoalMet])

  const runC = run?.c
  const runS = run?.s
  const path = useMemo(() => (runC && runS ? simulateReach(runC, runS) : []), [runC, runS])
  const healthyPath = useMemo(() => simulateReach('healthy', runS ?? 'quick'), [runS])

  /** Judges a finished reach once. Uses only refs and state setters, so the timer can call it. */
  const finish = useCallback((r: Run) => {
    if (judged.current === r.id) return
    judged.current = r.id
    const p = simulateReach(r.c, r.s)
    setG((x) => judgeReach(x, r.c, r.s, p))
  }, [])

  const runId = run?.id
  const running = !!run && run.shown < path.length
  const latest = useRef(run)
  useEffect(() => { latest.current = run })
  useEffect(() => {
    if (calm || !running || runId === undefined) return
    const id = setInterval(() => {
      const r = latest.current
      if (!r || r.id !== runId) return
      const total = simulateReach(r.c, r.s).length
      const shown = Math.min(total, r.shown + POINTS_PER_FRAME)
      const next = { ...r, shown }
      latest.current = next
      setRun(next)
      if (shown >= total) finish(next)
    }, FRAME_MS)
    return () => clearInterval(id)
  }, [calm, running, runId, finish])

  const reach = () => {
    const r: Run = { id: nextId.current++, c: cerebellum, s: speed, shown: calm ? Number.POSITIVE_INFINITY : 1 }
    setRun(r)
    if (calm) finish(r)
  }
  /** Turning Calm view on mid-reach shows the whole reach at once and judges it. */
  const changeCalm = (on: boolean) => {
    setCalm(on)
    if (on && run && run.shown < path.length) {
      const r = { ...run, shown: Number.POSITIVE_INFINITY }
      setRun(r)
      finish(r)
    }
  }
  const chooseCerebellum = (c: Cerebellum) => { if (c !== cerebellum) { setCerebellum(c); setRun(null) } }
  const chooseSpeed = (s: Speed) => { if (s !== speed) { setSpeed(s); setRun(null) } }
  const answer = (w: When) => setG((x) => (w === 'target'
    ? { ...x, asking: false, stage: 2, feedback: { ok: true, key: 'reachRightWhen' } }
    : { ...x, feedback: { ok: false, key: 'reachWrongWhen' } }))

  const shown = run ? path.slice(0, Math.min(path.length, run.shown)) : []
  const complete = !!run && run.shown >= path.length
  const tip = shown[shown.length - 1] ?? { t: 0, x: 0, y: 0 }
  const readout = complete
    ? t('reachResult', lang, { n: Math.round(overshoot(path) * 100), verdict: t(landed(path) ? 'reachLanded' : 'reachMissed', lang) })
    : t('reachNone', lang)

  return (
    <div className="sim reach">
      {done ? (
        <p className="lesion__case lesion__case--done">{t('reachAllDone', lang)}</p>
      ) : (
        <div className="lesion__case">
          <span className="bench__eyebrow">{t('chairStepCount', lang, { n: g.stage + 1, total: REACH_STEPS.length })}</span>
          <p>{t(g.asking ? 'reachStep2Ask' : STEP_TEXT[current], lang)}</p>
        </div>
      )}

      <div className="chair__top"><CalmSwitch calm={calm} onChange={changeCalm} /></div>

      <svg viewBox="0 0 400 200" className="reach__view" role="img" aria-label={t('reachView', lang)}>
        <circle cx="40" cy={MID_Y} r="30" className="reach__head" />
        <path d={`M68 ${MID_Y - 8} L${X0} ${MID_Y + 2} L68 ${MID_Y + 6}`} className="reach__nose" />
        <circle cx={X0 + LEN} cy={MID_Y} r={TARGET_R * LEN} className="reach__target" />
        <text x={X0 + LEN} y={MID_Y + 62} textAnchor="middle" className="reach__label">{t('reachTarget', lang)}</text>
        {complete && run?.c === 'damaged' && <polyline points={line(healthyPath)} className="reach__ghost" />}
        {shown.length > 1 && <polyline points={line(shown)} className="reach__path" />}
        {run && <line x1="150" y1="196" x2={px(tip)} y2={py(tip)} className="reach__arm" />}
        {run && <circle cx={px(tip)} cy={py(tip)} r="7" className="reach__tip" />}
      </svg>
      {complete && run?.c === 'damaged' && <p className="calm-note">{t('reachHealthyGhost', lang)}</p>}
      <p className="sim__readout" data-testid="reach-readout">{readout}</p>
      {shown.length > 1 && <SpeedTrace path={shown} />}

      <div className="chair__controls">
        <button type="button" className="btn btn--primary" onClick={reach}>{t('reachGo', lang)}</button>
        <div className="seg" role="group" aria-label={t('reachCerebellum', lang)}>
          {(['healthy', 'damaged'] as Cerebellum[]).map((c) => (
            <button key={c} type="button" aria-pressed={cerebellum === c} onClick={() => chooseCerebellum(c)}>
              {t(c === 'healthy' ? 'reachHealthy' : 'reachDamaged', lang)}
            </button>
          ))}
        </div>
        <div className="seg" role="group" aria-label={t('reachSpeed', lang)}>
          {(['quick', 'slow'] as Speed[]).map((s) => (
            <button key={s} type="button" aria-pressed={speed === s} onClick={() => chooseSpeed(s)}>
              {t(s === 'quick' ? 'reachQuick' : 'reachSlow', lang)}
            </button>
          ))}
        </div>
      </div>

      {g.asking && (
        <div className="seg" role="group" aria-label={t('reachStep2Ask', lang)}>
          <button type="button" onClick={() => answer('start')}>{t('reachWhenStart', lang)}</button>
          <button type="button" onClick={() => answer('middle')}>{t('reachWhenMiddle', lang)}</button>
          <button type="button" onClick={() => answer('target')}>{t('reachWhenTarget', lang)}</button>
        </div>
      )}
      <p className={g.feedback?.ok ? 'lesion__ok' : 'sim__wrong'} role="status">{g.feedback ? t(g.feedback.key, lang) : ''}</p>
    </div>
  )
}
