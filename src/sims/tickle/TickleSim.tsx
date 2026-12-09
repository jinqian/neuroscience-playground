import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../i18n/LanguageProvider'
import { t, type UiKey } from '../../i18n/t'
import type { SimProps } from '../../lab/types'
import { CalmSwitch, useCalmView } from '../calm'
import { tickle, TICKLE_STEPS, TICKLES_AT, type Who } from './model'

const STEP_TEXT: Record<(typeof TICKLE_STEPS)[number], UiKey> = { self: 'tickleStep1', delay: 'tickleStep2', other: 'tickleStep3' }
type Why = 'skin' | 'copy' | 'slow'
type Stroke = { id: number; who: Who; delay: number; angle: number; value: number }
type Game = { stage: number; asking: boolean; feedback: { ok: boolean; key: UiKey } | null }

/** Moves the Lab on when a stroke meets the current step. */
function judgeStroke(g: Game, s: Stroke): Game {
  const step = TICKLE_STEPS[g.stage]
  if (step === 'self') {
    if (s.who !== 'self') return { ...g, feedback: { ok: false, key: 'tickleNeedSelf' } }
    if (s.delay === 0 && s.angle === 0) return { ...g, stage: 1, feedback: { ok: true, key: 'tickleDone1' } }
    return { ...g, feedback: { ok: false, key: 'tickleNeedZero' } }
  }
  if (step === 'delay') {
    if (s.who !== 'self') return { ...g, feedback: { ok: false, key: 'tickleNeedSelf' } }
    if (s.value >= TICKLES_AT) return { ...g, stage: 2, feedback: { ok: true, key: 'tickleDone2' } }
    return { ...g, feedback: { ok: false, key: 'tickleNotYet' } }
  }
  if (step === 'other' && !g.asking && s.who === 'other') return { ...g, asking: true, feedback: null }
  return g
}

/** The palm, with the brush crossing it at the chosen angle; the stick on the left shows the hand's own push. */
function Scene({ stroke, who, angle, calm }: { stroke: Stroke | null; who: Who; angle: number; calm: boolean }) {
  const { lang } = useLang()
  const shownAngle = stroke ? stroke.angle : angle
  const self = (stroke?.who ?? who) === 'self'
  return (
    <svg viewBox="0 0 420 232" className="tickle__view" role="img" aria-label={t('tickleView', lang)}>
      <g className={self ? '' : 'tickle__idle'}>
        <rect x="30" y="120" width="90" height="16" rx="8" className="tickle__base" />
        <line x1="75" y1="128" x2="75" y2="70" className="tickle__stick" />
        <circle cx="75" cy="64" r="16" className="tickle__hand" />
        <path d="M100 50 L140 50 M132 43 L142 50 L132 57" className="tickle__push" />
        <text x="75" y="160" textAnchor="middle" className="tickle__label">{t(self ? 'tickleYourHand' : 'tickleTheirHand', lang)}</text>
      </g>
      <path d="M120 128 C 170 170, 220 30, 318 30 L318 52" className="tickle__robot" />
      <text x="200" y="128" textAnchor="middle" className="tickle__label">{t('tickleRobot', lang)}</text>
      <g transform="translate(320 110)">
        <ellipse cx="0" cy="12" rx="62" ry="72" className="tickle__palm" />
        {[-42, -14, 14, 42].map((x) => <rect key={x} x={x - 11} y="-104" width="22" height="50" rx="11" className="tickle__palm" />)}
        <g transform={`rotate(${shownAngle})`}>
          <line x1="-46" y1="0" x2="46" y2="0" className="tickle__track" />
          <g key={stroke?.id ?? 0} className={stroke && !calm ? 'tickle__brush tickle__brush--go' : 'tickle__brush'}>
            <rect x="-8" y="-20" width="16" height="22" rx="3" className="tickle__bristles" />
            <line x1="0" y1="-20" x2="0" y2="-52" className="tickle__handle" />
          </g>
        </g>
        <text x="0" y="112" textAnchor="middle" className="tickle__label">{t('tickleYourPalm', lang)}</text>
      </g>
    </svg>
  )
}

/** Tickle yourself: a copy of each command predicts the touch it will cause, and the brain dulls what matches. */
export function TickleSim({ onGoalMet, goalMet: reached }: SimProps) {
  const { lang } = useLang()
  const [calm, setCalm] = useCalmView()
  const [who, setWho] = useState<Who>('self')
  const [delay, setDelay] = useState(0)
  const [angle, setAngle] = useState(0)
  const [stroke, setStroke] = useState<Stroke | null>(null)
  const [g, setG] = useState<Game>({ stage: reached ? TICKLE_STEPS.length : 0, asking: false, feedback: null })
  const goalSent = useRef(reached)
  const nextId = useRef(1)
  const done = g.stage >= TICKLE_STEPS.length
  const current = TICKLE_STEPS[g.stage]

  useEffect(() => {
    if (done && !goalSent.current) { goalSent.current = true; onGoalMet() }
  }, [done, onGoalMet])

  const doStroke = () => {
    const s: Stroke = { id: nextId.current++, who, delay, angle, value: tickle(who, delay, angle) }
    setStroke(s)
    setG((x) => judgeStroke(x, s))
  }
  const answer = (w: Why) => setG((x) => (w === 'copy'
    ? { ...x, asking: false, stage: 3, feedback: { ok: true, key: 'tickleRightWhy' } }
    : { ...x, feedback: { ok: false, key: 'tickleWrongWhy' } }))

  const value = stroke?.value
  return (
    <div className="sim tickle">
      {done ? (
        <p className="lesion__case lesion__case--done">{t('tickleAllDone', lang)}</p>
      ) : (
        <div className="lesion__case">
          <span className="bench__eyebrow">{t('chairStepCount', lang, { n: g.stage + 1, total: TICKLE_STEPS.length })}</span>
          <p>{t(g.asking ? 'tickleStep3Ask' : STEP_TEXT[current], lang)}</p>
        </div>
      )}

      <div className="chair__top"><CalmSwitch calm={calm} onChange={setCalm} /></div>

      <Scene stroke={stroke} who={who} angle={angle} calm={calm} />

      <div className="tickle__gauge">
        <div className="recruit__force-track">
          <div className="tickle__line" style={{ left: `${TICKLES_AT * 100}%` }} title={t('tickleLine', lang)} />
          <div className="tickle__fill" style={{ width: `${(value ?? 0) * 100}%` }} />
        </div>
        <span className="sim__readout" data-testid="tickle-readout">
          {value === undefined ? t('tickleGaugeNone', lang) : t('tickleGauge', lang, { n: Math.round(value * 100) })}
        </span>
      </div>

      <div className="chair__controls">
        <button type="button" className="btn btn--primary" onClick={doStroke}>{t('tickleStroke', lang)}</button>
        <div className="seg" role="group" aria-label={t('tickleWho', lang)}>
          {(['self', 'other'] as Who[]).map((w) => (
            <button key={w} type="button" aria-pressed={who === w} onClick={() => setWho(w)}>{t(w === 'self' ? 'tickleSelf' : 'tickleOther', lang)}</button>
          ))}
        </div>
      </div>
      <div className="tickle__sliders">
        <label className="recruit__slider">
          <span>{t('tickleDelay', lang, { n: delay })}</span>
          <input type="range" min={0} max={300} step={10} value={delay} aria-label={t('tickleDelayLabel', lang)}
            onChange={(e) => setDelay(Number(e.target.value))} />
        </label>
        <label className="recruit__slider">
          <span>{t('tickleAngle', lang, { n: angle })}</span>
          <input type="range" min={0} max={90} step={15} value={angle} aria-label={t('tickleAngleLabel', lang)}
            onChange={(e) => setAngle(Number(e.target.value))} />
        </label>
      </div>

      {g.asking && (
        <div className="seg seg--stack" role="group" aria-label={t('tickleStep3Ask', lang)}>
          <button type="button" onClick={() => answer('skin')}>{t('tickleWhySkin', lang)}</button>
          <button type="button" onClick={() => answer('copy')}>{t('tickleWhyCopy', lang)}</button>
          <button type="button" onClick={() => answer('slow')}>{t('tickleWhySlow', lang)}</button>
        </div>
      )}
      <p className={g.feedback?.ok ? 'lesion__ok' : 'sim__wrong'} role="status">{g.feedback ? t(g.feedback.key, lang) : ''}</p>
    </div>
  )
}
