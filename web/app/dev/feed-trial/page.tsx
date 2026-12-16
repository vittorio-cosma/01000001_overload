"use client";

/**
 * DEV — feed-plate design shotgun (throwaway).
 *
 * The new, video-backed "immersive feed" plate: ONE plate carrying every effect —
 * a clip under a random neon grade, dressed with drifting shade, TV static,
 * glitch, and generated light (flares + will-o'-the-wisps + embers + shafts) —
 * that destabilises and resolves into the Naiads gothic board, the ch1 opening
 * beat. Several random draws are shown so you can see the variety the seed throws:
 * each draw picks its own clip + grade + procedural fall, shown in BOTH themes on
 * a ~13s loop. "new draw" rerolls them all.
 *
 * NOT wired into the reader. When the look is signed off it's promoted to a real
 * placement at the ch1 dissolve and this page is deleted.
 */

import { useState } from "react";
import { hashSeed } from "@/lib/scenes/rng";
import type { Theme } from "@/lib/scenes/types";
import { FeedStage } from "@/components/scenes/feed/feed-stage";
import { describePlate } from "@/components/scenes/feed/plate";

const THEMES: { key: Theme; bg: string; label: string }[] = [
  { key: "dark", bg: "#07080c", label: "dark" },
  { key: "light", bg: "#e9ebf2", label: "light" },
];

const DRAWS = [0, 1, 2, 3, 4, 5];

export default function FeedTrialPage() {
  const [motion, setMotion] = useState(true);
  const [holdBoard, setHoldBoard] = useState(true);
  const [reroll, setReroll] = useState(0);
  const cellW = 520;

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
      <h1 style={{ fontSize: 22, margin: "0 0 6px" }}>Immersive-feed plate — random draws</h1>
      <p style={{ margin: "0 0 16px", color: "#555", maxWidth: 780, fontSize: 14, lineHeight: 1.55 }}>
        The ch1 opening beat: the immersive feed that filled his senses{" "}
        <em>dissolves</em>, replaced by a gothic board inviting him to subscribe to the
        new beta for <strong>Naiads: Echoes of the Abyss</strong>. One plate, every effect —
        each draw picks a clip at random, re-tones it in a random neon grade, gives it a
        random film <strong>finish</strong> (a 1–2 of grain / noise / stripes / halftone + slight
        chromatic aberration), dresses it with light (flares, will-o’-the-wisps, embers, shafts,
        drifting shade), fires brief <strong>static flashes</strong> on top here and there, and
        flattens a heavy <strong>global grain overlay</strong> over the whole thing — above the
        board, like a Photoshop Add-Noise layer — then the gothic board fades in on a ~13s loop.
        The <strong>board itself varies per draw</strong> too — frame shape, title font, CTA shape
        and emblem logo are each drawn at random (still always gothic), so no two subscription
        cards match. Below are six random draws, each in both themes and labelled with what the
        seed drew (grade · clip · finish · grain · board shape/font/cta/logo), so you can see the
        spread. These load{" "}
        <strong>held on the Naiads board</strong> (the end-state — board on, feed dimmed behind
        it, but footage, grain and light still live) so you can see the board at once;{" "}
        <strong>untick “hold on Naiads board”</strong> to watch the full dissolve → board on the
        ~13s loop. Hit <strong>new draw</strong> to reroll; toggle <strong>motion</strong> for the
        reduced-motion / Faraday fallback. See <strong>/dev/feed-layers</strong> for each element
        in isolation and <strong>/dev/feed-textures</strong> for the static-flash and finish/noise
        galleries.
      </p>

      <div style={{ display: "flex", gap: 20, alignItems: "center", marginBottom: 26, flexWrap: "wrap" }}>
        <label style={{ fontSize: 13, userSelect: "none" }}>
          <input type="checkbox" checked={holdBoard} onChange={(e) => setHoldBoard(e.target.checked)} /> hold on
          Naiads board (end-state)
        </label>
        <label style={{ fontSize: 13, userSelect: "none" }}>
          <input type="checkbox" checked={motion} onChange={(e) => setMotion(e.target.checked)} /> motion
        </label>
        <button
          onClick={() => setReroll((d) => d + 1)}
          style={{ fontSize: 13, padding: "4px 12px", cursor: "pointer" }}
        >
          new draw
        </button>
      </div>

      {DRAWS.map((n) => {
        // one seed per row → both themes show the SAME clip + grade, so you can
        // compare day vs night of the identical plate.
        const seed = hashSeed("feed", n, reroll);
        const spec = describePlate(seed);
        return (
          <section key={n} style={{ marginBottom: 40 }}>
            <h2 style={{ fontSize: 14, margin: "0 0 2px", color: "#444", fontWeight: 600 }}>
              draw {n + 1}
            </h2>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                margin: "0 0 10px",
                fontSize: 12,
                color: "#777",
                flexWrap: "wrap",
              }}
            >
              <span
                aria-hidden
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: 3,
                  background: spec.grade.glow,
                  boxShadow: `0 0 7px ${spec.grade.glow}`,
                  flex: "0 0 auto",
                }}
              />
              <span style={{ color: "#555", fontWeight: 600 }}>{spec.grade.label}</span>
              <span style={{ color: "#bbb" }}>·</span>
              <span>
                clip <code style={{ color: "#555" }}>{spec.clipLabel}</code>
              </span>
              <span style={{ color: "#bbb" }}>·</span>
              <span>
                finish <code style={{ color: "#555" }}>{spec.finish.join(" + ")} + aberration</code>
              </span>
              <span style={{ color: "#bbb" }}>·</span>
              <span>
                grain{" "}
                <code style={{ color: "#555" }}>
                  {spec.grain.coarse ? "coarse" : "fine"} ×{spec.grain.opacity}
                </code>
              </span>
              <span style={{ color: "#bbb" }}>·</span>
              <span>
                board{" "}
                <code style={{ color: "#555" }}>
                  {spec.board.shape}/{spec.board.font}/{spec.board.cta}/{spec.board.logo}
                </code>
              </span>
              <span style={{ color: "#bbb" }}>·</span>
              <span style={{ color: "#999" }}>+ light, shade, static flashes</span>
            </div>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              {THEMES.map((t) => {
                const pid = `ft-${n}-${t.key}`;
                return (
                  <figure key={pid} style={{ margin: 0 }}>
                    <div
                      style={{
                        position: "relative",
                        width: cellW,
                        aspectRatio: "16 / 9",
                        background: t.bg,
                        borderRadius: 8,
                        overflow: "hidden",
                        boxShadow: "0 1px 4px rgba(0,0,0,0.22)",
                      }}
                    >
                      <FeedStage
                        seed={seed}
                        theme={t.key}
                        motion={motion}
                        pid={pid}
                        hold={holdBoard ? "board" : undefined}
                      />
                    </div>
                    <figcaption style={{ fontSize: 11, color: "#888", marginTop: 4, textAlign: "center" }}>
                      {t.label}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        );
      })}
    </main>
  );
}
