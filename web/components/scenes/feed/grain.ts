/**
 * FEED PLATES — the GLOBAL grain-overlay draw, in one place.
 *
 * The heavy, always-on film grain flattened over the whole composite (above the
 * board) — the top-level "Add Noise" treatment, as opposed to the per-plate
 * FINISH grain (finish.ts), which is subtle, sits under the fx, and is only
 * sometimes drawn. This one is ALWAYS present; the seed only varies its
 * character — coarse grit vs fine speckle — and how hard it bites, both within a
 * deliberately heavy band so a plate never loses the grain.
 *
 * Its own seed stream ("grain"), independent of the "feed" and "finish" draws,
 * so adding it never shifts what clip / grade / finish a seed resolves to.
 */

import { mulberry32, subSeed } from "@/lib/scenes/rng";
import type { GrainSpec } from "./types";

export function pickGrain(seed: number): GrainSpec {
  const rng = mulberry32(subSeed(seed, "grain"));
  const coarse = rng() < 0.5;
  // always heavy — 0.74–0.98 overlay opacity.
  const opacity = Math.round((0.74 + rng() * 0.24) * 100) / 100;
  // fine → tile near 1:1 (crisp speckle); coarse → enlarged (chunky grit).
  const scale = coarse
    ? Math.round(230 + rng() * 90) // 230–320px
    : Math.round(150 + rng() * 50); // 150–200px
  return { coarse, opacity, scale };
}
