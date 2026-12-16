"use client";

/**
 * FEED PLATES — the static-flash layer.
 *
 * A composite burst ON TOP of the video: a procedural VHS/datamosh field (banded
 * snow + saturated magenta/cyan tears + blown-white streaks, the look of
 * Desktop/static.jpg · static2 · static3), screen-blended so the clip shows
 * through, flashed for just a FRACTION OF A SECOND, here and there. It does not
 * replace the frame — it momentarily disrupts it.
 *
 * Two clocks, both fine-grained: the texture is seeded (reproducible per plate,
 * different every plate) and churns across 8 pre-rendered frames; the FLASHES are
 * a seeded schedule of a few brief events per loop (`mode="flash"`), so the
 * timing feels scattered, not metronomic. `mode="solid"` instead shows the field
 * continuously — used by the dev breakdown to display the texture on its own.
 *
 * Gated: no flashes when off-screen / motion off, and none under OS
 * prefers-reduced-motion (checked here, since this layer is JS-driven, not CSS).
 */

import { useEffect, useRef } from "react";
import { mulberry32, subSeed, type Rng } from "@/lib/scenes/rng";

const FRAMES = 8; // churn frames cycled for the snow
const BASE_W = 320; // low-res source width; scaled up pixelated
const PERIOD = 9; // seconds; the flash schedule loops over this

// saturated datamosh palette (magenta / cyan / mint / blue / red / white / green
// / purple) — the colour language of static2 + static3.
const PALETTE: ReadonlyArray<readonly [number, number, number]> = [
  [230, 40, 125],
  [25, 211, 211],
  [100, 240, 200],
  [60, 90, 255],
  [230, 60, 60],
  [240, 240, 255],
  [40, 200, 120],
  [200, 40, 220],
];
const INK = 6; // near-black gap

type BandType = "black" | "snowDim" | "snowBright" | "streak" | "datamosh";
type Band = { y0: number; y1: number; type: BandType; shift: number };
type Flash = { start: number; dur: number; peak: number };

/** Per-plate mood: `density` = how much of the frame is live (vs near-black
 *  gap); `colour` = how much of the live area is saturated datamosh vs snow.
 *  Normally seeded; the dev gallery can pin either to show a named regime. */
export type StaticMood = { density?: number; colour?: number };

/** Seeded band layout — stable for the plate; two moods spread it across the
 *  references: `density` = how much is non-black, `colour` = datamosh vs snow. */
function buildBands(rng: Rng, h: number, mood?: StaticMood): Band[] {
  // always consume both draws so the band structure matches production even
  // when a dial is pinned — only the regime shifts, not the layout.
  const dRand = 0.3 + rng() * 0.6;
  const cRand = 0.2 + rng() * 0.75;
  const density = mood?.density ?? dRand;
  const colour = mood?.colour ?? cRand;
  const bands: Band[] = [];
  let y = 0;
  while (y < h) {
    const bh = 1 + Math.floor(rng() * 8);
    let type: BandType;
    if (rng() > density) type = "black";
    else if (rng() < colour) type = "datamosh";
    else type = rng() < 0.5 ? "snowDim" : "snowBright";
    bands.push({ y0: y, y1: Math.min(h, y + bh), type, shift: rng() });
    y += bh;
  }
  const streaks = 1 + Math.floor(rng() * 3);
  for (let i = 0; i < streaks; i++) {
    const sy = Math.floor(rng() * h);
    bands.push({ y0: sy, y1: Math.min(h, sy + 1 + Math.floor(rng() * 2)), type: "streak", shift: rng() });
  }
  return bands;
}

/** Blocky horizontal colour run for a datamosh band (some black gaps, some
 *  saturated) → torn streaks, not per-pixel confetti. Churns each frame. */
function datamoshRun(rng: Rng, w: number, shift: number): Array<readonly [number, number, number]> {
  const cols: Array<readonly [number, number, number]> = new Array(w);
  const chunkMin = 3 + Math.floor(shift * 9);
  let x = 0;
  while (x < w) {
    const cw = chunkMin + Math.floor(rng() * chunkMin * 4);
    const col: readonly [number, number, number] =
      rng() < 0.32 ? [INK, INK, INK + 2] : PALETTE[Math.floor(rng() * PALETTE.length)];
    for (let k = 0; k < cw && x < w; k++, x++) cols[x] = col;
  }
  return cols;
}

function renderFrame(w: number, h: number, bands: Band[], rng: Rng): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (const b of bands) {
    const run = b.type === "datamosh" ? datamoshRun(rng, w, b.shift) : null;
    for (let y = b.y0; y < b.y1; y++) {
      for (let x = 0; x < w; x++) {
        let R = 6;
        let G = 6;
        let B = 8;
        if (b.type === "black") {
          if (rng() < 0.03) R = G = B = 200;
          else R = G = B = 6 + rng() * 10;
        } else if (b.type === "snowDim") {
          R = G = B = rng() < 0.5 ? 20 + rng() * 60 : 110 + rng() * 120;
        } else if (b.type === "snowBright") {
          R = G = B = rng() < 0.25 ? 30 : 170 + rng() * 85;
        } else if (b.type === "streak") {
          R = G = B = 210 + rng() * 45;
        } else {
          const col = run![x];
          const n = (rng() - 0.5) * 46;
          R = Math.max(0, Math.min(255, col[0] + n));
          G = Math.max(0, Math.min(255, col[1] + n));
          B = Math.max(0, Math.min(255, col[2] + n));
        }
        const i = (y * w + x) * 4;
        d[i] = R;
        d[i + 1] = G;
        d[i + 2] = B;
        d[i + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function buildFrames(seed: number, w: number, h: number, mood?: StaticMood): HTMLCanvasElement[] {
  const bands = buildBands(mulberry32(subSeed(seed, "hs-bands")), h, mood);
  const out: HTMLCanvasElement[] = [];
  for (let f = 0; f < FRAMES; f++) out.push(renderFrame(w, h, bands, mulberry32(subSeed(seed, `hs-${f}`))));
  return out;
}

/** A few brief flash events per loop — 0 on ~15% of plates ("or not at all"). */
function buildSchedule(rng: Rng): Flash[] {
  const n = rng() < 0.15 ? 0 : 1 + Math.floor(rng() * 4); // 0 or 1–4
  const ev: Flash[] = [];
  for (let i = 0; i < n; i++) {
    ev.push({ start: rng() * PERIOD, dur: 0.05 + rng() * 0.22, peak: 0.45 + rng() * 0.5 });
  }
  return ev;
}

export function StaticFlash({
  seed,
  active,
  mode,
  mood,
}: {
  seed: number;
  active: boolean;
  /** "flash" = brief scheduled bursts over the video; "solid" = show the field
   *  continuously (dev isolation). */
  mode: "flash" | "solid";
  /** optional regime override (dev gallery) — pin density/colour to show a
   *  named kind of static instead of the seeded draw. */
  mood?: StaticMood;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  // stable primitives for the effect deps (mood is an object literal).
  const moodDensity = mood?.density;
  const moodColour = mood?.colour;

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !parent || !ctx) return;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => {
      canvas.width = Math.round((parent.clientWidth || 1) * dpr);
      canvas.height = Math.round((parent.clientHeight || 1) * dpr);
      ctx.imageSmoothingEnabled = false;
    };
    resize();
    const ro = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
    ro?.observe(parent);

    const h0 = Math.max(90, Math.round((BASE_W * 9) / 16));
    const mood =
      moodDensity === undefined && moodColour === undefined
        ? undefined
        : { density: moodDensity, colour: moodColour };
    const frames = buildFrames(seed, BASE_W, h0, mood);
    const sched = buildSchedule(mulberry32(subSeed(seed, "flash-sched")));

    let raf = 0;
    let fi = 0;
    let lastSwap = 0;
    let drewFrozen = false;

    const draw = (ts: number) => {
      raf = requestAnimationFrame(draw);
      ctx.imageSmoothingEnabled = false;

      if (mode === "solid") {
        if (!activeRef.current) {
          if (!drewFrozen) {
            ctx.drawImage(frames[0], 0, 0, canvas.width, canvas.height);
            drewFrozen = true;
          }
          return;
        }
        drewFrozen = false;
        if (ts - lastSwap > 48) {
          fi = (fi + 1) % frames.length;
          lastSwap = ts;
        }
        ctx.drawImage(frames[fi], 0, 0, canvas.width, canvas.height);
        return;
      }

      // flash mode — scheduled brief bursts
      if (!activeRef.current || reduce) {
        if (canvas.style.opacity !== "0") canvas.style.opacity = "0";
        return;
      }
      const phase = (ts / 1000) % PERIOD;
      let op = 0;
      for (const e of sched) {
        const l = phase - e.start;
        if (l >= 0 && l <= e.dur) op = Math.max(op, e.peak * Math.sin((l / e.dur) * Math.PI));
      }
      canvas.style.opacity = String(op);
      if (op > 0.02) {
        if (ts - lastSwap > 40) {
          fi = (fi + 1) % frames.length;
          lastSwap = ts;
        }
        ctx.drawImage(frames[fi], 0, 0, canvas.width, canvas.height);
      }
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [seed, mode, moodDensity, moodColour]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        imageRendering: "pixelated",
        mixBlendMode: mode === "flash" ? "screen" : "normal",
        opacity: mode === "solid" ? 1 : 0,
      }}
    />
  );
}
