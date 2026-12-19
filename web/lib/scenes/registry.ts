/**
 * SCENE PLATES — the registry.
 *
 * Every pool the engine samples from, and the subjects and settings coded so
 * far. Keyed by string (never index), so the registry can grow in any order as
 * the /semantic-elements skill adds subjects and settings for new chapters.
 *
 * A "free" feature samples the full pool here; a "constrained" feature samples
 * a subset the scene spec names; a "locked" feature is pinned by the spec and
 * validated against these pools in dev.
 */

import type {
  AccentFont,
  AccentLeader,
  AccentShape,
  Celestial,
  FrameKind,
  LifeKind,
  Setting,
  Subject,
  TextureKind,
  Time,
  Weather,
} from "./types";
import { monorail } from "@/components/scenes/subjects/monorail";
import { brainfarm } from "@/components/scenes/subjects/brainfarm";
import { van } from "@/components/scenes/subjects/van";
import { city } from "@/components/scenes/settings/city";
import { lunar } from "@/components/scenes/settings/lunar";

/* -------------------------------------------------------------- sky pools */

export const TIMES: readonly Time[] = ["dawn", "midday", "golden-hour", "dusk", "night"];

export const WEATHERS: readonly Weather[] = ["clear", "cloudy", "overcast", "rain", "snow"];
/** Free draws lean toward clear skies; the spec can still lock any of them. */
export const WEATHER_WEIGHTS: readonly number[] = [5, 3, 2, 1.2, 1];

export const CELESTIALS: readonly Celestial[] = ["sun", "moon", "twin-moons", "ringed-planet", "earth"];

/** Where the celestial body may sit, per time of day: [yMin, yMax]. */
export const SUN_BAND: Record<Time, readonly [number, number]> = {
  dawn: [335, 360],
  "golden-hour": [290, 340],
  dusk: [340, 365],
  midday: [70, 140],
  night: [70, 190],
};

/* -------------------------------------------------------------- life pool */

export const LIFE_KINDS: readonly LifeKind[] = ["none", "birds", "drones", "satellites", "airship"];
export const LIFE_WEIGHTS: readonly number[] = [2, 3, 2, 2, 1];

/* ------------------------------------------------------------ accent pool */

export const ACCENT_SHAPES: readonly AccentShape[] = ["box", "pill", "brackets", "target", "ticket", "underline"];
export const ACCENT_LEADERS: readonly AccentLeader[] = ["straight", "elbow", "dotted", "none"];
export const ACCENT_FONTS: readonly AccentFont[] = [
  ["mono", "JetBrains Mono, monospace", 700],
  ["grotesk", "Space Grotesk, sans-serif", 700],
  ["condensed", "Saira Condensed, sans-serif", 800],
];

/* -------------------------------------------------- texture + frame pools */

export const TEXTURES: readonly TextureKind[] = ["clean", "scanlines", "grain"];
export const FRAMES: readonly FrameKind[] = ["none", "viewfinder", "letterbox"];

/* --------------------------------------------------------------- subjects */

export const SUBJECTS: Record<string, Subject> = {
  monorail,
  brainfarm,
  van,
};

/* --------------------------------------------------------------- settings */

/** A placeholder setting: declared so a spec can name it, but drawing nothing
 *  yet. Each will get real art from the skill when a chapter needs it. */
function stub(key: string, label: string): Setting {
  return {
    key,
    label,
    stub: true,
    elements: {}, // TODO: element types added when this setting is built
    renderBackdrop: () => null,
    renderForeground: () => null,
  };
}

export const SETTINGS: Record<string, Setting> = {
  city,
  lunar,
  // TODO: port from the prototype when a chapter needs them (see design/prototypes).
  nature: stub("nature", "Nature"),
  fantasy: stub("fantasy", "Fantasy"),
  cyber: stub("cyber", "Cyber"),
  desert: stub("desert", "Desert"),
};

/* ------------------------------------------------------------ convenience */

export const SUBJECT_KEYS: string[] = Object.keys(SUBJECTS);
export const SETTING_KEYS: string[] = Object.keys(SETTINGS);
/** Settings that actually draw art — the ones a gallery or scene can use now. */
export const LIVE_SETTING_KEYS: string[] = SETTING_KEYS.filter((k) => !SETTINGS[k].stub);
