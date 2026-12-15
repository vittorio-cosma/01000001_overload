/**
 * SCENE PLATES - the faraday-door subject.
 *
 * Anatomy (always drawn, in every instance): a heavy steel door in its frame, a
 * small window reinforced with a metal grid, and a handle. Behind the window
 * glass a long string of 0s and 1s is revealed digit by digit, in the palette's
 * glow colour - the terminal the chapter's door guards, treated purely as
 * texture. Traits change how the parts look; they never remove a part that makes
 * it a Faraday door.
 *
 * doorStyle is the leaf's finish (riveted, smooth, panelled); handle, windowShape
 * and grid vary the fittings and the glass; wear ages the steel. Colours come
 * from the palette's subject roles (subject / subjectDetail) with the structure
 * ink (near) and the glow. All randomness is the passed draw rng; the only SVG
 * id is the window clip, derived from `pid`.
 */

import { Fragment } from "react";
import { FRAME, defineSubject } from "@/lib/scenes/types";
import { mix } from "@/lib/scenes/palette";
import { between, f1, type Rng } from "@/lib/scenes/rng";

const DOOR_W = 300;
const DOOR_TOP = 44;
const DOOR_BOTTOM = 470;
const DOOR_H = DOOR_BOTTOM - DOOR_TOP;

/** The door is a central, column-wide subject; it centres on the drawing width
 *  `cx` (FRAME.w/2 for the gallery, the page centre for the reader). Only the
 *  window's height shifts with its shape. */
function geometry(cx: number, winShape: string) {
  return {
    leafX: cx - DOOR_W / 2,
    leafY: DOOR_TOP,
    leafW: DOOR_W,
    leafH: DOOR_H,
    winCx: cx,
    winCy: DOOR_TOP + (winShape === "tall" ? 172 : 150),
    handleX: cx + DOOR_W / 2 - 40,
    handleY: (DOOR_TOP + DOOR_BOTTOM) / 2,
  };
}

/** The window's bounding box, by shape. */
function windowBox(cx: number, cy: number, winShape: string) {
  if (winShape === "round") return { x: cx - 54, y: cy - 54, w: 108, h: 108 };
  if (winShape === "tall") return { x: cx - 37, y: cy - 82, w: 74, h: 164 };
  return { x: cx - 52, y: cy - 52, w: 104, h: 104 };
}

type Colours = { steel: string; steelDark: string; steelHi: string; ink: string };

/* ---------------------------------------------------------------- fittings */

function hinges(leafX: number, leafY: number, leafH: number, c: Colours): React.ReactNode {
  const ys = [leafY + 34, leafY + leafH / 2 - 13, leafY + leafH - 60];
  return (
    <>
      {ys.map((y, i) => (
        <Fragment key={i}>
          <rect x={f1(leafX - 4)} y={f1(y)} width={12} height={26} rx={2} fill={c.steelDark} />
          <circle cx={f1(leafX + 2)} cy={f1(y + 6)} r={1.6} fill={c.steelHi} />
          <circle cx={f1(leafX + 2)} cy={f1(y + 20)} r={1.6} fill={c.steelHi} />
        </Fragment>
      ))}
    </>
  );
}

function handle(kind: string, hx: number, hy: number, c: Colours): React.ReactNode {
  if (kind === "wheel") {
    // a vault hand-wheel: outer ring, hub and four spokes
    const r = 32;
    const spokes: React.ReactNode[] = [];
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI / 2) * i + Math.PI / 4;
      spokes.push(<line key={i} x1={f1(hx)} y1={f1(hy)} x2={f1(hx + Math.cos(a) * r)} y2={f1(hy + Math.sin(a) * r)} stroke={c.steelDark} strokeWidth={4} />);
    }
    return (
      <g>
        <circle cx={f1(hx)} cy={f1(hy)} r={r} fill="none" stroke={c.steelHi} strokeWidth={6} />
        {spokes}
        <circle cx={f1(hx)} cy={f1(hy)} r={8} fill={c.steelDark} />
      </g>
    );
  }
  if (kind === "lever") {
    // a round rose with a horizontal lever reaching back toward the leaf centre
    return (
      <g>
        <circle cx={f1(hx)} cy={f1(hy)} r={13} fill={c.steelDark} />
        <circle cx={f1(hx)} cy={f1(hy)} r={13} fill="none" stroke={c.steelHi} strokeWidth={1.5} />
        <rect x={f1(hx - 52)} y={f1(hy - 4)} width={52} height={8} rx={4} fill={c.steelHi} />
      </g>
    );
  }
  // bar (default): a vertical pull-bar on two standoffs
  return (
    <g>
      <rect x={f1(hx - 6)} y={f1(hy - 74)} width={6} height={20} fill={c.steelDark} />
      <rect x={f1(hx - 6)} y={f1(hy + 54)} width={6} height={20} fill={c.steelDark} />
      <rect x={f1(hx - 5)} y={f1(hy - 72)} width={9} height={146} rx={4.5} fill={c.steelHi} stroke={c.ink} strokeWidth={0.75} />
    </g>
  );
}

function styleMarks(style: string, leafX: number, leafY: number, leafW: number, leafH: number, c: Colours): React.ReactNode {
  if (style === "riveted") {
    // rivet rows around an inset perimeter
    const m = 16;
    const rivets: React.ReactNode[] = [];
    const across = Math.round((leafW - m * 2) / 34);
    const down = Math.round((leafH - m * 2) / 34);
    const put = (x: number, y: number, k: string) => rivets.push(<circle key={k} cx={f1(x)} cy={f1(y)} r={2.2} fill={c.steelHi} stroke={c.ink} strokeWidth={0.5} />);
    for (let i = 0; i <= across; i++) {
      const x = leafX + m + ((leafW - m * 2) / across) * i;
      put(x, leafY + m, `t${i}`);
      put(x, leafY + leafH - m, `b${i}`);
    }
    for (let j = 1; j < down; j++) {
      const y = leafY + m + ((leafH - m * 2) / down) * j;
      put(leafX + m, y, `l${j}`);
      put(leafX + leafW - m, y, `r${j}`);
    }
    return <>{rivets}</>;
  }
  if (style === "panelled") {
    // a recessed inset frame and a mid rail below the window
    const m = 18;
    return (
      <g fill="none">
        <rect x={f1(leafX + m)} y={f1(leafY + m)} width={f1(leafW - m * 2)} height={f1(leafH - m * 2)} rx={4} stroke={c.steelDark} strokeWidth={3} />
        <rect x={f1(leafX + m + 2)} y={f1(leafY + m + 2)} width={f1(leafW - m * 2 - 4)} height={f1(leafH - m * 2 - 4)} rx={3} stroke={c.steelHi} strokeWidth={1} opacity={0.5} />
        <line x1={f1(leafX + m)} y1={f1(leafY + leafH * 0.62)} x2={f1(leafX + leafW - m)} y2={f1(leafY + leafH * 0.62)} stroke={c.steelDark} strokeWidth={3} />
      </g>
    );
  }
  // smooth (default): a single brushed highlight band near the hinge side
  return <rect x={f1(leafX + 18)} y={f1(leafY + 10)} width={14} height={f1(leafH - 20)} fill={c.steelHi} opacity={0.14} />;
}

function wearMarks(kind: string, leafX: number, leafY: number, leafW: number, leafH: number, rng: Rng, c: Colours): React.ReactNode {
  if (kind === "clean") return null;
  // keep marks to the lower leaf, clear of the window up top
  const y0 = leafY + leafH * 0.42;
  const yr = () => f1(y0 + rng() * (leafY + leafH - 20 - y0));
  const xr = () => f1(leafX + 12 + rng() * (leafW - 24));
  const nodes: React.ReactNode[] = [];
  if (kind === "scuffed") {
    for (let i = 0; i < 7; i++) {
      const x = xr();
      const y = yr();
      const len = f1(10 + rng() * 26);
      nodes.push(<line key={i} x1={x} y1={y} x2={f1(x + len)} y2={f1(y + between(rng, -4, 4))} stroke={rng() < 0.5 ? c.steelHi : c.steelDark} strokeWidth={1} opacity={0.5} />);
    }
    return <>{nodes}</>;
  }
  // dented: a darker pocket with a lighter lip
  for (let i = 0; i < 3; i++) {
    const x = xr();
    const y = yr();
    const rx = f1(8 + rng() * 10);
    nodes.push(
      <Fragment key={i}>
        <ellipse cx={x} cy={y} rx={rx} ry={f1(rx * 0.7)} fill={c.steelDark} opacity={0.5} />
        <path d={`M${f1(x - rx * 0.7)} ${f1(y - 1)} A${rx} ${f1(rx * 0.7)} 0 0 1 ${f1(x + rx * 0.7)} ${f1(y - 1)}`} fill="none" stroke={c.steelHi} strokeWidth={1.2} opacity={0.6} />
      </Fragment>,
    );
  }
  return <>{nodes}</>;
}

/* --------------------------------------------- window reinforcing grid */

function reinforcingGrid(kind: string, box: { x: number; y: number; w: number; h: number }, col: string): React.ReactNode {
  const lines: React.ReactNode[] = [];
  const { x, y, w, h } = box;
  if (kind === "diagonal") {
    const step = 16;
    for (let d = -h; d < w; d += step) {
      lines.push(<line key={`a${d}`} x1={f1(x + d)} y1={f1(y)} x2={f1(x + d + h)} y2={f1(y + h)} stroke={col} strokeWidth={1.4} />);
      lines.push(<line key={`b${d}`} x1={f1(x + d)} y1={f1(y + h)} x2={f1(x + d + h)} y2={f1(y)} stroke={col} strokeWidth={1.4} />);
    }
  } else {
    const step = kind === "coarse" ? 26 : 12;
    const sw = kind === "coarse" ? 2.6 : 1;
    for (let gx = x + step; gx < x + w; gx += step) lines.push(<line key={`v${gx}`} x1={f1(gx)} y1={f1(y)} x2={f1(gx)} y2={f1(y + h)} stroke={col} strokeWidth={sw} />);
    for (let gy = y + step; gy < y + h; gy += step) lines.push(<line key={`h${gy}`} x1={f1(x)} y1={f1(gy)} x2={f1(x + w)} y2={f1(gy)} stroke={col} strokeWidth={sw} />);
  }
  return <>{lines}</>;
}

/* ------------------------------------------------------------------ subject */

export const faradayDoor = defineSubject({
  key: "faraday-door",
  label: "Faraday door",
  traits: {
    doorStyle: ["riveted", "smooth", "panelled"],
    handle: ["bar", "lever", "wheel"],
    windowShape: ["square", "round", "tall"],
    grid: ["fine", "coarse", "diagonal"],
    wear: ["clean", "scuffed", "dented"],
  },
  band: { yMin: DOOR_TOP, yMax: FRAME.h, scale: [0.98, 1.02] },
  anchors: (r) => {
    const g = geometry(FRAME.w / 2, String(r.windowShape));
    return {
      window: [f1(g.winCx), f1(g.winCy)],
      handle: [f1(g.handleX), f1(g.handleY)],
    };
  },
  render: ({ resolved, rng, pid, palette, motion, frameW }) => {
    const fw = frameW ?? FRAME.w;
    const cx = fw / 2;
    const winShape = String(resolved.windowShape);
    const g = geometry(cx, winShape);
    const box = windowBox(g.winCx, g.winCy, winShape);

    const c: Colours = {
      steel: palette.subject,
      steelDark: mix(palette.subject, palette.near, 0.5),
      steelHi: mix(palette.subject, "#ffffff", 0.2),
      ink: palette.near,
    };
    const glass = mix(palette.near, palette.bg, 0.35); // dark glass, so the digits glow
    const glow = palette.glow;
    const gridCol = mix(palette.near, palette.subject, 0.35);
    const winClip = `${pid}fdwin`;

    const clipShape =
      winShape === "round" ? (
        <circle cx={f1(g.winCx)} cy={f1(g.winCy)} r={54} />
      ) : (
        <rect x={f1(box.x)} y={f1(box.y)} width={f1(box.w)} height={f1(box.h)} rx={8} />
      );

    // the binary field: seeded 0s and 1s, revealed digit by digit on load
    const colW = 10;
    const rowH = 14;
    const cols = Math.max(3, Math.floor((box.w - 6) / colW));
    const rows = Math.max(3, Math.floor((box.h - 6) / rowH));
    const digits: React.ReactNode[] = [];
    let k = 0;
    for (let r = 0; r < rows; r++)
      for (let ci = 0; ci < cols; ci++) {
        const ch = rng() < 0.5 ? "0" : "1";
        const op = f1(0.4 + rng() * 0.5);
        digits.push(
          <text key={k} x={f1(box.x + 4 + ci * colW)} y={f1(box.y + rowH + r * rowH)} fill={glow} fontFamily="JetBrains Mono, monospace" fontSize={12} opacity={motion ? 0 : op}>
            {motion && <animate attributeName="opacity" from="0" to={op} dur="0.25s" begin={`${f1(k * 0.05)}s`} fill="freeze" />}
            {ch}
          </text>,
        );
        k++;
      }

    return (
      <g>
        <defs>
          <clipPath id={winClip}>{clipShape}</clipPath>
        </defs>

        {/* steel frame (jamb), a thin reveal, then the door leaf */}
        <rect x={f1(g.leafX - 18)} y={f1(g.leafY - 18)} width={f1(g.leafW + 36)} height={f1(g.leafH + 18)} fill={c.steelDark} />
        <rect x={f1(g.leafX - 18)} y={f1(g.leafY - 18)} width={f1(g.leafW + 36)} height={4} fill={c.steelHi} opacity={0.5} />
        <rect x={f1(g.leafX - 3)} y={f1(g.leafY - 3)} width={f1(g.leafW + 6)} height={f1(g.leafH + 3)} fill={c.ink} />
        <rect x={f1(g.leafX)} y={f1(g.leafY)} width={f1(g.leafW)} height={f1(g.leafH)} rx={2} fill={c.steel} />
        {/* soft form: a lit hinge edge, a shaded latch edge */}
        <rect x={f1(g.leafX)} y={f1(g.leafY)} width={5} height={f1(g.leafH)} fill={c.steelHi} opacity={0.4} />
        <rect x={f1(g.leafX + g.leafW - 5)} y={f1(g.leafY)} width={5} height={f1(g.leafH)} fill={c.steelDark} opacity={0.6} />

        {styleMarks(String(resolved.doorStyle), g.leafX, g.leafY, g.leafW, g.leafH, c)}
        {wearMarks(String(resolved.wear), g.leafX, g.leafY, g.leafW, g.leafH, rng, c)}
        {hinges(g.leafX, g.leafY, g.leafH, c)}
        {handle(String(resolved.handle), g.handleX, g.handleY, c)}

        {/* the window: seated bezel, dark glass, the revealed binary, the grid */}
        <g>
          {winShape === "round" ? (
            <circle cx={f1(g.winCx)} cy={f1(g.winCy)} r={60} fill={c.steelDark} />
          ) : (
            <rect x={f1(box.x - 6)} y={f1(box.y - 6)} width={f1(box.w + 12)} height={f1(box.h + 12)} rx={10} fill={c.steelDark} />
          )}
          {winShape === "round" ? (
            <circle cx={f1(g.winCx)} cy={f1(g.winCy)} r={54} fill={glass} />
          ) : (
            <rect x={f1(box.x)} y={f1(box.y)} width={f1(box.w)} height={f1(box.h)} rx={8} fill={glass} />
          )}
          <g clipPath={`url(#${winClip})`}>
            {digits}
            {reinforcingGrid(String(resolved.grid), box, gridCol)}
          </g>
          {/* the reinforcing frame ring on top of the glass */}
          {winShape === "round" ? (
            <circle cx={f1(g.winCx)} cy={f1(g.winCy)} r={54} fill="none" stroke={c.ink} strokeWidth={3} />
          ) : (
            <rect x={f1(box.x)} y={f1(box.y)} width={f1(box.w)} height={f1(box.h)} rx={8} fill="none" stroke={c.ink} strokeWidth={3} />
          )}
        </g>
      </g>
    );
  },
});
