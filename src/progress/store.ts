import { createStore, useStore } from 'zustand'
import type { Lesson, Unit } from '../content/schema'
import { XP } from '../engine/xp'
import type { Lang } from '../i18n/lang'
import { localDay } from './dates'
import { lessonStructures, lessonTerms } from './discovery'
import { scheduleMiss } from './leitner'
import { defaultProgress, loadProgress, safeLocalStorage, saveProgress, type Progress, type ProgressStorage } from './storage'
import { recordActivity } from './streak'

export type ProgressActions = {
  setLang(l: Lang): void
  setSound(on: boolean): void
  addXp(n: number): void
  completeLesson(lesson: Lesson, missedQuestionIds: string[], now: Date): void
  recordStructureQuiz(structureId: string, correct: boolean, now: Date): void
  /** Tells the store which units exist and which lessons are Cases, so solving a unit's last Case awards its badge. */
  setUnits(units: Unit[], caseIds?: string[]): void
  /** Remembers the learner's place inside an unfinished lesson. */
  saveLessonState(key: string, state: unknown): void
  reset(): void
}

export type ProgressState = Progress & ProgressActions

const union = (a: string[], b: string[]) => [...new Set([...a, ...b])]

export function createProgressStore(storage: ProgressStorage | null, initialUnits: Unit[] = []) {
  let units = initialUnits
  let caseIds = new Set<string>()
  const store = createStore<ProgressState>()((set, get) => ({
    ...loadProgress(storage),
    setLang: (lang) => set({ lang }),
    setSound: (sound) => set({ sound }),
    addXp: (n) => set({ xp: get().xp + n }),
    setUnits: (u, ids = []) => { units = u; caseIds = new Set(ids) },
    reset: () => set(defaultProgress()),
    saveLessonState: (key, state) => set({ lessonState: { ...get().lessonState, [key]: state } }),
    completeLesson: (lesson, missed, now) => {
      const s = get()
      const today = localDay(now)
      const review = { ...s.review }
      for (const q of missed) review[`q:${lesson.id}:${q}`] = scheduleMiss(today)
      const unit = units.find((u) => u.lessons.includes(lesson.id))
      set({
        completed: { ...s.completed, [lesson.id]: { at: now.toISOString() } },
        streak: recordActivity(s.streak, today),
        discovered: union(s.discovered, lessonStructures(lesson)),
        metTerms: union(s.metTerms, lessonTerms(lesson)),
        review,
        badges: lesson.type === 'case' && unit && unit.lessons.every((id) => id === lesson.id || !caseIds.has(id) || s.completed[id])
          ? union(s.badges, [unit.id])
          : s.badges,
        lessonState: Object.fromEntries(Object.entries(s.lessonState).filter(([k]) => k !== lesson.id && !k.startsWith(`${lesson.id}:`))),
      })
    },
    recordStructureQuiz: (structureId, correct, now) => {
      const s = get()
      if (correct) set({ xp: s.xp + XP.correct })
      else set({ review: { ...s.review, [`s:${structureId}`]: scheduleMiss(localDay(now)) } })
    },
  }))
  store.subscribe((state) => {
    const { version, lang, xp, streak, completed, review, discovered, metTerms, badges, lessonState, sound } = state
    saveProgress(storage, { version, lang, xp, streak, completed, review, discovered, metTerms, badges, lessonState, sound })
  })
  return store
}

export const progressStore = createProgressStore(safeLocalStorage())

export function useProgress<T>(selector: (s: ProgressState) => T): T {
  return useStore(progressStore, selector)
}
