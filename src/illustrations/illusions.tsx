import { ArtSvg, INK, Label } from './Region'

const SAME_GREY = '#8a8a8a'

/** Three original illusions: equal lines that look unequal, one grey that looks like two, and a triangle that isn't drawn. */
export function IllusionsArt() {
  /** A disc with a 60° notch from `start` to `start + 60` degrees, pointing at the triangle that isn't drawn. */
  const pac = (cx: number, cy: number, start: number) => {
    const r = 22
    const a1 = (start * Math.PI) / 180
    const a2 = ((start + 60) * Math.PI) / 180
    return <path d={`M${cx} ${cy}L${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}A${r} ${r} 0 1 0 ${cx + r * Math.cos(a2)} ${cy + r * Math.sin(a2)}Z`} fill={INK} />
  }
  return (
    <ArtSvg viewBox="0 0 660 230" label="Three illusions">
      <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M50 70H170M50 70l16 -14M50 70l16 14M170 70l-16 -14M170 70l-16 14" />
        <path d="M50 140H170M50 140l-16 -14M50 140l-16 14M170 140l16 -14M170 140l16 14" />
      </g>
      <rect x={235} y={30} width={90} height={150} fill="#ececec" />
      <rect x={325} y={30} width={90} height={150} fill="#2e2e2e" />
      <rect x={257} y={83} width={46} height={46} fill={SAME_GREY} data-same-grey />
      <rect x={347} y={83} width={46} height={46} fill={SAME_GREY} data-same-grey />
      {pac(530, 50, 60)}
      {pac(470, 160, -62)}
      {pac(590, 160, 182)}
      <Label x={110} y={210} size={16}>same length</Label>
      <Label x={325} y={210} size={16}>same grey</Label>
      <Label x={530} y={210} size={16}>no triangle drawn</Label>
    </ArtSvg>
  )
}
