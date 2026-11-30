import type { CSSProperties } from 'react'
import { useContent } from '../content/ContentProvider'
import { useLang } from '../i18n/LanguageProvider'
import { t } from '../i18n/t'
import { nodeStates } from '../progress/access'
import { useProgress } from '../progress/store'
import { PathDesktop } from './PathDesktop'
import { biteNumbers } from './pathLayout'
import { LessonNode, UnitBanner } from './pathParts'
import { useWideScreen } from './useWideScreen'

/** Horizontal offsets that make the path wind, repeated down each unit. */
const OFFSETS = [0, -26, -34, -10, 22, 30]

function PathColumn() {
  const bundle = useContent()
  const { lang } = useLang()
  const completedMap = useProgress((s) => s.completed)
  const completed = new Set(Object.keys(completedMap))

  return (
    <div className="path">
      {bundle.units.map((unit) => {
        const states = nodeStates(unit, bundle.lessons, completed)
        const numbers = biteNumbers(unit, bundle.lessons)
        return (
          <section key={unit.id} className="unit" style={{ '--unit-color': unit.color } as CSSProperties}>
            <UnitBanner unit={unit} />
            {unit.lessons.length === 0 ? (
              <p className="unit__soon">{t('comingSoon', lang)}</p>
            ) : (
              <div className="unit__nodes">
                {unit.lessons.map((id, i) => (
                  <LessonNode
                    key={id}
                    id={id}
                    lesson={bundle.lessons[id]}
                    state={states[id]}
                    number={numbers[i]}
                    style={{ transform: `translateX(${OFFSETS[i % OFFSETS.length]}px)` }}
                  />
                ))}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}

export function PathScreen() {
  return useWideScreen() ? <PathDesktop /> : <PathColumn />
}
