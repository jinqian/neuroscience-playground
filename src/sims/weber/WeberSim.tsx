import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../../i18n/LanguageProvider'
import { t } from '../../i18n/t'
import type { SimProps } from '../../lab/types'
import { answer, BASES, dotLayout, nextTrial, ratio, startWeber, TRIALS_PER_ROUND, type Round, type Trial, type WeberState } from './model'

const BOX = 200
const DOT = 4

function DotBox({ n, seed }: { n: number; seed: number }) {
  const dots = useMemo(() => dotLayout(n, seed, BOX, BOX, DOT), [n, seed])
  return (
    <svg viewBox={`0 0 ${BOX} ${BOX}`} aria-hidden="true">
      {dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={DOT} fill="#2b2f38" />)}
    </svg>
  )
}

/** Extra dots noticed against the starting amount: a rising line means the difference grows with the amount. */
function ResultChart({ rounds }: { rounds: Round[] }) {
  const { lang } = useLang()
  const max = Math.max(...rounds.map((r) => r.threshold ?? 0), 1)
  const pts = rounds.map((r, i) => ({ x: 60 + i * 110, y: 150 - ((r.threshold ?? 0) / max) * 120, r }))
  return (
    <svg className="weber__chart" viewBox="0 0 320 190" role="img" aria-label={t('weberChart', lang)}>
      <path d="M40 20V150H300" fill="none" stroke="#a49dc2" strokeWidth="1.5" />
      <polyline points={pts.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#ff5fa8" strokeWidth="3" />
      {pts.map((p) => (
        <g key={p.r.base}>
          <circle cx={p.x} cy={p.y} r="6" fill="#ff5fa8" />
          <text x={p.x} y={p.y - 12} textAnchor="middle" className="weber__val">+{p.r.threshold}</text>
          <text x={p.x} y={168} textAnchor="middle" className="weber__tick">{p.r.base}</text>
        </g>
      ))}
      <text x={170} y={186} textAnchor="middle" className="weber__axis">{t('weberAxisX', lang)}</text>
      <text x={14} y={85} textAnchor="middle" className="weber__axis" transform="rotate(-90 14 85)">{t('weberAxisY', lang)}</text>
    </svg>
  )
}

type Feedback = { correct: boolean; a: number; b: number }

/** Tap the box with more dots; three rounds find the smallest difference you can tell apart. */
export function WeberSim({ onGoalMet, goalMet: reached, rand = Math.random }: SimProps & { rand?: () => number }) {
  const { lang } = useLang()
  const [state, setState] = useState<WeberState>(startWeber)
  const [trial, setTrial] = useState<Trial>(() => nextTrial(startWeber(), rand))
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const goalSent = useRef(reached)

  useEffect(() => {
    if (state.done && !goalSent.current) { goalSent.current = true; onGoalMet() }
  }, [state.done, onGoalMet])

  const tap = (side: 'left' | 'right') => {
    const correct = side === trial.moreOn
    const next = answer(state, correct)
    setState(next)
    setFeedback({ correct, a: trial.other, b: trial.base })
    if (!next.done) setTrial(nextTrial(next, rand))
  }

  if (reached && !state.done) {
    return <div className="sim weber"><p className="lesion__case lesion__case--done">{t('weberDone', lang)}</p></div>
  }

  const round = state.rounds[state.round]
  const seed = state.round * 100 + round.answered * 2
  const counts = { left: trial.moreOn === 'left' ? trial.other : trial.base, right: trial.moreOn === 'right' ? trial.other : trial.base }
  const status = feedback ? t(feedback.correct ? 'weberYes' : 'weberNo', lang, { a: feedback.a, b: feedback.b }) : ''

  return (
    <div className="sim weber">
      {state.done ? (
        <>
          <ResultChart rounds={state.rounds} />
          <ul className="weber__ratios">
            {state.rounds.map((r) => (
              <li key={r.base}>{t('weberRatio', lang, { base: r.base, diff: r.threshold ?? 0, pct: Math.round((ratio(r) ?? 0) * 100) })}</li>
            ))}
          </ul>
          <p className="lesion__case lesion__case--done">{t('weberDone', lang)}</p>
        </>
      ) : (
        <>
          <div className="lesion__case">
            <span className="bench__eyebrow">
              <span>{t('weberRound', lang, { n: state.round + 1, total: BASES.length })}</span> · <span>{t('weberTrial', lang, { n: round.answered + 1, total: TRIALS_PER_ROUND })}</span>
            </span>
            <p>{t('weberPrompt', lang)}</p>
          </div>
          <div className="weber__boxes">
            {(['left', 'right'] as const).map((side) => (
              <button key={side} type="button" className="weber__box" aria-label={t(side === 'left' ? 'weberLeft' : 'weberRight', lang)} onClick={() => tap(side)}>
                <DotBox n={counts[side]} seed={seed + (side === 'left' ? 0 : 1)} />
              </button>
            ))}
          </div>
        </>
      )}
      <p className={feedback?.correct ? 'lesion__ok' : 'sim__wrong'} role="status">{status}</p>
    </div>
  )
}
