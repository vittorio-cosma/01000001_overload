"use client";

/**
 * DEV — feed-plate layer breakdown (throwaway).
 *
 * The same unified feed plate as /dev/feed-trial, but pulled APART: each cell
 * shows a single element of the stack in isolation, in compositing order, so you
 * can see exactly what each one contributes before they stack into the composite
 * (the final cell). Overlay layers sit over the raw clip; the grade, light motifs
 * and board each get their own cell. Static / glitch / board are shown
 * continuously here (they only spike mid-cycle in the real plate).
 *
 * All cells share ONE seed → the same clip + grade, so the breakdown is coherent.
 * "new draw" rerolls; toggle theme to see the board re-key. NOT wired into the
 * reader; deleted once the look is signed off.
 */

import { Fragment, useState } from "react";
import { hashSeed } from "@/lib/scenes/rng";
import type { Theme } from "@/lib/scenes/types";
import type { SoloKey } from "@/components/scenes/feed/types";
import { FeedStage } from "@/components/scenes/feed/feed-stage";

type Cell = { solo?: SoloKey; name: string; desc: string; full?: boolean; group?: string };

const CELLS: Cell[] = [
  { solo: "clip", name: "1 · Clip", desc: "The raw video — untouched source, no grade." },
  { solo: "grade", name: "2 · Neon grade", desc: "Colour / tone filter + tint wash (the futuristic re-key)." },
  { solo: "grain", name: "3 · Finish · grain", desc: "Fine, gritty animated film grain.", group: "FINISH — persistent film treatment (a plate wears a random 1–2 of grain / noise / stripes / halftone + aberration)" },
  { solo: "noise", name: "4 · Finish · noise", desc: "Coarser, chunkier monochrome veil — grittier than grain." },
  { solo: "stripes", name: "5 · Finish · stripes", desc: "Horizontal CRT lines with a slow roll." },
  { solo: "halftone", name: "6 · Finish · halftone", desc: "Dot-grid halftone texture." },
  { solo: "aberration", name: "7 · Finish · chromatic aberration", desc: "Slight red/cyan edge fringe (always on)." },
  { solo: "finish", name: "8 · Finish · combo (this plate)", desc: "The clip wearing THIS plate's actual random finish draw + aberration — no grade, no light. See /dev/feed-textures for many draws." },
  {
    solo: "flash",
    name: "9 · Static flash",
    desc: "The heavy static field, shown continuously here. In the plate it's screen-blended ON TOP of the video for a fraction of a second, here and there.",
    group: "DISRUPTION",
  },
  { solo: "flare", name: "10 · Light · flares", desc: "Big soft lens blooms that drift and breathe.", group: "LIGHT" },
  { solo: "wisp", name: "11 · Light · will-o’-the-wisps", desc: "Wandering, winking bioluminescent points." },
  { solo: "ember", name: "12 · Light · embers", desc: "Fast sparks climbing the frame." },
  { solo: "caustic", name: "13 · Light · shafts", desc: "God-rays sweeping across — the light half." },
  { solo: "shade", name: "14 · Drifting shade", desc: "Slow-moving shadow — the dark half of light-and-shade." },
  { solo: "vignette", name: "15 · Vignette", desc: "Edge darkening that frames the centre.", group: "FRAME" },
  { solo: "board", name: "16 · Naiads board", desc: "The gothic ad (shown steady; fades in at the end)." },
  {
    solo: "overlay",
    name: "17 · Global grain overlay",
    desc: "A HEAVY, always-on film grain flattened over the WHOLE composite — above the board and everything else, like a Photoshop Add-Noise layer on the finished frame. Per plate it's coarse grit or fine speckle; it boils. Shown over the clip here.",
    group: "GLOBAL GRAIN — topmost, always on (above the board)",
  },
  {
    solo: undefined,
    full: true,
    name: "— · Full composite",
    desc: "Everything stacked, on the ~13s cycle: this plate's random grade + finish, static flashes firing here and there, and the global grain overlay riding over the lot. Reroll to see a different draw.",
    group: "COMPOSITE",
  },
];

const THEMES: { key: Theme; label: string }[] = [
  { key: "dark", label: "dark" },
  { key: "light", label: "light" },
];

export default function FeedLayersPage() {
  const [motion, setMotion] = useState(true);
  const [theme, setTheme] = useState<Theme>("dark");
  const [reroll, setReroll] = useState(0);
  const cellW = 380;

  // one seed for the whole breakdown → every cell is the same clip + grade.
  const seed = hashSeed("feed-layers", reroll);

  return (
    <main
      style={{
        padding: "28px 32px 90px",
        fontFamily: "system-ui, sans-serif",
        color: "#111",
        background: "#fafaf8",
        minHeight: "100vh",
      }}
    >
      <h1 style={{ fontSize: 22, margin: "0 0 6px" }}>Immersive-feed plate — element breakdown</h1>
      <p style={{ margin: "0 0 16px", color: "#555", maxWidth: 820, fontSize: 14, lineHeight: 1.55 }}>
        The same plate as <strong>/dev/feed-trial</strong>, pulled apart. Each tile is one
        element of the stack on its own, grouped: the <strong>finish</strong> (a persistent
        film treatment — grain, stripes, halftone, slight chromatic aberration — of which a
        plate wears a random 1–2 plus the aberration), the <strong>static flash</strong> (a
        burst of heavy static screen-blended on top of the video for a fraction of a second,
        here and there — shown continuously here so you can read it), the <strong>light</strong>{" "}
        families and drifting shade, the frame, the Naiads board, and the heavy{" "}
        <strong>global grain overlay</strong> that rides over the whole thing — ending with the{" "}
        <strong>full composite</strong>. Overlay layers sit over the raw clip so you can read
        each one’s contribution. All tiles share one clip + grade; hit <strong>new draw</strong>{" "}
        to reroll — the finish, grain and the flash field are regenerated each time.
      </p>

      <div style={{ display: "flex", gap: 20, alignItems: "center", marginBottom: 26, flexWrap: "wrap" }}>
        <label style={{ fontSize: 13, userSelect: "none" }}>
          <input type="checkbox" checked={motion} onChange={(e) => setMotion(e.target.checked)} /> motion
        </label>
        <label style={{ fontSize: 13, userSelect: "none" }}>
          theme:{" "}
          <select value={theme} onChange={(e) => setTheme(e.target.value as Theme)} style={{ fontSize: 13 }}>
            {THEMES.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={() => setReroll((d) => d + 1)}
          style={{ fontSize: 13, padding: "4px 12px", cursor: "pointer" }}
        >
          new draw
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(auto-fill, minmax(${cellW}px, 1fr))`,
          gap: 20,
        }}
      >
        {CELLS.map((cell) => {
          const pid = `fl-${cell.solo ?? "full"}`;
          return (
            <Fragment key={pid}>
              {cell.group && (
                <h3
                  style={{
                    gridColumn: "1 / -1",
                    margin: "10px 0 0",
                    fontSize: 11,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    color: "#999",
                    fontWeight: 700,
                  }}
                >
                  {cell.group}
                </h3>
              )}
              <figure style={{ margin: 0 }}>
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "16 / 9",
                    background: "#07080c",
                    borderRadius: 8,
                    overflow: "hidden",
                    boxShadow: cell.full
                      ? "0 0 0 2px #2a66ff, 0 1px 6px rgba(0,0,0,0.3)"
                      : "0 1px 4px rgba(0,0,0,0.22)",
                  }}
                >
                  <FeedStage seed={seed} theme={theme} motion={motion} pid={pid} solo={cell.solo} />
                </div>
                <figcaption style={{ marginTop: 6 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#222" }}>{cell.name}</div>
                  <div style={{ fontSize: 12, color: "#777", lineHeight: 1.4 }}>{cell.desc}</div>
                </figcaption>
              </figure>
            </Fragment>
          );
        })}
      </div>
    </main>
  );
}
