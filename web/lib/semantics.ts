/**
 * SEMANTIC INTERFERENCE — per-chapter manifests for the glitch-collage layer.
 *
 * The ambient noise keeps a loose grip on the prose: each chapter declares the
 * motifs, tape lines and extra glyphs its text supports, and WHERE in the
 * chapter they belong (zones = fractions of reading progress, 0..1). The
 * engine biases its rolls toward whatever is in zone, mixed with the generic
 * library so the collage never turns into illustration.
 *
 * Pure data — no DOM, no randomness. The matching art lives in
 * components/semantic-art.tsx (kind = index into SEM_FAMILIES there).
 * New chapters get an entry via the semantic-elements skill.
 */

// Per-chapter pseudocode-motion override (semantic-elements skill §9). Type-only
// re-export so a chapter's entry below can reach it from this module; the runtime
// engine lives in lib/pseudocode-motion.ts and keeps this file DOM-free.
export type { PseudoOverride } from "@/lib/pseudocode-motion";
import type { PseudoOverride } from "@/lib/pseudocode-motion";

export type Zone = [number, number]; // chapter-progress fractions 0..1

export type SemanticMotif = {
  key: string; // "elf", "metro", ...
  kind: number; // index into SEM_FAMILIES in components/semantic-art.tsx
  zones: Zone[]; // where in the chapter this motif is in context ([[0, 1]] = whole chapter)
  weight: number; // relative pull inside its zones (1 = normal)
};

export type TapeLine = { text: string; zones: Zone[] };

export type ChapterSemantics = {
  motifs: SemanticMotif[];
  tapes: TapeLine[];
  glyphs?: string[]; // optional extra glyph characters for this chapter
  pseudo?: PseudoOverride[]; // optional pseudocode-motion overrides (skill §9)
};

export const SEMANTICS: Record<string, ChapterSemantics> = {
  "01000001-a-monotonous-life": {
    motifs: [
      { key: "elf", kind: 0, zones: [[0, 0.09]], weight: 1.2 }, // the sleepy Naiad, pointed ears
      { key: "game", kind: 1, zones: [[0, 0.2], [0.55, 0.68]], weight: 1 }, // RPG universe, Kano Draws gear
      { key: "samurai", kind: 2, zones: [[0.07, 0.2], [0.78, 0.9]], weight: 1 }, // colourful samurai armour; "Jason-dono"
      { key: "metro", kind: 3, zones: [[0, 0.22], [0.33, 0.48]], weight: 1.2 }, // monorail, Bakerloo Line, missed stop
      { key: "horse", kind: 4, zones: [[0.09, 0.32], [0.36, 0.46]], weight: 1.2 }, // riding, theft, dressage
      { key: "chicken", kind: 5, zones: [[0.12, 0.27]], weight: 1.3 }, // animal-to-food rabbit hole
      { key: "compass", kind: 6, zones: [[0.03, 0.15]], weight: 0.8 }, // his two-arrow widget
      { key: "bicycle", kind: 7, zones: [[0.11, 0.21]], weight: 0.8 }, // the stolen racing bicycle
      { key: "ant", kind: 8, zones: [[0.02, 0.12]], weight: 0.8 }, // the thuggish ad-ant
      { key: "armchair", kind: 9, zones: [[0, 0.09], [0.52, 0.68]], weight: 0.9 }, // the heartbeat of his life
      { key: "coffee", kind: 10, zones: [[0.52, 0.85]], weight: 1.1 }, // liquid salvation machine, the bet
      { key: "faraday", kind: 11, zones: [[0.52, 0.65], [0.76, 0.97]], weight: 1.2 }, // server room, the cage
      { key: "bag", kind: 12, zones: [[0.34, 0.49]], weight: 1 }, // the bento bag, LOST stripes
      { key: "asteroids", kind: 13, zones: [[0.42, 0.54], [0.9, 1]], weight: 1.4 }, // the Moon, the swarm
    ],
    tapes: [
      { text: "NAIADS BETA", zones: [[0, 0.09]] },
      { text: "21.742M", zones: [[0.1, 0.18]] },
      { text: "BAKERLOO LINE", zones: [[0.11, 0.2]] },
      { text: "MIND THE GAP", zones: [[0.3, 0.46]] },
      { text: "GET OFF NOW!", zones: [[0.33, 0.43]] },
      { text: "BAG LOST!", zones: [[0.36, 0.47]] },
      { text: "SINGLE ESPRESSO", zones: [[0.52, 0.76]] },
      { text: "TEN KILOBITS", zones: [[0.7, 0.88]] },
      { text: "CONTINUE? 9", zones: [[0, 0.1], [0.55, 0.68]] },
      { text: "NO CASUALTIES EXPECTED", zones: [[0.93, 1]] },
    ],
    glyphs: ["Ŧ", "01110100"],
  },
  "01000002-meteorite-strike": {
    motifs: [
      // kind indices into SEM_FAMILIES: asteroids 13, faraday 11, brainfarm 15,
      // core 16, antenna 17, bot 18, workbot 19, bin 20, boxing 21, bell 22,
      // van 23, hotdog 24.
      { key: "asteroids", kind: 13, zones: [[0, 0.14], [0.4, 0.52]], weight: 1.6 }, // the dozen objects flying towards the Moon; the swarm
      { key: "brainfarm", kind: 15, zones: [[0.1, 0.34], [0.4, 0.52]], weight: 2 }, // the black Kubrick-cube warehouses, eight in a square
      { key: "core", kind: 16, zones: [[0.13, 0.22], [0.33, 0.45]], weight: 2 }, // CBUs, 6,084 per cube, the pavilion of his copies, shattered cores
      { key: "faraday", kind: 11, zones: [[0.15, 0.24], [0.62, 0.78]], weight: 1.3 }, // the cube's wired-glass window; Michael's server room and cage
      { key: "antenna", kind: 17, zones: [[0.18, 0.27], [0.46, 0.53]], weight: 1 }, // the hub's tall antenna, pulsing slow red light
      { key: "bot", kind: 18, zones: [[0.3, 0.52]], weight: 1 }, // the maintenance bots in the aisles as the swarm hits
      { key: "bell", kind: 22, zones: [[0.61, 0.72], [0.85, 0.9]], weight: 1 }, // the bell tower in snow; bells in his head; the ring bell
      { key: "hotdog", kind: 24, zones: [[0.78, 0.9]], weight: 1 }, // the hotdog stand in the alley behind the office
      { key: "bin", kind: 20, zones: [[0.79, 0.92]], weight: 2 }, // the metal bin he plunges his head into
      { key: "boxing", kind: 21, zones: [[0.84, 0.92]], weight: 1.4 }, // the red gloves, the boxing-ring hallucination
      { key: "van", kind: 23, zones: [[0.92, 1]], weight: 1.6 }, // the black van that takes him
      { key: "workbot", kind: 19, zones: [[0.92, 1]], weight: 3 }, // the two-metre white industrial abductor
    ],
    tapes: [
      { text: "PLEASE STAND BY", zones: [[0, 0.5]] },
      { text: "NO MINDS LOST", zones: [[0.04, 0.16]] },
      { text: "EXTERNAL IMPACT", zones: [[0.42, 0.52]] },
      { text: "GROUND SHOCK 8.2 g", zones: [[0.42, 0.5]] },
      { text: "SIGNAL LOST", zones: [[0.44, 0.53]] },
      { text: "0.004% DATA LOSS", zones: [[0.5, 0.56]] },
      { text: "NEW RECORD +200 BITS", zones: [[0.49, 0.58]] },
      { text: "FARADAY ACTIVE", zones: [[0.64, 0.78]] },
      { text: "EBISU SHINE", zones: [[0.93, 1]] },
    ],
    glyphs: ["01001101", "01101001"], // bytes from his binary recitation ("Mi…")
  },
  "01000007-the-split": {
    motifs: [
      { key: "armchair", kind: 9, zones: [[0, 0.4]], weight: 1.2 }, // the chair that is the wrong colour
      { key: "typewriter", kind: 25, zones: [[0, 0.25]], weight: 1.6 }, // on the desk in the grey room
      { key: "shoe", kind: 26, zones: [[0.6, 0.9]], weight: 1.6 }, // one shoe on, the other thrown
      { key: "cuffs", kind: 27, zones: [[0.7, 0.95]], weight: 1.6 }, // he was out of them again
    ],
    tapes: [
      { text: "UPLOAD COMPLETE", zones: [[0, 0.2]] },
      { text: "RENTED HARDWARE", zones: [[0.15, 0.52]] },
      { text: "ONE SHOE MISSING", zones: [[0.63, 0.88]] },
      { text: "39.5°C", zones: [[0.85, 1]] },
    ],
  },
};
