/**
 * INTERFERENCE — seeded randomness for the glitch-collage layer.
 *
 * One seed is rolled per pageload (a "visit"); everything the layer places or
 * schedules derives from it, so a visit is internally stable but no two visits
 * dress the page the same way. The engine lives in glitch-layer.tsx — this
 * module is pure data: no DOM, no timers.
 */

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

/** Margin scatter — bitmap glyphs pinned in the gutters outside the measure. */
export type GlyphSpec = {
  ch: string;
  side: "left" | "right";
  top: number; // vh
  off: number; // px outward from the text column edge
  size: number; // px
  rot: number; // deg (0 or sideways)
  accent: boolean;
};

/** Halftone sticker cutouts — collage graphics that peek in during bursts. */
export type CutoutSpec = {
  kind: number; // motif family in components/cutout-art.tsx
  vs: number; // variant seed — the family's discrete + continuous choices
  side: "left" | "right";
  top: number; // vh
  size: number; // px (width; height follows)
  rot: number; // deg
  dot: number; // halftone dot radius
  stay: boolean; // landing only: pasted on permanently
};

export type Scatter = { glyphs: GlyphSpec[]; cutouts: CutoutSpec[] };

const GLYPHS = ["▲", "▼", "■", "▞", "▚", "╳", "01000001", "0100", "◤", "▙"] as const;

/** Keep in sync with FAMILIES.length in components/cutout-art.tsx. */
export const MOTIF_POOL = 27;

/** Eyes headline the collage; the rest of the library shares the remainder. */
function pickKind(rng: Rng): number {
  const r = rng();
  if (r < 0.3) return 0; // open eye
  if (r < 0.36) return 1; // closed eye
  return 2 + Math.floor(rng() * (MOTIF_POOL - 2));
}

export function rollCutout(rng: Rng, stay: boolean): CutoutSpec {
  return {
    kind: pickKind(rng),
    vs: Math.floor(rng() * 0xffffffff),
    side: rng() < 0.5 ? "left" : "right",
    top: between(rng, 16, 74),
    size: between(rng, 52, 96),
    rot: between(rng, -18, 18),
    dot: between(rng, 1.1, 1.8),
    stay,
  };
}

export function makeScatter(rng: Rng, variant: Variant): Scatter {
  const glyphs: GlyphSpec[] = [];
  const nG = variant === "landing" ? 8 : 5 + Math.floor(rng() * 3);
  for (let i = 0; i < nG; i++) {
    glyphs.push({
      ch: pick(rng, GLYPHS),
      side: rng() < 0.5 ? "left" : "right",
      top: between(rng, 12, 86),
      off: between(rng, 36, 150),
      size: between(rng, 9, 15),
      rot: rng() < 0.7 ? 0 : pick(rng, [-90, 90] as const),
      accent: rng() < 0.3,
    });
  }
  const cutouts: CutoutSpec[] = [];
  const nC = variant === "landing" ? 5 : 3;
  for (let i = 0; i < nC; i++) {
    cutouts.push(rollCutout(rng, variant === "landing" && i < 2));
  }
  return { glyphs, cutouts };
}

/** Burst recipes, weighted: mostly whispers, occasionally the full tear. */
export type Recipe = "micro" | "slice" | "heavy";

export function pickRecipe(rng: Rng): Recipe {
  const r = rng();
  return r < 0.5 ? "micro" : r < 0.85 ? "slice" : "heavy";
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
