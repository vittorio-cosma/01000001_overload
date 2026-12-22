"use client";

/**
 * DEV — bot-plate trial (throwaway): the primary verification harness for the
 * ch2 c41n3 portrait (design/bot-plate-plan.md §3.7, §4).
 *
 * Top half: six seeded draws, each dark + light side by side, labelled with
 * exactly what the seed drew (reveal order · extras · brushes · flashes).
 * Cells mount the stage HEADLESS (no scroll machinery) with frames predecoded,
 * so the sequence plays when each cell scrolls to the play level. Controls:
 * motion (the reduce-motion fallback), brushes kill-switch, jump to settle,
 * bot 1–8, new draw, and ?seed=<n>&bot=<n> URL pinning so a composition can be
 * reproduced and shared (same pinned seed on refresh → identical plate).
 *
 * Bottom half: the SCROLL HARNESS — the real presence machine (BotReveal)
 * embedded below ~2 viewports of filler prose. Verifies static presence from
 * first paint (zero layout shift), arm → decode → play-on-view at the 0.55
 * level, the one-shot (scroll away and back after settle — no replay),
 * scroll-out pause/resume mid-sequence, reduce-motion → settled static, and
 * the Faraday toggle → the plate disappears entirely (no box, prose reflows).
 */

import { useEffect, useState } from "react";
import { hashSeed } from "@/lib/scenes/rng";
import type { Theme } from "@/lib/scenes/types";
import { BotStage } from "@/components/scenes/bot/bot-stage";
import { BotReveal } from "@/components/scenes/bot/bot-reveal";
import { describeBotPlate, frameSrc, FRAME_KEYS } from "@/components/scenes/bot/plate";

const THEMES: { key: Theme; bg: string; rule: string; ink: string; label: string }[] = [
  { key: "dark", bg: "#07080c", rule: "#2a2d36", ink: "#d6d9e0", label: "dark" },
  { key: "light", bg: "#e9ebf2", rule: "#c3c6cf", ink: "#16181d", label: "light" },
];

const DRAWS = [0, 1, 2, 3, 4, 5];
const BOTS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function BotTrialPage() {
  const [motion, setMotion] = useState(true);
  const [brushes, setBrushes] = useState(true);
  const [settled, setSettled] = useState(false);
  const [bot, setBot] = useState(2);
  const [reroll, setReroll] = useState(0);
  const [pin, setPin] = useState<number | null>(null);
  const [decoded, setDecoded] = useState<Record<number, boolean>>({});
  const [faraday, setFaraday] = useState(false);
  const [harnessKey, setHarnessKey] = useState(0);

  // ?seed=&bot= pinning, read once on mount (client page; keeps the router out)
  useEffect(() => {
    const readUrl = () => {
      const q = new URLSearchParams(window.location.search);
      const s = Number(q.get("seed"));
      const b = Number(q.get("bot"));
      if (Number.isFinite(s) && q.get("seed") !== null) setPin(s >>> 0);
      if (Number.isFinite(b) && b >= 1 && b <= 8) setBot(b);
      setFaraday(document.documentElement.dataset.mode === "faraday");
    };
    readUrl();
  }, []);

  // predecode the selected bot's six frames once — every gallery cell of that
  // bot then plays without a flash-of-missing-frame (the reveal's own decode
  // gate is exercised by the scroll harness below, not here).
  useEffect(() => {
    let gone = false;
    Promise.all(
      FRAME_KEYS.map((k) => {
        const img = new Image();
        img.src = frameSrc(bot, k);
        return img.decode();
      }),
    )
      .then(() => {
        if (!gone) setDecoded((d) => ({ ...d, [bot]: true }));
      })
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, [bot]);

  const toggleFaraday = () => {
    const H = document.documentElement;
    H.dataset.mode = H.dataset.mode === "faraday" ? "immersive" : "faraday";
    setFaraday(H.dataset.mode === "faraday");
  };

  const seeds = pin !== null ? [pin] : DRAWS.map((n) => hashSeed("bot", n, reroll));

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
      <h1 style={{ fontSize: 22, margin: "0 0 6px" }}>Bot plate — random draws</h1>
      <p style={{ margin: "0 0 16px", color: "#555", maxWidth: 780, fontSize: 14, lineHeight: 1.55 }}>
        The ch2 abduction portrait: <strong>c41n3</strong> as a looping sequence of six still
        frames — original, an illumination flicker with exposure flashes, over-glitch bridges
        into the three reveal variants in a seeded order, a settle on the main reveal, then a
        hold on the original, one more glitch to an alternative, and a settle back on the original
        before it repeats — on a chalk-white paper card dressed with seeded film garnish (torn
        paper frame + tape, 35mm grain, light leaks, sprockets, dust, a film-gate stutter) and
        transient cubist brush gestures that paint on fast and lift away. Every draw below is
        labelled with exactly what the seed drew. Cells play when scrolled into view (play level
        0.55) with frames predecoded. Toggle <strong>motion off</strong> for the reduce-motion
        fallback (static original portrait, nothing animates); <strong>jump to rest</strong> shows
        that resting state; <strong>brushes off</strong> is the dev kill-switch for the signature
        layer. Pin a draw
        with its <em>pin</em> link to reproduce it (<code>?seed=&amp;bot=</code> — same pinned
        seed on refresh must render the identical composition). The{" "}
        <a href="#plate">scroll harness</a> below exercises the real presence machine.
      </p>

      <div style={{ display: "flex", gap: 18, alignItems: "center", marginBottom: 10, flexWrap: "wrap" }}>
        <label style={{ fontSize: 13, userSelect: "none" }}>
          <input type="checkbox" checked={motion} onChange={(e) => setMotion(e.target.checked)} />{" "}
          motion
        </label>
        <label style={{ fontSize: 13, userSelect: "none" }}>
          <input type="checkbox" checked={brushes} onChange={(e) => setBrushes(e.target.checked)} />{" "}
          brushes
        </label>
        <label style={{ fontSize: 13, userSelect: "none" }}>
          <input type="checkbox" checked={settled} onChange={(e) => setSettled(e.target.checked)} />{" "}
          jump to rest
        </label>
        <label style={{ fontSize: 13, userSelect: "none" }}>
          bot{" "}
          <select value={bot} onChange={(e) => setBot(Number(e.target.value))}>
            {BOTS.map((b) => (
              <option key={b} value={b}>
                Robot{b}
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
        {pin !== null && (
          <span style={{ fontSize: 13 }}>
            pinned seed <code>{pin}</code> — <a href={window.location.pathname}>clear</a>
          </span>
        )}
        {!decoded[bot] && <span style={{ fontSize: 12, color: "#999" }}>decoding Robot{bot}…</span>}
      </div>

      {seeds.map((seed, n) => {
        const spec = describeBotPlate(seed, bot);
        const extras = [
          spec.paper && "paper",
          spec.paper && spec.paper.tape.length > 0 && `tape×${spec.paper.tape.length}`,
          spec.film.dust.length > 0 && "dust",
          spec.film.leaks.length > 0 && `leaks×${spec.film.leaks.length}`,
          spec.film.sprockets && `sprockets-${spec.film.sprockets}`,
          spec.film.gate && "gate-stutter",
          spec.flicker && "flicker",
        ].filter(Boolean);
        return (
          <section key={`${seed}-${bot}`} style={{ marginBottom: 40 }}>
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
                  background: spec.accent,
                  flex: "0 0 auto",
                }}
              />
              <span style={{ color: "#555", fontWeight: 600 }}>
                reveal {spec.order.join(" → ")}
              </span>
              <span style={{ color: "#bbb" }}>·</span>
              <span>
                extras <code style={{ color: "#555" }}>{extras.join(" + ") || "none"}</code>
              </span>
              <span style={{ color: "#bbb" }}>·</span>
              <span>
                brushes <code style={{ color: "#555" }}>{spec.brushes.length}</code>
              </span>
              <span style={{ color: "#bbb" }}>·</span>
              <span>
                flashes <code style={{ color: "#555" }}>{spec.flashes.length}</code>
              </span>
              <span style={{ color: "#bbb" }}>·</span>
              <span>
                loop <code style={{ color: "#555" }}>{(spec.loopMs / 1000).toFixed(1)}s</code>
              </span>
              <span style={{ color: "#bbb" }}>·</span>
              <a href={`?seed=${seed}&bot=${bot}`} style={{ color: "#777" }}>
                pin
              </a>
            </div>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              {THEMES.map((t) => {
                const pid = `bt-${n}-${t.key}`;
                return (
                  <figure key={pid} style={{ margin: 0 }}>
                    <div
                      style={
                        {
                          position: "relative",
                          width: 300,
                          aspectRatio: "3 / 4",
                          background: t.bg,
                          borderRadius: 8,
                          padding: 18,
                          boxShadow: "0 1px 4px rgba(0,0,0,0.22)",
                          "--rule": t.rule,
                          "--ink": t.ink,
                        } as React.CSSProperties
                      }
                    >
                      <div style={{ position: "relative", width: "100%", height: "100%" }}>
                        <BotStage
                          key={`${seed}-${t.key}-${motion}-${brushes}-${settled}`}
                          seed={seed}
                          bot={bot}
                          theme={t.key}
                          motion={motion}
                          framesReady={!!decoded[bot]}
                          seedReady
                          settled={settled}
                          noBrushes={!brushes}
                          pid={pid}
                        />
                      </div>
                    </div>
                    <figcaption
                      style={{ fontSize: 11, color: "#888", marginTop: 4, textAlign: "center" }}
                    >
                      {t.label}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* ------------------------------------------------ scroll harness */}

      <section
        style={{
          marginTop: 70,
          borderTop: "1px solid #ddd",
          paddingTop: 30,
          background: "var(--bg, #fafaf8)",
          color: "var(--ink, #111)",
        }}
      >
        <h2 style={{ fontSize: 18, margin: "0 0 6px" }}>Scroll harness — the presence machine</h2>
        <p style={{ margin: "0 0 10px", maxWidth: 780, fontSize: 14, lineHeight: 1.55, opacity: 0.75 }}>
          One <code>BotReveal</code> sits below ~2 viewports of filler. Checks (plan §4.3): the
          box is present from first paint and nothing below it ever shifts; the sequence starts
          only once the plate is well in view (level 0.55) <em>and</em> decode has resolved;
          scrolled out it pauses where it stands and resumes on return (it loops — it never
          restarts from the top); with OS reduce-motion on it renders the static original
          portrait and nothing animates; Faraday removes it entirely — no box, the filler
          reflows. Deep-link <a href="#plate">#plate</a> for the in-view-at-load pass; throttle
          the network to catch scroll-past-during-decode; block one sequence frame in devtools →
          still portrait with exactly one console warn; block the <em>original</em> frame → the
          whole block hides.
        </p>
        <div style={{ display: "flex", gap: 18, alignItems: "center", marginBottom: 20, flexWrap: "wrap" }}>
          <button onClick={toggleFaraday} style={{ fontSize: 13, padding: "4px 12px", cursor: "pointer" }}>
            {faraday ? "Faraday ON — show the world layer" : "toggle Faraday (hide everything)"}
          </button>
          <button
            onClick={() => {
              const H = document.documentElement;
              H.dataset.theme = H.dataset.theme === "light" ? "dark" : "light";
            }}
            style={{ fontSize: 13, padding: "4px 12px", cursor: "pointer" }}
          >
            toggle reader theme
          </button>
          <button
            onClick={() => setHarnessKey((k) => k + 1)}
            style={{ fontSize: 13, padding: "4px 12px", cursor: "pointer" }}
          >
            reset harness (re-run the one-shot)
          </button>
        </div>

        {FILLER.slice(0, 12).map((s, i) => (
          <p key={i} style={filler}>
            {s}
          </p>
        ))}
        <div id="plate">
          <BotReveal
            key={`h-${bot}-${harnessKey}`}
            slug="dev-bot-trial"
            revealKey="harness"
            bot={bot}
          />
        </div>
        {FILLER.slice(0, 8).map((s, i) => (
          <p key={`b-${i}`} style={filler}>
            {s}
          </p>
        ))}
      </section>
    </main>
  );
}

const filler: React.CSSProperties = {
  maxWidth: 560,
  margin: "0 auto 1.4em",
  fontSize: 16,
  lineHeight: 1.7,
  opacity: 0.8,
};

// neutral dev filler — stands in for the prose around the plate, nothing more.
const FILLER = Array.from(
  { length: 12 },
  (_, i) =>
    `Filler paragraph ${i + 1}. This text exists only to give the reveal below a realistic run-up: a couple of viewports of reading before the plate enters, so arming, decoding and the play level can be watched on a natural scroll. It carries no story content and is never shipped to the reader. Keep scrolling at reading pace and watch when the sequence chooses to begin; then scroll away mid-play and come back; then try it all again with the gates on.`,
);
