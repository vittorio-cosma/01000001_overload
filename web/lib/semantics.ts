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
};
