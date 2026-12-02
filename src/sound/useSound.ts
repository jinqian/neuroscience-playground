import { useProgress } from '../progress/store'

/** Whether the learner has sound switched on. */
export function useSoundOn(): boolean {
  return useProgress((s) => s.sound)
}
