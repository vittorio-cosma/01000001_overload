/**
 * FEED PLATES — the persistent film finish (the "noise" layer).
 *
 * A plate wears a seeded random 1–2 of {grain, noise, stripes, halftone} PLUS a
 * constant slight chromatic aberration (always on, not in the pool). This is the
 * treatment that makes the clip read as a stylised feed rather than raw footage —
 * distinct from the transient static FLASH, which bursts on top for a fraction of
 * a second (static-flash.tsx).
 *
 * The pick lives here, in one place, so the stage and the dev gallery label the
 * same seed identically.
 */

import { mulberry32, subSeed, type Rng } from "@/lib/scenes/rng";
import type { FinishKind } from "./types";

export const FINISH_POOL: readonly FinishKind[] = ["grain", "noise", "stripes", "halftone"];

/** Seeded Fisher–Yates sample of n distinct finish kinds. */
function sampleFinish(rng: Rng, n: number): FinishKind[] {
  const a = [...FINISH_POOL];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

/** The per-plate finish combo: a random 1–2 of the pool, on its own sub-seed so
 *  it never shifts the clip/grade pick. Aberration is always on, separately. */
export function pickFinish(seed: number): FinishKind[] {
  const rng = mulberry32(subSeed(seed, "finish"));
  return sampleFinish(rng, rng() < 0.5 ? 2 : 1);
}
