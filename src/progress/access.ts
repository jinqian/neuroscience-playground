import type { Lesson, Unit } from '../content/schema'

export type NodeState = 'done' | 'current' | 'open' | 'locked'

/**
 * A node, Cases included, unlocks when every Bite before it in the unit is completed (Labs never gate).
 * A Case at the end of its unit therefore waits for every Bite. `current` is the first unlocked node not yet done.
 */
export function nodeStates(unit: Unit, lessons: Record<string, Lesson>, completed: Set<string>): Record<string, NodeState> {
  const out: Record<string, NodeState> = {}
  let currentSet = false
  unit.lessons.forEach((id, i) => {
    const gate = unit.lessons.slice(0, i).filter((b) => lessons[b]?.type === 'bite')
    const unlocked = gate.every((b) => completed.has(b))
    let state: NodeState = completed.has(id) ? 'done' : unlocked ? 'open' : 'locked'
    if (state === 'open' && !currentSet) { state = 'current'; currentSet = true }
    out[id] = state
  })
  return out
}
