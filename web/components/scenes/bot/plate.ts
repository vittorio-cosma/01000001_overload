/**
 * BOT PLATES — the per-seed draw, in one place.
 *
 * The ch2 c41n3 portrait: a LOOPING sequence of six still frames (original →
 * illumination flicker → over-glitch reveals → settle on the main reveal →
 * hold on the original → glitch to one alternative → brief over-glitch →
 * settle back on the original → repeat) plus procedural film/paper layers and
 * cubist brushstrokes
 * that paint on fast and lift away (a gesture, not deposited paint). Everything
 * random is a pure function of (seed, bot) — the stage renders exactly what
 * this describes, and the dev trial captions label exactly what it renders.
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
  /** a short straight or curved (near-circular) polyline, 0..1 in plate space */
  pts: [number, number][];
  /** stroke width as a fraction of plate width (1.5–6%) */
  width: number;
  color: string;
  /** ~75% clip to the robot silhouette; the rest cross the form's edge */
  clipped: boolean;
  /** a transient painting gesture within each loop: draw on → hold → fade away */
  startAt: number;
  drawMs: number;
  holdMs: number;
  fadeMs: number;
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
  settleAt: number; // ms — when the sequence first settles on the main reveal
  loopMs: number; //   ms — full cycle length; the clock wraps here and repeats
  finalFrame: RevealKey; // the reveal the cascade settles on (order[2])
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
  // the one alternative shown in the loop's second act (any of the three).
  const detour = pick(ord, ["1", "2", "3"] as RevealKey[]);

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
  // second act + loop tail: settle on the main reveal, hold the original, glitch
  // to one alternative for longer, settle back on the original, then repeat.
  const b8 = between(tl, 900, 1500); //  settle on the main reveal, held a beat
  const b9 = between(tl, 100, 220); //   a brief blink of original before the next glitch
  const b10 = between(tl, 100, 220); //  glitch again
  const b11 = between(tl, 2200, 3200); // the alternative — held a good while
  const b12 = between(tl, 1600, 2400); // settle on the original again (loop seam)

  const build = (withFlicker: boolean) => {
    const segs: { frame: FrameKey; ms: number; settle?: boolean }[] = [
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
      { frame: order[2], ms: b8, settle: true }, // the dramatic settle on the main reveal
      { frame: "original", ms: b9 }, //            hold on the main one
      { frame: "over", ms: b10 }, //               glitch again
      { frame: detour, ms: b11 }, //               one of the three alternatives, longer
      { frame: "over", ms: b11 / 3 }, //           over-glitch, exactly a third of the variant above
      { frame: "original", ms: b12 }, //           settle on the main one again (seam)
    );
    const timeline: TimelineEvent[] = [];
    let t = 0;
    let settleAt = 0;
    for (const s of segs) {
      timeline.push({ at: Math.round(t), frame: s.frame });
      if (s.settle) settleAt = Math.round(t);
      t += s.ms;
    }
    // the final original seg holds until loopMs, then the clock wraps to t = 0
    // (also original) — a seamless return to the top of the cycle.
    return { timeline, settleAt, loopMs: Math.round(t), flickerAt: Math.round(b1 + b2 + b3) };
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
  let { timeline, settleAt, loopMs, flickerAt } = build(wantFlicker);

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
    loopMs = rebuilt.loopMs;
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

  // cubist brushstrokes — the plate's signature, always on (uc2). The gestures
  // fire on the timeline's transition onsets (every cut away from original: the
  // illumination blips, the over-glitch bridges, the reveals, the detour).
  const transitions = timeline.filter((e) => e.frame !== "original").map((e) => e.at);
  const br = mulberry32(subSeed(seed, "bot-brush"));
  const accent = pick(br, BRUSH_ACCENTS);
  const brushes = makeBrushes(br, accent, transitions);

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
    loopMs,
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

/** 8–18 strokes, half straight and half curved (seeded 50/50). A straight one
 *  is a short line swept from a start point along an angle, with a faint
 *  perpendicular wobble; a curved one is an arc swept about a centre, radius a
 *  fraction of plate width, up to nearly a full turn. ~75% clipped to the
 *  silhouette. Each is a transient gesture — it paints on fast, holds a beat,
 *  then lifts away, and re-fires every loop. The gestures are NOT spread across
 *  the cycle: each fires ON a transition onset (a glitch/reveal cut), with a
 *  little jitter, so they land where the image is already transforming. */
function makeBrushes(rng: Rng, accent: string, transitions: number[]): BrushStroke[] {
  const clamp = (v: number) => Math.min(0.99, Math.max(0.01, v));
  const count = int(rng, 8, 18);
  const strokes: BrushStroke[] = [];
  for (let i = 0; i < count; i++) {
    const clipped = chance(rng, 0.75);
    const pts: [number, number][] = [];
    if (chance(rng, 0.5)) {
      // straight: a short line from a start point, faint off-axis wobble.
      const len = between(rng, 0.08, 0.3);
      const ang = between(rng, 0, Math.PI * 2);
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      const sx = clipped ? between(rng, 0.25, 0.75) : between(rng, 0.1, 0.9);
      const sy = clipped ? between(rng, 0.22, 0.78) : between(rng, 0.1, 0.9);
      const N = 8;
      for (let j = 0; j < N; j++) {
        const t = j / (N - 1);
        const w = between(rng, -0.012, 0.012); // perpendicular jitter
        pts.push([clamp(sx + dx * len * t - dy * w), clamp(sy + dy * len * t + dx * w)]);
      }
    } else {
      // curved: an arc swept about a centre, up to nearly a full circle.
      const r = between(rng, 0.05, 0.17); // arc radius, fraction of plate width
      const cx = clipped ? between(rng, 0.3, 0.7) : between(rng, 0.16, 0.84);
      const cy = clipped ? between(rng, 0.26, 0.74) : between(rng, 0.14, 0.86);
      const a0 = between(rng, 0, Math.PI * 2);
      const sweep = (chance(rng, 0.5) ? 1 : -1) * between(rng, Math.PI * 0.9, Math.PI * 1.9);
      const N = 20;
      for (let j = 0; j < N; j++) {
        const a = a0 + sweep * (j / (N - 1));
        const rr = r * (1 + between(rng, -0.08, 0.08)); // faint wobble off-circle
        pts.push([clamp(cx + Math.cos(a) * rr), clamp(cy + (Math.sin(a) * rr * 4) / 3)]); // 3:4
      }
    }
    // fire on a transition onset (jittered a touch early → it's painting as the
    // cut lands); fall back to t = 0 if the timeline somehow has no transition.
    const anchor = transitions.length ? pick(rng, transitions) : 0;
    const startAt = Math.max(0, Math.round(anchor + between(rng, -80, 60)));
    strokes.push({
      pts,
      width: f1(between(rng, 1.5, 6)) / 100,
      color: chance(rng, 0.2) ? accent : pick(rng, BRUSH_BASE),
      clipped,
      startAt,
      drawMs: Math.round(between(rng, 120, 320)),
      holdMs: Math.round(between(rng, 80, 240)),
      fadeMs: Math.round(between(rng, 180, 420)),
    });
  }
  return strokes;
}
