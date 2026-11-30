import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import type { Lesson, Unit } from '../content/schema'
import { pick } from '../i18n/lang'
import { useLang } from '../i18n/LanguageProvider'
import { t } from '../i18n/t'
import type { NodeState } from '../progress/access'
import { useProgress } from '../progress/store'
import { CheckIcon, FlaskIcon, MagnifierIcon } from './icons'
import type { Link as PathLink } from './pathLayout'

function NodeIcon({ lesson, number, done }: { lesson: Lesson; number: number; done: boolean }) {
  if (done) return <CheckIcon />
  if (lesson.type === 'lab') return <FlaskIcon />
  if (lesson.type === 'case') return <MagnifierIcon />
  return <>{number}</>
}

export function UnitBanner({ unit }: { unit: Unit }) {
  const { lang } = useLang()
  const badges = useProgress((s) => s.badges)
  return (
    <div className="unit__banner">
      <div>
        <div className="unit__label">{t('unitLabel', lang, { n: unit.number, name: pick(unit.nickname, lang) })}</div>
        <div className="unit__module">{pick(unit.title, lang)}</div>
      </div>
      {badges.includes(unit.id) && (
        <svg className="unit__badge" viewBox="0 0 36 36" aria-label={t('unitBadge', lang)}>
          <circle cx="18" cy="18" r="16" fill="#ffc93c" stroke="#fff" strokeWidth="3" />
          <path d="M18 9l2.6 5.6 6 .7-4.5 4.1 1.2 6L18 22.4l-5.3 3 1.2-6-4.5-4.1 6-.7z" fill="#fff" />
        </svg>
      )}
    </div>
  )
}

type LessonNodeProps = { id: string; lesson: Lesson; state: NodeState; number: number; style?: CSSProperties; link?: PathLink }

export function LessonNode({ id, lesson, state, number, style, link }: LessonNodeProps) {
  const { lang } = useLang()
  const title = pick(lesson.title, lang)
  const kind = t(lesson.type === 'bite' ? 'lessonBite' : lesson.type === 'lab' ? 'lessonLab' : 'lessonCase', lang)
  const icon = <NodeIcon lesson={lesson} number={number} done={state === 'done'} />
  return (
    <div className="node-wrap" style={style} data-link={link ?? undefined}>
      {state === 'locked' ? (
        <button type="button" className="node" data-state={state} aria-disabled="true" aria-label={`${kind}: ${title} (${t('locked', lang)})`}>
          {icon}
        </button>
      ) : (
        <Link to={`/lesson/${id}`} className="node" data-state={state} aria-label={`${kind}: ${title}`}>
          {icon}
        </Link>
      )}
      <span className="node__title" aria-hidden="true">{title}</span>
    </div>
  )
}
