"use client";

/**
 * DEV — feed-plate texture gallery (throwaway).
 *
 * The two texture treatments on the feed plate, pulled out and shown at range so
 * you can see the variety each one throws:
 *
 *  1. STATIC FLASH — the transient burst field (static-flash.tsx). Two seeded
 *     dials spread it across the references: DENSITY (how much of the frame is
 *     live vs near-black gap) and COLOUR (snow vs saturated datamosh tearing).
 *     Section 1 pins those dials in a 3×3 matrix so you can read the kinds, then
 *     shows a random spread of what the seed actually throws. Shown CONTINUOUSLY
 *     here; in the plate it only flickers on for a fraction of a second.
 *
 *  2. FINISH / NOISE — the persistent film treatment (finish.ts + CSS). A plate
 *     wears a random 1–2 of {grain, noise, stripes, halftone} plus a constant
 *     slight chromatic aberration. Section 2 isolates each primitive over a clip,
 *     then shows a random spread of real per-plate combos (labelled with the
 *     draw).
 *
 * NOT wired into the reader; deleted once the look is signed off.
 */

import { useState } from "react";
import { hashSeed } from "@/lib/scenes/rng";
import { StaticFlash } from "@/components/scenes/feed/static-flash";
import { FeedStage } from "@/components/scenes/feed/feed-stage";
import { pickFinish } from "@/components/scenes/feed/finish";
import type { SoloKey, Theme } from "@/components/scenes/feed/types";

// static-flash dials (section 1) — one axis each, low / mid / high.
const DENSITY = [
  { k: "sparse", v: 0.35 },
  { k: "mid", v: 0.6 },
  { k: "dense", v: 0.9 },
];
const COLOUR = [
  { k: "snow", v: 0.12 },
  { k: "mixed", v: 0.5 },
  { k: "datamosh", v: 0.92 },
];

const STATIC_SPREAD = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

// finish primitives, each isolated over the same clip (section 2).
const FINISH_SOLO: { solo: SoloKey; name: string; desc: string }[] = [
  { solo: "grain", name: "grain", desc: "fine film grain" },
  { solo: "noise", name: "noise", desc: "coarse gritty veil" },
  { solo: "stripes", name: "stripes", desc: "CRT lines" },
  { solo: "halftone", name: "halftone", desc: "dot grid" },
  { solo: "aberration", name: "aberration", desc: "red/cyan fringe (always on)" },
];

const FINISH_DRAWS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const label: React.CSSProperties = {
  fontSize: 11,
  color: "#888",
  marginTop: 4,
  textAlign: "center",
  lineHeight: 1.35,
};

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "16 / 9",
        background: "#05060a",
        borderRadius: 8,
        overflow: "hidden",
        boxShadow: "0 1px 4px rgba(0,0,0,0.25)",
      }}
    >
      {children}
    </div>
  );
}

export default function FeedTexturesPage() {
  const [motion, setMotion] = useState(true);
  const [theme, setTheme] = useState<Theme>("dark");
  const [reroll, setReroll] = useState(0);

  // one shared seed for the static matrix → same band skeleton, dials only.
  const matrixSeed = hashSeed("static-matrix", reroll);
  // one shared seed for the finish-primitive row → same clip across them.
  const finishSeed = hashSeed("finish-solo", reroll);

  const h3: React.CSSProperties = {
    gridColumn: "1 / -1",
    margin: "28px 0 2px",
    fontSize: 12,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: "#333",
    fontWeight: 700,
  };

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
      <h1 style={{ fontSize: 22, margin: "0 0 6px" }}>Immersive-feed plate — texture gallery</h1>
      <p style={{ margin: "0 0 16px", color: "#555", maxWidth: 820, fontSize: 14, lineHeight: 1.55 }}>
        The two texture treatments, at range. <strong>Static flash</strong> is the transient
        burst that flickers on top of the clip for a fraction of a second; here it&rsquo;s shown
        continuously so you can read it. <strong>Finish / noise</strong> is the persistent film
        treatment — a random 1–2 of grain / noise / stripes / halftone plus a constant slight
        chromatic aberration — that makes the clip look sensibly different from raw footage.
        Toggle <strong>motion</strong> to freeze; hit <strong>new draw</strong> to reroll every
        tile. See <strong>/dev/feed-layers</strong> for the full stack and{" "}
        <strong>/dev/feed-trial</strong> for complete plates.
      </p>

      <div style={{ display: "flex", gap: 20, alignItems: "center", marginBottom: 10, flexWrap: "wrap" }}>
        <label style={{ fontSize: 13, userSelect: "none" }}>
          <input type="checkbox" checked={motion} onChange={(e) => setMotion(e.target.checked)} /> motion
        </label>
        <label style={{ fontSize: 13, userSelect: "none" }}>
          theme:{" "}
          <select value={theme} onChange={(e) => setTheme(e.target.value as Theme)} style={{ fontSize: 13 }}>
            <option value="dark">dark</option>
            <option value="light">light</option>
          </select>
        </label>
        <button
          onClick={() => setReroll((d) => d + 1)}
          style={{ fontSize: 13, padding: "4px 12px", cursor: "pointer" }}
        >
          new draw
        </button>
      </div>

      {/* ============================ SECTION 1 — STATIC FLASH ============================ */}

      <h2 style={{ fontSize: 16, margin: "30px 0 2px" }}>1 · Static flash — the kinds</h2>
      <p style={{ margin: "0 0 4px", color: "#666", maxWidth: 820, fontSize: 13, lineHeight: 1.5 }}>
        The field is built from five band primitives — near-black gap, dim snow, bright snow,
        blown-white streak, and saturated datamosh colour-run — mixed by two dials. The matrix
        below pins both dials on one shared seed, so the band skeleton is identical and only the
        regime shifts.
      </p>

      {/* 3×3 dial matrix */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 14,
          maxWidth: 1000,
          marginTop: 12,
        }}
      >
        {DENSITY.map((d) =>
          COLOUR.map((c) => (
            <figure key={`${d.k}-${c.k}`} style={{ margin: 0 }}>
              <Frame>
                <StaticFlash
                  seed={matrixSeed}
                  active={motion}
                  mode="solid"
                  mood={{ density: d.v, colour: c.v }}
                />
              </Frame>
              <figcaption style={label}>
                <strong style={{ color: "#555" }}>
                  {d.k} · {c.k}
                </strong>
                <br />
                density {d.v} · colour {c.v}
              </figcaption>
            </figure>
          )),
        )}
      </div>

      {/* random spread */}
      <h3 style={{ ...h3, gridColumn: "auto" }}>Random spread — what the seed actually throws</h3>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: 14,
        }}
      >
        {STATIC_SPREAD.map((n) => {
          const seed = hashSeed("static", n, reroll);
          return (
            <figure key={n} style={{ margin: 0 }}>
              <Frame>
                <StaticFlash seed={seed} active={motion} mode="solid" />
              </Frame>
              <figcaption style={label}>draw {n + 1}</figcaption>
            </figure>
          );
        })}
      </div>

      {/* ============================ SECTION 2 — FINISH / NOISE ============================ */}

      <h2 style={{ fontSize: 16, margin: "44px 0 2px" }}>2 · Finish / noise — the ingredients</h2>
      <p style={{ margin: "0 0 4px", color: "#666", maxWidth: 820, fontSize: 13, lineHeight: 1.5 }}>
        Each primitive isolated over the same clip. In a real plate a seed draws a random 1–2 of
        the first four, and the chromatic aberration is always on.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: 14,
          marginTop: 12,
        }}
      >
        {FINISH_SOLO.map((f) => (
          <figure key={f.solo} style={{ margin: 0 }}>
            <Frame>
              <FeedStage seed={finishSeed} theme={theme} motion={motion} pid={`fx-${f.solo}`} solo={f.solo} />
            </Frame>
            <figcaption style={label}>
              <strong style={{ color: "#555" }}>{f.name}</strong>
              <br />
              {f.desc}
            </figcaption>
          </figure>
        ))}
      </div>

      <h3 style={{ ...h3, gridColumn: "auto" }}>Random draws — real per-plate combos</h3>
      <p style={{ margin: "0 0 10px", color: "#666", maxWidth: 820, fontSize: 13, lineHeight: 1.5 }}>
        Each tile is one seed&rsquo;s actual finish draw over the clip (no grade, no light) —
        labelled with what it drew. Reroll for a fresh set.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: 14,
        }}
      >
        {FINISH_DRAWS.map((n) => {
          const seed = hashSeed("finish", n, reroll);
          const picks = pickFinish(seed);
          return (
            <figure key={n} style={{ margin: 0 }}>
              <Frame>
                <FeedStage seed={seed} theme={theme} motion={motion} pid={`fd-${n}`} solo="finish" />
              </Frame>
              <figcaption style={label}>
                <strong style={{ color: "#555" }}>draw {n + 1}</strong>
                <br />
                {picks.join(" + ")} + aberration
              </figcaption>
            </figure>
          );
        })}
      </div>
    </main>
  );
}
