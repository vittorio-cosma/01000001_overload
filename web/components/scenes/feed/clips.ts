/**
 * FEED PLATES — the immersive-feed clip pool.
 *
 * The 10–15s loops that play behind every feed plate. One is chosen per draw
 * from the seeded rng (pickClip), so a given visit always gets the same clip but
 * no two draws match. Drop more .mp4s (video-only, faststart) into web/public/feed, each with a
 * same-named .jpg first-frame poster, and add their paths here — the pool grows with no other change.
 */

import { type Rng, pick } from "@/lib/scenes/rng";

export const CLIPS = [
  "/feed/naiad-01.mp4",
  "/feed/naiad-02.mp4",
  "/feed/naiad-03.mp4",
  "/feed/naiad-04.mp4",
  "/feed/naiad-05.mp4",
] as const;

/** The clip's first frame (same name, .jpg) — shown until the clip plays. */
export const posterFor = (clip: string): string => clip.replace(/\.mp4$/, ".jpg");

export const pickClip = (rng: Rng): string => pick(rng, CLIPS);
