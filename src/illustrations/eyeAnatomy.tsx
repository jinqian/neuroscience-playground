import { ArtSvg, INK, Label, Region, type ArtProps } from './Region'

export const EYE_REGIONS = ['cornea', 'pupil', 'lens', 'retina', 'fovea', 'optic-nerve']

/** A cross-section of the eye, front on the left. */
export function EyeAnatomyArt(art: ArtProps) {
  return (
    <ArtSvg viewBox="0 0 540 300" label="The eye in cross-section">
      <circle cx={290} cy={150} r={120} fill="#f7f8fb" stroke={INK} strokeWidth="2.5" />
      <Region id="optic-nerve" label="Optic nerve" art={art}>
        <path d="M404 168L500 182V214L398 196Z" fill="#f5d77a" stroke={INK} strokeWidth="2" />
      </Region>
      <Region id="retina" label="Retina" art={art}>
        <path d="M252 45A112 112 0 1 1 252 255" fill="none" stroke="transparent" strokeWidth="20" />
        <path d="M252 45A112 112 0 1 1 252 255" fill="none" stroke="#e8505b" strokeWidth="6" />
      </Region>
      <Region id="fovea" label="Fovea" art={art}>
        <circle cx={400} cy={150} r={10} fill="#ffb3bd" stroke={INK} strokeWidth="1.5" />
      </Region>
      <Region id="cornea" label="Cornea" art={art}>
        <path d="M180 92Q140 150 180 208Q166 150 180 92Z" fill="#cfefff" stroke={INK} strokeWidth="2" />
      </Region>
      <g fill="#7c5a3a" stroke={INK} strokeWidth="1.5">
        <rect x={186} y={82} width={10} height={48} rx={3} />
        <rect x={186} y={170} width={10} height={48} rx={3} />
      </g>
      <Region id="pupil" label="Pupil" art={art}>
        <rect x={184} y={130} width={14} height={40} fill="#2b2f38" />
      </Region>
      <Region id="lens" label="Lens" art={art}>
        <ellipse cx={222} cy={150} rx={18} ry={46} fill="#cfe8ff" stroke={INK} strokeWidth="2" />
      </Region>
      {art.labels && (
        <g>
          <Label x={150} y={78}>cornea</Label>
          <Label x={150} y={240}>pupil</Label>
          <Label x={232} y={88}>lens</Label>
          <Label x={340} y={26}>retina</Label>
          <Label x={384} y={132} anchor="end">fovea</Label>
          <Label x={470} y={238}>optic nerve</Label>
        </g>
      )}
    </ArtSvg>
  )
}
