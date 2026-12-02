/**
 * Synthesised sound through the browser's Web Audio API. No files, no autoplay: every call here
 * comes from a tap. Only one sound plays at a time (a new one fades out the last), its loudness is
 * capped at MAX_GAIN, and every sound fades in and out.
 */

/** The parts of an AudioContext this module uses (so tests can pass a fake). */
export type AudioContextLike = {
  currentTime: number
  state: string
  destination: unknown
  resume(): Promise<void>
  createOscillator(): OscillatorLike
  createGain(): GainLike
}
type ParamLike = {
  value: number
  setValueAtTime(v: number, t: number): unknown
  linearRampToValueAtTime(v: number, t: number): unknown
  exponentialRampToValueAtTime(v: number, t: number): unknown
  setValueCurveAtTime?(values: Float32Array, t: number, duration: number): unknown
  cancelScheduledValues?(t: number): unknown
}
type OscillatorLike = { type: string; frequency: ParamLike; connect(n: unknown): unknown; start(t?: number): void; stop(t?: number): void }
type GainLike = { gain: ParamLike; connect(n: unknown): unknown }

/** Peak loudness of any sound (0..1 of full scale). */
export const MAX_GAIN = 0.15
const FADE = 0.02

let factory: (() => AudioContextLike) | null = null
let ctx: AudioContextLike | null = null
let failed = false
type Voice = { osc: OscillatorLike; gain: GainLike }
const live = new Set<Voice>()

/** Tests only: replace how the audio context is made (null restores the browser's). */
export function __setAudioContextFactory(f: (() => AudioContextLike) | null) {
  factory = f
  ctx = null
  failed = false
  live.clear()
}

function browserFactory(): AudioContextLike {
  const w = globalThis as unknown as { AudioContext?: new () => AudioContextLike; webkitAudioContext?: new () => AudioContextLike }
  const C = w.AudioContext ?? w.webkitAudioContext
  if (!C) throw new Error('Web Audio unavailable')
  return new C()
}

function context(): AudioContextLike | null {
  if (ctx) return ctx
  if (failed) return null
  try {
    ctx = (factory ?? browserFactory)()
  } catch {
    failed = true
    return null
  }
  return ctx
}

/** Whether sound can be played at all in this browser. */
export function audioAvailable(): boolean {
  if (factory) return true
  const w = globalThis as unknown as { AudioContext?: unknown; webkitAudioContext?: unknown }
  return Boolean(w.AudioContext ?? w.webkitAudioContext)
}

/** One oscillator from `start` for `secs`, with a fade in and a fade out (or a fork-like decay). */
function voice(c: AudioContextLike, freqs: [number, number], start: number, secs: number, peak: number, fade?: 'fork') {
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freqs[0], start)
  if (freqs[1] !== freqs[0]) osc.frequency.exponentialRampToValueAtTime(freqs[1], start + secs)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(peak, start + FADE)
  if (fade === 'fork') {
    gain.gain.exponentialRampToValueAtTime(0.0001, start + secs)
  } else {
    gain.gain.setValueAtTime(peak, start + Math.max(FADE, secs - FADE))
    gain.gain.linearRampToValueAtTime(0, start + secs)
  }
  osc.connect(gain)
  gain.connect(c.destination)
  osc.start(start)
  osc.stop(start + secs + 0.05)
  track({ osc, gain })
}

function track(v: Voice) {
  live.add(v)
  ;(v.osc as unknown as { onended: (() => void) | null }).onended = () => live.delete(v)
}

/** Fades out and stops everything still sounding, so sounds never stack up. */
function silence(c: AudioContextLike) {
  const now = c.currentTime
  for (const v of live) {
    try {
      v.gain.gain.cancelScheduledValues?.(now)
      v.gain.gain.setValueAtTime(v.gain.gain.value, now)
      v.gain.gain.linearRampToValueAtTime(0, now + FADE)
      v.osc.stop(now + FADE + 0.01)
    } catch { /* already stopped */ }
  }
  live.clear()
}

function begin(): AudioContextLike | null {
  const c = context()
  if (!c) return null
  if (c.state === 'suspended') void c.resume().catch(() => {})
  silence(c)
  return c
}

/** A pure tone. Returns false if sound isn't available. */
export function playTone(freq: number, ms: number, opts?: { fade?: 'fork' }): boolean {
  const c = begin()
  if (!c) return false
  try {
    voice(c, [freq, freq], c.currentTime, ms / 1000, MAX_GAIN, opts?.fade)
    return true
  } catch {
    return false
  }
}

/** A tone that slides from one pitch to another. */
export function playGlide(from: number, to: number, ms: number): boolean {
  const c = begin()
  if (!c) return false
  try {
    voice(c, [from, to], c.currentTime, ms / 1000, MAX_GAIN)
    return true
  } catch {
    return false
  }
}

/** Loudness (0..1) of a partial by its pitch, in octaves above 55 Hz: a bell over the middle of the range. */
function bell(octave: number): number {
  const centre = 3
  if (octave <= 0 || octave >= 6) return 0
  return Math.exp(-(((octave - centre) / 1.4) ** 2))
}

/**
 * The endlessly rising tone (a Shepard tone). Octave-spaced partials glide up together, one octave
 * every two seconds, and each one's loudness follows its current pitch on a bell curve: partials fade in
 * at the bottom and out at the top, so the sound seems to climb for ever without getting higher.
 */
export function playShepard(ms: number): boolean {
  const c = begin()
  if (!c) return false
  try {
    const secs = ms / 1000
    const rise = secs / 2 // octaves climbed during the sound
    const base = 55
    const points = 64
    const start = c.currentTime
    // enough partials that the 0..6 octave window is always covered while everything climbs
    for (let k = -Math.ceil(rise); k < 6; k++) {
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(base * 2 ** k, start)
      osc.frequency.exponentialRampToValueAtTime(base * 2 ** (k + rise), start + secs)
      const curve = new Float32Array(points)
      for (let i = 0; i < points; i++) {
        const t = i / (points - 1)
        const edge = Math.min(1, t * secs / 0.15, (1 - t) * secs / 0.15) // fade in and out
        curve[i] = (MAX_GAIN / 3) * bell(k + rise * t) * edge
      }
      gain.gain.setValueCurveAtTime?.(curve, start, secs)
      osc.connect(gain)
      gain.connect(c.destination)
      osc.start(start)
      osc.stop(start + secs + 0.05)
      track({ osc, gain })
    }
    return true
  } catch {
    return false
  }
}

/** Stops everything still sounding. */
export function stopAll(): void {
  if (ctx) silence(ctx)
}
