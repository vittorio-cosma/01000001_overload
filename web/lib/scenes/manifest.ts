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
      accents: [{ kind: "readout", anchor: "roof", text: "21.742M" }], // the rail line's height, flashing by the column
    },
    {
      key: "ch01-monorail-commute",
      // the monorail named outright: large windows, buzzing 21.742 m above the ground
      grounding:
        "The monorail with large windows buzzing 21.742 m above the city at dawn, the view impressive at this hour.",
      zones: [[0.06, 0.24]],
      subject: { kind: "monorail", traits: { windows: ["strip", "panoramic"] } }, // large windows; never portholes
      setting: { kind: "city", exclude: ["billboard"], traits: { ads: ["sparse", "hero", "glitch"] } },
      sky: { time: "dawn", weather: "clear", celestial: "sun" },
      accents: [{ kind: "readout", anchor: "roof", text: "21.742M" }], // the digital metre flashing by the rail column
    },
  ],
};
