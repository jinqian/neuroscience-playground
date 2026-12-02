import { useLang } from '../i18n/LanguageProvider'
import { t } from '../i18n/t'
import { progressStore } from '../progress/store'
import { stopAll } from './engine'
import { useSoundOn } from './useSound'

/** Turns all sound on or off; saved with progress. */
export function SoundSwitch() {
  const { lang } = useLang()
  const on = useSoundOn()
  return (
    <button
      type="button"
      className="sound-switch"
      aria-pressed={on}
      aria-label={t('soundLabel', lang)}
      title={t('soundLabel', lang)}
      onClick={() => {
        if (on) stopAll()
        progressStore.getState().setSound(!on)
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
        {on ? (
          <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        )}
      </svg>
    </button>
  )
}
