import { ArtSvg, INK, Label, Region, type ArtProps } from './Region'

export const EAR_PATHWAY_REGIONS = ['ear-canal', 'middle-ear', 'cochlea', 'auditory-nerve', 'brainstem-nuclei', 'auditory-cortex']

/**
 * From the ears to the auditory cortex, seen from the front: the person faces us, so their right ear
 * is on our left. The parts of their right ear can be tapped; both ears reach both sides of the brain.
 */
export function EarPathwayArt(art: ArtProps & { sideLabels?: boolean }) {
  const ear = (flip: boolean) => {
    const s = flip ? -1 : 1
    const X = (x: number) => (flip ? 600 - x : x)
    return { s, X }
  }
  const right = ear(false)
  const left = ear(true)
  const plainEar = (e: ReturnType<typeof ear>) => (
    <g opacity=".75">
      <path d={`M${e.X(20)} 292 L${e.X(76)} 294 L${e.X(76)} 310 L${e.X(20)} 314 Z`} fill="#fff3e6" stroke={INK} strokeWidth="1.5" />
      <rect x={Math.min(e.X(80), e.X(112))} y={284} width={32} height={38} rx={8} fill="#e3f2ff" stroke={INK} strokeWidth="1.5" />
      <circle cx={e.X(140)} cy={300} r={20} fill="#f9d4dc" stroke={INK} strokeWidth="1.5" />
      <path d={`M${e.X(158)} 292 Q${e.X(220)} 270 ${e.X(282)} 262`} fill="none" stroke="#f5d77a" strokeWidth="8" strokeLinecap="round" />
    </g>
  )
  return (
    <ArtSvg viewBox="0 0 600 360" label="The hearing pathway from both ears to both sides of the brain, seen from the front">
      <ellipse cx={300} cy={120} rx={210} ry={106} fill="#f6f1fb" stroke={INK} strokeWidth="2" />
      <path d="M300 18 L300 222" stroke={INK} strokeWidth="1" opacity=".25" />
      <path d="M272 200 L272 320 Q300 334 328 320 L328 200 Z" fill="#e9e3f5" stroke={INK} strokeWidth="2" />
      <g fill="none" stroke="#8b6fd6" strokeWidth="3" strokeLinecap="round">
        <path d="M288 262 Q290 200 292 176 Q250 150 170 130" />
        <path d="M312 262 Q310 200 308 176 Q350 150 430 130" />
        <path d="M288 262 Q300 230 308 176" />
        <path d="M312 262 Q300 230 292 176" />
      </g>
      <circle cx={292} cy={176} r={6} fill="#8b6fd6" />
      <circle cx={308} cy={176} r={6} fill="#8b6fd6" />
      <Region id="auditory-cortex" label="Auditory cortex" art={art}>
        <ellipse cx={160} cy={130} rx={34} ry={18} fill="#ff8fb1" stroke={INK} strokeWidth="2" />
        <ellipse cx={440} cy={130} rx={34} ry={18} fill="#ff8fb1" stroke={INK} strokeWidth="2" />
      </Region>
      <Region id="brainstem-nuclei" label="Brainstem nuclei" art={art}>
        <circle cx={288} cy={264} r={10} fill="#b49cf0" stroke={INK} strokeWidth="2" />
        <circle cx={312} cy={264} r={10} fill="#b49cf0" stroke={INK} strokeWidth="2" />
      </Region>
      {plainEar(left)}
      <Region id="ear-canal" label="Ear canal" art={art}>
        <path d="M20 292 L76 294 L76 310 L20 314 Z" fill="#fff3e6" stroke={INK} strokeWidth="2" />
      </Region>
      <Region id="middle-ear" label="Middle ear" art={art}>
        <rect x={80} y={284} width={32} height={38} rx={8} fill="#e3f2ff" stroke={INK} strokeWidth="2" />
      </Region>
      <Region id="cochlea" label="Cochlea" art={art}>
        <circle cx={140} cy={300} r={20} fill="#f9d4dc" stroke={INK} strokeWidth="2" />
        <path d="M140 300 m-12 0 a12 12 0 1 1 12 12 a8 8 0 1 1 -8 -8" fill="none" stroke="#c76b83" strokeWidth="2.5" />
      </Region>
      <Region id="auditory-nerve" label="Auditory nerve" art={art}>
        <path d="M158 292 Q220 270 280 262" fill="none" stroke="transparent" strokeWidth="22" />
        <path d="M158 292 Q220 270 280 262" fill="none" stroke="#f5d77a" strokeWidth="9" strokeLinecap="round" />
      </Region>
      {art.labels && (
        <g>
          <Label x={160} y={102}>auditory cortex</Label>
          <Label x={440} y={102}>auditory cortex</Label>
          <Label x={300} y={350}>brainstem nuclei</Label>
          <Label x={48} y={280}>ear canal</Label>
          <Label x={96} y={340}>middle ear</Label>
          <Label x={150} y={340} anchor="start">cochlea</Label>
          <Label x={214} y={258}>auditory nerve</Label>
          <Label x={300} y={162} size={12}>thalamus</Label>
        </g>
      )}
      {(art.labels || art.sideLabels) && (
        <g>
          <Label x={60} y={250}>their right ear</Label>
          <Label x={540} y={250}>their left ear</Label>
        </g>
      )}
    </ArtSvg>
  )
}
