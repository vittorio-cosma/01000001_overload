/**
 * SCENE PLATES — the lunar setting.
 *
 * The grey basalt plains of the Fermi region: a flat regolith floor, scattered
 * impact craters with a sunlit rim, a few long rilles, and a low jagged ridge on
 * the horizon. The sky above is the sky layer's business (dark, starfield, with
 * Earth hanging); this setting owns the ground. With no air there is no haze
 * recession to speak of and shadows are hard — cast straight from the sun.
 *
 * Backdrop draws the far ridge (and any distant hangars) behind Life; foreground
 * draws the regolith, craters and rilles in front of Life and behind the subject
 * (the brainfarm complex). Colours are palette roles; every id uses `pid`.
 */

import { FRAME, type Setting, type SettingRenderProps } from "@/lib/scenes/types";
import { mix, horizonColour } from "@/lib/scenes/palette";
import { f1 } from "@/lib/scenes/rng";

const H = FRAME.horizon;

/* ------------------------------------------------------------ far ridge */

function ridge(p: SettingRenderProps): React.ReactNode {
  const { rng, palette, theme, sky, resolved } = p;
  if (!resolved.active.includes("ridge")) return null;
  const haze = horizonColour(palette, theme, sky.time, sky.weather);
  const col = mix(palette.far, haze, 0.45);
  const nodes: React.ReactNode[] = [];

  // a low jagged ridge sitting on the horizon
  const pts: string[] = [`-10,${H}`];
  let x = -10;
  while (x < 810) {
    x += 26 + rng() * 66;
    const y = H - (5 + rng() * 32);
    pts.push(`${f1(x)},${f1(y)}`);
  }
  pts.push(`810,${H}`);
  nodes.push(<polygon key="ridge" points={pts.join(" ")} fill={col} opacity={0.7} />);

  // distant hangar cubes squatting on the far plain
  if (resolved.active.includes("far-hangars")) {
    const n = 3 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) {
      const w = 10 + rng() * 16;
      const bx = 80 + rng() * 620;
      nodes.push(
        <rect key={`h${i}`} x={f1(bx)} y={f1(H - w * 0.8)} width={f1(w)} height={f1(w * 0.8)} fill={mix(palette.near, haze, 0.4)} />,
      );
    }
  }
  return <>{nodes}</>;
}

/* --------------------------------------------------------- regolith floor */

function surface(p: SettingRenderProps): React.ReactNode {
  const { rng, palette, theme, sky, ground, resolved, pid } = p;
  const light = theme === "light";
  const haze = horizonColour(palette, theme, sky.time, sky.weather);
  const gradId = `${pid}lunground`;
  const gTop = mix(palette.mid, haze, 0.3);
  const gBot = light ? palette.mid : mix(palette.near, palette.mid, 0.5);
  const floorDark = mix(palette.near, gBot, 0.4);
  const rimLit = mix(palette.glow, gBot, 0.45);

  // hard rilles scored across the plain
  const rilles: React.ReactNode[] = [];
  if (resolved.active.includes("rilles")) {
    const n = Number(ground.rilles ?? 3);
    for (let i = 0; i < n; i++) {
      const y0 = H + 20 + rng() * (FRAME.h - H - 30);
      const x0 = rng() * 260;
      const d1 = f1((rng() - 0.5) * 34);
      const d2 = f1((rng() - 0.5) * 22);
      rilles.push(
        <path key={i} d={`M${f1(x0)} ${f1(y0)} q 200 ${d1} 540 ${d2}`} stroke={floorDark} strokeWidth={2} fill="none" opacity={0.6} />,
      );
    }
  }

  // craters: a dark elliptical floor with a sunlit rim offset toward the sun
  const craters: React.ReactNode[] = [];
  if (resolved.active.includes("craters")) {
    const n = Number(ground.craters ?? 8);
    for (let i = 0; i < n; i++) {
      const cx = rng() * 800;
      const cy = H + 14 + rng() * (FRAME.h - H - 24);
      const rr = 6 + rng() * 22;
      const ry = rr * 0.42;
      const dir = cx > sky.sunX ? 1 : -1; // rim lit on the side facing the sun
      craters.push(
        <g key={i}>
          <ellipse cx={f1(cx)} cy={f1(cy)} rx={f1(rr)} ry={f1(ry)} fill={floorDark} />
          <ellipse
            cx={f1(cx + dir * 1.6)}
            cy={f1(cy - 1.6)}
            rx={f1(rr - 1)}
            ry={f1(ry - 1)}
            fill="none"
            stroke={rimLit}
            strokeWidth={1.3}
            opacity={0.6}
          />
        </g>,
      );
    }
  }

  return (
    <>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={gTop} />
          <stop offset="1" stopColor={gBot} />
        </linearGradient>
      </defs>
      <rect y={H} width={FRAME.w} height={FRAME.h - H} fill={`url(#${gradId})`} />
      {rilles}
      {craters}
    </>
  );
}

export const lunar: Setting = {
  key: "lunar",
  label: "Lunar",
  elements: {
    ridge: { label: "Far ridge" },
    "far-hangars": { label: "Distant hangars" },
    craters: { label: "Surface craters" },
    rilles: { label: "Ground rilles" },
  },
  resolveForeground: (rng) => ({
    craters: 6 + Math.floor(rng() * 7),
    rilles: 2 + Math.floor(rng() * 3),
  }),
  renderBackdrop: (p) => ridge(p),
  renderForeground: (p) => surface(p),
};
