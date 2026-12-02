import { ArtSvg, Label } from './Region'

/** Where the fork can go, in the drawing's 400 × 300 viewBox. The patient faces us: their left ear is on our right. */
export const FORK_SPOTS = {
  weber: { x: 200, y: 38 },
  'rinne-right': { x: 98, y: 150 },
  'rinne-left': { x: 302, y: 150 },
} as const

/** A patient's head from the front, for the tuning-fork tests. */
export function ForkHeadArt() {
  return (
    <ArtSvg viewBox="0 0 400 300" label="A patient's head from the front, facing you">
      <ellipse cx="200" cy="150" rx="92" ry="112" fill="#ffe1c7" stroke="#7a5a44" strokeWidth="3" />
      <path d="M112 110 Q200 10 288 110 Q270 60 200 52 Q130 60 112 110 Z" fill="#6b4a3a" />
      <ellipse cx="104" cy="150" rx="16" ry="30" fill="#ffd2b0" stroke="#7a5a44" strokeWidth="3" />
      <ellipse cx="296" cy="150" rx="16" ry="30" fill="#ffd2b0" stroke="#7a5a44" strokeWidth="3" />
      <circle cx="168" cy="140" r="7" fill="#3b2a20" />
      <circle cx="232" cy="140" r="7" fill="#3b2a20" />
      <path d="M200 150 L192 182 L206 182" fill="none" stroke="#7a5a44" strokeWidth="3" strokeLinecap="round" />
      <path d="M176 212 Q200 226 224 212" fill="none" stroke="#7a5a44" strokeWidth="3" strokeLinecap="round" />
      <Label x={60} y={210}>their right ear</Label>
      <Label x={340} y={210}>their left ear</Label>
      <Label x={200} y={290} size={13}>The patient faces you.</Label>
    </ArtSvg>
  )
}
