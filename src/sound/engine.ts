/**
 * Synthesised sound through the browser's Web Audio API. No files, no autoplay: every call here
 * comes from a tap. Loudness is capped at MAX_GAIN and every sound fades in and out.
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
}
type OscillatorLike = { type: string; frequency: ParamLike; connect(n: unknown): unknown; start(t?: number): void; stop(t?: number): void }
type GainLike = { gain: ParamLike; connect(n: unknown): unknown }

/** Peak loudness of any sound (0..1 of full scale). */
export const MAX_GAIN = 0.15
const FADE = 0.02

let factory: (() => AudioContextLike) | null = null
let ctx: AudioContextLike | null = null
let failed = false
const live = new Set<OscillatorLike>()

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
  live.add(osc)
  ;(osc as unknown as { onended: (() => void) | null }).onended = () => live.delete(osc)
}

function begin(): AudioContextLike | null {
  const c = context()
  if (!c) return null
  if (c.state === 'suspended') void c.resume().catch(() => {})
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

/**
 * The endlessly rising tone (a Shepard tone): octave-spaced partials each glide up one octave per
 * step while their loudness follows a bell over pitch, so the top fades out as the bottom fades in.
 */
export function playShepard(ms: number): boolean {
  const c = begin()
  if (!c) return false
  try {
    const steps = 4
    const stepSecs = ms / 1000 / steps
    const base = 55
    const octaves = 6
    for (let s = 0; s < steps; s++) {
      for (let o = 0; o < octaves; o++) {
        const from = base * 2 ** o
        // loudness bell centred in the middle octave; together the partials stay under MAX_GAIN
        const centre = (octaves - 1) / 2
        const level = Math.exp(-(((o + 0.5 - centre) / 1.6) ** 2))
        voice(c, [from, from * 2], c.currentTime + s * stepSecs, stepSecs, (MAX_GAIN / 4) * level)
      }
    }
    return true
  } catch {
    return false
  }
}

/** Stops everything still sounding. */
export function stopAll(): void {
  for (const osc of live) {
    try { osc.stop() } catch { /* already stopped */ }
  }
  live.clear()
}
