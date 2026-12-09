import { ArtSvg, INK, Label, type ArtProps } from './Region'

function Box({ x, y, w, fill, text }: { x: number; y: number; w: number; fill: string; text: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={44} rx="12" fill={fill} stroke={INK} strokeWidth="2" />
      <Label x={x + w / 2} y={y + 28} size={14}>{text}</Label>
    </g>
  )
}

/** The efference copy: a command goes to the muscles and a copy becomes a prediction; what the senses report minus the prediction is what is felt. */
export function EfferenceCopyArt(art: ArtProps) {
  const arrow = (d: string, colour = INK) => <path d={d} fill="none" stroke={colour} strokeWidth="2.5" markerEnd="url(#efc-head)" />
  return (
    <ArtSvg viewBox="0 0 600 340" label="A copy of each command predicts its result, and the prediction is subtracted from what the senses report">
      <defs>
        <marker id="efc-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
        </marker>
      </defs>
      <Box x={10} y={40} w={180} fill="#c8b6ff" text="command" />
      <Box x={210} y={40} w={180} fill="#ffb3c7" text="muscles move" />
      <Box x={410} y={40} w={180} fill="#9ff0b6" text="senses report" />
      <Box x={210} y={160} w={180} fill="#f6d6ff" text="prediction" />
      <circle cx="500" cy="182" r="22" fill="#fff1b8" stroke={INK} strokeWidth="2" />
      <text x="500" y="190" textAnchor="middle" className="art-label" style={{ fontSize: 24, fontWeight: 900 }}>−</text>
      <Box x={390} y={260} w={200} fill="#ffe1c7" text="what is felt" />
      {arrow('M190 62 L206 62')}
      {arrow('M390 62 L406 62')}
      {arrow('M100 84 C 100 160, 150 182, 206 182')}
      {arrow('M500 84 L500 156')}
      {arrow('M390 182 L474 182')}
      {arrow('M500 204 L500 256')}
      {art.labels && (
        <g>
          <Label x={90} y={150} anchor="end" size={13}>copy</Label>
          <Label x={30} y={300} anchor="start" size={13}>your own touch: predicted, so dulled</Label>
          <Label x={30} y={322} anchor="start" size={13}>someone else's touch: nothing to subtract</Label>
        </g>
      )}
    </ArtSvg>
  )
}
