/**
 * SCENE PLATES — where each chapter's plates drop into the prose.
 *
 * The manifest (manifest.ts) says WHAT each plate is and roughly where (zones);
 * this says exactly which paragraph it sits just BEFORE, matched by that
 * paragraph's opening text. The reader (components/manuscript.tsx) renders a
 * plate inline at that break. Append-only: a new chapter adds a key; existing
 * placements are not rewritten unless the author asks.
 *
 * Pure data. The anchor is a prefix of the target paragraph's plain text (not a
 * quote shown anywhere) — enough to identify the one paragraph, nothing more.
 */

import { SCENE_PLATES } from "./manifest";
import type { SceneSpec } from "./types";

/** A resolved placement: the plate's spec plus the paragraph it precedes. */
export type InlinePlacement = { spec: SceneSpec; anchor: string };

type Placement = { specKey: string; anchor: string };

const PLACEMENTS: Record<string, Placement[]> = {
  "01000001-a-monotonous-life": [
    // the waking-city monorail, just after the "[twenty-one point seven four
    // two metres]" line — i.e. before "The voice of a middle-aged man…"
    { specKey: "ch01-waking-city", anchor: "The voice of a middle-aged man" },
  ],
  "01000002-meteorite-strike": [
    // the black van at the icy-blue kerb, before the beggar's approach is cut
    // short by it ("He calmly moves forward…" → the van screeches to a halt).
    { specKey: "ch02-snowbound-abduction", anchor: "He calmly moves forward" },
  ],
};

/** The plates to render inline for a chapter, each paired with its spec. */
export function inlinePlatesFor(slug: string): InlinePlacement[] {
  const specs = SCENE_PLATES[slug] ?? [];
  return (PLACEMENTS[slug] ?? [])
    .map((p) => {
      const spec = specs.find((s) => s.key === p.specKey);
      return spec ? { spec, anchor: p.anchor } : null;
    })
    .filter((x): x is InlinePlacement => x !== null);
}
