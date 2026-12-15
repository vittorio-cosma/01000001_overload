/**
 * SCENE PLATES — the city setting.
 *
 * Far band: skyline silhouettes at two haze depths, fading into the sky at the
 * horizon. Near band: towers that rise from the street, each with a form, a
 * window pattern and a rooftop detail, a lit edge on the side facing the light,
 * and a long shadow cast away from it. A scene spec may include or exclude
 * element types (for example exclude billboards).
 *
 * Backdrop draws behind Life; foreground (ground + towers) draws in front of
 * Life and behind the subject. Colours are palette roles; every id uses `pid`.
 */

import { Fragment } from "react";
import { FRAME, type Setting, type SettingRenderProps } from "@/lib/scenes/types";
import { mix, horizonColour } from "@/lib/scenes/palette";
import { pick, int, chance, f1, type Rng } from "@/lib/scenes/rng";

const H = FRAME.horizon;

/* --------------------------------------------------------- far skyline */

function skyline(p: SettingRenderProps): React.ReactNode {
  const { rng, palette, theme, sky } = p;
  const haze = horizonColour(palette, theme, sky.time, sky.weather);
  const hz = (k: number) => mix(palette.far, haze, 0.62 - 0.2 * k);
  const nodes: React.ReactNode[] = [];
  // two depth passes: a hazier row behind, a nearer row in front
  for (let k = 0; k < 2; k++) {
    let x = -10;
    let i = 0;
    while (x < 810) {
      const w = 14 + rng() * 40;
      const h = (k ? 60 : 95) + rng() * (k ? 110 : 170);
      nodes.push(<rect key={`${k}-${i}`} x={f1(x)} y={f1(H - h)} width={f1(w)} height={f1(h)} fill={hz(k)} />);
      if (chance(rng, 0.15))
        nodes.push(
          <rect key={`${k}-${i}-a`} x={f1(x + w / 2 - 1)} y={f1(H - h - 30 - rng() * 30)} width={2} height={60} fill={hz(k)} />,
        );
      x += w + rng() * 6;
      i++;
    }
  }
  return <>{nodes}</>;
}

/* -------------------------------------------------------- near towers */

function windows(pattern: string, x: number, y0: number, w: number, h: number, glow: string, night: boolean, rng: Rng): React.ReactNode {
  if (pattern === "dark") return null;
  const op = night ? 0.9 : 0.5;
  const marks: React.ReactNode[] = [];
  if (pattern === "bands") {
    for (let y = y0 + 12; y < H - 8; y += 14 + rng() * 8)
      marks.push(<rect key={y} x={f1(x + 5)} y={f1(y)} width={f1(w - 10)} height={4} fill={glow} opacity={op} />);
    return <>{marks}</>;
  }
  if (pattern === "scattered") {
    const n = Math.round((w * h) / 900);
    for (let i = 0; i < n; i++)
      marks.push(
        <rect
          key={i}
          x={f1(x + 6 + rng() * (w - 16))}
          y={f1(y0 + 8 + rng() * (h - 18))}
          width={6}
          height={5}
          fill={glow}
          opacity={op}
        />,
      );
    return <>{marks}</>;
  }
  // grid (default)
  const cols = Math.max(2, Math.floor((w - 10) / 12));
  const colStep = (w - 10) / cols;
  for (let y = y0 + 10, row = 0; y < H - 10; y += 13, row++)
    for (let c = 0; c < cols; c++)
      if (chance(rng, 0.78))
        marks.push(<rect key={`${row}-${c}`} x={f1(x + 6 + colStep * c)} y={f1(y)} width={6} height={5} fill={glow} opacity={op} />);
  return <>{marks}</>;
}

function roof(kind: string, x: number, topY: number, w: number, near: string, glow: string, accent: string): React.ReactNode {
  const cx = x + w / 2;
  if (kind === "antenna")
    return (
      <Fragment>
        <rect x={f1(cx - 1)} y={f1(topY - 26)} width={2} height={26} fill={near} />
        <circle cx={f1(cx)} cy={f1(topY - 26)} r={2.4} fill={glow} />
      </Fragment>
    );
  if (kind === "water-tank")
    return (
      <Fragment>
        <rect x={f1(cx - 9)} y={f1(topY - 14)} width={18} height={10} rx={2} fill={near} />
        <rect x={f1(cx - 11)} y={f1(topY - 4)} width={22} height={4} fill={near} />
      </Fragment>
    );
  if (kind === "billboard")
    return (
      <Fragment>
        <rect x={f1(cx - 1)} y={f1(topY - 18)} width={2} height={18} fill={near} />
        <rect x={f1(cx - 16)} y={f1(topY - 30)} width={32} height={16} rx={1.5} fill={accent} opacity={0.85} />
      </Fragment>
    );
  return null; // flat
}

function towerBody(form: string, x: number, h: number, w: number, fill: string): { node: React.ReactNode; topY: number } {
  const base = H;
  const topY = base - h;
  if (form === "slab")
    return { node: <rect x={f1(x)} y={f1(topY)} width={f1(w)} height={f1(h)} fill={fill} />, topY };
  if (form === "stepped") {
    const setback = w * 0.6;
    return {
      node: (
        <Fragment>
          <rect x={f1(x)} y={f1(topY + h * 0.35)} width={f1(w)} height={f1(h * 0.65)} fill={fill} />
          <rect x={f1(x + (w - setback) / 2)} y={f1(topY)} width={f1(setback)} height={f1(h * 0.4)} fill={fill} />
        </Fragment>
      ),
      topY,
    };
  }
  if (form === "spire") {
    const tip = w * 0.2;
    return {
      node: (
        <path
          d={`M${f1(x)} ${f1(base)} L${f1(x)} ${f1(topY + h * 0.25)} L${f1(x + (w - tip) / 2)} ${f1(topY)} L${f1(x + (w + tip) / 2)} ${f1(topY)} L${f1(x + w)} ${f1(topY + h * 0.25)} L${f1(x + w)} ${f1(base)} Z`}
          fill={fill}
        />
      ),
      topY,
    };
  }
  // block (default)
  return { node: <rect x={f1(x)} y={f1(topY)} width={f1(w)} height={f1(h)} fill={fill} />, topY };
}

function foreground(p: SettingRenderProps): React.ReactNode {
  const { rng, palette, theme, sky, resolved, ground, pid } = p;
  const light = theme === "light";
  const haze = horizonColour(palette, theme, sky.time, sky.weather);
  const night = sky.time === "night";

  // ground plane gradient (horizon → bottom of frame)
  const gTop = light ? mix(palette.far, haze, 0.2) : mix(palette.mid, haze, 0.25);
  const gBot = light ? palette.far : palette.bg;
  const groundId = `${pid}citygr`;

  // which rooftop details this scene allows
  const roofPool = ["flat", "antenna", "water-tank", "billboard"].filter(
    (r) => r === "flat" || resolved.active.includes(r),
  );
  const accent = palette.accents[0];

  // long shadow cast away from the light; none at night
  const shadowL = night ? 0 : sky.time === "midday" ? 40 : 200 + rng() * 120;
  const shadowOp = light ? 0.18 : 0.5;
  const castShadow = (x: number, w: number): React.ReactNode => {
    if (!shadowL) return null;
    const d = x + w / 2 > sky.sunX ? 1 : -1;
    const drop = Math.min(110, shadowL * 0.3);
    const a = d > 0 ? x : x + w;
    const c = d > 0 ? x + w : x;
    return (
      <polygon
        points={`${f1(a)},${H} ${f1(c)},${H} ${f1(c + d * shadowL)},${f1(H + drop)} ${f1(a + d * shadowL * 0.85)},${f1(H + drop)}`}
        fill="#000"
        opacity={shadowOp}
      />
    );
  };
  const litX = (x: number, w: number) => (x + w / 2 < sky.sunX ? x + w - 4 : x);

  const towers: React.ReactNode[] = [];
  const n = resolved.active.includes("tower") ? Number(ground.towers ?? 6) : 0;
  for (let i = 0; i < n; i++) {
    const w = 40 + rng() * 50;
    const h = 110 + rng() * 220;
    const x = rng() * 760;
    const form = pick(rng, ["block", "stepped", "slab", "spire"]);
    const winPattern = pick(rng, ["grid", "bands", "scattered", "dark"]);
    const roofKind = pick(rng, roofPool);
    const { node, topY } = towerBody(form, x, h, w, palette.mid);
    towers.push(
      <Fragment key={i}>
        {castShadow(x, w)}
        {node}
        {!night && <rect x={f1(litX(x, w))} y={f1(topY)} width={4} height={f1(H - topY)} fill={palette.glow} opacity={0.85} />}
        {windows(winPattern, x, topY, w, h, palette.glow, night, rng)}
        {roof(roofKind, x, topY, w, palette.near, palette.glow, accent)}
      </Fragment>,
    );
  }

  return (
    <>
      <defs>
        <linearGradient id={groundId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={gTop} />
          <stop offset="1" stopColor={gBot} />
        </linearGradient>
      </defs>
      <rect y={H} width={FRAME.w} height={FRAME.h - H} fill={`url(#${groundId})`} />
      {/* the street itself — a touch of texture toward the light */}
      {!night && (
        <line x1={0} y1={H + 1} x2={FRAME.w} y2={H + 1} stroke={palette.glow} strokeOpacity={light ? 0.1 : 0.18} />
      )}
      {towers}
    </>
  );
}

export const city: Setting = {
  key: "city",
  label: "City",
  elements: {
    skyline: { label: "Far skyline" },
    tower: { label: "Near towers" },
    antenna: { label: "Rooftop antenna" },
    "water-tank": { label: "Rooftop water tank" },
    billboard: { label: "Rooftop billboard" },
  },
  resolveForeground: (rng) => ({ towers: int(rng, 5, 8) }),
  renderBackdrop: (p) => (p.resolved.active.includes("skyline") ? skyline(p) : null),
  renderForeground: (p) => foreground(p),
};
