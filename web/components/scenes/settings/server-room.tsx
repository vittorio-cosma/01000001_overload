/**
 * SCENE PLATES - the server-room setting (interior).
 *
 * The room the chapter's bet is settled in: a plain box that doubles as a
 * Faraday cage, so a wire MESH lines every wall (always drawn), and a fixed
 * touch-screen TERMINAL sits on the wall (always drawn), its panel scrolling a
 * little of the binary it holds. Server RACKS stand on the floor with blinking
 * status LEDs, and CABLE RUNS sweep between them; a scene may exclude either.
 *
 * Being interior, the plate draws no sky: the room-light layer fills the sky
 * slot, set by this setting's own `light` and `darkness` traits. The backdrop
 * (mesh + terminal) deliberately does NOT repaint the frame, so that wash shows
 * through as the wall surface. Colours are palette roles; ids use `pid`.
 */

import { Fragment } from "react";
import { FRAME, type Setting, type SettingRenderProps } from "@/lib/scenes/types";
import { mix } from "@/lib/scenes/palette";
import { pick, int, chance, between, f1 } from "@/lib/scenes/rng";

const H = FRAME.horizon;
const FLOOR_Y = 452; // where the racks stand, a touch below the wall/floor seam

/** How much a darkness level mutes the room's own detail (0 = none, 1 = most). */
const MUTE: Record<string, number> = { low: 0, mid: 0.18, high: 0.4 };
function muteOf(p: SettingRenderProps): number {
  return MUTE[String(p.resolved.traits.darkness ?? "mid")] ?? MUTE.mid;
}

/* --------------------------------------------------- mesh walls (always) */

function meshWalls(p: SettingRenderProps): React.ReactNode {
  const { palette } = p;
  const wire = mix(palette.near, palette.glow, 0.18);
  const op = f1(0.26 - 0.1 * muteOf(p));
  const step = 32;
  const lines: React.ReactNode[] = [];
  // the back wall: a square wire mesh, the cage proper
  for (let x = 0; x <= FRAME.w; x += step)
    lines.push(<line key={`v${x}`} x1={f1(x)} y1={0} x2={f1(x)} y2={H} stroke={wire} strokeWidth={1} opacity={op} />);
  for (let y = 0; y <= H; y += step)
    lines.push(<line key={`h${y}`} x1={0} y1={f1(y)} x2={FRAME.w} y2={f1(y)} stroke={wire} strokeWidth={1} opacity={op} />);
  // the floor mesh, raked toward the seam so the box reads as enclosed on all sides
  for (let x = 0; x <= FRAME.w; x += step * 2) {
    const fx = FRAME.w / 2 + (x - FRAME.w / 2) * 1.6;
    lines.push(<line key={`f${x}`} x1={f1(x)} y1={H} x2={f1(fx)} y2={FRAME.h} stroke={wire} strokeWidth={1} opacity={f1(op * 0.7)} />);
  }
  for (let y = H; y <= FRAME.h; y += step) lines.push(<line key={`fh${y}`} x1={0} y1={f1(y)} x2={FRAME.w} y2={f1(y)} stroke={wire} strokeWidth={1} opacity={f1(op * 0.7)} />);
  // a brighter cage frame boxing the room in
  lines.push(<rect key="frame" x={6} y={6} width={FRAME.w - 12} height={FRAME.h - 12} fill="none" stroke={wire} strokeWidth={2} opacity={f1(op + 0.12)} />);
  return <>{lines}</>;
}

/* ------------------------------------------------ wall terminal (always) */

function wallScreen(p: SettingRenderProps): React.ReactNode {
  const { rng, palette, pid } = p;
  const mute = muteOf(p);
  const x = 92;
  const y = 150;
  const w = 128;
  const h = 86;
  const glow = palette.glow;
  const ink = palette.near;
  const scrId = `${pid}wscr`;
  // a few rows of the binary it holds, as texture - seeded 0s and 1s in glow
  const rows: React.ReactNode[] = [];
  const cols = 13;
  for (let r = 0; r < 4; r++) {
    let s = "";
    for (let c = 0; c < cols; c++) s += rng() < 0.5 ? "0" : "1";
    rows.push(
      <text key={r} x={f1(x + 8)} y={f1(y + 20 + r * 16)} fill={glow} opacity={f1(0.6 - mute * 0.3)} fontFamily="JetBrains Mono, monospace" fontSize={11} letterSpacing={1.5}>
        {s}
      </text>,
    );
  }
  return (
    <g>
      <defs>
        <linearGradient id={scrId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(glow, ink, 0.55)} />
          <stop offset="1" stopColor={mix(ink, glow, 0.12)} />
        </linearGradient>
      </defs>
      {/* glow halo, bezel, then the lit panel */}
      <rect x={f1(x - 10)} y={f1(y - 10)} width={f1(w + 20)} height={f1(h + 20)} rx={10} fill={glow} opacity={f1(0.12 - mute * 0.05)} />
      <rect x={f1(x - 4)} y={f1(y - 4)} width={f1(w + 8)} height={f1(h + 8)} rx={6} fill={ink} />
      <rect x={f1(x)} y={f1(y)} width={w} height={h} rx={3} fill={`url(#${scrId})`} />
      {rows}
    </g>
  );
}

/* --------------------------------------------------- racks (optional) */

function racks(p: SettingRenderProps): React.ReactNode {
  const { rng, palette, resolved, ground, motion } = p;
  if (!resolved.active.includes("rack")) return null;
  const n = Number(ground.racks ?? 4);
  const mute = muteOf(p);
  const body = mix(palette.near, palette.bg, 0.22);
  const edge = mix(palette.near, palette.glow, 0.12);
  const leds = palette.accents;
  // cabinets drawn first (behind), their lamps collected to draw over the lot
  const bodies: React.ReactNode[] = [];
  const lamps: React.ReactNode[] = [];
  const slot = FRAME.w / n;
  for (let i = 0; i < n; i++) {
    const w = f1(54 + rng() * 26);
    const h = f1(150 + rng() * 74);
    const x = f1(slot * i + (slot - w) / 2 + between(rng, -8, 8));
    const topY = f1(FLOOR_Y - h);
    bodies.push(
      <Fragment key={`r${i}`}>
        <rect x={x} y={topY} width={w} height={h} rx={3} fill={body} />
        <rect x={x} y={topY} width={w} height={h} rx={3} fill="none" stroke={edge} strokeWidth={1} opacity={0.7} />
        {/* the thin front-panel seam */}
        <line x1={f1(x + w - 7)} y1={f1(topY + 6)} x2={f1(x + w - 7)} y2={f1(FLOOR_Y - 6)} stroke={edge} strokeWidth={1} opacity={0.5} />
      </Fragment>,
    );
    // blinking status LEDs down the front
    const ledRows = Math.max(5, Math.floor(h / 18));
    for (let r = 0; r < ledRows; r++) {
      const ly = f1(topY + 12 + r * ((h - 20) / ledRows));
      const lit = chance(rng, 0.7);
      const c = pick(rng, leds);
      const baseOp = lit ? f1(0.9 - mute * 0.35) : f1(0.25 - mute * 0.1);
      lamps.push(
        <rect key={`l${i}-${r}`} x={f1(x + 7)} y={ly} width={6} height={4} rx={1} fill={c} opacity={baseOp}>
          {motion && lit && (
            <animate attributeName="opacity" values={`${baseOp};${f1(baseOp * 0.25)};${baseOp}`} dur={`${f1(0.8 + rng() * 2.6)}s`} repeatCount="indefinite" begin={`${f1(rng() * 2)}s`} />
          )}
        </rect>,
      );
      // a second, dimmer lamp beside the lit ones
      if (lit && chance(rng, 0.5))
        lamps.push(<rect key={`l2${i}-${r}`} x={f1(x + 16)} y={ly} width={5} height={4} rx={1} fill={mix(c, palette.bg, 0.3)} opacity={f1(0.4 - mute * 0.15)} />);
    }
  }
  return (
    <>
      {bodies}
      {lamps}
    </>
  );
}

/* --------------------------------------------------- cables (optional) */

function cableRuns(p: SettingRenderProps): React.ReactNode {
  const { rng, palette, resolved, ground } = p;
  if (!resolved.active.includes("cable")) return null;
  const n = Number(ground.cables ?? 3);
  const mute = muteOf(p);
  const ink = mix(palette.near, palette.bg, 0.1);
  const paths: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const y = f1(FLOOR_Y - 6 + i * 6 + rng() * 6);
    const sag = f1(12 + rng() * 18);
    const x0 = f1(rng() * 120);
    const x1 = f1(FRAME.w - rng() * 120);
    const cx = f1((x0 + x1) / 2 + between(rng, -60, 60));
    paths.push(
      <path key={i} d={`M${x0} ${y} Q${cx} ${f1(y + sag)} ${x1} ${y}`} fill="none" stroke={ink} strokeWidth={f1(2 + rng() * 2)} strokeLinecap="round" opacity={f1(0.7 - mute * 0.3)} />,
    );
  }
  return <>{paths}</>;
}

/* ------------------------------------------------------------- floor seam */

function floor(p: SettingRenderProps): React.ReactNode {
  const { palette } = p;
  const seam = mix(palette.near, palette.glow, 0.1);
  return <line x1={0} y1={f1(H)} x2={FRAME.w} y2={f1(H)} stroke={seam} strokeWidth={1.5} opacity={0.5} />;
}

export const serverRoom: Setting = {
  key: "server-room",
  label: "Server room",
  interior: true,
  elements: {
    rack: { label: "Server racks" },
    cable: { label: "Cable runs" },
    mesh: { label: "Mesh walls (always)" },
    screen: { label: "Wall terminal (always)" },
  },
  traits: {
    light: ["strip", "cage-lamp", "screen-glow"],
    darkness: ["low", "mid", "high"],
  },
  resolveForeground: (rng) => ({ racks: int(rng, 3, 6), cables: int(rng, 2, 5) }),
  // mesh + terminal are the cage itself: always drawn, behind everything near.
  renderBackdrop: (p) => (
    <>
      {meshWalls(p)}
      {wallScreen(p)}
    </>
  ),
  renderForeground: (p) => (
    <>
      {floor(p)}
      {cableRuns(p)}
      {racks(p)}
    </>
  ),
};
