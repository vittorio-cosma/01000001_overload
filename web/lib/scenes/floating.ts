/**
 * FLOATING SCENE PLATES — where each chapter's floating illustrations attach.
 *
 * Unlike an inline plate (which sits as a block between two paragraphs), a
 * floating plate lives in the side gutter and drifts past its anchored
 * paragraph as the reader scrolls (components/scenes/floating/floating-plate.tsx).
 * Here we say WHICH paragraph it rides alongside, matched by that paragraph's
 * opening text — exactly like inline.ts. Append-only: a new chapter adds a key;
 * existing placements are not rewritten unless the author asks.
 *
 * Pure data. The anchor is a prefix of the target paragraph's plain text (not a
 * quote shown anywhere) — enough to identify the one paragraph, nothing more.
 */

/** A resolved floating placement: a stable key + the paragraph it rides. */
export type FloatingPlacement = { anchorKey: string; anchor: string };

const PLACEMENTS: Record<string, FloatingPlacement[]> = {
  // Chapter 4 — the Kano Draws dojo samurai as a callback, riding the beat where
  // Michael is "back … sinking into the latest RPG". The sole RPG/game beat
  // outside chapter 1, and ch4 is the most virtual-world/avatar-dense chapter.
  "01000004-new-and-old": [
    { anchorKey: "dojo", anchor: "The stream shifts again: Caine had received a ping" },
  ],
};

/** The floating plates to render for a chapter. */
export function floatingPlatesFor(slug: string): FloatingPlacement[] {
  return PLACEMENTS[slug] ?? [];
}
