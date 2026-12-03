/**
 * A person on a swivel chair, seen from above. Positive speeds mean turning to the left.
 * The two horizontal canals work as a push–pull pair around a resting firing rate; the brain reads
 * the difference as turning. The canal signal fades during a steady spin (shortened here to a few
 * seconds), and the eyes show nystagmus: a slow drift against the sensed turn and a quick reset with it.
 */

export const SPIN = 120 // deg/s
export const REST = 90 // spikes/s, each canal at rest
export const K = 0.6 // spikes/s per deg/s of turning
export const TAU = 3 // s: how fast the sense of turning fades in this Lab
export const EYE_LIMIT = 15 // deg: how far the eyes drift before a quick reset
export const SETTLED = 0.1 // fraction of SPIN below which the canal counts as settled
/** The Lab slows the eyes' drift so each slow drift and quick reset can be seen on the trace. */
export const DRIFT_SCALE = 0.25
const TRACE_LEN = 80

export type Side = 'left' | 'right'

export type ChairState = {
  /** Chair speed now (deg/s). */
  chair: number
  /** Chair angle, for drawing (deg). */
  angle: number
  /** What the canals report (deg/s): follows changes in speed, then fades. */
  canal: number
  /** Eye position in the head (deg, + = left). */
  eye: number
  t: number
  /** The left inner ear has stopped working. The Lab never spins this patient. */
  patient: boolean
  lastSpin: Side | null
  /** Recent eye positions, one per step. */
  trace: number[]
}

export function initial(patient = false): ChairState {
  return { chair: 0, angle: 0, canal: 0, eye: 0, t: 0, patient, lastSpin: null, trace: [] }
}

export function setSpin(s: ChairState, v: number): ChairState {
  if (s.patient) return s
  return { ...s, canal: s.canal + v - s.chair, chair: v, lastSpin: v > 0 ? 'left' : v < 0 ? 'right' : s.lastSpin }
}

export function rates(s: ChairState): { left: number; right: number } {
  const right = Math.max(0, REST - K * s.canal)
  if (s.patient) return { left: 0, right }
  return { left: Math.max(0, REST + K * s.canal), right }
}

/** The turn the brain reads from the difference between the two sides (deg/s, + = left). */
export function sensed(s: ChairState): number {
  const r = rates(s)
  return (r.left - r.right) / (2 * K)
}

/** Nystagmus is named by its quick phase, which goes the way of the sensed turn. */
export function beat(s: ChairState): Side | null {
  const v = sensed(s)
  if (v > SETTLED * SPIN) return 'left'
  if (v < -SETTLED * SPIN) return 'right'
  return null
}

export function settled(s: ChairState): boolean {
  return Math.abs(s.canal) <= SETTLED * SPIN
}

export function step(s: ChairState, dt: number): ChairState {
  const drift = -sensed(s) * DRIFT_SCALE
  let eye = s.eye + drift * dt
  if (Math.abs(eye) > EYE_LIMIT) eye = -Math.sign(drift) * EYE_LIMIT / 2
  return {
    ...s,
    t: s.t + dt,
    angle: (s.angle + s.chair * dt) % 360,
    canal: s.canal * Math.exp(-dt / TAU),
    eye,
    trace: [...s.trace, eye].slice(-TRACE_LEN),
  }
}

/** After a spin stops, the canals report a turn the other way, so the eyes beat the other way. */
export function expectedBeatAfterStop(lastSpin: Side): Side {
  return lastSpin === 'left' ? 'right' : 'left'
}

export type Step = 'spin-left' | 'stop-settled' | 'which-beat' | 'patient-ear'
export const STEPS: Step[] = ['spin-left', 'stop-settled', 'which-beat', 'patient-ear']
