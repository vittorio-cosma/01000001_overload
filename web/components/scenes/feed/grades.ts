/**
 * FEED PLATES — the neon colour-grade subset.
 *
 * Each grade re-tones the clip into a futuristic / neon key: a CSS `filter` on
 * the video, a `tint` wash laid over it with `blend`, and a `glow` hue the light
 * fx + the board pick up so the whole plate agrees on one accent. A direction
 * draws its grade at random from its own subset of these keys (directions.ts),
 * so "amber alert" never lands on the abyssal direction, etc.
 *
 * The glow hues are the source frame's neon stabs — the same inks the glitch
 * collage prints with (lib/glitch SPOT_INKS) — so the two FX languages rhyme.
 */

import { type Rng, pick } from "@/lib/scenes/rng";
import type { Grade } from "./types";

/*
 * A MODERATE neon re-key — a clear colour cast, not a flat duotone. The hue comes
 * mainly from a hue-matched `tint` laid over the clip on `overlay` (tints the
 * mid-tones, keeps highlights/shadows), while the `filter` only adds punch — a
 * light `sepia` floor to warm-unify, `saturate` + `contrast` to pump. So the clip
 * clearly reads as graded toward the hue, but its own detail and colour survive.
 * Dial per grade on /dev/feed-grades (one clip, every grade): push by raising the
 * tint alpha / saturate; pull back by lowering them.
 */
export const GRADES: Record<string, Grade> = {
  cyan: {
    key: "cyan",
    label: "Cyan signal",
    filter: "sepia(0.3) saturate(1.7) contrast(1.1) brightness(0.92)",
    tint: "linear-gradient(135deg, rgba(10,210,210,0.42), rgba(20,70,200,0.34))",
    blend: "overlay",
    glow: "#19d3d3",
  },
  mint: {
    key: "mint",
    label: "Acid mint",
    filter: "sepia(0.3) saturate(1.7) contrast(1.08) brightness(0.95)",
    tint: "linear-gradient(140deg, rgba(90,240,195,0.4), rgba(16,165,160,0.34))",
    blend: "overlay",
    glow: "#64f0c8",
  },
  royal: {
    key: "royal",
    label: "Royal deep",
    filter: "sepia(0.3) saturate(1.75) contrast(1.12) brightness(0.84)",
    tint: "linear-gradient(160deg, rgba(40,70,230,0.48), rgba(6,14,80,0.44))",
    blend: "overlay",
    glow: "#3a5cff",
  },
  violet: {
    key: "violet",
    label: "Violet abyss",
    filter: "sepia(0.3) saturate(1.75) contrast(1.1) brightness(0.88)",
    tint: "linear-gradient(150deg, rgba(128,56,240,0.46), rgba(228,40,165,0.3))",
    blend: "overlay",
    glow: "#7a3cf0",
  },
  magenta: {
    key: "magenta",
    label: "Magenta burn",
    filter: "sepia(0.3) saturate(1.8) contrast(1.12) brightness(0.9)",
    tint: "linear-gradient(135deg, rgba(232,40,128,0.46), rgba(130,30,205,0.34))",
    blend: "overlay",
    glow: "#e6287d",
  },
  amber: {
    key: "amber",
    label: "Amber alert",
    filter: "sepia(0.35) saturate(1.7) contrast(1.08) brightness(1)",
    tint: "linear-gradient(135deg, rgba(243,160,42,0.42), rgba(205,45,55,0.32))",
    blend: "overlay",
    glow: "#f0a030",
  },
};

export const pickGrade = (rng: Rng, keys: readonly string[]): Grade =>
  GRADES[pick(rng, keys)] ?? GRADES.cyan;
