/**
 * FEED PLATES — the per-seed draw, in one place.
 *
 * Mirrors exactly what the stage resolves from a seed (clip + grade from the
 * "feed" stream, finish from its own stream), so anything that wants to LABEL a
 * plate — the dev trial captions — reports precisely what the stage renders.
 * The stage itself calls this too, so the two can never drift.
 */

import { mulberry32, subSeed, pick } from "@/lib/scenes/rng";
import { pickClip } from "./clips";
import { GRADES } from "./grades";
import { pickFinish } from "./finish";
import { pickGrain } from "./grain";
import { pickBoard } from "./board";
import type { BoardSpec, FinishKind, GrainSpec, Grade } from "./types";

const GRADE_KEYS = Object.keys(GRADES);

export type PlateSpec = {
  clip: string;
  clipLabel: string;
  grade: Grade;
  finish: FinishKind[];
  /** the global grain overlay riding over the whole composite — always on. */
  grain: GrainSpec;
  /** the per-draw board look (shape / font / cta / logo). */
  board: BoardSpec;
};

export function describePlate(seed: number): PlateSpec {
  // draw order must match feed-stage: clip then grade off the "feed" stream.
  const rng = mulberry32(subSeed(seed, "feed"));
  const clip = pickClip(rng);
  const grade = GRADES[pick(rng, GRADE_KEYS)] ?? GRADES.cyan;
  const finish = pickFinish(seed);
  const grain = pickGrain(seed);
  const board = pickBoard(seed);
  const clipLabel = clip.replace(/^.*\//, "").replace(/\.mp4$/, "");
  return { clip, clipLabel, grade, finish, grain, board };
}
