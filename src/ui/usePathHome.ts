import { useParams } from 'react-router-dom'
import { useContent } from '../content/ContentProvider'
import { pathHome } from './pathLayout'

/** The path address to return to from the current lesson route. */
export function usePathHome(): string {
  const { lessonId } = useParams()
  return pathHome(useContent().units, lessonId)
}
