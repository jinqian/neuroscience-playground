import { useEffect, useRef, useState } from 'react'
import { VisualFieldsArt } from '../../illustrations/visualFields'
import { VisualPathwayArt } from '../../illustrations/visualPathway'
import { useLang } from '../../i18n/LanguageProvider'
import { t, type UiKey } from '../../i18n/t'
import type { SimProps } from '../../lab/types'
import { allSolved, CUTS, cutAt, FIELD_PATIENTS, fieldLoss, type Cut, type FieldPatient, type FieldsState } from './model'

const NAME: Record<Cut, UiKey> = { 'nerve-left': 'cutNerveLeft', 'nerve-right': 'cutNerveRight', chiasm: 'cutChiasm', 'behind-left': 'cutBehindLeft', 'behind-right': 'cutBehindRight' }
const WHY: Record<Cut, UiKey> = { 'nerve-left': 'whyCutNerveLeft', 'nerve-right': 'whyCutNerveRight', chiasm: 'whyCutChiasm', 'behind-left': 'whyCutBehindLeft', 'behind-right': 'whyCutBehindRight' }
const PATIENT: Record<FieldPatient['id'], UiKey> = { f1: 'fieldsP1', f2: 'fieldsP2', f3: 'fieldsP3', f4: 'fieldsP4' }
const SOLVED: Record<FieldPatient['id'], UiKey> = { f1: 'fieldsSolvedP1', f2: 'fieldsSolvedP2', f3: 'fieldsSolvedP3', f4: 'fieldsSolvedP4' }
/** Where each cut sits on the pathway drawing (its viewBox is 540 × 480). */
const SPOT: Record<Cut, { x: number; y: number }> = {
  'nerve-left': { x: 191, y: 119 }, 'nerve-right': { x: 269, y: 119 }, chiasm: { x: 230, y: 160 },
  'behind-left': { x: 186, y: 210 }, 'behind-right': { x: 274, y: 210 },
}
const ALL_SOLVED: FieldsState = { index: FIELD_PATIENTS.length - 1, solved: FIELD_PATIENTS.map((p) => p.id) }

type Feedback = { kind: 'solved'; id: FieldPatient['id'] } | { kind: 'miss'; cut: Cut }

/** Tap where the pathway is damaged; the two circles show what each eye would still see. */
export function FieldsSim({ onGoalMet, goalMet: reached }: SimProps) {
  const { lang } = useLang()
  const [state, setState] = useState<FieldsState>(reached ? ALL_SOLVED : { index: 0, solved: [] })
  const [cut, setCut] = useState<Cut | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const goalSent = useRef(reached)
  const done = allSolved(state)
  const current = FIELD_PATIENTS[state.index]

  useEffect(() => {
    if (done && !goalSent.current) { goalSent.current = true; onGoalMet() }
  }, [done, onGoalMet])

  const tap = (c: Cut) => {
    setCut(c)
    if (done) return
    const r = cutAt(state, c)
    setState(r.state)
    setFeedback(r.correct ? { kind: 'solved', id: current.id } : { kind: 'miss', cut: c })
  }

  const loss = fieldLoss(cut)
  const message = !feedback ? '' : feedback.kind === 'solved' ? t(SOLVED[feedback.id], lang) : t(WHY[feedback.cut], lang)

  return (
    <div className="sim fields">
      {done ? (
        <p className="lesion__case lesion__case--done">{t('fieldsAllSolved', lang)}</p>
      ) : (
        <div className="lesion__case">
          <span className="bench__eyebrow">{t('lesionCase', lang, { n: state.index + 1, total: FIELD_PATIENTS.length })}</span>
          <p>{t(PATIENT[current.id], lang)}</p>
          <p className="lesion__side">{t('fieldsPrompt', lang)}</p>
        </div>
      )}
      <div className="fields__board">
        <div className="unfold__art fields__pathway">
          <VisualPathwayArt sideLabels />
          {CUTS.map((c) => (
            <button key={c} type="button" className="fields__cut" aria-label={t(NAME[c], lang)} aria-pressed={cut === c}
              title={t(NAME[c], lang)} style={{ left: `${(SPOT[c].x / 540) * 100}%`, top: `${(SPOT[c].y / 480) * 100}%` }} onClick={() => tap(c)}>
              ✕
            </button>
          ))}
        </div>
        <div className="unfold__art fields__view">
          <VisualFieldsArt leftEye={loss.leftEye} rightEye={loss.rightEye} />
          {cut && <p className="fields__name">{t(NAME[cut], lang)}</p>}
        </div>
      </div>
      <p className={feedback?.kind === 'solved' ? 'lesion__ok' : 'sim__wrong'} role="status">{message}</p>
      <div className="sim__readout">{t('solvedCount', lang, { n: state.solved.length, total: FIELD_PATIENTS.length })}</div>
    </div>
  )
}
