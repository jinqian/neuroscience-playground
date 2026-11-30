import { ArtSvg, INK, Label, Region, type ArtProps } from './Region'

export const PATHWAY_REGIONS = ['optic-nerve', 'optic-chiasm', 'optic-tract', 'lgn', 'optic-radiation', 'visual-cortex']

/** Carries the right half of the view (to the left hemisphere). */
const RIGHT_FIELD = '#ff8a3d'
/** Carries the left half of the view (to the right hemisphere). */
const LEFT_FIELD = '#2f80ed'

/**
 * The visual pathway seen from above, front at the top: the person's left is on the left.
 * Fibres from the inner half of each retina cross at the chiasm, so each hemisphere sees the opposite half of the view.
 */
export function VisualPathwayArt({ sideLabels, ...art }: ArtProps & { /** Only the 'left eye' / 'right eye' labels. */ sideLabels?: boolean }) {
  const hit = (d: string) => <path d={d} fill="none" stroke="transparent" strokeWidth="18" />
  const wire = (d: string, c: string) => <path d={d} fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" />
  return (
    <ArtSvg viewBox="0 0 540 480" label="The visual pathway seen from above">
      <path d="M228 110C120 108 52 190 56 300C60 390 130 436 228 436ZM232 110C340 108 408 190 404 300C400 390 330 436 232 436Z" fill="#eef0f4" stroke={INK} strokeWidth="2" />
      <g fill="#fff" stroke={INK} strokeWidth="2">
        <circle cx={160} cy={58} r={30} />
        <circle cx={300} cy={58} r={30} />
      </g>
      <Region id="visual-cortex" label="Visual cortex" art={art}>
        <path d="M110 380Q160 420 222 424V372Q170 372 120 352Z" fill="#ffd0e6" stroke={INK} strokeWidth="1.5" />
        <path d="M350 380Q300 420 238 424V372Q290 372 340 352Z" fill="#ffd0e6" stroke={INK} strokeWidth="1.5" />
      </Region>
      <Region id="optic-nerve" label="Optic nerve" art={art}>
        {hit('M160 88L222 150M300 88L238 150')}
        {wire('M148 86L216 150', RIGHT_FIELD)}{wire('M172 88L224 150', LEFT_FIELD)}
        {wire('M288 88L236 150', RIGHT_FIELD)}{wire('M312 86L244 150', LEFT_FIELD)}
      </Region>
      <Region id="optic-chiasm" label="Optic chiasm" art={art}>
        <circle cx={230} cy={160} r={20} fill="#fff7e0" stroke={INK} strokeWidth="1.5" />
        {wire('M216 150L216 172', RIGHT_FIELD)}{wire('M224 150L244 172', LEFT_FIELD)}
        {wire('M236 150L216 172', RIGHT_FIELD)}{wire('M244 150L244 172', LEFT_FIELD)}
      </Region>
      <Region id="optic-tract" label="Optic tract" art={art}>
        {hit('M220 175L160 250M240 175L300 250')}
        {wire('M216 172L156 248', RIGHT_FIELD)}{wire('M244 172L304 248', LEFT_FIELD)}
      </Region>
      <Region id="lgn" label="Lateral geniculate nucleus" art={art}>
        <ellipse cx={152} cy={258} rx={18} ry={13} fill="#ffe3a6" stroke={INK} strokeWidth="1.5" />
        <ellipse cx={308} cy={258} rx={18} ry={13} fill="#ffe3a6" stroke={INK} strokeWidth="1.5" />
      </Region>
      <Region id="optic-radiation" label="Optic radiation" art={art}>
        {hit('M150 272L160 372M310 272L300 372')}
        {wire('M144 270Q118 320 140 366M152 272Q150 330 170 372M160 270Q190 320 200 374', RIGHT_FIELD)}
        {wire('M316 270Q342 320 320 366M308 272Q310 330 290 372M300 270Q270 320 260 374', LEFT_FIELD)}
      </Region>
      {(art.labels || sideLabels) && (
        <g>
          <Label x={124} y={34} anchor="end" size={19}>left eye</Label>
          <Label x={336} y={34} anchor="start" size={19}>right eye</Label>
        </g>
      )}
      {art.labels && (
        <g>
          <Label x={322} y={112} anchor="start" size={19}>optic nerve</Label>
          <Label x={258} y={168} anchor="start" size={19}>optic chiasm</Label>
          <Label x={300} y={212} anchor="start" size={19}>optic tract</Label>
          <Label x={334} y={264} anchor="start" size={19}>LGN (thalamus)</Label>
          <Label x={346} y={318} anchor="start" size={19}>optic radiation</Label>
          <Label x={346} y={420} anchor="start" size={19}>visual cortex</Label>
          <Label x={22} y={456} anchor="start" size={17}>right half of view</Label>
          <Label x={22} y={476} anchor="start" size={17}>left half of view</Label>
        </g>
      )}
      {art.labels && (
        <g strokeWidth="4">
          <path d="M4 450H16" stroke={RIGHT_FIELD} />
          <path d="M4 470H16" stroke={LEFT_FIELD} />
        </g>
      )}
    </ArtSvg>
  )
}
