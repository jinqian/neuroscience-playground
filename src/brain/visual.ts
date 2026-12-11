import type { Structure } from '../content/schema'

export type VisualState = 'highlight' | 'discovered' | 'undiscovered' | 'hidden'
export type Hemisphere = 'both' | 'left' | 'right'

export type VisualContext = {
  discovered: Set<string>
  highlight: string[]
  only?: string[]
  hemisphere: Hemisphere
  /** The mesh node's name, e.g. `frontal-lobe_L`. */
  node: string
}

/** How one mesh node of a structure should be drawn. */
export function visualState(structureId: string, ctx: VisualContext): VisualState {
  if (ctx.only && !ctx.only.includes(structureId)) return 'hidden'
  if (ctx.hemisphere === 'left' && ctx.node.endsWith('_R')) return 'hidden'
  if (ctx.hemisphere === 'right' && ctx.node.endsWith('_L')) return 'hidden'
  if (ctx.highlight.includes(structureId)) return 'highlight'
  if (ctx.discovered.has(structureId)) return 'discovered'
  return 'undiscovered'
}

export function nodeToStructure(structures: Structure[]): Record<string, string> {
  return Object.fromEntries(structures.flatMap((s) => s.meshNodes.map((n) => [n, s.id])))
}

/** The one uniform grey every zone has while it is not in focus. */
export const BASE = '#d5d9e0'

/** Each structure's own colour, used when it is highlighted (others fall back to their unit's colour). */
export const STRUCTURE_COLORS: Record<string, string> = {
  'frontal-lobe': '#1cb0f6',
  'parietal-lobe': '#3dbe5a',
  'temporal-lobe': '#ff8a3d',
  'occipital-lobe': '#ff4b6e',
  cerebellum: '#14b8a6',
  brainstem: '#c04cd9',
  hypothalamus: '#7b5cf0',
  thalamus: '#f5b700',
  'corpus-callosum': '#e05a2b',
  ventricles: '#2f6fde',
  'motor-strip': '#e8384f',
  'sensory-strip': '#00a8a8',
  insula: '#b5c400',
  'wernicke-area': '#8b3fd9',
  'optic-nerve': '#f5d77a',
  'optic-chiasm': '#ff9f1c',
  'optic-tract': '#ffb347',
  lgn: '#e6a100',
  'inferior-colliculus': '#ff6f91',
  mgn: '#d94f8a',
  'superior-colliculus': '#14b8a6',
  pituitary: '#ff6fb5',
}

const FALLBACK = '#9b82ff'

/**
 * The colour a zone is drawn in. The whole brain is one uniform colour; only the zone in focus
 * lights up, in its own colour. (Labels, not colour, show which zones have been met.)
 */
export function zoneColor(structureId: string, state: Exclude<VisualState, 'hidden'>, unitColor = FALLBACK): string {
  if (state !== 'highlight') return BASE
  return STRUCTURE_COLORS[structureId] ?? unitColor
}

/** Mixes a hex colour toward white by `amount` (0–1). */
export function lighten(hex: string, amount: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return '#' + c.map((v) => Math.round(v + (255 - v) * amount).toString(16).padStart(2, '0')).join('')
}

/** The colour of a zone under the pointer: a lighter tint of the colour it lights up in. */
export function hoverColor(structureId: string, unitColor = FALLBACK): string {
  return lighten(zoneColor(structureId, 'highlight', unitColor), 0.4)
}

export const CORTEX = ['frontal-lobe', 'parietal-lobe', 'temporal-lobe', 'occipital-lobe']

/**
 * What a tap on `tapped` counts as when the learner is looking for `target`:
 * a part of the target (e.g. the motor strip, part of the frontal lobe) counts as the target.
 */
export function resolvePick(structures: Structure[], tapped: string, target: string, candidates?: string[]): string {
  if (tapped === target) return target
  const parent = structures.find((s) => s.id === tapped)?.partOf
  if (parent === target) return target
  // In a Case, a candidate is shown with its parts: a tap on a part answers for the candidate.
  return parent && candidates?.includes(parent) && !candidates.includes(tapped) ? parent : tapped
}

const partOf = (id: string, structures: Structure[]) => structures.find((s) => s.id === id)?.partOf

/** On the outer surface: a lobe, or a part of a lobe (e.g. the motor strip). */
export function isSurface(id: string, structures: Structure[]): boolean {
  const parent = partOf(id, structures)
  return CORTEX.includes(id) || (!!parent && CORTEX.includes(parent))
}

/** The cortical sheet that goes see-through together: the lobes, their parts, and the insula folded inside them. */
export function isCortical(id: string, structures: Structure[]): boolean {
  return isSurface(id, structures) || id === 'insula'
}

/** `ids` plus every part of them: showing or lighting up a lobe includes its strips and areas. */
export function withParts(ids: string[], structures: Structure[]): string[] {
  const parts = structures.filter((s) => s.partOf && ids.includes(s.partOf) && !ids.includes(s.id)).map((s) => s.id)
  return [...ids, ...parts]
}
