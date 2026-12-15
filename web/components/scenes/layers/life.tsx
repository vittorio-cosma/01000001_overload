/**
 * SCENE PLATES — the Life layer.
 *
 * Birds, drones, satellite trails or an airship — or nothing. Life is allowed
 * in the sky area only; it never sits over the subject's beam, so its band is
 * clamped above the car. Kind is set by the spec (or false for none); count,
 * position and motion are features. Drawn between the backdrop and foreground.
 */

import { type PaletteRoles, type ResolvedLife, type Theme } from "@/lib/scenes/types";
import { f1, type Rng } from "@/lib/scenes/rng";

export type LifeProps = {
  resolved: ResolvedLife;
  rng: Rng;
  pid: string;
  palette: PaletteRoles;
  theme: Theme;
};

const BAND_MAX = 185; // keep all life above the subject beam (car top ≈ 214)

export function renderLife(p: LifeProps, motion: boolean): React.ReactNode {
  const { resolved, rng, palette, theme } = p;
  const kind = resolved.kind;
  if (kind === "none") return null;
  const col = palette.near;
  const accent = palette.accents[0];

  if (kind === "birds") {
    const n = 5 + Math.floor(rng() * 8);
    const cx = 100 + rng() * 600;
    const cy = 50 + rng() * 90;
    const marks: React.ReactNode[] = [];
    for (let i = 0; i < n; i++) {
      const x = cx + (rng() - 0.5) * 180;
      const y = Math.min(BAND_MAX, cy + (rng() - 0.5) * 70);
      const z = 4 + rng() * 6;
      marks.push(
        <path
          key={i}
          d={`M${f1(x - z)} ${f1(y - z * 0.4)} Q${f1(x - z * 0.4)} ${f1(y - z * 0.6)} ${f1(x)} ${f1(y)} Q${f1(x + z * 0.4)} ${f1(y - z * 0.6)} ${f1(x + z)} ${f1(y - z * 0.4)}`}
          stroke={col}
          strokeWidth={1.8}
          fill="none"
        />,
      );
    }
    return <>{marks}</>;
  }

  if (kind === "drones") {
    const n = 3 + Math.floor(rng() * 4);
    const marks: React.ReactNode[] = [];
    for (let i = 0; i < n; i++) {
      const x = 50 + rng() * 700;
      const y = Math.min(BAND_MAX, 50 + rng() * 140);
      marks.push(
        <g key={i}>
          <rect x={f1(x - 9)} y={f1(y)} width={18} height={5} rx={2} fill={col} />
          <line x1={f1(x - 13)} x2={f1(x + 13)} y1={f1(y - 2)} y2={f1(y - 2)} stroke={col} strokeWidth={2} />
          <circle cx={f1(x)} cy={f1(y + 8)} r={2.2} fill={accent}>
            {motion && <animate attributeName="opacity" values="1;.1;1" dur={`${f1(0.8 + rng())}s`} repeatCount="indefinite" />}
          </circle>
        </g>,
      );
    }
    return <>{marks}</>;
  }

  if (kind === "satellites") {
    const n = 2 + Math.floor(rng() * 3);
    const col2 = theme === "light" ? palette.near : "#ffffff";
    const marks: React.ReactNode[] = [];
    for (let i = 0; i < n; i++) {
      const y = Math.min(BAND_MAX, 40 + rng() * 120);
      const x = rng() * 600;
      marks.push(
        <line
          key={i}
          x1={f1(x)}
          y1={f1(y)}
          x2={f1(x + 120 + rng() * 120)}
          y2={f1(y - 30 + rng() * 20)}
          stroke={col2}
          strokeOpacity={0.5}
          strokeDasharray="1 6"
          strokeWidth={2}
        />,
      );
    }
    return <>{marks}</>;
  }

  // airship
  const x = 120 + rng() * 560;
  const y = Math.min(BAND_MAX, 60 + rng() * 80);
  const w = 70 + rng() * 50;
  return (
    <g>
      {motion && <animateTransform attributeName="transform" type="translate" values="0 0;24 -4;0 0" dur="14s" repeatCount="indefinite" />}
      <ellipse cx={f1(x)} cy={f1(y)} rx={f1(w / 2)} ry={f1(w / 6.5)} fill={col} />
      <rect x={f1(x - 10)} y={f1(y + w / 6.5)} width={20} height={7} fill={col} />
      <polygon points={`${f1(x - w / 2 + 4)},${f1(y)} ${f1(x - w / 2 - 10)},${f1(y - 12)} ${f1(x - w / 2 - 10)},${f1(y + 12)}`} fill={col} />
    </g>
  );
}
