/**
 * METEORITE STRIKES — where a chapter's one-shot meteorite strike fires.
 *
 * Unlike a scene plate (a drawn illustration dropped between two paragraphs), a
 * strike is an effect ON the prose itself: when the reader scrolls the anchored
 * paragraph into view, a swarm of meteorites sweeps in from beyond the upper-left
 * of the page and crashes onto the text, which trembles — once. It fires exactly
 * once and never again; a reader who jumps past the anchor never triggers it, and
 * the layout never moves (the strike is a fixed overlay + transform-only shake).
 * Faraday and prefers-reduced-motion show nothing.
 *
 * Here we say WHICH paragraph the strike hits, matched by that paragraph's opening
 * text — exactly like inline.ts / reveals.ts. Pure data; append-only. The anchor
 * is a prefix of the target paragraph's plain text, enough to identify the one
 * paragraph and nothing more.
 */

/** A resolved strike placement: a stable key + the paragraph it strikes. */
export type StrikePlacement = { strikeKey: string; anchor: string };

const PLACEMENTS: Record<string, StrikePlacement[]> = {
  // Chapter 2 — the swarm hits the line that names the tremor. As "Then, a tremor."
  // scrolls into view, the meteorites crash onto the text and it shakes, once.
  "01000002-meteorite-strike": [{ strikeKey: "tremor", anchor: "Then, a tremor" }],
};

/** The meteorite strikes to wire into a chapter. */
export function strikesFor(slug: string): StrikePlacement[] {
  return PLACEMENTS[slug] ?? [];
}
