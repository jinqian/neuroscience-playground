import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useContent } from '../content/ContentProvider'
import { pick } from '../i18n/lang'
import { useLang } from '../i18n/LanguageProvider'
import { t } from '../i18n/t'
import { nodeStates } from '../progress/access'
import { useProgress } from '../progress/store'
import { CheckIcon } from './icons'
import { biteNumbers, defaultUnitId, unitProgress, windingCells } from './pathLayout'
import { LessonNode, UnitBanner } from './pathParts'

/** Width of one lesson cell in the winding grid, in px (kept in step with theme.css). */
const CELL = 140

/** Number of cells that fit across the grid; 5 when the width can't be measured. */
function useColumns() {
  const ref = useRef<HTMLDivElement>(null)
  const [cols, setCols] = useState(5)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const update = () => {
      const width = el.clientWidth
      if (width > 0) setCols(Math.max(3, Math.floor(width / CELL)))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return { ref, cols }
}

export function PathDesktop() {
  const bundle = useContent()
  const { lang } = useLang()
  const completedMap = useProgress((s) => s.completed)
  const completed = new Set(Object.keys(completedMap))
  const [params, setParams] = useSearchParams()
  const selectedId = defaultUnitId(bundle.units, completed, params.get('unit'))
  const unit = bundle.units.find((u) => u.id === selectedId) ?? bundle.units[0]
  const { ref, cols } = useColumns()

  const states = nodeStates(unit, bundle.lessons, completed)
  const numbers = biteNumbers(unit, bundle.lessons)
  const cells = windingCells(unit.lessons.length, cols)

  return (
    <div className="path--desktop">
      <nav className="path-units" aria-label={t('unitsNav', lang)}>
        {bundle.units.map((u) => {
          const { done, total } = unitProgress(u, completed)
          const finished = total > 0 && done === total
          const selected = u.id === unit.id
          return (
            <button
              key={u.id}
              type="button"
              className="path-units__item"
              style={{ '--unit-color': u.color } as CSSProperties}
              aria-current={selected ? 'true' : undefined}
              onClick={() => setParams({ unit: u.id })}
            >
              <span className="path-units__number">{u.number}</span>
              <span className="path-units__name">{pick(u.nickname, lang)}</span>
              {total === 0 ? (
                <span className="path-units__progress">{t('comingSoon', lang)}</span>
              ) : (
                <span className="path-units__progress" aria-label={t('unitProgressLabel', lang, { done, total })}>
                  {finished ? <CheckIcon /> : t('unitProgress', lang, { done, total })}
                </span>
              )}
            </button>
          )
        })}
      </nav>
      <section className="path-unit unit" style={{ '--unit-color': unit.color } as CSSProperties}>
        <UnitBanner unit={unit} />
        <div ref={ref} className="unit__grid-wrap">
          {unit.lessons.length === 0 ? (
            <p className="unit__soon">{t('comingSoon', lang)}</p>
          ) : (
            <div className="unit__grid" style={{ '--cols': cols } as CSSProperties}>
              {unit.lessons.map((id, i) => (
                <LessonNode
                  key={id}
                  id={id}
                  lesson={bundle.lessons[id]}
                  state={states[id]}
                  number={numbers[i]}
                  link={cells[i].link === 'down' ? (cells[i].row % 2 === 1 ? 'down-right' : 'down-left') : cells[i].link}
                  style={{ gridRow: cells[i].row, gridColumn: cells[i].col }}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
