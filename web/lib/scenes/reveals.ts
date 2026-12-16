/**
 * FEED REVEALS — where a chapter's one-shot feed plate opens inline.
 *
 * Unlike an inline plate (a block that is simply always there between two
 * paragraphs) or a floating plate (rides the gutter on scroll), a feed reveal is
 * CLOSED at rest: the prose reads completely normally, with no plate and no extra
 * break. When the reader scrolls the anchored seam into view it opens once — the
 * immersive feed plays, dissolves into the Naiads board, holds a beat, then
 * collapses back to nothing and never reopens. If the seam is never seen (a reader
 * who jumps straight to a later part), it never opens and never moves the text.
 *
 * Here we say WHICH paragraph the reveal opens just BEFORE, matched by that
 * paragraph's opening text — exactly like inline.ts / floating.ts. The reveal
 * therefore sits between the matched paragraph and the one above it. Pure data;
 * the anchor is a prefix of the target paragraph's plain text, enough to identify
 * the one paragraph and nothing more. Append-only.
 */

/** A resolved feed-reveal placement: a stable key + the paragraph it opens before. */
export type FeedRevealPlacement = { revealKey: string; anchor: string };

const PLACEMENTS: Record<string, FeedRevealPlacement[]> = {
  // Chapter 1 — the immersive-feed → Naiads board beat. It opens AFTER the whole
  // "dissolves … board floating before him … he returns to the gentle motion of
  // one of his favourite trains" paragraph, i.e. just before "Today he's more than
  // an hour ahead…". The reader finishes the dissolve beat, then watches it play.
  "01000001-a-monotonous-life": [{ revealKey: "naiads-feed", anchor: "Today he" }],
};

/** The feed reveals to wire into a chapter. */
export function feedRevealsFor(slug: string): FeedRevealPlacement[] {
  return PLACEMENTS[slug] ?? [];
}
