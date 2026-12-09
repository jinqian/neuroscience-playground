import { ArtSvg, INK, Label, Region, type ArtProps } from './Region'

export const BG_CIRCUIT_REGIONS = ['motor-strip', 'striatum', 'globus-pallidus', 'thalamus', 'subthalamic-nucleus', 'substantia-nigra-left', 'substantia-nigra-right', 'cerebellum']

const pair = (cx: number, dx: number) => [300 - dx, 300 + dx].map((x) => x + cx)

/**
 * A cut through the brain seen from behind (their left on our left): the motor strips at the top; the caudate and
 * putamen (striatum), globus pallidus, thalamus and subthalamic nucleus on each side; the substantia nigra in the
 * midbrain; the cerebellum below. Shared by the labelled card picture and the tappable Case figure.
 */
export function BgCircuitArt(art: ArtProps) {
  return (
    <ArtSvg viewBox="-80 0 760 520" label="A cut through the brain, seen from behind, with the parts of the basal ganglia">
      <path d="M300 30 C 170 20, 80 100, 90 200 C 98 280, 180 318, 262 300 L 338 300 C 420 318, 502 280, 510 200 C 520 100, 430 20, 300 30 Z"
        fill="#f4efff" stroke={INK} strokeWidth="2" />
      <line x1="300" x2="300" y1="30" y2="80" stroke={INK} strokeWidth="1.5" />
      <Region id="motor-strip" label="Motor strip" art={art}>
        <path d="M150 90 C 200 50, 250 38, 294 36" fill="none" stroke="transparent" strokeWidth="30" />
        <path d="M450 90 C 400 50, 350 38, 306 36" fill="none" stroke="transparent" strokeWidth="30" />
        <path d="M150 90 C 200 50, 250 38, 294 36" fill="none" stroke="#c8b6ff" strokeWidth="14" strokeLinecap="round" />
        <path d="M450 90 C 400 50, 350 38, 306 36" fill="none" stroke="#c8b6ff" strokeWidth="14" strokeLinecap="round" />
      </Region>
      {pair(0, 20).map((x, i) => <path key={i} d={`M${x} 120 L${x} 176 L${x + (i ? 10 : -10)} 186`} fill="none" stroke="#9ad1ff" strokeWidth="10" strokeLinecap="round" />)}
      <Region id="striatum" label="Striatum (caudate and putamen)" art={art}>
        {pair(0, 50).map((x) => <ellipse key={`c${x}`} cx={x} cy={150} rx={20} ry={30} fill="#ffb3c7" stroke={INK} strokeWidth="2" />)}
        {pair(0, 108).map((x) => <ellipse key={`p${x}`} cx={x} cy={200} rx={26} ry={42} fill="#ffb3c7" stroke={INK} strokeWidth="2" />)}
      </Region>
      <Region id="globus-pallidus" label="Globus pallidus" art={art}>
        {pair(0, 76).map((x) => <ellipse key={x} cx={x} cy={210} rx={12} ry={28} fill="#ffe0ea" stroke={INK} strokeWidth="2" />)}
      </Region>
      <Region id="thalamus" label="Thalamus" art={art}>
        {pair(0, 26).map((x) => <ellipse key={x} cx={x} cy={236} rx={22} ry={28} fill="#9ad1ff" stroke={INK} strokeWidth="2" />)}
      </Region>
      <Region id="subthalamic-nucleus" label="Subthalamic nucleus" art={art}>
        {pair(0, 34).map((x) => <ellipse key={x} cx={x} cy={286} rx={12} ry={7} fill="#ffd28a" stroke={INK} strokeWidth="1.5" />)}
      </Region>
      <rect x="254" y="300" width="92" height="64" rx="18" fill="#ffe1c7" stroke={INK} strokeWidth="2" />
      <rect x="276" y="364" width="48" height="60" rx="16" fill="#ffe1c7" stroke={INK} strokeWidth="2" />
      <Region id="substantia-nigra-left" label="Left substantia nigra" art={art}>
        <ellipse cx="278" cy="326" rx="20" ry="12" fill="transparent" />
        <path d="M262 330 C 268 318, 284 316, 294 322" fill="none" stroke="#3a2a40" strokeWidth="8" strokeLinecap="round" />
      </Region>
      <Region id="substantia-nigra-right" label="Right substantia nigra" art={art}>
        <ellipse cx="322" cy="326" rx="20" ry="12" fill="transparent" />
        <path d="M338 330 C 332 318, 316 316, 306 322" fill="none" stroke="#3a2a40" strokeWidth="8" strokeLinecap="round" />
      </Region>
      <Region id="cerebellum" label="Cerebellum" art={art}>
        <path d="M274 400 C 200 380, 130 400, 130 446 C 130 488, 220 500, 300 486 C 380 500, 470 488, 470 446 C 470 400, 400 380, 326 400 Z" fill="#f6d6ff" stroke={INK} strokeWidth="2" />
      </Region>
      <rect x="282" y="396" width="36" height="40" rx="12" fill="#ffe1c7" stroke={INK} strokeWidth="1.5" />
      <Label x={-70} y={120} anchor="start" size={13}>their left</Label>
      <Label x={670} y={120} anchor="end" size={13}>their right</Label>
      <Label x={-70} y={512} anchor="start" size={12}>seen from behind</Label>
      {art.labels && (
        <g>
          <Label x={150} y={60} anchor="end" size={13}>motor strip</Label>
          <Label x={300} y={102} size={13}>caudate</Label>
          <Label x={60} y={252} anchor="end" size={13}>putamen</Label>
          <line x1="64" x2="186" y1="248" y2="226" stroke={INK} strokeWidth="1" />
          <Label x={540} y={150} anchor="start" size={13}>globus pallidus</Label>
          <line x1="538" x2="380" y1="146" y2="196" stroke={INK} strokeWidth="1" />
          <Label x={540} y={280} anchor="start" size={13}>thalamus</Label>
          <line x1="538" x2="348" y1="276" y2="244" stroke={INK} strokeWidth="1" />
          <Label x={64} y={300} anchor="end" size={12}>subthalamic nucleus</Label>
          <line x1="64" x2="256" y1="296" y2="286" stroke={INK} strokeWidth="1" />
          <Label x={60} y={344} anchor="end" size={13}>substantia nigra</Label>
          <line x1="64" x2="262" y1="340" y2="330" stroke={INK} strokeWidth="1" />
          <Label x={540} y={360} anchor="start" size={13}>midbrain</Label>
          <line x1="538" x2="346" y1="356" y2="340" stroke={INK} strokeWidth="1" />
          <Label x={480} y={470} anchor="start" size={13}>cerebellum</Label>
        </g>
      )}
    </ArtSvg>
  )
}
