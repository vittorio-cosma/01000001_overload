/**
 * FEED PLATES — the per-seed board look.
 *
 * The Naiads subscription board changes every draw. It varies across four
 * independent dimensions — frame shape, title font, CTA button shape, and the
 * emblem logo — each drawn from the board's OWN seed stream ("board"), so
 * rerolling the board never shifts the clip / grade / finish / grain pick.
 *
 * Every combination still reads as the canon "gothic-themed board": the shapes
 * are arches and stone tablets, the fonts are serif/fantasy, the emblems are
 * abyssal/water sigils for "Naiads: Echoes of the Abyss". 4 × 4 × 4 × 5 = 320
 * boards, so the subscription card looks hand-made each time.
 */

import { mulberry32, subSeed, pick } from "@/lib/scenes/rng";
import type { BoardSpec, BoardShape, BoardFont, BoardCta, BoardLogo } from "./types";

const SHAPES: readonly BoardShape[] = ["arch", "lancet", "plaque", "tomb"];
const FONTS: readonly BoardFont[] = ["serif", "fantasy", "didone", "engraved"];
const CTAS: readonly BoardCta[] = ["pill", "block", "cut", "archTop"];
const LOGOS: readonly BoardLogo[] = ["trident", "wave", "crescent", "droplet", "sigil"];

export function pickBoard(seed: number): BoardSpec {
  // one stream for the board, separate from "feed" (clip/grade) and the finish /
  // grain streams, so the board can vary without disturbing the footage pick.
  const rng = mulberry32(subSeed(seed, "board"));
  const shape = pick(rng, SHAPES);
  const font = pick(rng, FONTS);
  const cta = pick(rng, CTAS);
  const logo = pick(rng, LOGOS);
  return { shape, font, cta, logo };
}
