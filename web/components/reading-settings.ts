import { paintMode } from "@/components/comments/view";

/**
 * How the reader wants the book to look. Kept in their browser under `faraday`
 * and painted onto <html>. The chapters' Aa panel and the cover's reading view
 * both read and write it, so a choice made in one holds in the other.
 */

const KEY = "faraday";

export type Settings = {
  themeMode: "system" | "light" | "dark";
  mode: "faraday" | "immersive";
  palette: string;
  font: string;
  width: string;
  fs: number;
  lh: string;
};

export const DEFAULTS: Settings = {
  themeMode: "system",
  mode: "immersive",
  palette: "neutral",
  font: "serif",
  width: "normal",
  fs: 1.18,
  lh: "1.8",
};

export const PALETTES = [
  { v: "neutral", label: "Neutral", a: "#1f6f8f", b: "#b23a2e" },
  { v: "phosphor", label: "Phosphor", a: "#46f09a", b: "#ff6b5a" },
  { v: "sepia", label: "Sepia", a: "#9a4a1f", b: "#a8371f" },
  { v: "contrast", label: "High contrast", a: "#0b4f9c", b: "#c00000" },
  { v: "cb-deuteran", label: "Deuteran · cb", a: "#0072b2", b: "#d55e00" },
  { v: "cb-tritan", label: "Tritan · cb", a: "#005ab5", b: "#dc3220" },
];
export const LINE_HEIGHTS = [
  { v: "1.55", label: "Tight" },
  { v: "1.8", label: "Normal" },
  { v: "2.1", label: "Loose" },
];
export const FONTS = [
  { v: "serif", label: "Serif" },
  { v: "sans", label: "Sans" },
  { v: "dys", label: "Dyslexia" },
];
export const WIDTHS = [
  { v: "narrow", label: "Narrow" },
  { v: "normal", label: "Normal" },
  { v: "wide", label: "Wide" },
];

function migrate(raw: Record<string, unknown>): Record<string, unknown> {
  // Legacy shape was { theme: light|sepia|dark, font, width, fs, lh }.
  if (raw.theme && !raw.palette && !raw.themeMode) {
    if (raw.theme === "dark") return { ...raw, themeMode: "dark" };
    if (raw.theme === "sepia") return { ...raw, themeMode: "light", palette: "sepia" };
    return { ...raw, themeMode: "light" };
  }
  return raw;
}

export const systemTheme = () => (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
export const themeOf = (m: Settings["themeMode"]) => (m === "system" ? systemTheme() : m);

/** The latest choices, for browsers that block storage: they last until the tab reloads. */
let last = DEFAULTS;

export function loadSettings(): Settings {
  let raw: Record<string, unknown> = {};
  try {
    raw = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch {
    return last;
  }
  const m = migrate(raw);
  return {
    themeMode: ["system", "light", "dark"].includes(m.themeMode as string) ? (m.themeMode as Settings["themeMode"]) : DEFAULTS.themeMode,
    mode: m.mode === "faraday" ? "faraday" : "immersive",
    palette: PALETTES.some((p) => p.v === m.palette) ? (m.palette as string) : DEFAULTS.palette,
    font: FONTS.some((f) => f.v === m.font) ? (m.font as string) : DEFAULTS.font,
    width: WIDTHS.some((w) => w.v === m.width) ? (m.width as string) : DEFAULTS.width,
    fs: Number(m.fs) || DEFAULTS.fs,
    lh: typeof m.lh === "string" ? m.lh : DEFAULTS.lh,
  };
}

export function saveSettings(s: Settings) {
  last = s;
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

/** The phone browser's own bar follows the page colour. */
export function syncThemeColor() {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(document.body).backgroundColor);
}

export function paintSettings(s: Settings) {
  const H = document.documentElement;
  H.dataset.theme = themeOf(s.themeMode);
  paintMode(s.mode);
  H.dataset.palette = s.palette;
  H.dataset.font = s.font;
  H.dataset.width = s.width;
  H.style.setProperty("--fs", s.fs.toFixed(2) + "rem");
  H.style.setProperty("--lh", s.lh);
  syncThemeColor();
}
