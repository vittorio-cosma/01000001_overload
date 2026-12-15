/**
 * SCENE PLATES — per-chapter scene manifest.
 *
 * The scene specs for each chapter, keyed by slug, authored by the
 * /semantic-elements skill: one entry per illustrated moment, grounded in what
 * the chapter text contains, spread across the chapter with zones. Pure data —
 * no DOM, no randomness.
 *
 * The reader wiring (which scene shows where, and how) is a separate, later
 * task; this file is just the store the skill appends to. Append-only: never
 * rewrite another chapter's entry unless the author asks.
 *
 * Placement contract for that wiring: a plate interrupts the prose as a
 * full-text-column block between two paragraphs (not gutter marginalia). It may
 * bleed past the column edges, and some layers are deliberately unbound from the
 * measure, spilling into the outer page margins. Faraday mode strips every plate,
 * as it strips the rest of the world layer. A spec's `zones` mark where in the
 * chapter the plate drops in.
 */

import type { SceneSpec } from "./types";

export const SCENE_PLATES: Record<string, SceneSpec[]> = {
  "01000001-a-monotonous-life": [
    {
      key: "ch01-waking-city",
      // the chapter's first image: New York waking, seen from the monorail he rides
      grounding:
        "Seven o'clock sunrise over New York from the monorail: a pale blade of light, long shadows down the concrete towers.",
      zones: [[0, 0.12]],
      subject: { kind: "monorail" }, // the train he is on; the opening fixes nothing about its form yet
      // ads reach this world through sight, not rooftop hoardings: the projected
      // AR adverts always run (never "off"), the rooftop billboard never does.
      setting: { kind: "city", exclude: ["billboard"], traits: { ads: ["sparse", "hero", "glitch"] } },
      sky: { time: "dawn", weather: "clear", celestial: "sun" },
      accents: [{ kind: "readout", anchor: "pylon", text: "21.742M" }], // the rail's height, tagged at the pylon that holds it up (static, off-centre), not the moving train
    },
    {
      key: "ch01-faraday-cage-bet",
      // the bet is settled in the server room: a heavy steel door that is itself a
      // Faraday cage, a fixed terminal by it showing more than a thousand 0s and 1s
      grounding:
        "The Faraday cage bet: a heavy steel door onto the server room that doubles as a cage, its terminal showing more than a thousand 0s and 1s.",
      // the author's placement is paragraphs 193, 285, 287, 305, 311 and 327; given here
      // as progress fractions inside the chapter's two faraday windows (see lib/semantics.ts),
      // on a nominal 360-paragraph length, as the manuscript is not read here.
      zones: [
        [0.535, 0.538], // para 193
        [0.79, 0.793], // para 285
        [0.796, 0.799], // para 287
        [0.846, 0.849], // para 305
        [0.863, 0.865], // para 311
        [0.907, 0.91], // para 327
      ],
      subject: { kind: "faraday-door" }, // the heavy steel door; the text fixes nothing about its style
      setting: { kind: "server-room" }, // interior: the room-light layer stands in for the sky
      life: false, // a sealed room: no sky, no life
      texture: ["clean", "scanlines"], // constrained; the frame is left free
      accents: [{ kind: "readout", anchor: "window", format: "bits" }], // digits revealed, tagged at the window
    },
  ],
};
