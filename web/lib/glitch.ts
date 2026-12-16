/**
 * INTERFERENCE — seeded randomness for the glitch-collage layer.
 *
 * One seed is rolled per pageload (a "visit"); everything the layer places or
 * schedules derives from it, so a visit is internally stable but no two visits
 * dress the page the same way. The engine lives in glitch-layer.tsx — this
 * module is pure data: no DOM, no timers.
 *
 * Three scatter families ride on the burst engine:
 *   · GLYPHS  — small faint bitmap marks; in a chapter they are pinned to the
 *               prose itself and scroll with it.
 *   · CUTOUTS — the halftone sticker library (components/cutout-art.tsx),
 *               always on, each adrift on its own path in the gutters.
 *   · TAPES   — torn broadcast strips: the authority voice of an emergency
 *               feed, taped at the frame edges.
 *
 * In a chapter the rolls keep a loose grip on the prose: the chapter manifest
 * (lib/semantics.ts) zones motifs and tape lines to reading progress, and
 * whatever is in zone takes most picks — the rest stays generic noise.
 *
 * COLOUR (design/glitch-expansion-directions.md, all four directions merged):
 * the source frame's neon stabs arrive as seeded spot inks on the halftone
 * paper, pooled by HEAT — the cognitive-load tier of the reading position —
 * so the collage prints cool while the gauge is NOMINAL and runs hot at
 * OVERLOAD. One CARRIER hue is rolled per visit (the signal the whole visit
 * rides on); a few stickers get holo-foil paper; a chapter hangs one or two
 * captioned FIG. plates; and the Watcher — the mascot eye — is always
 * somewhere, iris on the pointer.
 */

import type { ChapterSemantics } from "./semantics";

export type Rng = () => number;

/** Mulberry32 — small, fast, plenty for set dressing. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rollSeed(): number {
  return (Math.random() * 0x100000000) >>> 0;
}

const pick = <T,>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];
const between = (rng: Rng, lo: number, hi: number) => lo + rng() * (hi - lo);

export type Variant = "reader" | "landing";

/* ---- heat: the cognitive-load tier of a reading position ----
   Mirrors the gauge maths in reader-chrome.tsx (lv ≈ 20 + progress·68;
   NOMINAL ≤52 < ELEVATED ≤74 < OVERLOAD). The chrome owns the live DOM
   attribute (data-heat); this pure twin lets the rolls read the same clock. */
export type Heat = 0 | 1 | 2;
export function heatOf(progress: number): Heat {
  const lv = 20 + progress * 68;
  return lv > 74 ? 2 : lv > 52 ? 1 : 0;
}

/** The source frame's neon stabs, pooled by heat: cool inks while the gauge
    is NOMINAL, warm from ELEVATED, hot at OVERLOAD (red twice — it leads). */
const SPOT_INKS: readonly (readonly string[])[] = [
  ["#12c8c8", "#64f0c8", "#2a3cc8"],
  ["#12c8c8", "#64f0c8", "#f0a030", "#e6287d"],
  ["#f0a030", "#e6287d", "#ff0033", "#ff0033"],
];

/** Spot-colour a sticker's halftone ink — or leave it classic B&W print. */
export function rollSpot(rng: Rng, progress: number): string | undefined {
  if (rng() < 0.42) return undefined;
  return pick(rng, SPOT_INKS[heatOf(progress)]);
}

/** Per-visit carrier — the one hue this visit's signal rides on. The engine
    sets it as data-carrier on <html>; globals.css maps the name to its hex
    (and folds it back to the palette accent under the cb palettes); the HUD
    reports it as CARRIER λ. */
export const CARRIERS = ["RED", "ORANGE", "MINT", "CYAN", "ROYAL", "MAGENTA"] as const;
export type Carrier = (typeof CARRIERS)[number];
export function rollCarrier(rng: Rng): Carrier {
  return pick(rng, CARRIERS);
}

/** Margin scatter — bitmap glyphs in the gutters outside the measure. */
export type GlyphSpec = {
  ch: string;
  side: "left" | "right";
  top: number; // landing: vh · reader: % of the whole document (rides with it)
  off: number; // px outward from the text column edge
  size: number; // px
  rot: number; // deg (0 or sideways)
  accent: boolean;
};

/** Halftone sticker cutouts — always-on collage graphics adrift in the gutters. */
export type CutoutSpec = {
  kind: number; // motif family in components/cutout-art.tsx (or semantic-art.tsx when sem)
  sem?: boolean; // true → kind indexes SEM_FAMILIES in components/semantic-art.tsx
  vs: number; // variant seed — the family's discrete + continuous choices
  side: "left" | "right";
  top: number; // vh
  size: number; // px (width; height follows)
  rot: number; // deg
  dot: number; // halftone dot radius
  ampx: number; // px of drift toward the text column — the approach-and-turn-back range
  ampy: number; // px of vertical drift (signed)
  dur: number; // s — one drift leg
  delay: number; // s (negative: starts mid-leg so the fleet never moves in step)
  wob: number; // deg of rotation wobble across a leg
  ink?: string; // spot-colour halftone ink (heat-pooled) — undefined = classic B&W print
  foil?: boolean; // holo-foil paper: the dots cycle three inks under a slow shimmer
  hero?: boolean; // a FIG. plate — the collage grown up to exhibit scale
  cap?: string; // the plate's caption strip (FIG. 01 · METRO)
  watcher?: boolean; // the mascot eye — iris tracks the pointer, never swapped out
  gf: number; // gutter fraction 0–1 — how far out across the gutter this sits (self-clamps on narrow screens)
  motion?: MotionKind; // ambient behaviour — rolled only for the random (non-sem) scatter; sem/FIG/Watcher keep gldrift
  react?: ReactionKind; // click/press personality — rolled only for the random (non-sem) scatter
  /* runtime fields set by the pointer engine (glitch-layer.tsx), never rolled */
  home?: { x: number; y: number }; // px offset from the seeded base after the reader drags it
  placed?: boolean; // the reader dragged + dropped it here — exempt from scroll churn
  gone?: boolean; // peeled off — hidden until its respawn timer replaces it
  born?: boolean; // just pasted — plays the slap-down entrance once
  exiting?: ExitKind; // churning out on scroll — plays a varied exit, then the slot refills
  enter?: EnterKind; // just churned in — plays a varied entrance once
};

/** The click/press personality of a random (non-semantic) sticker: a different
    reaction on each element, re-rolled whenever the slot takes a fresh sticker.
    Semantic motifs, FIG. plates and the Watcher keep the restrained table. */
export type ReactionKind =
  | "carry" // press + follow, clamped to the prose wall (the original drag)
  | "pinball" // a tap flings it with momentum; it bounces off the wall + edges
  | "squish" // compresses under the cursor, then rebounds
  | "dodge" // darts to a fresh gutter spot — the click "misses"
  | "spin" // a hard spin in place
  | "shatter" // glitches apart and a fresh design pastes in
  | "inflate" // balloons up and pops, then the slot refills
  | "magnet" // jitters toward the cursor, then settles
  | "nothing"; // a dead sticker is part of the joke

const REACTION_W: readonly (readonly [ReactionKind, number])[] = [
  ["carry", 20],
  ["pinball", 16],
  ["squish", 16],
  ["dodge", 12],
  ["spin", 10],
  ["magnet", 10],
  ["shatter", 6],
  ["inflate", 6],
  ["nothing", 4],
];

export function rollReaction(rng: Rng): ReactionKind {
  let r = rng() * REACTION_W.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of REACTION_W) {
    r -= w;
    if (r <= 0) return k;
  }
  return "carry";
}

/** The ambient behaviour of a random (non-semantic) sticker, re-rolled when its
    slot recycles. Semantic motifs, FIG. plates and the Watcher keep the gentle
    gldrift sway instead (motion is left undefined for them).
      · still   — sits where it's placed; no ambient motion.
      · bounce  — roams its gutter slowly, reflecting off the walls (never the prose).
      · flyer   — a rare fast vertical whizz up or down the gutter, then it's gone. */
export type MotionKind = "still" | "bounce" | "flyer";

const MOTION_W: readonly (readonly [MotionKind, number])[] = [
  ["still", 35],
  ["bounce", 45],
  ["flyer", 1], // ≈1 in ~81 — the rare whizz-by
];

export function rollMotion(rng: Rng): MotionKind {
  let r = rng() * MOTION_W.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of MOTION_W) {
    r -= w;
    if (r <= 0) return k;
  }
  return "still";
}

/** Outward floor for the gutter spread (B0): every sticker sits at least this
    fraction of the available gutter out from the column edge, so the population
    fans across the whole gutter instead of hugging the prose. Even spread with a
    slight outward bias (mean ≈ 0.56). Tunable. */
export const GUTTER_FLOOR = 0.12;

/** Churn animation vocabularies — a random exit as a sticker leaves on scroll,
    a random entrance as the fresh one takes the slot. */
export type ExitKind = "fade" | "slide" | "glitch" | "peel";
export type EnterKind = "fade" | "slide" | "glitch" | "slap";
const EXITS: readonly ExitKind[] = ["fade", "slide", "glitch", "peel"];
const ENTERS: readonly EnterKind[] = ["fade", "slide", "glitch", "slap"];
export const pickExit = (rng: Rng): ExitKind => EXITS[Math.floor(rng() * EXITS.length)];
export const pickEnter = (rng: Rng): EnterKind => ENTERS[Math.floor(rng() * ENTERS.length)];

/** Torn broadcast strips — emergency-feed authority text taped at the frame edges. */
export type TapeSpec = {
  text: string;
  side: "left" | "right";
  top: number; // vh
  edge: number; // px in from the viewport edge
  size: number; // px font
  rot: number; // deg
  tone: "ink" | "paper" | "alert";
  flash: boolean; // burst-only: taped up while data-glitch is set
  fdur: number; // s — dropout flicker period
  /* runtime — the scroll churn retunes + repositions a strip in place */
  exiting?: boolean; // fading out before the slot takes a fresh line
  enter?: boolean; // just retuned in — plays the tape-in entrance once
};

export type Scatter = { glyphs: GlyphSpec[]; cutouts: CutoutSpec[]; tapes: TapeSpec[] };

/** "A" is the decoded register (01000001 → A); "+" is a registration cross. */
export const GLYPHS = ["▲", "▼", "■", "▞", "▚", "╳", "01000001", "0100", "◤", "▙", "A", "+"] as const;

/** Keep in sync with FAMILIES.length in components/cutout-art.tsx. */
export const MOTIF_POOL = 28;

/** The broadcast anchor (TV-head) — heavy tears like to cameo it. Keep in
    sync with its index in components/cutout-art.tsx. */
export const ANCHOR_KIND = 27;

/** The library families (2…27) are the random pool. The eye (kinds 0/1) is reserved
    for the Watcher — spawned separately and weighted — so pickKind never pastes a
    static eye: the only eye on screen is ever the pointer-tracking Watcher. */
function pickKind(rng: Rng): number {
  return 2 + Math.floor(rng() * (MOTIF_POOL - 2));
}

/** Is the reading position inside any of the zones? */
export function inZone(zones: readonly Zone[], progress: number): boolean {
  return zones.some(([a, b]) => progress >= a && progress <= b);
}
type Zone = readonly [number, number];
export type StickerPick = { kind: number; sem: boolean; key?: string };

/**
 * Pick a sticker design. When the chapter declares motifs for this stretch of
 * the text they take most rolls (~65%, weight-proportional); the remainder —
 * and any stretch with nothing in zone — stays generic library noise, so the
 * collage echoes the prose without turning into illustration.
 */
export function pickSticker(rng: Rng, sem: ChapterSemantics | null, progress: number): StickerPick {
  if (sem && rng() < 0.65) {
    const live = sem.motifs.filter((m) => inZone(m.zones, progress));
    if (live.length) {
      let r = rng() * live.reduce((s, m) => s + m.weight, 0);
      for (const m of live) {
        r -= m.weight;
        if (r <= 0) return { kind: m.kind, sem: true, key: m.key };
      }
      const last = live[live.length - 1];
      return { kind: last.kind, sem: true, key: last.key };
    }
  }
  return { kind: pickKind(rng), sem: false };
}

export function rollCutout(rng: Rng, picked?: StickerPick, progress = 0): CutoutSpec {
  const p = picked ?? { kind: pickKind(rng), sem: false };
  return {
    kind: p.kind,
    sem: p.sem,
    vs: Math.floor(rng() * 0xffffffff),
    side: rng() < 0.5 ? "left" : "right",
    top: between(rng, 14, 76),
    size: between(rng, 54, 108),
    rot: between(rng, -18, 18),
    dot: between(rng, 1.1, 1.8),
    ampx: between(rng, 10, 30),
    ampy: between(rng, -24, 24),
    dur: between(rng, 7, 15),
    delay: -between(rng, 0, 12),
    wob: between(rng, -5, 5),
    ink: rollSpot(rng, progress),
    foil: rng() < 0.05,
    gf: GUTTER_FLOOR + rng() * (1 - GUTTER_FLOOR),
    motion: p.sem ? undefined : rollMotion(rng),
    react: p.sem ? undefined : rollReaction(rng),
  };
}

/** The motif "category" for the one-per-screen rule (the author's: never two of
    the same kind on screen at once). The open eye, the shut eye and the Watcher
    all read as one "eye", so the Watcher — the iris that tracks the pointer — is
    the only eye you ever see at a time. Works on a StickerPick or a CutoutSpec. */
export function catOf(c: { kind: number; sem?: boolean; watcher?: boolean }): string {
  if (c.watcher) return "eye";
  if (c.sem) return `s${c.kind}`;
  return c.kind === 0 || c.kind === 1 ? "eye" : `l${c.kind}`;
}

/** Pick a sticker whose category isn't already on screen — the one-per-screen
    rule. Re-rolls the pick (bounded) until it lands a fresh category, falling
    back to the last roll if every try collides (never happens at the 1–5 live
    budget vs. 28 families). Draws from the same seeded stream as pickSticker, so
    seed purity holds (Math.random lives only in rollSeed). */
export function pickUnique(
  rng: Rng,
  sem: ChapterSemantics | null,
  progress: number,
  taken: ReadonlySet<string>,
  tries = 8,
): StickerPick {
  let p = pickSticker(rng, sem, progress);
  for (let k = 0; k < tries && taken.has(catOf(p)); k++) p = pickSticker(rng, sem, progress);
  return p;
}

/** The Watcher's spawn weight against the library field. Nothing is pinned — not even
    the Watcher — so it is spawned like anything else; this weight just makes the eye
    show up far more than any single other motif (10 vs. one-each across the field).
    Bump it to keep the Watcher on screen more; drop it to make it a rarer visitor. */
export const WATCHER_WEIGHT = 10;

/** Build the Watcher — the mascot eye (kind 0, iris on the pointer). Drifts, never
    bounces or flies; its wink/clicks are handled in the engine, not a motion class. */
export function makeWatcher(rng: Rng, progress = 0): CutoutSpec {
  return {
    ...rollCutout(rng, { kind: 0, sem: false }, progress),
    watcher: true,
    foil: false,
    size: between(rng, 72, 112),
    motion: undefined,
  };
}

/** Spawn a fresh cutout for a slot, deduped by category and weighted. The eye belongs
    to the Watcher alone: when no eye is on screen, the Watcher gets its WATCHER_WEIGHT
    shot against the library field (MOTIF_POOL − 2 families, one weight each); otherwise
    — or when the roll misses — a deduped library/semantic sticker, never an eye. Draws
    only from `rng`, so seed purity holds. */
export function spawnCutout(
  rng: Rng,
  sem: ChapterSemantics | null,
  progress: number,
  taken: ReadonlySet<string>,
): CutoutSpec {
  if (!taken.has("eye") && rng() < WATCHER_WEIGHT / (WATCHER_WEIGHT + (MOTIF_POOL - 2)))
    return makeWatcher(rng, progress);
  const noEye = taken.has("eye") ? taken : new Set([...taken, "eye"]);
  return rollCutout(rng, pickUnique(rng, sem, progress, noEye), progress);
}

/** Broadcast-strip copy — the register of a feed that wants you calm. HUD text, not canon prose. */
export const TAPES = [
  "PLEASE STAND BY",
  "THIS IS NOT A TEST",
  "DO NOT ADJUST YOUR FEED",
  "SIGNAL LOST",
  "NO CARRIER",
  "AWAITING RETRANSMISSION",
  "EMERGENCY BROADCAST",
  "STAY WHERE YOU ARE",
  "LIVE ● FEED 7",
  "CH 01",
  "PLAY ▶",
  "01000001",
] as const;

const pad2 = (n: number) => String(n).padStart(2, "0");

/**
 * One pool for every tape pick — the scatter roll and the click-retune both
 * draw from here. `extra` carries the chapter's in-zone lines: when present
 * they take about half the picks, the rest stays the generic broadcast pool.
 */
export function rollTapeText(rng: Rng, extra?: readonly string[]): string {
  if (extra?.length && rng() < 0.5) return pick(rng, extra);
  return rng() < 0.22
    ? `REC ● ${pad2(Math.floor(rng() * 24))}:${pad2(Math.floor(rng() * 60))}:${pad2(Math.floor(rng() * 60))}`
    : pick(rng, TAPES);
}

export function rollTape(rng: Rng, flash: boolean, extra?: readonly string[]): TapeSpec {
  const text = rollTapeText(rng, extra);
  const r = rng();
  return {
    text,
    side: rng() < 0.5 ? "left" : "right",
    top: between(rng, 8, 88),
    edge: between(rng, 6, 22),
    size: between(rng, 8.5, 11.5),
    rot: between(rng, -6, 6),
    tone: r < 0.62 ? "ink" : r < 0.88 ? "paper" : "alert",
    flash,
    fdur: between(rng, 6, 13),
  };
}

/** A smaller sticker pasted next to its parent — the "multiply" poke reaction. */
export function rollSibling(rng: Rng, parent: CutoutSpec, picked?: StickerPick, progress = 0): CutoutSpec {
  const c = rollCutout(rng, picked, progress);
  return {
    ...c,
    side: parent.side,
    top: Math.min(88, Math.max(4, parent.top + (rng() - 0.5) * 16)),
    size: Math.max(34, parent.size * (0.45 + rng() * 0.2)),
    gf: parent.gf, // a sibling pastes at the same gutter depth as its parent
  };
}

/**
 * Dress a visit. `pages` = document height in viewports (reader only): glyph
 * count scales with chapter length because the glyphs ride with the prose.
 */
export function makeScatter(
  rng: Rng,
  variant: Variant,
  pages = 1,
  sem: ChapterSemantics | null = null,
  progress = 0,
): Scatter {
  const glyphs: GlyphSpec[] = [];
  // Thinned (D1c): the faint glyphs are supporting texture, not the headline —
  // landing a seeded 2–5, reader scales down with chapter length.
  const nG = variant === "landing" ? 2 + Math.floor(rng() * 4) : Math.min(30, Math.round((2 + rng() * 2) * pages));
  for (let i = 0; i < nG; i++) {
    glyphs.push({
      ch: sem?.glyphs?.length && rng() < 0.25 ? pick(rng, sem.glyphs) : pick(rng, GLYPHS),
      side: rng() < 0.5 ? "left" : "right",
      top: variant === "landing" ? between(rng, 12, 86) : between(rng, 1.5, 98.5),
      off: between(rng, 36, 150),
      size: between(rng, 9, 15),
      rot: rng() < 0.7 ? 0 : pick(rng, [-90, 90] as const),
      accent: rng() < 0.3,
    });
  }
  const cutouts: CutoutSpec[] = [];
  // The loose scatter opens SCARCE (C1 revised): a low-biased 1–4 (rng·rng), usually
  // 1–2. Each slot is a weighted spawn (spawnCutout: the Watcher is the headline eye at
  // WATCHER_WEIGHT×, else a deduped library/semantic sticker), so the Watcher usually
  // opens the page but isn't guaranteed. One motif family per screen still holds
  // (pickUnique). The scroll churn then breathes this loose count within 1–5, cull-biased
  // so it keeps thinning back toward 1–2 as the reader scrolls (the Watcher churns too;
  // FIG. plates do not — they're pinned).
  const taken = new Set<string>();
  const CAP = 5; // the author's five-at-most — a hard ceiling on the opening population
  const stickers = 1 + Math.floor(rng() * rng() * 4); // 1..4, biased low (≈60% land on 1)
  // FIG. plates — big captioned exhibits, chapters only. DECOUPLED from the sticker count:
  // they roll on their own gate so thinning the loose scatter never starves them, and once
  // placed they stay put (the churn pins them). At most two; the opening still self-caps at
  // CAP total so a plate never crowds the frame.
  let nPlates = 0;
  if (variant === "reader" && rng() < 0.42) nPlates = rng() < 0.12 ? 2 : 1;
  for (let i = 0; i < nPlates; i++) {
    const p = pickUnique(rng, sem, progress, new Set([...taken, "eye"])); // a plate is never an eye
    taken.add(catOf(p));
    cutouts.push({
      ...rollCutout(rng, p, progress),
      hero: true,
      size: between(rng, 150, 235),
      top: between(rng, 12, 62),
      ampx: between(rng, 6, 14),
      dur: between(rng, 12, 20),
      gf: 0, // a plate keeps its tuned exhibit hang — no gutter spread
      motion: undefined, // a plate keeps the gentle gldrift sway, never bounce/flyer
      cap: `FIG. ${String(i + 1).padStart(2, "0")}${p.key ? ` · ${p.key.toUpperCase()}` : ""}`,
    });
  }
  // The loose scatter — weighted spawns, so the Watcher (very likely) and library/semantic
  // stickers fill the slots, one family each. Sits on top of the plates, capped at CAP.
  const nRest = Math.max(1, Math.min(stickers, CAP - nPlates));
  for (let i = 0; i < nRest; i++) {
    const c = spawnCutout(rng, sem, progress, taken);
    taken.add(catOf(c));
    cutouts.push(c);
  }
  const lines = sem ? sem.tapes.filter((t) => inZone(t.zones, progress)).map((t) => t.text) : undefined;
  const tapes: TapeSpec[] = [];
  const nT = variant === "landing" ? 4 : 3;
  for (let i = 0; i < nT; i++) tapes.push(rollTape(rng, false, lines));
  for (let i = 0; i < 2; i++) tapes.push(rollTape(rng, true, lines));
  return { glyphs, cutouts, tapes };
}

/** Burst recipes, weighted loud: whispers still lead, but the tears come often. */
export type Recipe = "micro" | "slice" | "heavy";

export function pickRecipe(rng: Rng): Recipe {
  const r = rng();
  return r < 0.35 ? "micro" : r < 0.75 ? "slice" : "heavy";
}

/** How long data-glitch stays on <html> — matches the longest CSS animation. */
export const BURST_MS: Record<Recipe, number> = { micro: 260, slice: 480, heavy: 780 };

/** System notes for the heavy-tear stamp. HUD copy, not canon prose. */
export const STAMPS = [
  "UPLINK DEGRADED",
  "PACKET LOSS",
  "SIGNAL REACQUIRED",
  "FEED INTEGRITY 61%",
  "CARRIER LOST",
] as const;
