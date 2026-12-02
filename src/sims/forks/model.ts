/** Bedside tuning-fork tests (Weber and Rinne) on patients with one-sided hearing loss. */

export type Side = 'left' | 'right'
export type Kind = 'conductive' | 'sensorineural'
export type Patient = { id: string; ear: Side; kind: Kind }
export type TestId = 'weber' | 'rinne-left' | 'rinne-right'
export type Answer = { ear: Side; kind: Kind }
export type Verdict = { ok: true } | { ok: false; contradicts: TestId } | { ok: false; suggest: TestId }

export const TESTS: TestId[] = ['weber', 'rinne-left', 'rinne-right']

export const FORK_PATIENTS: Patient[] = [
  { id: 'k1', ear: 'left', kind: 'conductive' },
  { id: 'k2', ear: 'right', kind: 'sensorineural' },
  { id: 'k3', ear: 'right', kind: 'conductive' },
  { id: 'k4', ear: 'left', kind: 'sensorineural' },
]

const other = (s: Side): Side => (s === 'left' ? 'right' : 'left')

/** Fork on top of the head: which ear hears it louder. */
export function weber(p: Patient): Side {
  return p.kind === 'conductive' ? p.ear : other(p.ear)
}

/** Fork behind one ear, then beside it: heard longer through the air (normal) or through the bone. */
export function rinne(p: Patient, side: Side): 'air' | 'bone' {
  return p.kind === 'conductive' && side === p.ear ? 'bone' : 'air'
}

export function resultOf(p: Patient, test: TestId): string {
  if (test === 'weber') return weber(p)
  return rinne(p, test === 'rinne-left' ? 'left' : 'right')
}

/** Checks an answer against the tests the learner has run so far. */
export function judge(p: Patient, answer: Answer, run: TestId[]): Verdict {
  if (answer.ear === p.ear && answer.kind === p.kind) return { ok: true }
  const imagined: Patient = { id: 'answer', ...answer }
  const contradicts = run.find((test) => resultOf(imagined, test) !== resultOf(p, test))
  if (contradicts) return { ok: false, contradicts }
  const suggest = TESTS.find((test) => !run.includes(test) && resultOf(imagined, test) !== resultOf(p, test))
  // Every wrong answer differs from the patient on at least one test (see the model tests).
  return { ok: false, suggest: suggest ?? 'weber' }
}
