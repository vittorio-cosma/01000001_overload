import type { CSSProperties } from "react";

/**
 * The chapter title's ORNATE opening capital. The LETTER is fixed — always the
 * title's first character, forced to a capital — and never changes. What varies
 * per visit is the DRESSING: size (always larger than the running title),
 * display face, weight, italic, the set (kern + optical baseline), and a faint
 * palette-tinted flourish behind the cap.
 *
 * COLOUR is bound to the reader's palette: always the live `--accent` token
 * (theme- and palette-correct by construction — neutral teal-blue, phosphor
 * neon-green, sepia burnt-orange, …). Only its SHADE re-rolls, mixed toward the
 * ink, so the cap is always of the chosen palette yet never flat across visits.
 *
 * Randomness convention (web/README.md · lib/scenes/rng.ts): the draw here is a
 * pure function of its seed, so a given seed always dresses the capital the same
 * way. Fresh per-visit variety is NOT baked in here — it is injected on the
 * client by components/ornate-initial.tsx, which seeds the server + first paint
 * from the slug (deterministic, so no hydration mismatch) and then re-rolls with
 * a random seed on mount. The capital is therefore dressed anew on every reload,
 * yet stays reproducible for a given seed and safe to render on the server.
 * Structural layout (line-box) and the flourish painting live in globals.css
 * (`.tinitial`, `[data-fl]`); Faraday strips every axis back to plain title text.
 */

// Ornate display faces already bundled in app/layout.tsx (preload:false) — plus
// the reading serif, set grand. Each falls back through the serif stack.
const FACES = [
  "var(--font-board-fantasy)", // Pirata One — blackletter-ish
  "var(--font-board-serif)", // Cinzel — engraved caps
  "var(--font-board-didone)", // Playfair Display — high-contrast didone
  "var(--font-board-engraved)", // Cormorant SC — engraved small-caps
  "var(--serif)", // Literata — the reading face, enlarged
] as const;

// Faint palette-tinted flourish painted BEHIND the cap (globals.css, Immersive
// only — Faraday never matches the selector). Mostly absent.
const FLOURISHES = ["none", "none", "none", "wash", "rule"] as const;
export type Flourish = (typeof FLOURISHES)[number];

const WEIGHTS = [400, 600, 700, 800, 900] as const;

/** Mulberry32 — small, deterministic PRNG (same family as lib/glitch.ts). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable 32-bit string hash (FNV-1a). */
function hash(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Dress the opening capital from a seed. A string seed is hashed (the stable
 * per-chapter baseline used on the server); a number seed is used as-is (a
 * per-visit re-roll from the client). The letter itself is not decided here —
 * only how it is set. Returns the inline `style` plus the `flourish` token the
 * component writes to `data-fl` (globals.css paints it, Immersive only).
 */
export function ornateInitial(seed: string | number): {
  style: CSSProperties;
  flourish: Flourish;
} {
  const rng = mulberry32(typeof seed === "number" ? seed >>> 0 : hash(seed));
  const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];
  const size = 1.6 + rng() * 1.2; // 1.6–2.8× — always larger than the title
  // Colour is ALWAYS the palette accent; only its depth varies (65–100% accent,
  // the rest toward the ink). Mixing toward --ink shifts lightness/saturation
  // while keeping the palette hue, and stays legible on --bg in both themes.
  const accentPct = 65 + Math.round(rng() * 35); // 65–100%
  const kern = (0.015 + rng() * 0.045).toFixed(3); // 0.015–0.06em — set to the title
  const drop = (0.04 + rng() * 0.08).toFixed(3); // optical baseline, 0.04–0.12em
  return {
    style: {
      fontSize: `${size.toFixed(2)}em`,
      fontFamily: `${pick(FACES)}, var(--serif), serif`,
      fontWeight: pick(WEIGHTS),
      fontStyle: rng() < 0.5 ? "italic" : "normal",
      color: `color-mix(in srgb, var(--accent) ${accentPct}%, var(--ink))`,
      marginRight: `${kern}em`,
      verticalAlign: `-${drop}em`,
    },
    flourish: pick(FLOURISHES),
  };
}
