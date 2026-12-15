/**
 * SCENE PLATES — seeded randomness.
 *
 * Every random choice a plate makes flows from one plate seed. Each layer
 * derives its own sub-seed from `plateSeed + layerKey`, so rerolling one layer
 * never disturbs another. Within a layer the engine resolves its DISCRETE
 * choices up front (resolve.ts) from the layer's "resolve" stream, and the
 * renderer draws CONTINUOUS jitter from the layer's separate "draw" stream.
 *
 * All randomness comes from mulberry32 (lib/glitch.ts). Zero Math.random,
 * zero Date.now — the same inputs always draw the same plate.
 */

import { mulberry32, type Rng } from "@/lib/glitch";

export type { Rng };
export { mulberry32 };

/** FNV-1a over a string, mixed with a numeric seed. Stable across runs. */
export function subSeed(seed: number, key: string): number {
  let h = (seed >>> 0) ^ 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Hash any mix of strings and numbers into a plate seed. Used for
 *  hash(chapterSlug + scene.key + variant). */
export function hashSeed(...parts: (string | number)[]): number {
  let h = 0x811c9dc5;
  const s = parts.join("");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** The resolve stream for a layer: discrete, lockable choices. */
export const resolveRng = (layerSeed: number): Rng => mulberry32(subSeed(layerSeed, "resolve"));

/** The draw stream for a layer: continuous jitter inside a renderer. Separate
 *  from the resolve stream so picks and jitter never correlate. */
export const drawRng = (layerSeed: number): Rng => mulberry32(subSeed(layerSeed, "draw"));

/* --------------------------------------------------------------- helpers */

export const pick = <T,>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];

export const between = (rng: Rng, lo: number, hi: number): number => lo + rng() * (hi - lo);

export const chance = (rng: Rng, p: number): boolean => rng() < p;

export const int = (rng: Rng, lo: number, hi: number): number =>
  lo + Math.floor(rng() * (hi - lo + 1));

/** Round to one decimal — keeps emitted SVG coordinates tidy. */
export const f1 = (n: number): number => Number(n.toFixed(1));

/**
 * Weighted pick from parallel option / weight arrays. Falls back to the last
 * option if the weights sum oddly. Used where a free draw should lean toward a
 * sensible default (clear skies more often than rain).
 */
export function weighted<T>(rng: Rng, xs: readonly T[], weights: readonly number[]): T {
  const total = weights.reduce((s, w) => s + w, 0);
  let r = rng() * total;
  for (let i = 0; i < xs.length; i++) {
    r -= weights[i];
    if (r <= 0) return xs[i];
  }
  return xs[xs.length - 1];
}
