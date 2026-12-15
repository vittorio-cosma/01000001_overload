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
      {arAds(p)}
    </>
  );
}

/* ------------------------------------------------------ AR advertising */

/**
 * The five adverts that actually run in this world, each grounded in Chapter 1's
 * own ad-feed so the content matches the scene rather than floating empty:
 *   0 — Naiad beta ("Naiads: Echoes of the Abyss"): head, pointed ears, curls.
 *   1 — flat-rate insurance ("it's just a few thoughts away"): a shield.
 *   2 — bandwidth + storage ("fastest bandwidth and unlimited storage"): signal bars.
 *   3 — the thuggish-ant mascot that haunts his quests: an ant.
 *   4 — Kano Draws, his samurai RPG world: a kabuto helm.
 */
const AD_CREATIVES = 5;

/** The icon for one creative, centred at (cx,cy) and sized to s. Stroke-based so
 *  it scales cleanly from a giant billboard down to a small floating card. */
function adIcon(idx: number, cx: number, cy: number, s: number, col: string): React.ReactNode {
  const w = (n: number) => f1(cx + n * s);
  const h = (n: number) => f1(cy + n * s);
  const sw = f1(Math.max(1.1, s * 0.08));
  switch (idx) {
    case 0: // Naiad — portrait: head, pointed ears, curls
      return (
        <g stroke={col} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx={w(0)} cy={h(-0.04)} r={f1(s * 0.33)} />
          <path d={`M${w(-0.28)} ${h(-0.26)} L${w(-0.46)} ${h(-0.52)} L${w(-0.1)} ${h(-0.34)}`} />
          <path d={`M${w(0.28)} ${h(-0.26)} L${w(0.46)} ${h(-0.52)} L${w(0.1)} ${h(-0.34)}`} />
          <path d={`M${w(-0.33)} ${h(0.1)} Q${w(-0.52)} ${h(0.42)} ${w(-0.26)} ${h(0.52)}`} />
          <path d={`M${w(0.33)} ${h(0.1)} Q${w(0.52)} ${h(0.42)} ${w(0.26)} ${h(0.52)}`} />
          <circle cx={w(-0.12)} cy={h(-0.02)} r={f1(sw)} fill={col} stroke="none" />
          <circle cx={w(0.12)} cy={h(-0.02)} r={f1(sw)} fill={col} stroke="none" />
        </g>
      );
    case 1: // shield — flat-rate insurance
      return (
        <g stroke={col} strokeWidth={sw} fill="none" strokeLinejoin="round" strokeLinecap="round">
          <path d={`M${w(0)} ${h(-0.5)} L${w(0.4)} ${h(-0.32)} L${w(0.4)} ${h(0.08)} Q${w(0.4)} ${h(0.42)} ${w(0)} ${h(0.52)} Q${w(-0.4)} ${h(0.42)} ${w(-0.4)} ${h(0.08)} L${w(-0.4)} ${h(-0.32)} Z`} />
          <path d={`M${w(-0.2)} ${h(0)} L${w(-0.05)} ${h(0.18)} L${w(0.24)} ${h(-0.22)}`} />
        </g>
      );
    case 2: // signal bars — bandwidth + storage
      return (
        <g fill={col}>
          {[0, 1, 2, 3].map((i) => {
            const bw = s * 0.15;
            const bh = s * (0.22 + i * 0.22);
            return <rect key={i} x={w(-0.46 + i * 0.26)} y={h(0.5 - (0.22 + i * 0.22))} width={f1(bw)} height={f1(bh)} rx={f1(bw * 0.3)} />;
          })}
        </g>
      );
    case 3: // ant — the thuggish quest mascot
      return (
        <g stroke={col} strokeWidth={sw} fill={col} strokeLinecap="round">
          <ellipse cx={w(-0.3)} cy={h(0.02)} rx={f1(s * 0.13)} ry={f1(s * 0.1)} />
          <ellipse cx={w(-0.02)} cy={h(0.02)} rx={f1(s * 0.1)} ry={f1(s * 0.09)} />
          <ellipse cx={w(0.3)} cy={h(0.02)} rx={f1(s * 0.17)} ry={f1(s * 0.13)} />
          <g fill="none" stroke={col}>
            <path d={`M${w(-0.04)} ${h(0.06)} L${w(-0.22)} ${h(0.34)}`} />
            <path d={`M${w(0)} ${h(0.08)} L${w(0.04)} ${h(0.36)}`} />
            <path d={`M${w(-0.08)} ${h(0.02)} L${w(-0.22)} ${h(-0.26)}`} />
            <path d={`M${w(0.44)} ${h(-0.12)} L${w(0.58)} ${h(-0.36)}`} />
            <path d={`M${w(0.46)} ${h(-0.08)} L${w(0.64)} ${h(-0.18)}`} />
          </g>
        </g>
      );
    default: // kabuto — Kano Draws samurai world
      return (
        <g stroke={col} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${w(-0.4)} ${h(0.2)} Q${w(-0.42)} ${h(-0.4)} ${w(0)} ${h(-0.42)} Q${w(0.42)} ${h(-0.4)} ${w(0.4)} ${h(0.2)} Z`} />
          <path d={`M${w(-0.52)} ${h(-0.24)} Q${w(0)} ${h(-0.64)} ${w(0.52)} ${h(-0.24)}`} />
          <path d={`M${w(-0.16)} ${h(0.2)} L${w(-0.1)} ${h(0.44)} L${w(0.1)} ${h(0.44)} L${w(0.16)} ${h(0.2)}`} />
        </g>
      );
  }
}

/** One floating advert: a holographic card with an icon, a wordmark and a CTA.
 *  Proportional, so the same function draws a giant billboard or a small card. */
function advert(key: string, x: number, y: number, w: number, h: number, idx: number, glitch: boolean, rng: Rng, glow: string, soft: string, cta: string): React.ReactNode {
  const rx = f1(Math.min(8, w * 0.03));
  const iconS = Math.min(w * 0.3, h * 0.66);
  const iconCx = x + Math.max(5, w * 0.06) + iconS * 0.5;
  const iconCy = y + h * 0.42;
  const tx = x + w * 0.44;
  const barH = Math.max(2.4, h * 0.075);
  const nodes: React.ReactNode[] = [
    <rect key="bg" x={f1(x)} y={f1(y)} width={f1(w)} height={f1(h)} rx={rx} fill={glow} opacity={0.1} />,
    <rect key="fr" x={f1(x)} y={f1(y)} width={f1(w)} height={f1(h)} rx={rx} fill="none" stroke={glow} strokeWidth={f1(Math.max(1, w * 0.004))} opacity={0.8} />,
    <Fragment key="icon">{adIcon(idx, iconCx, iconCy, iconS, glow)}</Fragment>,
    <rect key="h1" x={f1(tx)} y={f1(y + h * 0.3)} width={f1(w * 0.46)} height={f1(barH)} rx={f1(barH * 0.4)} fill={glow} opacity={0.9} />,
    <rect key="h2" x={f1(tx)} y={f1(y + h * 0.3 + barH * 1.9)} width={f1(w * 0.32)} height={f1(barH * 0.8)} rx={f1(barH * 0.3)} fill={soft} opacity={0.75} />,
    <rect key="cta" x={f1(tx)} y={f1(y + h * 0.62)} width={f1(w * 0.34)} height={f1(h * 0.2)} rx={f1(h * 0.1)} fill={cta} opacity={0.92} />,
  ];
  // a play/subscribe arrow inside the CTA, once the pill is big enough to carry it
  if (w * 0.34 > 26) {
    const ay = y + h * 0.72;
    const ax = tx + w * 0.085;
    const a = Math.min(w * 0.03, h * 0.06);
    nodes.push(<path key="arrow" d={`M${f1(ax)} ${f1(ay - a)} L${f1(ax + a * 1.3)} ${f1(ay)} L${f1(ax)} ${f1(ay + a)} Z`} fill={glow} opacity={0.95} />);
  }
  if (glitch) {
    nodes.push(<rect key="gs" x={f1(x + 2)} y={f1(y - 1)} width={f1(w)} height={f1(h)} rx={rx} fill="none" stroke={cta} strokeWidth={1} opacity={0.5} />);
    nodes.push(<rect key="gt" x={f1(x)} y={f1(y + h * (0.3 + rng() * 0.4))} width={f1(w)} height={f1(Math.max(2, h * 0.045))} fill={cta} opacity={0.55} />);
  }
  return <Fragment key={key}>{nodes}</Fragment>;
}

/** Projected holographic adverts floating over the city. This world's ads reach
 *  the eye directly, so they hang in the air rather than on rooftop hoardings.
 *  The `ads` trait picks the treatment; colours are palette roles, no ids. */
function arAds(p: SettingRenderProps): React.ReactNode {
  const mode = String(p.resolved.traits.ads ?? "off");
  if (mode === "off") return null;
  const { rng, palette } = p;
  const glow = palette.glow;
  const soft = palette.subjectDetail;
  const cta = palette.accents[0] ?? glow;
  const creative = () => Math.floor(rng() * AD_CREATIVES);

  const nodes: React.ReactNode[] = [];
  if (mode === "hero") {
    nodes.push(advert("hero", 316 + (rng() - 0.5) * 60, 46 + rng() * 22, 176, 108, creative(), false, rng, glow, soft, cta));
  } else if (mode === "wall") {
    // one giant billboard dominating the frame — roughly 90% of the plate
    nodes.push(advert("wall", 40, 30, FRAME.w - 80, FRAME.h - 72, creative(), false, rng, glow, soft, cta));
  } else {
    const count = mode === "glitch" ? 3 : 2;
    for (let i = 0; i < count; i++) {
      const w = 100 + rng() * 44;
      const h = 62 + rng() * 22;
      nodes.push(advert(`s${i}`, 36 + rng() * (FRAME.w - 120 - w), 26 + rng() * 118, w, h, creative(), mode === "glitch", rng, glow, soft, cta));
    }
  }
  return <>{nodes}</>;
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
  traits: {
    ads: ["off", "sparse", "wall", "hero", "glitch"],
  },
  resolveForeground: (rng) => ({ towers: int(rng, 5, 8) }),
  renderBackdrop: (p) => (p.resolved.active.includes("skyline") ? skyline(p) : null),
  renderForeground: (p) => foreground(p),
};
