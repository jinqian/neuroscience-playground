import { ArtSvg, INK, Label, Region, type ArtProps } from './Region'

export const MOTOR_PATH_REGIONS = ['motor-strip', 'internal-capsule', 'brainstem', 'spinal-cord', 'front-horn', 'nerve-root', 'thigh-muscle']

const PATH = '#8b6fd6'

/**
 * The path for moving the right leg, seen from behind (so the person's left is on our left): from the
 * left motor strip, through the internal capsule, crossing to the right in the lower brainstem, down
 * the spinal cord to a motor neuron in the front horn, out through a nerve root to the right thigh muscle.
 */
export function MotorPathArt(art: ArtProps) {
  return (
    <ArtSvg viewBox="0 0 600 480" label="The path from the left motor strip to the right thigh muscle, seen from behind">
      <path d="M300 30 C 200 10, 120 60, 130 120 C 140 170, 230 176, 300 160 C 370 176, 460 170, 470 120 C 480 60, 400 10, 300 30 Z"
        fill="#f4efff" stroke={INK} strokeWidth="2" />
      <line x1="300" x2="300" y1="30" y2="160" stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" />
      <Region id="motor-strip" label="Motor strip" art={art}>
        <path d="M170 64 C 196 40, 240 32, 272 36" fill="none" stroke="transparent" strokeWidth="30" />
        <path d="M170 64 C 196 40, 240 32, 272 36" fill="none" stroke="#c8b6ff" strokeWidth="14" strokeLinecap="round" />
      </Region>
      <path d="M232 44 C 236 80, 250 104, 262 120" fill="none" stroke={PATH} strokeWidth="4" />
      <Region id="internal-capsule" label="Internal capsule" art={art}>
        <path d="M256 104 L274 140" fill="none" stroke="transparent" strokeWidth="30" />
        <path d="M256 104 L274 140" fill="none" stroke="#b9a3f0" strokeWidth="12" strokeLinecap="round" />
      </Region>
      <Region id="brainstem" label="Brainstem" art={art}>
        <rect x="272" y="160" width="56" height="78" rx="20" fill="#ffe1c7" stroke={INK} strokeWidth="2" />
      </Region>
      <Region id="spinal-cord" label="Spinal cord" art={art}>
        <rect x="280" y="238" width="40" height="150" rx="16" fill="#fff1b8" stroke={INK} strokeWidth="2" />
      </Region>
      <g fill="#e7e1d6" stroke={INK} strokeWidth="1.5">
        <rect x="236" y="300" width="36" height="34" rx="6" />
        <rect x="328" y="300" width="36" height="34" rx="6" />
        <rect x="236" y="352" width="36" height="34" rx="6" />
        <rect x="328" y="352" width="36" height="34" rx="6" />
      </g>
      <path d="M274 140 C 282 170, 288 200, 296 218 C 302 228, 306 232, 310 240 L 310 324" fill="none" stroke={PATH} strokeWidth="4" />
      <Region id="front-horn" label="Front horn (motor neuron)" art={art}>
        <circle cx="308" cy="334" r="16" fill="transparent" />
        <circle cx="308" cy="334" r="9" fill="#f5d77a" stroke={INK} strokeWidth="2" />
      </Region>
      <Region id="nerve-root" label="Nerve root" art={art}>
        <path d="M316 338 C 336 340, 352 342, 380 346" fill="none" stroke="transparent" strokeWidth="26" />
        <path d="M316 338 C 336 340, 352 342, 380 346" fill="none" stroke="#f5d77a" strokeWidth="8" strokeLinecap="round" />
      </Region>
      <path d="M380 346 C 404 352, 410 376, 410 398" fill="none" stroke="#f5d77a" strokeWidth="5" strokeLinecap="round" />
      <Region id="thigh-muscle" label="Thigh muscle" art={art}>
        <ellipse cx="420" cy="420" rx="58" ry="22" fill="#ffb3c7" stroke={INK} strokeWidth="2" />
      </Region>
      <Label x={66} y={104} size={13}>their left</Label>
      <Label x={534} y={104} size={13}>their right</Label>
      <Label x={20} y={470} anchor="start" size={13}>seen from behind</Label>
      {art.labels && (
        <g>
          <Label x={150} y={34} anchor="end" size={13}>motor strip</Label>
          <Label x={244} y={128} anchor="end" size={13}>internal capsule</Label>
          <Label x={340} y={204} anchor="start" size={13}>brainstem: crosses</Label>
          <Label x={228} y={290} anchor="end" size={13}>spinal cord</Label>
          <Label x={228} y={420} anchor="end" size={13}>front horn: motor neuron</Label>
          <line x1="232" x2="298" y1="416" y2="340" stroke={INK} strokeWidth="1" />
          <Label x={392} y={330} anchor="start" size={13}>nerve root</Label>
          <Label x={420} y={462} size={13}>thigh muscle</Label>
        </g>
      )}
    </ArtSvg>
  )
}
