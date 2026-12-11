/**
 * The thermostat: the hypothalamus compares core temperature with its target and corrects the difference.
 * Below a narrow comfortable band it narrows the skin's vessels, then shivers; above it, it widens them and sweats.
 * Heat comes from the body's work and from shivering; it leaves through the skin to the room (or comes in, when the
 * room is hotter than the skin) and by sweating, which has a limit. Time is in minutes; heat in arbitrary units.
 */
export type Effort = 'rest' | 'hard'
export type ThermoSettings = { room: number; effort: Effort; target: number; flash: boolean }
/** Each 0–1. skinFlow: 0 narrow, 0.5 normal, 1 wide. */
export type Responses = { shiver: number; sweat: number; skinFlow: number }
export type ThermoRun = {
  trace: number[]; final: number; last: Responses; maxSweat: number
  shiveredAbove37: boolean; feltColdAbove37: boolean; flushedAt37: boolean
}

export const START = 37.2
/** The hottest room the Lab offers: hotter rooms would drive the core to temperatures nobody survives within the hour. */
export const ROOM_MAX = 42
export const RUN_MINUTES = 60
export const DT = 0.5
/** Half-width of the comfortable band, normally and during a hot flash (when it narrows sharply). */
const BAND = 0.3
const FLASH_BAND = 0.02
/** How long a hot flash lasts, from the start of the run. */
export const FLASH_MINUTES = 6
/** The skin sits a few degrees below the core. */
const SKIN_BELOW_CORE = 3
const HEAT_FROM_WORK: Record<Effort, number> = { rest: 1, hard: 5 }
const SHIVER_MAX = 3
const SWEAT_MAX = 4.5
/** Heat exchanged with the room per degree (set so a resting body in a 22 °C room balances at START), and how much the skin's vessels change it. */
const K = 0.0683
const flowFactor = (skinFlow: number) => 0.6 + 1.2 * skinFlow
/** How much heat changes the core temperature. */
const CAPACITY = 10

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const band = (s: ThermoSettings) => (s.flash ? FLASH_BAND : BAND)

/** What the hypothalamus does at this core temperature. */
export function responses(core: number, s: ThermoSettings): Responses {
  const hi = s.target + band(s), lo = s.target - band(s)
  if (core > hi) {
    const d = core - hi
    return { shiver: 0, sweat: clamp(d / 0.6), skinFlow: 0.5 + 0.5 * clamp(d / 0.3) }
  }
  if (core < lo) {
    const d = lo - core
    return { shiver: clamp((d - 0.05) / 0.5), sweat: 0, skinFlow: 0.5 - 0.5 * clamp(d / 0.1) }
  }
  return { shiver: 0, sweat: 0, skinFlow: 0.5 }
}

/** How it feels: from the difference from the target, not the temperature itself. */
export function feels(core: number, s: ThermoSettings): 'cold' | 'comfortable' | 'hot' {
  if (core < s.target - band(s)) return 'cold'
  if (core > s.target + band(s)) return 'hot'
  return 'comfortable'
}

/** One time step: returns the new core temperature. */
export function step(core: number, s: ThermoSettings, dt: number): number {
  const r = responses(core, s)
  const gained = HEAT_FROM_WORK[s.effort] + SHIVER_MAX * r.shiver
  const lost = K * (core - SKIN_BELOW_CORE - s.room) * flowFactor(r.skinFlow) + SWEAT_MAX * r.sweat
  return core + ((gained - lost) / CAPACITY) * dt
}

/** Runs the body for some minutes. A hot flash lasts the first FLASH_MINUTES. */
export function run(start: number, s: ThermoSettings, minutes: number): ThermoRun {
  let core = start
  const trace = [core]
  let maxSweat = 0, shiveredAbove37 = false, feltColdAbove37 = false, flushedAt37 = false
  for (let t = 0; t < minutes; t += DT) {
    const now = { ...s, flash: s.flash && t < FLASH_MINUTES }
    const r = responses(core, now)
    maxSweat = Math.max(maxSweat, r.sweat)
    if (core > 37 && r.shiver > 0) shiveredAbove37 = true
    if (core > 37 && feels(core, now) === 'cold') feltColdAbove37 = true
    if (core <= 37.5 && r.sweat > 0 && r.skinFlow > 0.5) flushedAt37 = true
    core = step(core, now, DT)
    trace.push(core)
  }
  const end = { ...s, flash: s.flash && minutes < FLASH_MINUTES }
  return { trace, final: core, last: responses(core, end), maxSweat, shiveredAbove37, feltColdAbove37, flushedAt37 }
}

export type ThermoStep = 'hold' | 'fever' | 'heatstroke'
export const THERMO_STEPS: ThermoStep[] = ['hold', 'fever', 'heatstroke']
