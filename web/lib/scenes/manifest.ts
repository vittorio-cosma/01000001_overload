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
 */

import type { SceneSpec } from "./types";

export const SCENE_PLATES: Record<string, SceneSpec[]> = {};
