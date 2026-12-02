import { useEffect, useRef, useState } from 'react'
import { FORK_SPOTS, ForkHeadArt } from '../../illustrations/forkHead'
import { useLang } from '../../i18n/LanguageProvider'
import { t, type UiKey } from '../../i18n/t'
import type { SimProps } from '../../lab/types'
import { playTone } from '../../sound/engine'
import { useSoundOn } from '../../sound/useSound'
import { FORK_PATIENTS, judge, rinne, weber, type Kind, type Patient, type Side, type TestId, type Verdict } from './model'

const STORY: Record<string, UiKey> = { k1: 'forksP1', k2: 'forksP2', k3: 'forksP3', k4: 'forksP4' }
const SOLVED: Record<string, UiKey> = { k1: 'forksSolvedP1', k2: 'forksSolvedP2', k3: 'forksSolvedP3', k4: 'forksSolvedP4' }
const SPOT_NAME: Record<TestId, UiKey> = { weber: 'forksAtTop', 'rinne-left': 'forksAtLeft', 'rinne-right': 'forksAtRight' }
const TEST_NAME: Record<TestId, UiKey> = { weber: 'forksTestWeber', 'rinne-left': 'forksTestRinneLeft', 'rinne-right': 'forksTestRinneRight' }
const SIDE: Record<Side, UiKey> = { left: 'forksSideLeft', right: 'forksSideRight' }

type Feedback = { ok: true; key: UiKey } | { ok: false; text: string } | null

/** Strike the fork on a patient's head and listen to what they say; then name the ear and the kind of loss. */
export function ForksSim({ onGoalMet, goalMet: reached }: SimProps) {
  const { lang } = useLang()
  const soundOn = useSoundOn()
  const [index, setIndex] = useState(reached ? FORK_PATIENTS.length : 0)
  const [run, setRun] = useState<TestId[]>([])
  const [ear, setEar] = useState<Side | null>(null)
  const [kind, setKind] = useState<Kind | null>(null)
  const [feedback, setFeedback] = useState<Feedback>(null)
  const [audioFailed, setAudioFailed] = useState(false)
  const goalSent = useRef(reached)
  const done = index >= FORK_PATIENTS.length
  const patient = FORK_PATIENTS[index]

  useEffect(() => {
    if (done && !goalSent.current) { goalSent.current = true; onGoalMet() }
  }, [done, onGoalMet])

  const says = (p: Patient, test: TestId) => {
    if (test === 'weber') return t('forksWeberSays', lang, { side: t(SIDE[weber(p)], lang) })
    const side: Side = test === 'rinne-left' ? 'left' : 'right'
    return t(rinne(p, side) === 'air' ? 'forksRinneAir' : 'forksRinneBone', lang, { side: t(SIDE[side], lang) })
  }

  const strike = (test: TestId) => {
    if (done) return
    if (soundOn && !playTone(440, 2500, { fade: 'fork' })) setAudioFailed(true)
    setRun((r) => (r.includes(test) ? r : [...r, test]))
  }

  const explain = (v: Verdict): string => {
    if (v.ok) return ''
    if ('suggest' in v) return t('forksSuggest', lang, { test: t(TEST_NAME[v.suggest], lang) })
    if (v.contradicts === 'weber') return t('forksNotWeber', lang, { side: t(SIDE[weber(patient)], lang) })
    const side: Side = v.contradicts === 'rinne-left' ? 'left' : 'right'
    return t(rinne(patient, side) === 'air' ? 'forksNotRinneAir' : 'forksNotRinneBone', lang, { side: t(SIDE[side], lang) })
  }

  const check = () => {
    if (!ear || !kind || done) return
    const v = judge(patient, { ear, kind }, run)
    if (v.ok) {
      setFeedback({ ok: true, key: SOLVED[patient.id] })
      setIndex((i) => i + 1)
      setRun([])
      setEar(null)
      setKind(null)
    } else {
      setFeedback({ ok: false, text: explain(v) })
    }
  }

  return (
    <div className="sim forks">
      {done ? (
        <p className="lesion__case lesion__case--done">{t('forksAllSolved', lang)}</p>
      ) : (
        <div className="lesion__case">
          <span className="bench__eyebrow">{t('lesionCase', lang, { n: index + 1, total: FORK_PATIENTS.length })}</span>
          <p>{t(STORY[patient.id], lang)}</p>
          <p className="lesion__side">{t('forksPrompt', lang)}</p>
        </div>
      )}
      <div className="forks__board">
        <div className="unfold__art forks__head">
          <ForkHeadArt />
          {(Object.keys(FORK_SPOTS) as TestId[]).map((test) => (
            <button key={test} type="button" className="forks__spot" disabled={done}
              style={{ left: `${(FORK_SPOTS[test].x / 400) * 100}%`, top: `${(FORK_SPOTS[test].y / 300) * 100}%` }}
              aria-label={t(SPOT_NAME[test], lang)} title={t(SPOT_NAME[test], lang)} onClick={() => strike(test)}>
              <span aria-hidden="true">⑂</span>
            </button>
          ))}
        </div>
        <div className="forks__log">
          <span className="bench__eyebrow">{t('forksResults', lang)}</span>
          {run.length === 0 ? <p className="forks__empty">{t('forksNoTests', lang)}</p> : (
            <ul>{run.map((test) => <li key={test}><strong>{t(TEST_NAME[test], lang)}:</strong> {says(patient, test)}</li>)}</ul>
          )}
        </div>
      </div>
      {!done && (
        <div className="forks__answer">
          <div className="seg" role="group" aria-label={t('forksWhichEar', lang)}>
            <button type="button" aria-pressed={ear === 'left'} onClick={() => setEar('left')}>{t('forksEarLeft', lang)}</button>
            <button type="button" aria-pressed={ear === 'right'} onClick={() => setEar('right')}>{t('forksEarRight', lang)}</button>
          </div>
          <div className="seg" role="group" aria-label={t('forksWhichKind', lang)}>
            <button type="button" aria-pressed={kind === 'conductive'} onClick={() => setKind('conductive')}>{t('forksConductive', lang)}</button>
            <button type="button" aria-pressed={kind === 'sensorineural'} onClick={() => setKind('sensorineural')}>{t('forksSensorineural', lang)}</button>
          </div>
          <button type="button" className="btn btn--primary" disabled={!ear || !kind} onClick={check}>{t('forksCheck', lang)}</button>
        </div>
      )}
      <p className={feedback?.ok ? 'lesion__ok' : 'sim__wrong'} role="status">
        {!feedback ? '' : feedback.ok ? t(feedback.key, lang) : feedback.text}
      </p>
      {soundOn && audioFailed && <p className="sound__note">{t('soundUnavailable', lang)}</p>}
      <p className="sim__readout">{t('forksNotTheLaw', lang)}</p>
    </div>
  )
}
