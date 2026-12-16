"use client";

/**
 * DEV — grade comparison on ONE clip (throwaway).
 *
 * The neon colour-grades, made legible: a single fixed clip shown ungraded, then
 * under every grade in grades.ts, side by side, so the re-key is unmistakable and
 * easy to compare. Pick a different clip to check a grade holds across footage.
 * Each tile prints the exact CSS filter it applies. NOT wired into the reader.
 */

import { useState } from "react";
import { CLIPS } from "@/components/scenes/feed/clips";
import { GRADES } from "@/components/scenes/feed/grades";
import type { Grade } from "@/components/scenes/feed/types";

const GRADE_LIST: Grade[] = Object.values(GRADES);

const SURROUNDS = [
  { key: "dark", bg: "#07080c", label: "dark" },
  { key: "light", bg: "#e9ebf2", label: "light" },
] as const;

function Tile({
  clip,
  grade,
  play,
  cellW,
}: {
  clip: string;
  grade: Grade | null;
  play: boolean;
  cellW: number;
}) {
  return (
    <figure style={{ margin: 0 }}>
      <div
        style={{
          position: "relative",
          width: cellW,
          aspectRatio: "16 / 9",
          background: "#05060a",
          borderRadius: 8,
          overflow: "hidden",
          boxShadow: grade
            ? "0 1px 4px rgba(0,0,0,0.22)"
            : "0 0 0 2px #2a66ff, 0 1px 6px rgba(0,0,0,0.3)",
        }}
      >
        <video
          key={`${clip}-${grade?.key ?? "orig"}-${play}`}
          src={clip}
          muted
          loop
          playsInline
          autoPlay={play}
          preload="metadata"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: grade ? grade.filter : "none",
          }}
        />
        {grade && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              backgroundImage: grade.tint,
              mixBlendMode: grade.blend,
            }}
          />
        )}
      </div>
      <figcaption style={{ marginTop: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {grade && (
            <span
              aria-hidden
              style={{
                width: 11,
                height: 11,
                borderRadius: 3,
                background: grade.glow,
                boxShadow: `0 0 7px ${grade.glow}`,
                flex: "0 0 auto",
              }}
            />
          )}
          <span style={{ fontSize: 13, fontWeight: 600, color: "#222" }}>
            {grade ? grade.label : "Original (ungraded)"}
          </span>
        </div>
        <code
          style={{
            display: "block",
            marginTop: 3,
            fontSize: 10.5,
            color: "#888",
            lineHeight: 1.4,
            wordBreak: "break-word",
          }}
        >
          {grade ? grade.filter : "filter: none"}
        </code>
      </figcaption>
    </figure>
  );
}

export default function FeedGradesPage() {
  const [play, setPlay] = useState(true);
  const [surround, setSurround] = useState<(typeof SURROUNDS)[number]["key"]>("dark");
  const [clip, setClip] = useState<string>(CLIPS[0]);
  const cellW = 340;
  const bg = SURROUNDS.find((s) => s.key === surround)?.bg ?? "#07080c";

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
      <h1 style={{ fontSize: 22, margin: "0 0 6px" }}>Immersive-feed plate — grade comparison</h1>
      <p style={{ margin: "0 0 16px", color: "#555", maxWidth: 820, fontSize: 14, lineHeight: 1.55 }}>
        One fixed clip under every neon <strong>grade</strong>, side by side, so the colour re-key
        is legible. The blue-ringed tile is the <strong>ungraded original</strong>; each other tile
        is the same clip collapsed toward one neon hue (a dramatic duotone — sepia → saturate →
        hue-rotate — plus a hue-matched tint). Each tile prints the exact CSS filter it applies.
        Switch the <strong>clip</strong> to check a grade holds across footage, and the{" "}
        <strong>surround</strong> to judge it on a light vs dark page. This is the grade layer only
        — no finish, light, static or board. See <strong>/dev/feed-trial</strong> for the full
        composite.
      </p>

      <div style={{ display: "flex", gap: 20, alignItems: "center", marginBottom: 26, flexWrap: "wrap" }}>
        <label style={{ fontSize: 13, userSelect: "none" }}>
          <input type="checkbox" checked={play} onChange={(e) => setPlay(e.target.checked)} /> play
        </label>
        <label style={{ fontSize: 13, userSelect: "none" }}>
          clip:{" "}
          <select value={clip} onChange={(e) => setClip(e.target.value)} style={{ fontSize: 13 }}>
            {CLIPS.map((c) => (
              <option key={c} value={c}>
                {c.replace(/^.*\//, "")}
              </option>
            ))}
          </select>
        </label>
        <label style={{ fontSize: 13, userSelect: "none" }}>
          surround:{" "}
          <select
            value={surround}
            onChange={(e) => setSurround(e.target.value as (typeof SURROUNDS)[number]["key"])}
            style={{ fontSize: 13 }}
          >
            {SURROUNDS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(auto-fill, minmax(${cellW}px, 1fr))`,
          gap: 20,
          background: bg,
          padding: 20,
          borderRadius: 12,
        }}
      >
        <Tile clip={clip} grade={null} play={play} cellW={cellW} />
        {GRADE_LIST.map((g) => (
          <Tile key={g.key} clip={clip} grade={g} play={play} cellW={cellW} />
        ))}
      </div>
    </main>
  );
}
