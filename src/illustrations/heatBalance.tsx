import { ArtSvg, INK, Label, type ArtProps } from './Region'

/** The ways the body loses heat (sweat, wide skin vessels) and keeps or makes it (narrow vessels, goosebumps, shivering, brown fat). */
export function HeatBalanceArt(art: ArtProps) {
  const skin = (x: number, wide: boolean, fill: string) => (
    <g>
      <rect x={x} y="70" width="240" height="120" rx="14" fill={fill} stroke={INK} strokeWidth="2" />
      <rect x={x + 20} y={wide ? 112 : 124} width="200" height={wide ? 36 : 12} rx="6" fill="#e5484d" stroke={INK} strokeWidth="1.5" />
    </g>
  )
  return (
    <ArtSvg viewBox="0 0 600 360" label="How the body loses heat, and how it keeps or makes it">
      {skin(30, true, '#ffd6cc')}
      {skin(330, false, '#dbe4ff')}
      {[0, 1, 2].map((i) => <path key={i} d={`M${80 + i * 60} 50 q7 12 0 16 q-7 -4 0 -16`} fill="#9ad1ff" stroke={INK} strokeWidth="1" />)}
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={370 + i * 50} cy="64" r="6" fill="#fff" stroke={INK} strokeWidth="1.5" />)}
      <path d="M370 240 l10 -10 l10 10 l10 -10 l10 10 l10 -10 l10 10" fill="none" stroke={INK} strokeWidth="2.5" />
      <rect x="470" y="222" width="70" height="36" rx="10" fill="#b5835a" stroke={INK} strokeWidth="2" />
      {art.labels && (
        <g>
          <Label x={150} y={24} size={15}>losing heat</Label>
          <Label x={450} y={24} size={15}>keeping or making heat</Label>
          <Label x={150} y={214} size={13}>skin vessels widen: warm blood</Label>
          <Label x={150} y={230} size={13}>gives heat to the air</Label>
          <Label x={150} y={262} size={13}>sweat takes heat as it dries</Label>
          <Label x={150} y={294} size={13}>shade, fewer clothes, a cool drink</Label>
          <Label x={450} y={214} size={12}>skin vessels narrow: heat stays inside</Label>
          <Label x={380} y={52} anchor="start" size={12}>goosebumps</Label>
          <Label x={395} y={280} size={13}>shivering</Label>
          <Label x={505} y={280} size={13}>brown fat</Label>
          <Label x={505} y={296} size={12}>(mostly babies)</Label>
          <Label x={300} y={346} size={13}>the hypothalamus chooses which, by comparing the core with its target</Label>
        </g>
      )}
    </ArtSvg>
  )
}
