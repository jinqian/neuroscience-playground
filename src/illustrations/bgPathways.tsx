import { ArtSvg, INK, Label, type ArtProps } from './Region'

function Box({ x, y, w, fill, text }: { x: number; y: number; w: number; fill: string; text: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={44} rx="12" fill={fill} stroke={INK} strokeWidth="2" />
      <Label x={x + w / 2} y={y + 28} size={13}>{text}</Label>
    </g>
  )
}

/**
 * The go (direct) and no-go (indirect) pathways from the striatum to the inner globus pallidus, the brake,
 * with dopamine from the substantia nigra exciting go cells and quieting no-go cells.
 */
export function BgPathwaysArt(art: ArtProps) {
  const line = (d: string, colour: string, dash = false) => (
    <path d={d} fill="none" stroke={colour} strokeWidth="3" strokeDasharray={dash ? '7 5' : undefined} markerEnd="url(#bgp-head)" />
  )
  return (
    <ArtSvg viewBox="0 0 600 380" label="The go and no-go pathways, and what dopamine does to each">
      <defs>
        <marker id="bgp-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
        </marker>
      </defs>
      <Box x={20} y={160} w={150} fill="#c77dff" text="substantia nigra" />
      <Box x={210} y={50} w={150} fill="#9ff0b6" text="go cells" />
      <Box x={210} y={220} w={150} fill="#ffb3c7" text="no-go cells" />
      <Box x={400} y={50} w={180} fill="#ffe0ea" text="inner globus pallidus" />
      <Box x={400} y={220} w={180} fill="#ffe0ea" text="outer globus pallidus" />
      <Box x={400} y={310} w={180} fill="#ffd28a" text="subthalamic nucleus" />
      {line('M360 72 L396 72', '#3dbe5a')}
      {line('M360 242 L396 242', '#ff5fa8')}
      {line('M490 264 L490 306', '#ff5fa8')}
      {line('M584 332 C 600 240, 600 140, 584 94', '#ff5fa8', true)}
      {line('M150 160 C 170 110, 180 80, 206 74', '#c77dff')}
      {line('M150 204 C 170 240, 180 250, 206 246', '#c77dff')}
      <text x="140" y="124" className="art-label" style={{ fontSize: 20, fontWeight: 900 }}>+</text>
      <text x="140" y="256" className="art-label" style={{ fontSize: 22, fontWeight: 900 }}>−</text>
      {art.labels && (
        <g>
          <Label x={490} y={30} size={13}>the brake on the thalamus</Label>
          <Label x={300} y={124} size={13}>go: lifts the brake</Label>
          <Label x={20} y={330} anchor="start" size={13}>no-go: presses the brake</Label>
          <Label x={20} y={350} anchor="start" size={13}>(the longer way round)</Label>
          <Label x={20} y={296} anchor="start" size={13}>dopamine: + go, − no-go</Label>
        </g>
      )}
    </ArtSvg>
  )
}
