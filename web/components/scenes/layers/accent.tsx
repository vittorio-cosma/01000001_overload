/**
 * SCENE PLATES — the Accent layer (readout tag).
 *
 * A HUD tag that attaches to a subject anchor and points away from the body, so
 * it never covers the subject. Content is canon when the spec gives `text`,
 * otherwise a generated readout value. Shape, leader, font, colour and side are
 * features. Colour is the only randomised colour in a plate and comes from the
 * active palette's accents. Drawn on top of the subject.
 */

import { FRAME, type Anchor, type PaletteRoles, type ResolvedAccent, type Theme } from "@/lib/scenes/types";
import { accentColour, lum } from "@/lib/scenes/palette";
import { pick, f1, type Rng } from "@/lib/scenes/rng";

export type AccentProps = {
  accents: ResolvedAccent[];
  anchors: Record<string, Anchor>;
  rng: Rng;
  pid: string;
  palette: PaletteRoles;
  theme: Theme;
  /** drawing width of this pass. When a caller widens the frame (the inline
   *  reader plate's full-page subject band), the subject re-centres on frameW/2
   *  but its anchors are in FRAME.w coords, so shift them by the same amount. */
  frameW?: number;
};

function readoutText(a: ResolvedAccent, rng: Rng): string {
  if (a.text) return a.text;
  if (a.format === "bits") {
    const n = Math.round(a.value); // binary digits revealed on the terminal so far
    return pick(rng, [`${n} b`, `${n} bits`, `0b ${n}`, `${n} ▲`, `+${n} b`]);
  }
  const v = a.value.toFixed(2);
  return pick(rng, [`${v} m`, `ALT ${v}`, `H ${a.value.toFixed(1)}m`, `${v}m ▲`, `+${v}`]);
}

function one(a: ResolvedAccent, anchors: Record<string, Anchor>, rng: Rng, palette: PaletteRoles, theme: Theme, key: number, dx: number, fw: number): React.ReactNode {
  const [ax0, ay] = anchors[a.anchor] ?? [400, 214];
  const ax = ax0 + dx; // re-centre on a widened band (0 when frameW === FRAME.w)
  const c = accentColour(palette, a.accentIndex);
  const light = theme === "light";
  const up = a.pos === "above" ? -1 : 1;
  // the tag hangs away from the frame centre, so it never reaches back across the
  // centred subject (the train); a.side only breaks the tie for a dead-centre anchor.
  const dir = ax < fw / 2 ? -1 : ax > fw / 2 ? 1 : a.side === "right" ? 1 : -1;

  const val = readoutText(a, rng);
  const fs = a.font[0] === "condensed" ? 22 : 17;
  const tw = val.length * fs * (a.font[0] === "condensed" ? 0.48 : 0.62);
  const pad = 8;
  const bh = fs + 14;
  const bw = tw + pad * 2;

  const dist = a.leader === "none" ? 16 : 50;
  const ey = ay + up * dist; // leader end / box near edge
  const bx = dir > 0 ? ax : ax - bw;
  const by = a.pos === "above" ? ey - bh : ey;
  const tx = bx + pad;
  const ty = by + bh / 2 + fs * 0.36;

  const nodes: React.ReactNode[] = [];
  // leader from the anchor out to the box
  if (a.leader === "straight")
    nodes.push(<line key="l" x1={f1(ax)} y1={f1(ay)} x2={f1(ax)} y2={f1(ey)} stroke={c} strokeWidth={1.5} />);
  else if (a.leader === "dotted")
    nodes.push(<line key="l" x1={f1(ax)} y1={f1(ay)} x2={f1(ax)} y2={f1(ey)} stroke={c} strokeWidth={2} strokeDasharray="2 4" />);
  else if (a.leader === "elbow")
    nodes.push(
      <path key="l" d={`M${f1(ax)} ${f1(ay)} V${f1(ay + up * dist * 0.55)} H${f1(ax + dir * 24)} V${f1(ey)}`} stroke={c} strokeWidth={1.5} fill="none" />,
    );

  const boxBg = light ? "#ffffffcc" : "#00000099";
  if (a.shape === "box") nodes.push(<rect key="s" x={f1(bx)} y={f1(by)} width={f1(bw)} height={bh} fill={boxBg} stroke={c} />);
  else if (a.shape === "pill") nodes.push(<rect key="s" x={f1(bx)} y={f1(by)} width={f1(bw + 8)} height={bh} rx={bh / 2} fill={c} />);
  else if (a.shape === "brackets") {
    const L = 8;
    nodes.push(
      <path
        key="s"
        d={`M${f1(bx)} ${f1(by + L)}v-${L}h${L} M${f1(bx + bw - L)} ${f1(by)}h${L}v${L} M${f1(bx)} ${f1(by + bh - L)}v${L}h${L} M${f1(bx + bw - L)} ${f1(by + bh)}h${L}v-${L}`}
        stroke={c}
        strokeWidth={2}
        fill="none"
      />,
    );
  } else if (a.shape === "target") nodes.push(<circle key="s" cx={f1(ax)} cy={f1(ey)} r={5} fill="none" stroke={c} strokeWidth={2} />);
  else if (a.shape === "ticket") {
    const w = bw + 8;
    nodes.push(
      <path
        key="s"
        transform={`translate(${f1(bx)} ${f1(by)})`}
        d={`M0 0H${f1(w)}V${bh / 2 - 6}A6 6 0 0 0 ${f1(w)} ${bh / 2 + 6}V${bh}H0V${bh / 2 + 6}A6 6 0 0 0 0 ${bh / 2 - 6}Z`}
        fill={c}
      />,
    );
  } else if (a.shape === "underline") nodes.push(<rect key="s" x={f1(bx)} y={f1(by + bh - 3)} width={f1(bw)} height={3} fill={c} />);

  const filled = a.shape === "pill" || a.shape === "ticket";
  const txtC = filled ? (lum(c) > 0.55 ? "#111111" : "#ffffff") : c;
  const tx2 = a.shape === "target" ? ax + 12 : tx + (filled ? 4 : 0);
  nodes.push(
    <text key="t" x={f1(tx2)} y={f1(ty)} fill={txtC} fontFamily={a.font[1]} fontWeight={a.font[2]} fontSize={fs}>
      {val}
    </text>,
  );

  return <g key={key}>{nodes}</g>;
}

export function renderAccents(p: AccentProps): React.ReactNode {
  const { accents, anchors, rng, palette, theme, frameW = FRAME.w } = p;
  if (!accents.length) return null;
  const dx = (frameW - FRAME.w) / 2;
  return <>{accents.map((a, i) => one(a, anchors, rng, palette, theme, i, dx, frameW))}</>;
}
