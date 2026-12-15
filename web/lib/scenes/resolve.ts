/**
 * SCENE PLATES — resolveScene.
 *
 * Turns a scene spec plus a seed into a fully resolved plate: every choice made
 * up front, nothing left to the renderer but continuous jitter. Pure — no DOM,
 * no Math.random, no Date.now. The same spec and seed always resolve to a
 * deep-equal plate.
 *
 * Each layer derives its own sub-seed from the plate seed, so rerolling one
 * layer (by overriding its sub-seed) never disturbs another. The gallery passes
 * `overrides` to reroll a single layer.
 *
 * Canon beats random. A locked value (single) passes straight through; a
 * constrained value (array) is sampled from its subset; an omitted field
 * samples the full pool. A locked or constrained value outside its pool throws
 * in dev, so a spec that contradicts the registry fails loudly.
 */

import {
  LAYER_KEYS,
  type Lockable,
  type LayerKey,
  type ResolvedAccent,
  type ResolvedGround,
  type ResolvedPlate,
  type ResolvedSky,
  type SceneSpec,
  type Time,
  type TraitValues,
} from "./types";
import { resolveRng, subSeed, hashSeed, pick, weighted, between, int, type Rng } from "./rng";
import {
  ACCENT_FONTS,
  ACCENT_LEADERS,
  ACCENT_SHAPES,
  CELESTIALS,
  FRAMES,
  LIFE_KINDS,
  LIFE_WEIGHTS,
  SETTINGS,
  SUBJECTS,
  SUN_BAND,
  TEXTURES,
  TIMES,
  WEATHER_WEIGHTS,
  WEATHERS,
} from "./registry";

const isDev = process.env.NODE_ENV !== "production";

function fail(msg: string): never {
  throw new Error(`[scene-plates] ${msg}`);
}

/** Resolve one lockable field against its pool. */
function sample<T>(rng: Rng, lockable: Lockable<T>, pool: readonly T[], label: string, weights?: readonly number[]): T {
  if (lockable === undefined) return weights ? weighted(rng, pool, weights) : pick(rng, pool);
  if (Array.isArray(lockable)) {
    const subset = lockable as T[];
    if (!subset.length) fail(`${label}: constrained to an empty subset`);
    if (isDev) for (const v of subset) if (!pool.includes(v)) fail(`${label}: constrained value ${String(v)} is not in the pool`);
    return pick(rng, subset);
  }
  if (isDev && !pool.includes(lockable as T)) fail(`${label}: locked value ${String(lockable)} is not in the pool`);
  return lockable as T;
}

/* ------------------------------------------------------------------- sky */

function resolveSky(rng: Rng, spec: SceneSpec): ResolvedSky {
  const time = sample(rng, spec.sky?.time, TIMES, "sky.time");
  const weather = sample(rng, spec.sky?.weather, WEATHERS, "sky.weather", WEATHER_WEIGHTS);
  let celestial = sample(rng, spec.sky?.celestial, CELESTIALS, "sky.celestial");
  // the sun does not shine at night unless canon pins it there
  const lockedToSun = spec.sky?.celestial === "sun";
  if (time === "night" && celestial === "sun" && !lockedToSun) celestial = "moon";
  const [yLo, yHi] = SUN_BAND[time as Time];
  const sunX = Math.round(between(rng, 60, 740));
  const sunY = Math.round(between(rng, yLo, yHi));
  return { time, weather, celestial, sunX, sunY };
}

/* -------------------------------------------------------------- setting */

function resolveSetting(rng: Rng, spec: SceneSpec) {
  const kind = spec.setting.kind;
  const setting = SETTINGS[kind];
  if (!setting) fail(`setting.kind "${kind}" is not in the registry`);
  const elementKeys = Object.keys(setting.elements);

  if (isDev) {
    for (const e of spec.setting.include ?? []) if (!elementKeys.includes(e)) fail(`setting.include: unknown element "${e}" for ${kind}`);
    for (const e of spec.setting.exclude ?? []) if (!elementKeys.includes(e)) fail(`setting.exclude: unknown element "${e}" for ${kind}`);
  }

  let active = spec.setting.include ? spec.setting.include.filter((e) => elementKeys.includes(e)) : elementKeys.slice();
  if (spec.setting.exclude) active = active.filter((e) => !spec.setting.exclude!.includes(e));

  const traits: TraitValues = {};
  if (setting.traits)
    for (const [name, pool] of Object.entries(setting.traits))
      traits[name] = sample(rng, spec.setting.traits?.[name], pool as readonly string[], `setting.${name}`);

  return { kind, active, traits };
}

/* --------------------------------------------------------------- subject */

function resolveSubject(rng: Rng, spec: SceneSpec) {
  const kind = spec.subject.kind;
  const subject = SUBJECTS[kind];
  if (!subject) fail(`subject.kind "${kind}" is not in the registry`);
  const traits: TraitValues = {};
  for (const [name, pool] of Object.entries(subject.traits))
    traits[name] = sample<string | number>(rng, spec.subject.traits?.[name], pool as readonly (string | number)[], `subject.${name}`);
  return { kind, traits };
}

/* --------------------------------------------------------------- accents */

function resolveAccents(rng: Rng, spec: SceneSpec): ResolvedAccent[] {
  if (!spec.accents?.length) return [];
  return spec.accents.map((a) => {
    const pos: "above" | "below" = a.anchor === "underside" ? "below" : "above";
    const format = a.format ?? "altitude";
    return {
      kind: "readout" as const,
      anchor: a.anchor,
      text: a.text,
      format,
      shape: pick(rng, ACCENT_SHAPES),
      leader: pick(rng, ACCENT_LEADERS),
      font: pick(rng, ACCENT_FONTS),
      side: rng() < 0.5 ? "left" : "right",
      pos,
      accentIndex: Math.floor(rng() * 4),
      // one rng draw either way, so an altitude readout's stream is unchanged.
      // altitude reads in metres (15–24); bits counts the binary digits revealed,
      // kept below the "more than a thousand" the terminal shows in full.
      value: format === "bits" ? int(rng, 64, 960) : between(rng, 15, 24),
    };
  });
}

/* --------------------------------------------------------------- ground */

function resolveGround(rng: Rng, spec: SceneSpec): ResolvedGround {
  const setting = SETTINGS[spec.setting.kind];
  return setting?.resolveForeground ? setting.resolveForeground(rng) : {};
}

/* ----------------------------------------------------------- resolveScene */

export function resolveScene(
  spec: SceneSpec,
  seed: number,
  overrides?: Partial<Record<LayerKey, number>>,
): ResolvedPlate {
  const subSeeds = {} as Record<LayerKey, number>;
  for (const k of LAYER_KEYS) subSeeds[k] = overrides?.[k] ?? subSeed(seed, k);

  const life = spec.life === false ? ("none" as const) : sample(resolveRng(subSeeds.life), spec.life, LIFE_KINDS, "life", LIFE_WEIGHTS);

  return {
    seed,
    subSeeds,
    sky: resolveSky(resolveRng(subSeeds.sky), spec),
    setting: resolveSetting(resolveRng(subSeeds.setting), spec),
    ground: resolveGround(resolveRng(subSeeds.ground), spec),
    life: { kind: life },
    subject: resolveSubject(resolveRng(subSeeds.subject), spec),
    accents: resolveAccents(resolveRng(subSeeds.accent), spec),
    texture: sample(resolveRng(subSeeds.texture), spec.texture, TEXTURES, "texture"),
    frame: sample(resolveRng(subSeeds.frame), spec.frame, FRAMES, "frame"),
  };
}

/** The canonical plate seed: hash(chapterSlug + scene.key + variant). The same
 *  inputs always draw the same plate. `variant` lets one scene offer a few
 *  draws (0, 1, 2, ...) without changing what it depicts. */
export function plateSeed(chapterSlug: string, sceneKey: string, variant: string | number = 0): number {
  return hashSeed(chapterSlug, sceneKey, variant);
}
