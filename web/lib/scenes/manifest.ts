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
  ],
  "01000002-meteorite-strike": [
    {
      key: "ch02-fermi-brainfarm",
      // the impact zone the Council turns to watch: the Fermi complex on the plains
      grounding:
        "The Fermi brainfarm on the grey lunar plains: eight black cubic hangars in a near-perfect square around a central hub, its antenna pulsing slow red light, against the dark lunar sky.",
      zones: [[0.26, 0.37]],
      // canon locks the exposed precast beams that break the black coating; hangar
      // form, hub shape and antenna type stay free.
      subject: { kind: "brainfarm", traits: { beams: "exposed" } },
      // an isolated complex: no neighbouring hangars on the far plain.
      setting: { kind: "lunar", exclude: ["far-hangars"] },
      // "the dark lunar sky" with Earth hanging; no air, so clear and hard-lit.
      sky: { time: "night", weather: "clear", celestial: "earth" },
      life: false, // "Nothing alive moves here."
      accents: [{ kind: "readout", anchor: "antennaTip", text: "FERMI" }],
    },
    {
      key: "ch02-snowbound-abduction",
      // the clear, icy-blue calm at the end of his run, the black van pulling up
      grounding:
        "The clear, icy-blue end of Michael's run: cold sunlight on the glass-and-steel towers, the black van pulled up at the kerb.",
      zones: [[0.9, 0.97]],
      subject: { kind: "van" }, // the black van; its form left free
      // the city, its ads projected not hoarded (no rooftop billboard), kept quiet.
      setting: { kind: "city", exclude: ["billboard"], traits: { ads: "sparse" } },
      // "a clear, icy blue" sky and cold daylight — the snow is underfoot, not falling.
      sky: { time: "midday", weather: "clear", celestial: "sun" },
      life: false,
      accents: [{ kind: "readout", anchor: "roof", text: "EBISU" }],
    },
  ],
};
