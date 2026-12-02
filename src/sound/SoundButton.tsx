import { useState } from 'react'
import { pick } from '../i18n/lang'
import { useLang } from '../i18n/LanguageProvider'
import { t } from '../i18n/t'
import { SOUNDS } from './sounds'
import { useSoundOn } from './useSound'

/** True once any sound has played in this visit; until then play buttons show a volume tip. */
let playedOnce = false

type Props = { id: string } | { onPlay: () => boolean; label: string; className?: string }

/** A play button for a named sound, or for any sound a Lab passes in. Nothing plays without a tap. */
export function SoundButton(props: Props) {
  const { lang } = useLang()
  const soundOn = useSoundOn()
  const [status, setStatus] = useState<'idle' | 'unavailable'>('idle')
  const named = 'id' in props ? SOUNDS[props.id] : undefined
  const label = 'id' in props ? (named ? pick(named.label, lang) : props.id) : props.label
  const play = () => {
    const ok = 'id' in props ? (named?.play() ?? false) : props.onPlay()
    if (ok) playedOnce = true
    setStatus(ok ? 'idle' : 'unavailable')
  }
  return (
    <div className={`sound ${'className' in props && props.className ? props.className : ''}`}>
      <button type="button" className="btn btn--secondary sound__play" disabled={!soundOn} onClick={play}>
        <span aria-hidden="true">▶</span> {label}
      </button>
      {!soundOn ? (
        <span className="sound__note">{t('soundOff', lang)}</span>
      ) : status === 'unavailable' ? (
        <span className="sound__note" role="status">{t('soundUnavailable', lang)}</span>
      ) : !playedOnce ? (
        <span className="sound__note">{t('soundTip', lang)}</span>
      ) : null}
    </div>
  )
}
