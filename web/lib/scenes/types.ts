/**
 * SCENE PLATES — types for the layered, generative illustration engine.
 *
 * A scene plate is one moment in a chapter, drawn fresh from a seed but always
 * showing the same thing. Every layer is a CATEGORY (fixed by the scene spec,
 * never randomised) plus FEATURES (drawn from the seeded RNG). The rule that
 * settles every argument: canon beats random. If the chapter text states a
 * detail, the spec locks it; if the text is silent, the engine may randomise it.
 *
 * Pure data and type declarations. No DOM, no randomness, no colour maths here.
 * The engine lives in resolve.ts; the drawing lives in components/scenes.
 */

import type { ReactElement, ReactNode } from "react";
import type { Rng } from "@/lib/glitch";

/* ------------------------------------------------------------------ freedom */

/**
 * A feature the scene spec can pin to one of three freedom levels:
 *   · a single value  → LOCKED   (canon fixes it, always this value)
 *   · an array        → CONSTRAINED (random, but only from this subset)
 *   · undefined        → FREE     (random from the full pool)
 */
export type Lockable<T> = T | T[] | undefined;

/* --------------------------------------------------------------- sky pools */

export type Time = "dawn" | "midday" | "golden-hour" | "dusk" | "night";
export type Weather = "clear" | "cloudy" | "overcast" | "rain" | "snow";
export type Celestial = "sun" | "moon" | "twin-moons" | "ringed-planet";

/* -------------------------------------------------------------- life pool */

/** "none" is a real member of the pool — a quiet sky is a valid free draw. */
export type LifeKind = "none" | "birds" | "drones" | "satellites" | "airship";

/* ------------------------------------------------------- accent / texture */

export type AccentShape = "box" | "pill" | "brackets" | "target" | "ticket" | "underline";
export type AccentLeader = "straight" | "elbow" | "dotted" | "none";
export type AccentPos = "above" | "below";
/** [key, css font-family, weight] — matches the prototype's FONTS table. */
export type AccentFont = readonly [string, string, number];
/** How a readout with no canon `text` reads its generated value: an altitude in
 *  metres (the outdoor default) or a running count of binary digits (an interior
 *  terminal's "digits revealed" counter). The value itself is still seeded. */
export type AccentFormat = "altitude" | "bits";

export type TextureKind = "clean" | "scanlines" | "grain";
export type FrameKind = "none" | "viewfinder" | "letterbox";

/* ---------------------------------------------------------------- palette */

export type Theme = "light" | "dark";

/**
 * The colour roles a plate draws with. Palette and theme are the reader's
 * choice, never randomised per plate — only the accent COLOUR is random, and
 * only from `accents`. A PaletteRoles is already theme-resolved: the gallery
 * (or, later, the reader) picks palette + theme and hands the matching role
 * map to <ScenePlate>.
 */
export type PaletteRoles = {
  bg: string; // page + sky base
  far: string; // far silhouettes, haze floor
  mid: string; // mid structures
  near: string; // nearest + darkest; ground ink, beams, pylons
  day: string; // daytime sky blue
  glow: string; // the light source + neon edge
  subject: string; // the subject body
  subjectDetail: string; // the subject's window band
  accents: readonly string[]; // accent inks for readout tags
};

/* ------------------------------------------------------------------ zones */

/** Chapter-progress fractions 0..1, same convention as lib/semantics.ts. */
export type Zone = readonly [number, number];

/* ------------------------------------------------------------------ frame */

/** The plate viewBox and the horizon line every layer shares (0,0 top-left). */
export const FRAME = { w: 800, h: 500, horizon: 380 } as const;

/* ------------------------------------------------------- subject contract */

/** A discrete design axis is a non-empty pool of string or number options. */
export type TraitAxes = Record<string, readonly string[] | readonly number[]>;

/** The resolved value of each axis, narrowed to its options (for authoring). */
export type ResolvedTraits<T extends TraitAxes> = { [K in keyof T]: T[K][number] };

/** Type-erased resolved traits, as the registry and renderers see them. */
export type TraitValues = Record<string, string | number>;

export type Anchor = readonly [number, number];
export type Band = { yMin: number; yMax: number; scale: readonly [number, number] };

export type SubjectRenderProps = {
  resolved: TraitValues;
  rng: Rng; // the subject's own draw stream — continuous jitter only
  pid: string; // per-instance id prefix for every SVG id this subject emits
  palette: PaletteRoles;
  motion: boolean;
  /** horizontal drawing width. Defaults to FRAME.w (the gallery + composite
   *  plate). The inline reader plate widens this so a subject's full-width parts
   *  (the beam, pylons and train) span the page while the scene stays column-wide. */
  frameW?: number;
  /** the CSS-pixel width `frameW` units are displayed across (the viewport).
   *  Lets a subject convert a fixed screen measure — e.g. the monorail's 30px
   *  overhang past the text column — into band units. Only the reader passes it. */
  frameVW?: number;
};

/** A subject coded once and reused across chapters (monorail, and later more). */
export type Subject = {
  key: string;
  label: string;
  traits: TraitAxes; // the randomisable axes, each a pool of 2..4 options
  band: Band; // where the subject may sit in the 800x500 frame
  anchors: (resolved: TraitValues) => Record<string, Anchor>; // where accents attach
  render: (p: SubjectRenderProps) => ReactElement;
};

/* ------------------------------------------------------- setting contract */

export type ResolvedSetting = {
  kind: string;
  active: string[]; // element-type keys left on after include / exclude
  traits: TraitValues; // resolved setting-level traits
};

export type SettingRenderProps = {
  resolved: ResolvedSetting;
  ground: ResolvedGround; // the foreground's own resolved data (counts etc.)
  sky: ResolvedSky; // the setting reads the sun for haze + shadow direction
  rng: Rng; // this pass's draw stream (backdrop + foreground get their own)
  pid: string;
  palette: PaletteRoles;
  theme: Theme;
  motion: boolean;
};

/** A setting coded once and reused. Owns both its far backdrop and its near
 *  foreground, drawn in two passes so Life can sit between them. */
export type Setting = {
  key: string;
  label: string;
  stub?: boolean; // true = declared but no art yet (TODO)
  /** an interior has no sky: the plate draws a room-light layer in the sky slot
   *  instead (light source + darkness, carried as this setting's own traits). */
  interior?: boolean;
  elements: Record<string, { label: string }>; // element types for include / exclude
  traits?: TraitAxes; // optional setting-level axes
  /** resolve the foreground's discrete data (element counts) up front, from the
   *  ground layer's own sub-seed, so it rerolls independently of the backdrop. */
  resolveForeground?: (rng: Rng) => ResolvedGround;
  renderBackdrop: (p: SettingRenderProps) => ReactNode; // far, behind Life
  renderForeground: (p: SettingRenderProps) => ReactNode; // near + ground, in front of Life
};

/* ------------------------------------------------------------- scene spec */

export type AccentSpec = { kind: "readout"; anchor: string; text?: string; format?: AccentFormat };

/** One illustrated moment. Data only — authored by the /semantic-elements
 *  skill, one per scene, grounded in what the chapter text contains. */
export type SceneSpec = {
  key: string; // "ch01-waking-city"
  grounding: string; // one line: what in the text this depicts (audit only, never shown)
  zones: Zone[]; // where in the chapter this moment belongs
  subject: { kind: string; traits?: Record<string, Lockable<string | number>> };
  setting: {
    kind: string;
    include?: string[];
    exclude?: string[];
    traits?: Record<string, Lockable<string>>;
  };
  sky?: { time?: Lockable<Time>; weather?: Lockable<Weather>; celestial?: Lockable<Celestial> };
  life?: Lockable<LifeKind> | false; // false = explicitly no life
  accents?: AccentSpec[]; // text present = canon-locked content
  texture?: Lockable<TextureKind>;
  frame?: Lockable<FrameKind>;
};

/* -------------------------------------------------------- resolved shapes */

export type LayerKey =
  | "sky"
  | "setting"
  | "life"
  | "ground"
  | "subject"
  | "accent"
  | "texture"
  | "frame";

export const LAYER_KEYS: readonly LayerKey[] = [
  "sky",
  "setting",
  "life",
  "ground",
  "subject",
  "accent",
  "texture",
  "frame",
];

export type ResolvedSky = {
  time: Time;
  weather: Weather;
  celestial: Celestial;
  sunX: number; // light source position, so every layer casts shadows the same way
  sunY: number;
};

export type ResolvedGround = {
  /** foreground counts etc. the setting resolved up front, keyed loosely so a
   *  setting can store whatever its foreground pass needs. */
  [k: string]: number | string;
};

export type ResolvedLife = { kind: LifeKind };

export type ResolvedSubject = { kind: string; traits: TraitValues };

export type ResolvedAccent = {
  kind: "readout";
  anchor: string;
  text?: string; // canon-locked content, if the spec gave it
  format: AccentFormat; // how the generated value reads when text is absent
  shape: AccentShape;
  leader: AccentLeader;
  font: AccentFont;
  side: "left" | "right";
  pos: AccentPos;
  accentIndex: number; // index into the active palette's accents, resolved palette-free
  value: number; // the readout number, if text is absent
};

export type ResolvedPlate = {
  seed: number;
  /** the base seed of each layer; the render stream derives from it (see rng.ts) */
  subSeeds: Record<LayerKey, number>;
  sky: ResolvedSky;
  setting: ResolvedSetting;
  ground: ResolvedGround;
  life: ResolvedLife;
  subject: ResolvedSubject;
  accents: ResolvedAccent[];
  texture: TextureKind;
  frame: FrameKind;
};

/* ----------------------------------------------------- authoring helper */

/**
 * Author a subject with full trait typing (`resolved.carShape` is narrowed to
 * its options) while the registry stores the type-erased `Subject`.
 */
export function defineSubject<T extends TraitAxes>(s: {
  key: string;
  label: string;
  traits: T;
  band: Band;
  anchors: (resolved: ResolvedTraits<T>) => Record<string, Anchor>;
  render: (p: {
    resolved: ResolvedTraits<T>;
    rng: Rng;
    pid: string;
    palette: PaletteRoles;
    motion: boolean;
    frameW?: number;
    frameVW?: number;
  }) => ReactElement;
}): Subject {
  return s as unknown as Subject;
}
