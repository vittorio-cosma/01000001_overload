/**
 * SCENE PLATES — palettes and colour maths.
 *
 * Five palettes, each in a light and a dark variant, ported from the prototype
 * (design/prototypes/monorail-generator.html). A palette is not random per
 * plate: the reader picks one and a theme, and the matching PaletteRoles is
 * handed to <ScenePlate>. Only the accent COLOUR is random, and only from a
 * palette's `accents` list — the engine resolves an accent INDEX (palette-free)
 * and the renderer looks it up here, so the same resolved plate recolours
 * cleanly when the reader switches palette.
 *
 * Deterministic module-load maths only (mix of fixed hexes). No randomness.
 */

import type { PaletteRoles, Theme, Time, Weather } from "./types";

/* --------------------------------------------------------- colour maths */

const channels = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];

/** Mix two #rrggbb hexes, t=0 → a, t=1 → b. */
export function mix(a: string, b: string, t: number): string {
  const A = channels(a);
  const B = channels(b);
  return (
    "#" +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * t)
        .toString(16)
        .padStart(2, "0"),
    ).join("")
  );
}

/** Perceived luminance 0..1 — used to flip readout text to black on light inks. */
export function lum(h: string): number {
  const [r, g, b] = channels(h);
  return (r * 0.3 + g * 0.59 + b * 0.11) / 255;
}

/* ------------------------------------------------------------- palettes */

/** The source roles as the prototype carried them, per theme. */
type RawRoles = {
  bg: string;
  far: string;
  mid: string;
  near: string;
  glow: string;
  train: string;
  day: string;
  acc: string[];
};

type RawPalette = { key: string; label: string; dark: RawRoles; light: RawRoles };

const RAW: RawPalette[] = [
  {
    key: "overload",
    label: "Overload",
    dark: { bg: "#14161a", far: "#34363b", mid: "#1d1f22", near: "#0b0c0e", glow: "#f2d16b", train: "#e9e6df", day: "#7f97ad", acc: ["#ff3b30", "#2f6bff", "#f2d16b", "#ff47da"] },
    light: { bg: "#ece9e2", far: "#b9b6ae", mid: "#5d6168", near: "#23262b", glow: "#d9a514", train: "#14161a", day: "#a9c4dc", acc: ["#ff3b30", "#2f6bff", "#14161a", "#e0359b"] },
  },
  {
    key: "polar",
    label: "Polar",
    dark: { bg: "#0c1a23", far: "#2b4a5a", mid: "#142a36", near: "#07121a", glow: "#a8e6ff", train: "#eef8fc", day: "#5f8fb0", acc: ["#ff6b6b", "#a8e6ff", "#ffd166", "#ffffff"] },
    light: { bg: "#eef5f8", far: "#b5cfda", mid: "#5b8496", near: "#1d3540", glow: "#2f9fd0", train: "#10232c", day: "#bfe1f2", acc: ["#e5484d", "#0a84c6", "#10232c", "#f0a202"] },
  },
  {
    key: "ember",
    label: "Ember",
    dark: { bg: "#1b120e", far: "#4c3124", mid: "#2b1b14", near: "#100906", glow: "#ffb347", train: "#f6e6d0", day: "#c98a5a", acc: ["#ff5a36", "#ffb347", "#7fd1c7", "#f6e6d0"] },
    light: { bg: "#f6ebdc", far: "#dcbc9c", mid: "#8a5a3c", near: "#2b1b14", glow: "#e0761b", train: "#2b1b14", day: "#f2c9a0", acc: ["#d9381e", "#e0761b", "#1f8a80", "#2b1b14"] },
  },
  {
    key: "neon",
    label: "Neon",
    dark: { bg: "#0a0614", far: "#2b1a4a", mid: "#160c2b", near: "#05020b", glow: "#00e5ff", train: "#f2ecff", day: "#4b2f8a", acc: ["#ff2bd6", "#00e5ff", "#c6ff00", "#ffd400"] },
    light: { bg: "#f1ecff", far: "#cbbcf0", mid: "#6b4fb0", near: "#1c0f38", glow: "#7a2bff", train: "#1c0f38", day: "#d9ccff", acc: ["#e000b4", "#008fb3", "#5b8c00", "#1c0f38"] },
  },
  {
    key: "ink",
    label: "Ink",
    dark: { bg: "#101010", far: "#3a3a3a", mid: "#1f1f1f", near: "#000000", glow: "#ffffff", train: "#ffffff", day: "#6a6a6a", acc: ["#ff3b30", "#ffffff"] },
    light: { bg: "#f4f1ea", far: "#cfcac0", mid: "#77736b", near: "#151515", glow: "#151515", train: "#151515", day: "#dedad2", acc: ["#ff3b30", "#151515"] },
  },
];

function roles(raw: RawRoles, theme: Theme): PaletteRoles {
  return {
    bg: raw.bg,
    far: raw.far,
    mid: raw.mid,
    near: raw.near,
    day: raw.day,
    glow: raw.glow,
    subject: raw.train,
    // the window band reads as a cutout to the sky in dark, a soft inset in light
    subjectDetail: theme === "light" ? mix(raw.bg, raw.far, 0.4) : raw.bg,
    accents: raw.acc,
  };
}

export type ScenePalette = {
  key: string;
  label: string;
  dark: PaletteRoles;
  light: PaletteRoles;
};

export const SCENE_PALETTES: ScenePalette[] = RAW.map((p) => ({
  key: p.key,
  label: p.label,
  dark: roles(p.dark, "dark"),
  light: roles(p.light, "light"),
}));

export const PALETTE_KEYS: string[] = SCENE_PALETTES.map((p) => p.key);

export function getPalette(key: string): ScenePalette {
  return SCENE_PALETTES.find((p) => p.key === key) ?? SCENE_PALETTES[0];
}

/** The theme-resolved role map handed to <ScenePlate>. */
export function paletteRoles(key: string, theme: Theme): PaletteRoles {
  const p = getPalette(key);
  return theme === "light" ? p.light : p.dark;
}

/** Resolve an accent index against the active palette, with a text-colour that
 *  stays legible on filled ink shapes. */
export function accentColour(palette: PaletteRoles, index: number): string {
  return palette.accents[index % palette.accents.length];
}

/* ----------------------------------------------------------- sky colour */

/**
 * The three vertical gradient stops for a sky, top → horizon. Shared by the
 * sky layer (which draws the gradient) and the settings (which fade their far
 * silhouettes into the horizon stop). Pure: a function of palette, theme, time
 * and weather only.
 */
export function skyStops(palette: PaletteRoles, theme: Theme, time: Time, weather: Weather): [string, string, string] {
  const { bg, glow, day } = palette;
  let stops: [string, string, string];
  switch (time) {
    case "midday":
      stops = [mix(day, bg, 0.3), day, mix(day, "#ffffff", 0.5)];
      break;
    case "golden-hour":
      stops = [mix(bg, "#7a4a1c", 0.5), mix(glow, "#ff8a3d", 0.5), glow];
      break;
    case "dusk":
      stops = [bg, mix(bg, "#6b2d5c", 0.6), mix("#ff6b4a", glow, 0.4)];
      break;
    case "night":
      stops = [mix(bg, "#000000", 0.4), bg, mix(bg, day, 0.25)];
      break;
    default: // dawn
      stops = [bg, mix(bg, glow, 0.4), mix(glow, "#ffffff", 0.45)];
  }
  if (theme === "light") stops = stops.map((c) => mix(c, bg, 0.4)) as [string, string, string];
  // weather tints the whole sky together
  const tint = (t: string, amt: number) => stops.map((c) => mix(c, t, amt)) as [string, string, string];
  if (weather === "overcast") stops = tint(palette.far, 0.4);
  else if (weather === "rain") stops = tint(palette.near, 0.16);
  else if (weather === "snow") stops = tint("#ffffff", 0.14);
  return stops;
}

/** The sky colour at the horizon — what far silhouettes fade into. */
export function horizonColour(palette: PaletteRoles, theme: Theme, time: Time, weather: Weather): string {
  return skyStops(palette, theme, time, weather)[2];
}
