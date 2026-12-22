/**
 * BOT PLATES — the per-seed draw, in one place.
 *
 * The ch2 c41n3 portrait: a one-shot sequence of six still frames (original →
 * illumination flicker → over-glitch reveals → settle on a seeded variant) plus
 * procedural film/paper layers and cubist brushstrokes. Everything random is a
 * pure function of (seed, bot) — the stage renders exactly what this describes,
 * and the dev trial captions label exactly what the stage renders.
 *
 * Canon: all eight Robot sets are c41n3 — variations of how it can look, not a
 * fixed appearance. The engine is bot-agnostic; the wired pick is presentation.
 *
 * Flash safety (hard invariant): never more than 3 flash onsets in any 1000 ms
 * window; flash overlay peak opacity ≤ 0.65. Enforced in ONE merged pass over
 * every flash-like source (exposure flashes, the optional second flicker, the
 * film-gate stutter) after all draws are computed — never per-source, so
 * co-occurring draws cannot stack past the limit.
 */

import { mulberry32, subSeed, pick, between, chance, int, f1, type Rng } from "@/lib/scenes/rng";

/* ------------------------------------------------------------------ types */

export type FrameKey = "original" | "illumination" | "over" | "1" | "2" | "3";
export type RevealKey = "1" | "2" | "3";

export type TimelineEvent = { at: number; frame: FrameKey }; // ms, sorted, monotonic
export type FlashSpec = { at: number; peak: number; ms: number };

export type TapeTab = { x: number; y: number; rot: number; w: number; h: number };
export type PaperSpec = {
  /** outer + inner torn polygons, "points" strings in the 0 0 100 133 viewBox */
  outer: string;
  inner: string;
  /** seed for the static feTurbulence fibre filter (computed once, never animated) */
  fSeed: number;
  tape: TapeTab[];
};

export type Leak = { y: number; size: number; color: string; opacity: number; dur: number };
export type Speck = { x: number; y: number; s: number; delay: number; dur: number };
export type FilmSpec = {
  grainOpacity: number;
  dust: Speck[]; //        empty = not drawn
  leaks: Leak[]; //        empty = not drawn
  sprockets: "left" | "right" | null;
  /** film-gate stutter: a brief vertical jolt at settle, then still */
  gate: { at: number; ms: number } | null;
};

export type BrushStroke = {
  /** sampled polyline, normalised 0..1 in plate space */
  pts: [number, number][];
  /** stroke width as a fraction of plate width (1.5–6%) */
  width: number;
  color: string;
  /** ~75% clip to the robot silhouette; the rest cross the form's edge */
  clipped: boolean;
  startAt: number;
  drawMs: number;
};

export type BotPlateSpec = {
  bot: number; // 1..8
  order: [RevealKey, RevealKey, RevealKey]; // seeded permutation of the reveals
  timeline: TimelineEvent[];
  flashes: FlashSpec[];
  flicker: boolean; // the optional second illumination blip survived the merged pass
  paper: PaperSpec | null;
  film: FilmSpec;
  brushes: BrushStroke[];
  accent: string; // the one muted accent this draw leans on
  settleAt: number; // ms — when B8 lands
  finalFrame: RevealKey;
};

export const FRAME_KEYS: readonly FrameKey[] = [
  "original",
  "illumination",
  "over",
  "1",
  "2",
  "3",
];

export const frameSrc = (bot: number, f: FrameKey) => `/bots/Robot${bot}_${f}.webp`;

/* -------------------------------------------------------------- palettes */

// desaturated blocking-in palette: chalk, greys, charcoal…
const BRUSH_BASE = ["#e8e4da", "#cfccc2", "#a9a69d", "#7a786f", "#4a4842", "#2e2d29"];
// …plus one muted accent per draw.
const BRUSH_ACCENTS = ["#b07f3a", "#4e7d78", "#6e2f33", "#2f4866"]; // ochre / teal / oxblood / prussian

// light leaks: warm amber / tangerine / burnt crimson — the author's palette,
// verbatim from the brief. Do not substitute.
const LEAK_COLORS = ["#d99b3f", "#d4702a", "#8e2a33"];

/* -------------------------------------------------------------- the draw */

export function describeBotPlate(seed: number, bot: number): BotPlateSpec {
  const tl = mulberry32(subSeed(seed, "bot-timeline"));
  const ord = mulberry32(subSeed(seed, "bot-order"));
  const fl = mulberry32(subSeed(seed, "bot-flash"));

  // seeded permutation of the three reveal variants — every visit a new order.
  const order = shuffle(ord, ["1", "2", "3"] as RevealKey[]) as [RevealKey, RevealKey, RevealKey];

  // beat durations (§2.1 of the plan), drawn up front so the timeline can be
  // rebuilt without the flicker if the merged flash pass drops it.
  const b1 = between(tl, 1400, 2200); // hold on original
  const b2 = between(tl, 280, 480); //   illumination — a cut, not a fade
  const b3 = between(tl, 500, 900); //   snap back
  const wantFlicker = chance(tl, 0.5);
  const flickerMs = between(tl, 160, 260);
  const flickerHold = between(tl, 340, 560);
  const b4 = between(tl, 120, 240); //   over-glitch bridge
  const b5 = between(tl, 900, 1600); //  reveal A
  const b6 = between(tl, 100, 200); //   over-glitch bridge
  const b7 = between(tl, 180, 350); //   reveal B — very briefly, per the brief

  const build = (withFlicker: boolean) => {
    const segs: { frame: FrameKey; ms: number }[] = [
      { frame: "original", ms: b1 },
      { frame: "illumination", ms: b2 },
      { frame: "original", ms: b3 },
    ];
    if (withFlicker)
      segs.push({ frame: "illumination", ms: flickerMs }, { frame: "original", ms: flickerHold });
    segs.push(
      { frame: "over", ms: b4 },
      { frame: order[0], ms: b5 },
      { frame: "over", ms: b6 },
      { frame: order[1], ms: b7 },
    );
    const timeline: TimelineEvent[] = [];
    let t = 0;
    for (const s of segs) {
      timeline.push({ at: Math.round(t), frame: s.frame });
      t += s.ms;
    }
    const settleAt = Math.round(t);
    timeline.push({ at: settleAt, frame: order[2] });
    return { timeline, settleAt, flickerAt: Math.round(b1 + b2 + b3) };
  };

  // exposure flashes: 1–3 analogue blips around the B2/B3 light swap.
  const flashCount = int(fl, 1, 3);
  let flashes: FlashSpec[] = [];
  for (let i = 0; i < flashCount; i++) {
    flashes.push({
      at: Math.round(between(fl, b1 - 120, b1 + b2 + b3)),
      peak: f1(between(fl, 0.35, 0.65)),
      ms: Math.round(between(fl, 90, 220)),
    });
  }
  flashes.sort((a, b) => a.at - b.at);

  // film extras need settleAt for the gate stutter; take the with-flicker build
  // first, re-build below if the merged pass drops the flicker.
  let { timeline, settleAt, flickerAt } = build(wantFlicker);

  const fm = mulberry32(subSeed(seed, "bot-film"));
  const grainOpacity = f1(between(fm, 0.16, 0.3));
  const dust: Speck[] = chance(fm, 0.8)
    ? Array.from({ length: int(fm, 6, 13) }, () => ({
        x: f1(between(fm, 2, 98)),
        y: f1(between(fm, 2, 98)),
        s: f1(between(fm, 1, 3.2)),
        delay: Math.round(between(fm, 0, 6000)),
        dur: Math.round(between(fm, 9000, 17000)),
      }))
    : [];
  const leaks: Leak[] = chance(fm, 0.7)
    ? Array.from({ length: int(fm, 1, 3) }, () => ({
        y: f1(between(fm, 5, 95)),
        size: f1(between(fm, 34, 70)),
        color: pick(fm, LEAK_COLORS),
        opacity: f1(between(fm, 0.22, 0.42)),
        dur: Math.round(between(fm, 7000, 13000)),
      }))
    : [];
  const sprockets = chance(fm, 0.45) ? pick(fm, ["left", "right"] as const) : null;
  const wantGate = chance(fm, 0.5);
  const gateDelay = between(fm, 0, 140);
  const gateMs = Math.round(between(fm, 260, 420));

  /* merged flash-safety pass — ONE sweep over every flash-like onset. A 4th
   * onset inside any rolling 1000 ms window is dropped at draw time, whatever
   * source it came from; peaks were drawn ≤ 0.65 and are clamped regardless. */
  let flicker = wantFlicker;
  let gate = wantGate ? { at: Math.round(settleAt + gateDelay), ms: gateMs } : null;
  type Onset = { at: number; kind: "flash" | "flicker" | "gate"; i: number };
  const onsets: Onset[] = [
    ...flashes.map((f2, i) => ({ at: f2.at, kind: "flash" as const, i })),
    ...(flicker ? [{ at: flickerAt, kind: "flicker" as const, i: 0 }] : []),
    ...(gate ? [{ at: gate.at, kind: "gate" as const, i: 0 }] : []),
  ].sort((a, b) => a.at - b.at);
  const kept: number[] = [];
  const dropFlash = new Set<number>();
  for (const o of onsets) {
    if (kept.filter((k) => o.at - k < 1000).length >= 3) {
      if (o.kind === "flash") dropFlash.add(o.i);
      else if (o.kind === "flicker") flicker = false;
      else gate = null;
    } else kept.push(o.at);
  }
  flashes = flashes
    .filter((_, i) => !dropFlash.has(i))
    .map((f2) => ({ ...f2, peak: Math.min(f2.peak, 0.65) }));
  if (flicker !== wantFlicker) {
    const rebuilt = build(flicker);
    timeline = rebuilt.timeline;
    settleAt = rebuilt.settleAt;
    flickerAt = rebuilt.flickerAt;
    if (gate) gate = { at: Math.round(settleAt + gateDelay), ms: gateMs };
  }

  // paper-cutout frame: jagged hand-torn chalk border close to the robot, with
  // optional masking-tape tabs. Geometry in the 0 0 100 133 (3:4) viewBox.
  const pp = mulberry32(subSeed(seed, "bot-paper"));
  let paper: PaperSpec | null = null;
  if (chance(pp, 0.65)) {
    const inset = between(pp, 6, 10);
    paper = {
      outer: tornRect(pp, between(pp, 1.2, 2.6), 2.4),
      inner: tornRect(pp, inset, 1.7),
      fSeed: int(pp, 1, 999),
      tape: chance(pp, 0.7) ? tapeTabs(pp) : [],
    };
  }

  // cubist brushstrokes — the plate's signature, always on (uc2).
  const br = mulberry32(subSeed(seed, "bot-brush"));
  const accent = pick(br, BRUSH_ACCENTS);
  const brushes = makeBrushes(br, accent, settleAt);

  return {
    bot,
    order,
    timeline,
    flashes,
    flicker,
    paper,
    film: { grainOpacity, dust, leaks, sprockets, gate },
    brushes,
    accent,
    settleAt,
    finalFrame: order[2],
  };
}

/* ------------------------------------------------------------- internals */

function shuffle<T>(rng: Rng, xs: T[]): T[] {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** a jagged rectangle inset from the 100×133 viewBox edges by `inset`, torn by
 *  up to ±`amp` units — the fibrous detail comes from the static turbulence
 *  filter, this only shapes the coarse tear. */
function tornRect(rng: Rng, inset: number, amp: number): string {
  const W = 100;
  const H = 133;
  const pts: [number, number][] = [];
  const side = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    nx: number,
    ny: number,
    n: number,
  ) => {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const d = between(rng, -amp, amp);
      pts.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]);
    }
  };
  side(inset, inset, W - inset, inset, 0, 1, 9); //        top
  side(W - inset, inset, W - inset, H - inset, -1, 0, 11); // right
  side(W - inset, H - inset, inset, H - inset, 0, -1, 9); // bottom
  side(inset, H - inset, inset, inset, 1, 0, 11); //        left
  return pts.map(([x, y]) => `${f1(x)},${f1(y)}`).join(" ");
}

/** 2–4 translucent tape tabs over the paper frame's corners. */
function tapeTabs(rng: Rng): TapeTab[] {
  const corners: [number, number][] = [
    [4, 5],
    [96, 5],
    [96, 128],
    [4, 128],
  ];
  const n = int(rng, 2, 4);
  const picked = shuffle(rng, corners).slice(0, n);
  return picked.map(([cx, cy]) => ({
    x: f1(cx + between(rng, -2, 2)),
    y: f1(cy + between(rng, -1.5, 1.5)),
    rot: f1((chance(rng, 0.5) ? 1 : -1) * between(rng, 18, 42)),
    w: f1(between(rng, 14, 22)),
    h: f1(between(rng, 5.5, 8.5)),
  }));
}

/** Catmull-Rom sample through gently wandering control points. */
function sampleCurve(ctrl: [number, number][], per = 7): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)];
    const p1 = ctrl[i];
    const p2 = ctrl[i + 1];
    const p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let j = 0; j < per; j++) {
      const t = j / per;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 *
          (2 * p1[0] +
            (-p0[0] + p2[0]) * t +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 *
          (2 * p1[1] +
            (-p0[1] + p2[1]) * t +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(ctrl[ctrl.length - 1]);
  return out;
}

/** 8–18 directional strokes, early blocking-in feel: 3–5 control points, length
 *  15–45% of plate width, width 1.5–6%, diagonal-biased angles, ~75% clipped to
 *  the silhouette. They accumulate across the whole sequence and complete no
 *  later than 1 s after settle. */
function makeBrushes(rng: Rng, accent: string, settleAt: number): BrushStroke[] {
  const count = int(rng, 8, 18);
  const strokes: BrushStroke[] = [];
  for (let i = 0; i < count; i++) {
    const clipped = chance(rng, 0.75);
    const len = between(rng, 0.15, 0.45);
    const k = int(rng, 3, 5);
    // diagonal-biased: 20–70° off horizontal, either slope.
    const dir =
      ((chance(rng, 0.5) ? 1 : -1) * between(rng, 20, 70) * Math.PI) / 180 +
      (chance(rng, 0.5) ? Math.PI : 0);
    const sx = clipped ? between(rng, 0.22, 0.78) : between(rng, 0.06, 0.94);
    const sy = clipped ? between(rng, 0.16, 0.84) : between(rng, 0.06, 0.94);
    const ctrl: [number, number][] = [[sx, sy]];
    let a = dir;
    for (let j = 1; j < k; j++) {
      a += between(rng, -0.26, 0.26); // gentle wander, stays directional
      const step = len / (k - 1);
      const [px, py] = ctrl[j - 1];
      ctrl.push([px + Math.cos(a) * step, py + (Math.sin(a) * step * 4) / 3]); // 3:4 space
    }
    const startAt = between(rng, 250, settleAt + 500);
    const drawMs = between(rng, 350, 900);
    strokes.push({
      pts: sampleCurve(ctrl).map(([x, y]) => [
        Math.min(0.99, Math.max(0.01, x)),
        Math.min(0.99, Math.max(0.01, y)),
      ]),
      width: f1(between(rng, 1.5, 6)) / 100,
      color: chance(rng, 0.2) ? accent : pick(rng, BRUSH_BASE),
      clipped,
      startAt: Math.round(Math.min(startAt, settleAt + 1000 - drawMs)),
      drawMs: Math.round(drawMs),
    });
  }
  return strokes;
}
