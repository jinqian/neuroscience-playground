import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../i18n/LanguageProvider'
import { t, type UiKey } from '../../i18n/t'
import type { SimProps } from '../../lab/types'
import { audioAvailable, playTone } from '../../sound/engine'
import { useSoundOn } from '../../sound/useSound'
import {
  AMP_ANSWER, AMP_OPTIONS, checkPlay, checkTap, envelope, hzToSlider, MAX_HZ, MIN_HZ, pickMystery, placeOf, sliderToHz,
  TASKS, type AmpOption,
} from './model'

/** Drawing geometry: the base (narrow end) on the left, the apex on the right. */
const W = 640
const X0 = 40
const X1 = 600
const MID = 150
const BASELINE = 112
const AMPLITUDE = 80
const SPOTS = 20
const SCALE = [8000, 4000, 2000, 1000, 500, 250, 125]
const xAt = (place: number) => X0 + (1 - place) * (X1 - X0)

const TASK_TEXT: Record<(typeof TASKS)[number], UiKey> = {
  high: 'cochleaTaskHigh', low: 'cochleaTaskLow', mystery: 'cochleaTaskMystery', amplifier: 'cochleaTaskAmp',
}
const AMP_TEXT: Record<AmpOption, UiKey> = { 'amp-blur': 'cochleaAmpBlur', 'amp-louder': 'cochleaAmpLouder', 'amp-nothing': 'cochleaAmpNothing' }

type Feedback = { ok: boolean; key: UiKey } | null

function wavePath(freq: number, amplifier: boolean): string {
  const pts: string[] = []
  for (let i = 0; i <= 200; i++) {
    const place = i / 200
    pts.push(`${xAt(place).toFixed(1)},${(BASELINE - AMPLITUDE * envelope(freq, amplifier, place)).toFixed(1)}`)
  }
  return `M${pts.join(' L')}`
}

/** The membrane: narrow and stiff at the base, wide and floppy at the apex. */
function membranePath(): string {
  const half = (place: number) => 5 + 14 * (1 - place)
  return `M${xAt(1)},${MID - half(1)} L${xAt(0)},${MID - half(0)} L${xAt(0)},${MID + half(0)} L${xAt(1)},${MID + half(1)} Z`
}

/** Play a tone, see where along the unrolled cochlea it peaks; then switch the amplifier off. */
export function CochleaSim({ onGoalMet, goalMet: reached, rand }: SimProps & { rand?: () => number }) {
  const { lang } = useLang()
  const soundOn = useSoundOn()
  const [mystery] = useState(() => pickMystery(rand))
  const [task, setTask] = useState(reached ? TASKS.length : 0)
  const [hz, setHz] = useState(1000)
  const [amplifier, setAmplifier] = useState(true)
  const [shown, setShown] = useState<{ hz: number; amplifier: boolean } | null>(null)
  const [asking, setAsking] = useState(false)
  const [feedback, setFeedback] = useState<Feedback>(null)
  /** True once the browser has refused to play sound: the Lab then works from the picture alone. */
  const [audioFailed, setAudioFailed] = useState(() => !audioAvailable())
  const hearing = soundOn && !audioFailed
  const goalSent = useRef(reached)
  const done = task >= TASKS.length
  const current = TASKS[task]
  const fmt = (n: number) => new Intl.NumberFormat(lang === 'zh' ? 'zh-CN' : lang).format(n)

  useEffect(() => {
    if (done && !goalSent.current) { goalSent.current = true; onGoalMet() }
  }, [done, onGoalMet])

  const advance = (key: UiKey) => {
    setFeedback({ ok: true, key })
    setTask((n) => n + 1)
  }

  const play = () => {
    if (hearing && !playTone(hz, 1200)) setAudioFailed(true)
    setShown({ hz, amplifier })
    if (current === 'high' || current === 'low') {
      if (checkPlay(current, hz)) advance(current === 'high' ? 'cochleaDoneHigh' : 'cochleaDoneLow')
      else setFeedback({ ok: false, key: current === 'high' ? 'cochleaNotYetHigh' : 'cochleaNotYetLow' })
    } else if (current === 'amplifier') {
      if (amplifier) setFeedback({ ok: false, key: 'cochleaAmpFirst' })
      else { setAsking(true); setFeedback(null) }
    }
  }

  const tapSpot = (i: number) => {
    const place = 1 - (i + 0.5) / SPOTS
    if (checkTap(mystery, place)) advance('cochleaDoneMystery')
    else setFeedback({ ok: false, key: 'cochleaMissMystery' })
  }

  const answer = (o: AmpOption) => {
    if (o === AMP_ANSWER) { setAsking(false); advance('cochleaAmpRight') }
    else setFeedback({ ok: false, key: 'cochleaAmpWrong' })
  }

  const lo = placeOf(MIN_HZ)
  const hi = placeOf(MAX_HZ)

  return (
    <div className="sim cochlea">
      {done ? (
        <p className="lesion__case lesion__case--done">{t('cochleaAllDone', lang)}</p>
      ) : (
        <div className="lesion__case">
          <span className="bench__eyebrow">{t('cochleaTaskCount', lang, { n: task + 1, total: TASKS.length })}</span>
          <p>{t(TASK_TEXT[current], lang)}</p>
          {current === 'mystery' && (hearing ? (
            <p className="lesion__side">
              <button type="button" className="btn btn--secondary" onClick={() => { if (!playTone(mystery, 1500)) setAudioFailed(true) }}>
                <span aria-hidden="true">▶</span> {t('cochleaPlayMystery', lang)}
              </button>
            </p>
          ) : (
            <p className="lesion__side">{t('cochleaMysteryNumber', lang, { hz: fmt(mystery) })}</p>
          ))}
        </div>
      )}
      {!soundOn ? <p className="sound__note">{t('cochleaSoundOffNote', lang)}</p>
        : audioFailed ? <p className="sound__note" role="status">{t('soundUnavailable', lang)}</p> : null}

      <div className="cochlea__stage">
        <svg viewBox={`0 0 ${W} 232`} className="cochlea__svg" role="img" aria-label={t('cochleaPicture', lang)}>
          <path d={membranePath()} className="cochlea__membrane" />
          <rect x={xAt(1)} y={MID - 26} width={xAt(hi) - xAt(1)} height={52} className="cochlea__beyond" />
          <rect x={xAt(lo)} y={MID - 26} width={xAt(0) - xAt(lo)} height={52} className="cochlea__beyond" />
          <line x1={X0} x2={X1} y1={BASELINE} y2={BASELINE} className="cochlea__rest" />
          {shown && <path d={wavePath(shown.hz, shown.amplifier)} className="cochlea__wave" data-wave="tone" />}
          <text x={X0} y={MID + 76} className="cochlea__end">{t('cochleaBase', lang)}</text>
          <text x={X1} y={MID + 76} className="cochlea__end" textAnchor="end">{t('cochleaApex', lang)}</text>
          {SCALE.map((f) => (
            <g key={f}>
              <line x1={xAt(placeOf(f))} x2={xAt(placeOf(f))} y1={MID + 24} y2={MID + 30} className="cochlea__tick" />
              <text x={xAt(placeOf(f))} y={MID + 44} textAnchor="middle" className="cochlea__hz">{f >= 1000 ? `${f / 1000}k` : f}</text>
            </g>
          ))}
        </svg>
        {current === 'mystery' && !done && (
          <div className="cochlea__spots">
            {Array.from({ length: SPOTS }, (_, i) => (
              <button key={i} type="button" className="cochlea__spot" aria-label={t('cochleaSpot', lang, { n: i + 1 })}
                style={{ left: `${(xAt(1 - i / SPOTS) / W) * 100}%`, width: `${((X1 - X0) / SPOTS / W) * 100}%` }}
                onClick={() => tapSpot(i)} />
            ))}
          </div>
        )}
      </div>
      <p className="cochlea__caption">{t('cochleaCaption', lang)}</p>

      <div className="cochlea__controls">
        <label className="cochlea__pitch">
          <span>{t('cochleaPitch', lang, { hz: fmt(hz) })}</span>
          <input type="range" min={0} max={1} step={0.001} value={hzToSlider(hz)} onChange={(e) => setHz(sliderToHz(Number(e.target.value)))} />
        </label>
        <button type="button" className="btn btn--primary" onClick={play}>{t('cochleaPlay', lang)}</button>
        <div className="cochlea__amp">
          <span id="cochlea-amp">{t('cochleaAmp', lang)}</span>
          <div className="seg" role="group" aria-labelledby="cochlea-amp">
            <button type="button" aria-pressed={amplifier} onClick={() => setAmplifier(true)}>{t('cochleaAmpOn', lang)}</button>
            <button type="button" aria-pressed={!amplifier} onClick={() => setAmplifier(false)}>{t('cochleaAmpOff', lang)}</button>
          </div>
        </div>
      </div>

      {asking && (
        <div className="cochlea__ask">
          <p>{t('cochleaAmpQuestion', lang)}</p>
          {AMP_OPTIONS.map((o) => (
            <button key={o} type="button" className="option" onClick={() => answer(o)}>{t(AMP_TEXT[o], lang)}</button>
          ))}
        </div>
      )}
      <p className={feedback?.ok ? 'lesion__ok' : 'sim__wrong'} role="status">{feedback ? t(feedback.key, lang) : ''}</p>
    </div>
  )
}
