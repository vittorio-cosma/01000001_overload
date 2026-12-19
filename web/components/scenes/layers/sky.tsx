/**
 * SCENE PLATES — the sky layer.
 *
 * Gradient structure and horizon are fixed; time, weather and the celestial
 * body are set by the scene spec when canon gives them, else drawn from the
 * seed. Stars, clouds, precipitation and the exact sun position within the
 * time's band are features. Drawn first, behind everything.
 */

import { FRAME, type PaletteRoles, type ResolvedSky, type Theme } from "@/lib/scenes/types";
import { skyStops, mix } from "@/lib/scenes/palette";
import { f1, type Rng } from "@/lib/scenes/rng";

const H = FRAME.horizon;

export type SkyProps = { resolved: ResolvedSky; rng: Rng; pid: string; palette: PaletteRoles; theme: Theme };

function clouds(rng: Rng, palette: PaletteRoles, heavy: boolean): React.ReactNode {
  const n = heavy ? 5 + Math.floor(rng() * 3) : 2 + Math.floor(rng() * 2);
  const col = mix(palette.far, palette.bg, 0.3);
  const puffs: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const cx = 60 + rng() * 680;
    const cy = (heavy ? 40 : 60) + rng() * (heavy ? 120 : 90);
    const w = 70 + rng() * 90;
    const lobes = 3 + Math.floor(rng() * 3);
    const lobe: React.ReactNode[] = [];
    for (let k = 0; k < lobes; k++)
      lobe.push(
        <ellipse
          key={k}
          cx={f1(cx - w / 2 + (w / (lobes - 1)) * k)}
          cy={f1(cy + (rng() - 0.5) * 8)}
          rx={f1(w / lobes + 6)}
          ry={f1(10 + rng() * 8)}
          fill={col}
          opacity={heavy ? 0.9 : 0.55}
        />,
      );
    puffs.push(
      <g key={i} opacity={heavy ? 0.85 : 0.7}>
        {lobe}
      </g>,
    );
  }
  return <>{puffs}</>;
}

function precipitation(rng: Rng, palette: PaletteRoles, theme: Theme, kind: "rain" | "snow", motion: boolean): React.ReactNode {
  const col = theme === "light" ? palette.near : "#ffffff";
  const marks: React.ReactNode[] = [];
  if (kind === "rain") {
    for (let i = 0; i < 90; i++) {
      const x = rng() * 820;
      const y = rng() * H;
      marks.push(<line key={i} x1={f1(x)} y1={f1(y)} x2={f1(x - 4)} y2={f1(y + 11)} stroke={col} strokeOpacity={0.35} strokeWidth={1} />);
    }
    return <>{marks}</>;
  }
  for (let i = 0; i < 80; i++) {
    const x = rng() * 800;
    const y = rng() * H;
    const r = 0.8 + rng() * 1.2;
    marks.push(
      <circle key={i} cx={f1(x)} cy={f1(y)} r={f1(r)} fill={col} opacity={0.5 + rng() * 0.3}>
        {motion && (
          <animate attributeName="cy" values={`${f1(y)};${f1(y + 18)}`} dur={`${f1(5 + rng() * 5)}s`} repeatCount="indefinite" />
        )}
      </circle>,
    );
  }
  return <>{marks}</>;
}

export function renderSky(p: SkyProps, motion: boolean): React.ReactNode {
  const { resolved, rng, pid, palette, theme } = p;
  const { time, weather, celestial, sunX, sunY } = resolved;
  const stops = skyStops(palette, theme, time, weather);
  const skyId = `${pid}sky`;
  const moonId = `${pid}moon`;

  const starField: React.ReactNode[] = [];
  if (time === "night" || time === "dusk") {
    const n = time === "night" ? 130 : 40;
    const starCol = theme === "light" ? palette.near : "#ffffff";
    for (let i = 0; i < n; i++)
      starField.push(
        <circle key={i} cx={f1(rng() * 800)} cy={f1(rng() * 300)} r={f1(0.4 + rng() * 1.1)} fill={starCol} opacity={f1(0.2 + rng() * 0.6)} />,
      );
  }

  const lc = mix(palette.glow, "#ffffff", 0.6);
  const mc = mix(palette.subject, palette.glow, 0.2);
  const hidden = weather === "overcast" || weather === "rain" || weather === "snow";

  let body: React.ReactNode = null;
  if (!hidden) {
    if (celestial === "sun")
      body = (
        <g>
          <circle cx={f1(sunX)} cy={f1(sunY)} r={95} fill={palette.glow} opacity={0.14} />
          <circle cx={f1(sunX)} cy={f1(sunY)} r={44} fill={lc} />
        </g>
      );
    else if (celestial === "moon")
      body = (
        <g transform={`translate(${f1(sunX)} ${f1(sunY)})`}>
          <circle r={30} fill={mc} mask={`url(#${moonId})`} />
        </g>
      );
    else if (celestial === "twin-moons")
      body = (
        <g>
          <g transform={`translate(${f1(sunX)} ${f1(sunY)})`}>
            <circle r={30} fill={mc} mask={`url(#${moonId})`} />
          </g>
          <circle cx={f1(sunX + 55 + rng() * 40)} cy={f1(sunY - 30 - rng() * 30)} r={11} fill={mc} opacity={0.85} />
        </g>
      );
    else if (celestial === "ringed-planet") {
      const a = -10 - rng() * 25;
      body = (
        <g transform={`translate(${f1(sunX)} ${f1(sunY)}) rotate(${f1(a)})`}>
          <circle r={34} fill={mix(palette.far, palette.glow, 0.35)} />
          <ellipse rx={64} ry={13} fill="none" stroke={lc} strokeWidth={4} opacity={0.8} />
        </g>
      );
    } else {
      // earth — the blue marble hanging in a lunar sky: ocean disc, a couple of
      // landmasses, a bright sunlit limb and a shadow terminator on one side.
      const er = 36;
      const landId = `${pid}eland`;
      const spin = f1(-18 + rng() * 36);
      body = (
        <g transform={`translate(${f1(sunX)} ${f1(sunY)})`}>
          <circle r={er + 7} fill={palette.day} opacity={0.14} />
          <clipPath id={landId}>
            <circle r={er} />
          </clipPath>
          <circle r={er} fill={palette.day} />
          <g clipPath={`url(#${landId})`} transform={`rotate(${spin})`}>
            <path d="M-26 -14 Q-10 -22 2 -10 Q8 2 -6 8 Q-20 6 -24 -2 Z" fill={mix(palette.far, palette.mid, 0.5)} opacity={0.85} />
            <path d="M10 6 Q22 2 26 14 Q20 24 8 20 Q4 12 10 6 Z" fill={mix(palette.far, palette.mid, 0.5)} opacity={0.85} />
          </g>
          <circle r={er} fill={palette.bg} opacity={0.42} mask={`url(#${moonId})`} />
          <circle r={er} fill="none" stroke={lc} strokeWidth={2} opacity={0.55} />
        </g>
      );
    }
  }

  return (
    <>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={stops[0]} />
          <stop offset="0.62" stopColor={stops[1]} />
          <stop offset="1" stopColor={stops[2]} />
        </linearGradient>
        <mask id={moonId}>
          <rect x="-60" y="-60" width="120" height="120" fill="#fff" />
          <circle cx="13" cy="-7" r="27" fill="#000" />
        </mask>
      </defs>
      <rect width={FRAME.w} height={H} fill={`url(#${skyId})`} />
      {starField}
      {body}
      {(weather === "cloudy" || weather === "overcast") && clouds(rng, palette, weather === "overcast")}
      {(weather === "rain" || weather === "snow") && precipitation(rng, palette, theme, weather, motion)}
    </>
  );
}
