import { ArtSvg, INK, Label, Region, type ArtProps } from './Region'

export const HYP_PIT_REGIONS = ['thalamus', 'hypothalamus', 'optic-chiasm', 'pituitary']

/**
 * The hypothalamus and pituitary seen from the side, front on the left: the thalamus above, the optic chiasm in
 * front, the stalk down to the pituitary. Hypothalamic axons run into the back lobe; small portal vessels carry
 * releasing hormones to the front lobe. Shared by the labelled card picture and the tappable figure.
 */
export function HypothalamusPituitaryArt(art: ArtProps) {
  return (
    <ArtSvg viewBox="0 0 640 440" label="The hypothalamus and the pituitary gland, seen from the side">
      <Region id="thalamus" label="Thalamus" art={art}>
        <ellipse cx="350" cy="80" rx="100" ry="48" fill="#9ad1ff" stroke={INK} strokeWidth="2" />
      </Region>
      <Region id="hypothalamus" label="Hypothalamus" art={art}>
        <path d="M230 140 C 260 128, 360 128, 380 150 C 386 182, 340 206, 300 210 C 262 212, 226 196, 222 170 Z" fill="#ffb3c7" stroke={INK} strokeWidth="2" />
        {[[270, 160], [300, 168], [330, 158]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill={INK} />)}
      </Region>
      <Region id="optic-chiasm" label="Optic chiasm" art={art}>
        <ellipse cx="190" cy="214" rx="34" ry="13" fill="#f5d77a" stroke={INK} strokeWidth="2" />
      </Region>
      <path d="M286 208 C 290 240, 300 260, 306 286" fill="none" stroke="#ffb3c7" strokeWidth="18" strokeLinecap="round" />
      <Region id="pituitary" label="Pituitary gland" art={art}>
        <ellipse cx="272" cy="320" rx="44" ry="34" fill="#ffd28a" stroke={INK} strokeWidth="2" />
        <ellipse cx="342" cy="318" rx="32" ry="30" fill="#ffe7c2" stroke={INK} strokeWidth="2" />
      </Region>
      {[[300, 168], [330, 158]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y} C ${x} 220, 310 260, 340 ${300 + (x - 300) / 6}`} fill="none" stroke={INK} strokeWidth="2" />
      ))}
      <path d="M262 200 C 266 230, 258 250, 266 270 C 272 284, 262 292, 268 300" fill="none" stroke="#e5484d" strokeWidth="3" />
      {art.labels && (
        <g>
          <Label x={350} y={86} size={15}>thalamus</Label>
          <Label x={400} y={190} anchor="start" size={15}>hypothalamus</Label>
          <Label x={140} y={250} size={13}>optic chiasm</Label>
          <Label x={220} y={374} size={13}>front lobe:</Label>
          <Label x={220} y={390} size={13}>growth hormone and others</Label>
          <Label x={400} y={370} anchor="start" size={13}>back lobe:</Label>
          <Label x={400} y={386} anchor="start" size={13}>oxytocin, vasopressin</Label>
          <Label x={380} y={250} anchor="start" size={12}>axons run down the stalk</Label>
          <Label x={16} y={290} anchor="start" size={12}>portal vessels carry</Label>
          <Label x={16} y={305} anchor="start" size={12}>releasing hormones</Label>
          <Label x={320} y={428} size={12}>seen from the side, front on the left</Label>
        </g>
      )}
    </ArtSvg>
  )
}
