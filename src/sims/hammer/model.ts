/**
 * The reflex hammer: a tap on the tendon below the kneecap stretches the thigh muscle, and its stretch
 * reflex kicks the lower leg. Patient A has lower motor neuron damage (the nerve to the thigh muscle);
 * Patient B has upper motor neuron damage, above the spinal cord.
 */
export type Patient = 'healthy' | 'a' | 'b'
export const PATIENTS: Patient[] = ['healthy', 'a', 'b']

const KICK: Record<Patient, [plain: number, reinforced: number]> = {
  healthy: [20, 30],
  a: [0, 0],
  b: [50, 55],
}

/** How far the lower leg kicks (degrees), with or without the reinforcement manoeuvre. */
export function kickAngle(p: Patient, reinforced: boolean): number {
  return KICK[p][reinforced ? 1 : 0]
}

export type Grade = 'absent' | 'reduced' | 'normal' | 'brisk'

export function grade(angle: number): Grade {
  if (angle <= 0) return 'absent'
  if (angle < 10) return 'reduced'
  if (angle <= 35) return 'normal'
  return 'brisk'
}

/** Whether the reflex spreads: the other thigh twitches too. */
export function spreads(p: Patient): boolean {
  return p === 'b'
}

export type LoopStep = 'spindle' | 'sensory' | 'synapse' | 'motor' | 'muscle' | 'relax' | 'kick'
export const LOOP: LoopStep[] = ['spindle', 'sensory', 'synapse', 'motor', 'muscle', 'relax', 'kick']

/** The loop steps the signal reaches. In A it stops at the motor neuron: its fibre to the muscle is damaged. */
export function reached(p: Patient): LoopStep[] {
  return p === 'a' ? LOOP.slice(0, LOOP.indexOf('motor') + 1) : LOOP
}

export type Level = 'lower' | 'upper'

export function damageLevel(p: 'a' | 'b'): Level {
  return p === 'a' ? 'lower' : 'upper'
}

export type HammerStep = 'tap-healthy' | 'reinforce' | 'classify'
export const HAMMER_STEPS: HammerStep[] = ['tap-healthy', 'reinforce', 'classify']
