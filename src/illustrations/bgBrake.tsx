import { ArtSvg, INK, Label, type ArtProps } from './Region'

function Box({ x, y, w, fill, text }: { x: number; y: number; w: number; fill: string; text: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={44} rx="12" fill={fill} stroke={INK} strokeWidth="2" />
      <Label x={x + w / 2} y={y + 28} size={14}>{text}</Label>
    </g>
  )
}

/** The basal ganglia loop: cortex → striatum → globus pallidus (output) → thalamus → back to cortex, with the output holding a brake on the thalamus. */
export function BgBrakeArt(art: ArtProps) {
  const arrow = (d: string) => <path d={d} fill="none" stroke={INK} strokeWidth="2.5" markerEnd="url(#bgb-head)" />
  return (
    <ArtSvg viewBox="0 0 600 356" label="The basal ganglia loop, with the brake on the thalamus">
      <defs>
        <marker id="bgb-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
        </marker>
      </defs>
      <Box x={200} y={20} w={200} fill="#c8b6ff" text="cortex" />
      <Box x={20} y={150} w={180} fill="#ffb3c7" text="striatum" />
      <Box x={20} y={270} w={180} fill="#ffe0ea" text="globus pallidus" />
      <Box x={400} y={210} w={180} fill="#9ad1ff" text="thalamus" />
      {arrow('M220 64 C 160 90, 120 110, 110 146')}
      {arrow('M110 194 L110 266')}
      <path d="M200 292 C 300 292, 360 260, 396 236" fill="none" stroke="#ff5fa8" strokeWidth="6" />
      <rect x="380" y="218" width="16" height="36" rx="3" fill="#ff5fa8" stroke={INK} strokeWidth="1.5" />
      {arrow('M490 206 C 490 120, 440 70, 404 52')}
      {art.labels && (
        <g>
          <Label x={330} y={324} size={13}>brake: the output inhibits the thalamus</Label>
          <Label x={250} y={110} anchor="start" size={13}>ideas for movement</Label>
          <Label x={520} y={120} anchor="start" size={13}>back to</Label>
          <Label x={520} y={136} anchor="start" size={13}>the cortex</Label>
          <Label x={330} y={346} size={13}>release the brake, and that action goes ahead</Label>
        </g>
      )}
    </ArtSvg>
  )
}
