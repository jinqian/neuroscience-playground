/**
 * The switchboard: three actions the cortex is considering, each held on a brake by the basal ganglia's output.
 * The go pathway releases the brake on the wanted action; the no-go pathway presses harder on the others.
 * Dopamine strengthens go and weakens no-go, so both of its effects push towards movement. Brakes run 0 (off) to 1 (full).
 */
export type Action = 'cup' | 'nose' | 'foot'
export const ACTIONS: Action[] = ['cup', 'nose', 'foot']
export type SwitchState = { wanted: Action; dopamine: number; noGoLost: boolean }

/** How strongly the cortex drives the wanted action, and the weaker pull it puts on the others; both pass through the go cells. */
const WANT_DRIVE = 0.9
const OTHER_DRIVE = 0.7
/** An action gets through when its brake falls to this level or below. */
export const THROUGH = 0.4
/** A wanted action that takes longer than this to start counts as slow. */
export const SLOW_MS = 600

const clamp = (x: number) => Math.min(1, Math.max(0, x))
/** Go strength rises with dopamine; no-go strength falls with it. */
const go = (d: number) => 0.4 + 0.6 * clamp(d)
const noGo = (d: number) => 1.2 - 0.4 * clamp(d)

export function brakes(s: SwitchState): Record<Action, number> {
  const out = {} as Record<Action, number>
  for (const a of ACTIONS) {
    out[a] = a === s.wanted
      ? clamp(1 - WANT_DRIVE * go(s.dopamine))
      : clamp(1 - OTHER_DRIVE * go(s.dopamine) + (s.noGoLost ? 0 : OTHER_DRIVE * noGo(s.dopamine)))
  }
  return out
}

export function through(s: SwitchState): Action[] {
  const b = brakes(s)
  return ACTIONS.filter((a) => b[a] <= THROUGH)
}

/** How long the wanted action takes to start, in ms: longer the less its brake is released. Null if it doesn't get through. */
export function startDelay(s: SwitchState): number | null {
  const b = brakes(s)[s.wanted]
  if (b > THROUGH) return null
  return Math.round(100 + 1500 * (b / THROUGH) ** 2)
}

export type SwitchStep = 'select' | 'low-dopamine' | 'no-go'
export const SWITCH_STEPS: SwitchStep[] = ['select', 'low-dopamine', 'no-go']
