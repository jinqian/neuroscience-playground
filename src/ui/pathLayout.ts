import type { Lesson, Unit } from '../content/schema'

export type Link = 'right' | 'left' | 'down' | null

/** How many of a unit's lessons are completed. */
export function unitProgress(unit: Unit, completed: Set<string>): { done: number; total: number } {
  return { done: unit.lessons.filter((id) => completed.has(id)).length, total: unit.lessons.length }
}

/** The unit to show: the requested one if it exists, else the first unfinished unit with lessons, else the first unit. */
export function defaultUnitId(units: Unit[], completed: Set<string>, requested?: string | null): string {
  if (requested && units.some((u) => u.id === requested)) return requested
  const open = units.find((u) => {
    const { done, total } = unitProgress(u, completed)
    return total > 0 && done < total
  })
  return (open ?? units[0]).id
}

/**
 * Grid cells (1-based) for `count` nodes in rows of `cols` that wind: odd rows run left to right,
 * even rows right to left. `link` is the direction to the next node.
 */
export function windingCells(count: number, cols: number): { row: number; col: number; link: Link }[] {
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / cols) + 1
    const pos = i % cols
    const forward = row % 2 === 1
    const col = forward ? pos + 1 : cols - pos
    const link: Link = i === count - 1 ? null : pos === cols - 1 ? 'down' : forward ? 'right' : 'left'
    return { row, col, link }
  })
}

/** Bite numbers within a unit: Labs and Cases don't count. */
export function biteNumbers(unit: Unit, lessons: Record<string, Lesson>): number[] {
  let n = 0
  return unit.lessons.map((id) => (lessons[id].type === 'bite' ? ++n : n))
}

/** Where leaving a lesson goes: the path, opened on the unit that holds the lesson. */
export function pathHome(units: Unit[], lessonId: string | undefined): string {
  const unit = lessonId ? units.find((u) => u.lessons.includes(lessonId)) : undefined
  return unit ? `/?unit=${unit.id}` : '/'
}
