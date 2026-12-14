/**
 * INTERFERENCE — seeded randomness for the glitch-collage layer.
 *
 * One seed is rolled per pageload (a "visit"); everything the layer places or
 * schedules derives from it, so a visit is internally stable but no two visits
 * dress the page the same way. The engine lives in glitch-layer.tsx — this
 * module is pure data: no DOM, no timers.
 *
 * Three scatter families ride on the burst engine:
 *   · GLYPHS  — small faint bitmap marks; in a chapter they are pinned to the
 *               prose itself and scroll with it.
 *   · CUTOUTS — the halftone sticker library (components/cutout-art.tsx),
 *               always on, each adrift on its own path in the gutters.
 *   · TAPES   — torn broadcast strips: the authority voice of an emergency
 *               feed, taped at the frame edges.
 *
 * In a chapter the rolls keep a loose grip on the prose: the chapter manifest
 * (lib/semantics.ts) zones motifs and tape lines to reading progress, and
 * whatever is in zone takes most picks — the rest stays generic noise.
 */

import type { ChapterSemantics } from "./semantics";

export type Rng = () => number;

/** Mulberry32 — small, fast, plenty for set dressing. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rollSeed(): number {
  return (Math.random() * 0x100000000) >>> 0;
}

const pick = <T,>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];
const between = (rng: Rng, lo: number, hi: number) => lo + rng() * (hi - lo);

export type Variant = "reader" | "landing";

/** Margin scatter — bitmap glyphs in the gutters outside the measure. */
export type GlyphSpec = {
  ch: string;
  side: "left" | "right";
  top: number; // landing: vh · reader: % of the whole document (rides with it)
  off: number; // px outward from the text column edge
  size: number; // px
  rot: number; // deg (0 or sideways)
  accent: boolean;
};

/** Halftone sticker cutouts — always-on collage graphics adrift in the gutters. */
export type CutoutSpec = {
  kind: number; // motif family in components/cutout-art.tsx (or semantic-art.tsx when sem)
  sem?: boolean; // true → kind indexes SEM_FAMILIES in components/semantic-art.tsx
  vs: number; // variant seed — the family's discrete + continuous choices
  side: "left" | "right";
  top: number; // vh
  size: number; // px (width; height follows)
  rot: number; // deg
  dot: number; // halftone dot radius
  ampx: number; // px of drift toward the text column — the approach-and-turn-back range
  ampy: number; // px of vertical drift (signed)
  dur: number; // s — one drift leg
  delay: number; // s (negative: starts mid-leg so the fleet never moves in step)
  wob: number; // deg of rotation wobble across a leg
  /* runtime fields set by the pointer engine (glitch-layer.tsx), never rolled */
  home?: { x: number; y: number }; // px offset from the seeded base after the reader drags it
  gone?: boolean; // peeled off — hidden until its respawn timer replaces it
  born?: boolean; // just pasted — plays the slap-down entrance once
};

/** Torn broadcast strips — emergency-feed authority text taped at the frame edges. */
export type TapeSpec = {
  text: string;
  side: "left" | "right";
  top: number; // vh
  edge: number; // px in from the viewport edge
  size: number; // px font
  rot: number; // deg
  tone: "ink" | "paper" | "alert";
  flash: boolean; // burst-only: taped up while data-glitch is set
  fdur: number; // s — dropout flicker period
};

export type Scatter = { glyphs: GlyphSpec[]; cutouts: CutoutSpec[]; tapes: TapeSpec[] };

export const GLYPHS = ["▲", "▼", "■", "▞", "▚", "╳", "01000001", "0100", "◤", "▙"] as const;

/** Keep in sync with FAMILIES.length in components/cutout-art.tsx. */
export const MOTIF_POOL = 27;

/** Eyes headline the collage; the rest of the library shares the remainder. */
function pickKind(rng: Rng): number {
  const r = rng();
  if (r < 0.3) return 0; // open eye
  if (r < 0.36) return 1; // closed eye
  return 2 + Math.floor(rng() * (MOTIF_POOL - 2));
}

/** Is the reading position inside any of the zones? */
export function inZone(zones: readonly Zone[], progress: number): boolean {
  return zones.some(([a, b]) => progress >= a && progress <= b);
}
type Zone = readonly [number, number];
export type StickerPick = { kind: number; sem: boolean };

/**
 * Pick a sticker design. When the chapter declares motifs for this stretch of
 * the text they take most rolls (~65%, weight-proportional); the remainder —
 * and any stretch with nothing in zone — stays generic library noise, so the
 * collage echoes the prose without turning into illustration.
 */
export function pickSticker(rng: Rng, sem: ChapterSemantics | null, progress: number): StickerPick {
  if (sem && rng() < 0.65) {
    const live = sem.motifs.filter((m) => inZone(m.zones, progress));
    if (live.length) {
      let r = rng() * live.reduce((s, m) => s + m.weight, 0);
      for (const m of live) {
        r -= m.weight;
        if (r <= 0) return { kind: m.kind, sem: true };
      }
      return { kind: live[live.length - 1].kind, sem: true };
    }
  }
  return { kind: pickKind(rng), sem: false };
}

export function rollCutout(rng: Rng, picked?: StickerPick): CutoutSpec {
  const p = picked ?? { kind: pickKind(rng), sem: false };
  return {
    kind: p.kind,
    sem: p.sem,
    vs: Math.floor(rng() * 0xffffffff),
    side: rng() < 0.5 ? "left" : "right",
    top: between(rng, 14, 76),
    size: between(rng, 54, 108),
    rot: between(rng, -18, 18),
    dot: between(rng, 1.1, 1.8),
    ampx: between(rng, 10, 30),
    ampy: between(rng, -24, 24),
    dur: between(rng, 7, 15),
    delay: -between(rng, 0, 12),
    wob: between(rng, -5, 5),
  };
}

/** Broadcast-strip copy — the register of a feed that wants you calm. HUD text, not canon prose. */
export const TAPES = [
  "PLEASE STAND BY",
  "THIS IS NOT A TEST",
  "DO NOT ADJUST YOUR FEED",
  "SIGNAL LOST",
  "NO CARRIER",
  "AWAITING RETRANSMISSION",
  "EMERGENCY BROADCAST",
  "STAY WHERE YOU ARE",
  "LIVE ● FEED 7",
  "CH 01",
  "PLAY ▶",
  "01000001",
] as const;

const pad2 = (n: number) => String(n).padStart(2, "0");

/**
 * One pool for every tape pick — the scatter roll and the click-retune both
 * draw from here. `extra` carries the chapter's in-zone lines: when present
 * they take about half the picks, the rest stays the generic broadcast pool.
 */
export function rollTapeText(rng: Rng, extra?: readonly string[]): string {
  if (extra?.length && rng() < 0.5) return pick(rng, extra);
  return rng() < 0.22
    ? `REC ● ${pad2(Math.floor(rng() * 24))}:${pad2(Math.floor(rng() * 60))}:${pad2(Math.floor(rng() * 60))}`
    : pick(rng, TAPES);
}

export function rollTape(rng: Rng, flash: boolean, extra?: readonly string[]): TapeSpec {
  const text = rollTapeText(rng, extra);
  const r = rng();
  return {
    text,
    side: rng() < 0.5 ? "left" : "right",
    top: between(rng, 8, 88),
    edge: between(rng, 6, 22),
    size: between(rng, 8.5, 11.5),
    rot: between(rng, -6, 6),
    tone: r < 0.62 ? "ink" : r < 0.88 ? "paper" : "alert",
    flash,
    fdur: between(rng, 6, 13),
  };
}

/** A smaller sticker pasted next to its parent — the "multiply" poke reaction. */
export function rollSibling(rng: Rng, parent: CutoutSpec, picked?: StickerPick): CutoutSpec {
  const c = rollCutout(rng, picked);
  return {
    ...c,
    side: parent.side,
    top: Math.min(88, Math.max(4, parent.top + (rng() - 0.5) * 16)),
    size: Math.max(34, parent.size * (0.45 + rng() * 0.2)),
  };
}

/**
 * Dress a visit. `pages` = document height in viewports (reader only): glyph
 * count scales with chapter length because the glyphs ride with the prose.
 */
export function makeScatter(
  rng: Rng,
  variant: Variant,
  pages = 1,
  sem: ChapterSemantics | null = null,
  progress = 0,
): Scatter {
  const glyphs: GlyphSpec[] = [];
  const nG = variant === "landing" ? 10 : Math.min(84, Math.round((8 + rng() * 4) * pages));
  for (let i = 0; i < nG; i++) {
    glyphs.push({
      ch: sem?.glyphs?.length && rng() < 0.25 ? pick(rng, sem.glyphs) : pick(rng, GLYPHS),
      side: rng() < 0.5 ? "left" : "right",
      top: variant === "landing" ? between(rng, 12, 86) : between(rng, 1.5, 98.5),
      off: between(rng, 36, 150),
      size: between(rng, 9, 15),
      rot: rng() < 0.7 ? 0 : pick(rng, [-90, 90] as const),
      accent: rng() < 0.3,
    });
  }
  const cutouts: CutoutSpec[] = [];
  const nC = variant === "landing" ? 9 : 7;
  for (let i = 0; i < nC; i++) cutouts.push(rollCutout(rng, pickSticker(rng, sem, progress)));
  const lines = sem ? sem.tapes.filter((t) => inZone(t.zones, progress)).map((t) => t.text) : undefined;
  const tapes: TapeSpec[] = [];
  const nT = variant === "landing" ? 4 : 3;
  for (let i = 0; i < nT; i++) tapes.push(rollTape(rng, false, lines));
  for (let i = 0; i < 2; i++) tapes.push(rollTape(rng, true, lines));
  return { glyphs, cutouts, tapes };
}

/** Burst recipes, weighted loud: whispers still lead, but the tears come often. */
export type Recipe = "micro" | "slice" | "heavy";

export function pickRecipe(rng: Rng): Recipe {
  const r = rng();
  return r < 0.35 ? "micro" : r < 0.75 ? "slice" : "heavy";
}

/** How long data-glitch stays on <html> — matches the longest CSS animation. */
export const BURST_MS: Record<Recipe, number> = { micro: 260, slice: 480, heavy: 780 };

/** System notes for the heavy-tear stamp. HUD copy, not canon prose. */
export const STAMPS = [
  "UPLINK DEGRADED",
  "PACKET LOSS",
  "SIGNAL REACQUIRED",
  "FEED INTEGRITY 61%",
] as const;
