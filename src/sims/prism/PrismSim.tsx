import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../i18n/LanguageProvider'
import { t, type UiKey } from '../../i18n/t'
import type { SimProps } from '../../lab/types'
import {
  adapted, afterEffect, hit, HIT, initial, noLearning, PRISM_STEPS, setCerebellum, setGoggles, throwDart,
  type Cerebellum, type PrismState,
} from './model'

const STEP_TEXT: Record<(typeof PRISM_STEPS)[number], UiKey> = { adapt: 'prismStep1', after: 'prismStep2', damaged: 'prismStep3' }
/** Pixels per degree of miss on the board, and on the row of past throws. */
const BOARD_SCALE = 6
const CURVE_SCALE = 2
const CURVE_N = 30

type After = 'left' | 'right' | 'none'
type Damaged = 'noLearn' | 'faster' | 'other'
type Game = { s: PrismState; stage: number; asking: boolean; feedback: { ok: boolean; key: UiKey } | null }

/** Moves the Lab on when the throws meet the current step. */
function checkSteps(g: Game): Game {
  const step = PRISM_STEPS[g.stage]
  if (g.asking) return g
  if (step === 'adapt' && adapted(g.s)) return { ...g, stage: 1, feedback: { ok: true, key: 'prismDone1' } }
  if (step === 'after' && afterEffect(g.s)) return { ...g, asking: true, feedback: null }
  if (step === 'damaged' && noLearning(g.s)) return { ...g, asking: true, feedback: null }
  return g
}

function Board({ s }: { s: PrismState }) {
  const { lang } = useLang()
  const recent = s.throws.slice(-5)
  const first = s.throws.length - recent.length
  return (
    <svg viewBox="0 0 300 200" className="prism__board" role="img" aria-label={t('prismBoard', lang)}>
      {[80, 56, 34, HIT * BOARD_SCALE].map((r, i) => <circle key={r} cx="150" cy="104" r={r} className={`prism__ring prism__ring--${i}`} />)}
      {recent.map((th, i) => {
        const n = first + i
        const x = Math.max(10, Math.min(290, 150 + th.error * BOARD_SCALE))
        const y = 104 + (((n * 37) % 11) - 5) * 2
        const latest = i === recent.length - 1
        return (
          <g key={n} className={latest ? 'prism__dart prism__dart--last' : 'prism__dart'}>
            <line x1={x} y1={y} x2={x + 14} y2={y - 14} />
            <circle cx={x} cy={y} r={latest ? 5 : 3.5} />
          </g>
        )
      })}
      {s.goggles && (
        <g className="prism__goggles">
          <rect x="10" y="10" width="26" height="16" rx="6" />
          <rect x="42" y="10" width="26" height="16" rx="6" />
          <line x1="36" y1="18" x2="42" y2="18" />
          <text x="76" y="23" className="prism__label">{t('prismGogglesOnNote', lang)}</text>
        </g>
      )}
    </svg>
  )
}

function Curve({ s }: { s: PrismState }) {
  const { lang } = useLang()
  const shown = s.throws.slice(-CURVE_N)
  const step = 300 / CURVE_N
  return (
    <figure className="chair__trace">
      <svg viewBox="0 0 300 90" role="img" aria-label={t('prismCurve', lang)}>
        <line x1="0" y1="45" x2="300" y2="45" className="prism__axis" />
        {shown.map((th, i) => {
          const y = Math.max(3, Math.min(87, 45 - th.error * CURVE_SCALE))
          const cls = `prism__bar${th.goggles ? ' prism__bar--on' : ''}${th.cerebellum === 'damaged' ? ' prism__bar--damaged' : ''}`
          return <circle key={i} cx={step * i + step / 2} cy={y} r="3.5" className={cls} />
        })}
      </svg>
      <figcaption>
        {t('prismCurve', lang)}
        <span className="prism__key">
          <span><i className="prism__dot prism__bar--on" />{t('prismKeyOn', lang)}</span>
          <span><i className="prism__dot" />{t('prismKeyOff', lang)}</span>
          <span><i className="prism__dot prism__bar--damaged" />{t('prismKeyDamaged', lang)}</span>
        </span>
      </figcaption>
    </figure>
  )
}

/** Prism goggles: the cerebellum learns from each miss, leaving an after-effect; a damaged one barely learns. */
export function PrismSim({ onGoalMet, goalMet: reached }: SimProps) {
  const { lang } = useLang()
  const [g, setG] = useState<Game>(() => ({ s: initial(1), stage: reached ? PRISM_STEPS.length : 0, asking: false, feedback: null }))
  const { s } = g
  const goalSent = useRef(reached)
  const done = g.stage >= PRISM_STEPS.length
  const current = PRISM_STEPS[g.stage]

  useEffect(() => {
    if (done && !goalSent.current) { goalSent.current = true; onGoalMet() }
  }, [done, onGoalMet])

  const update = (fn: (x: PrismState) => PrismState) => setG((x) => checkSteps({ ...x, s: fn(x.s) }))
  const answerAfter = (a: After) => setG((x) => (a === 'left'
    ? { ...x, asking: false, stage: 2, feedback: { ok: true, key: 'prismRightAfter' } }
    : { ...x, feedback: { ok: false, key: 'prismWrongAfter' } }))
  const answerDamaged = (a: Damaged) => setG((x) => (a === 'noLearn'
    ? { ...x, asking: false, stage: 3, feedback: { ok: true, key: 'prismRightDamaged' } }
    : { ...x, feedback: { ok: false, key: 'prismWrongDamaged' } }))

  const last = s.throws[s.throws.length - 1]
  const deg = last ? Math.abs(last.error).toFixed(1) : ''
  const readout = !last
    ? t('prismNone', lang)
    : hit(last)
      ? t('prismHitNote', lang, { n: deg })
      : t('prismMiss', lang, { n: deg, side: t(last.error < 0 ? 'prismLeftOf' : 'prismRightOf', lang) })
  const damagedOn = (() => { let n = 0; for (let i = s.throws.length - 1; i >= 0 && s.throws[i].cerebellum === 'damaged' && s.throws[i].goggles; i--) n++; return n })()

  return (
    <div className="sim prism">
      {done ? (
        <p className="lesion__case lesion__case--done">{t('prismAllDone', lang)}</p>
      ) : (
        <div className="lesion__case">
          <span className="bench__eyebrow">{t('chairStepCount', lang, { n: g.stage + 1, total: PRISM_STEPS.length })}</span>
          <p>{t(g.asking ? (current === 'after' ? 'prismStep2Ask' : 'prismStep3Ask') : STEP_TEXT[current], lang)}</p>
        </div>
      )}

      <Board s={s} />
      <p className="sim__readout" data-testid="prism-readout">{readout}</p>
      {current === 'damaged' && !g.asking && s.cerebellum === 'damaged' && (
        <p className="calm-note">{t('prismCount', lang, { n: Math.min(10, damagedOn) })}</p>
      )}
      <Curve s={s} />

      <div className="chair__controls">
        <button type="button" className="btn btn--primary" onClick={() => update(throwDart)}>{t('prismThrow', lang)}</button>
        <div className="seg" role="group" aria-label={t('prismGoggles', lang)}>
          {[true, false].map((on) => (
            <button key={String(on)} type="button" aria-pressed={s.goggles === on} onClick={() => update((x) => setGoggles(x, on))}>
              {t(on ? 'prismOn' : 'prismOff', lang)}
            </button>
          ))}
        </div>
        <div className="seg" role="group" aria-label={t('reachCerebellum', lang)}>
          {(['healthy', 'damaged'] as Cerebellum[]).map((c) => (
            <button key={c} type="button" aria-pressed={s.cerebellum === c}
              onClick={() => { if (c !== s.cerebellum) update((x) => setCerebellum(x, c)) }}>
              {t(c === 'healthy' ? 'reachHealthy' : 'reachDamaged', lang)}
            </button>
          ))}
        </div>
      </div>

      {g.asking && current === 'after' && (
        <div className="seg seg--stack" role="group" aria-label={t('prismStep2Ask', lang)}>
          <button type="button" onClick={() => answerAfter('right')}>{t('prismAfterRight', lang)}</button>
          <button type="button" onClick={() => answerAfter('left')}>{t('prismAfterLeft', lang)}</button>
          <button type="button" onClick={() => answerAfter('none')}>{t('prismAfterNone', lang)}</button>
        </div>
      )}
      {g.asking && current === 'damaged' && (
        <div className="seg seg--stack" role="group" aria-label={t('prismStep3Ask', lang)}>
          <button type="button" onClick={() => answerDamaged('faster')}>{t('prismDamagedFaster', lang)}</button>
          <button type="button" onClick={() => answerDamaged('noLearn')}>{t('prismDamagedNoLearn', lang)}</button>
          <button type="button" onClick={() => answerDamaged('other')}>{t('prismDamagedOther', lang)}</button>
        </div>
      )}
      <p className={g.feedback?.ok ? 'lesion__ok' : 'sim__wrong'} role="status">{g.feedback ? t(g.feedback.key, lang) : ''}</p>
    </div>
  )
}
