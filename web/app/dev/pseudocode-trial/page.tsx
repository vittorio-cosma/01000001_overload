"use client";

/**
 * DEV — pseudocode-motion trial (audit surface).
 *
 * Every in-world channel × every attribute bend, rendered through the real
 * Manuscript pipeline so the .iw tags carry their true data-kind / data-meta,
 * with the live PseudocodeMotion enhancer attached. Toggle mode + theme and hit
 * replay to watch the whole motion vocabulary before it ships to real chapters.
 *
 * NOT the reader. Mirrors /dev/feed-trial; deleted once the look is signed off.
 */

import { type CSSProperties, useEffect, useState } from "react";
import { Manuscript } from "@/components/manuscript";
import { PseudocodeMotion } from "@/components/pseudocode-motion";

type Row = { label: string; note: string; src: string };

// Each row is one construct. The note says the effect it should resolve to.
const ROWS: Row[] = [
  {
    label: "net · query + result",
    note: "flush — a request leaves, the reply returns",
    src: `<net query="trivia;" output="fov:fixed;">chicken, animal to food</net>`,
  },
  {
    label: "slan · whisper",
    note: "decode — a quiet signal resolving",
    src: `<slan core="ip:593287295;" output="vover:whisper;">You know what I mean…</slan>`,
  },
  {
    label: "feed-speech",
    note: "decode — bare transmitted feed line",
    src: `<are you seeing this?>`,
  },
  {
    label: "alert · emergency",
    note: "pulse (hot/red) — flash, then breathe",
    src: `<alert output="fov:fixed; snooze:off;" style="priority:emergency;">GET OFF NOW!</alert>`,
  },
  {
    label: "alert · warning",
    note: "pulse (amber)",
    src: `<alert style="priority:warning;" target="chat:name;">Crime forecast nearby</alert>`,
  },
  {
    label: "slan · auth request",
    note: "flush — a classified request leaving",
    src: `<slan target="IP:CIS;" query="auth:classify;" src="data:file;" output="confirm:signature;">[file: Ward, Michael A.] [observer: Moses, J.G.]</slan>`,
  },
  {
    label: "lan · output off !override",
    note: "sever (forced/red) — the channel is cut",
    src: `<lan core="ip:self,jack;" output="off !override;">the link to the world, cut</lan>`,
  },
  {
    label: "net · fov:scatter",
    note: "scatter — gathered from a scattered field",
    src: `<net output="fov:scatter;">data scattered through the field</net>`,
  },
  {
    label: "slan · history + fov:scatter",
    note: "scatter (over flush) — canon combined case",
    src: `<slan core="ip:01000001" query="data:history;" output="data:all; fov:scatter">a core's full history pulled into a scattered field</slan>`,
  },
  {
    label: "sys_chat",
    note: "sweep + caret — telemetry resolving under a scanline",
    src: `<sys_chat>[unit: hub] [status: synced]</sys_chat>`,
  },
  {
    label: "sys_log · null read-out",
    note: "stutter (red) — DATA INSUFFICIENT / NO MODEL",
    src: `<sys_log>[resonance:threshold] — DATA INSUFFICIENT / [sync:scale] — NO MODEL</sys_log>`,
  },
  {
    label: "sys_auth · clearance granted",
    note: "sweep + caret (inline sys)",
    src: `<sys_auth output="confirm:approved;" style="priority:moderate;">[file: Ward, Michael A.] [tier: eyes-only] — CLEARANCE GRANTED</sys_auth>`,
  },
  {
    label: "strm · short",
    note: "type-on — a short thought typing in",
    src: `<strm>a thought, arriving</strm>`,
  },
  {
    label: "strm · long",
    note: "type-on PHASED → decode fallback (long multi-line block)",
    src: `<strm>a long raw stream of consciousness pushed mind to mind, memory and feeling bypassing words entirely, well past the ninety-character threshold so it resolves as a decode rather than a typewriter wipe</strm>`,
  },
];

const btn: CSSProperties = {
  font: "12px/1 var(--term)",
  letterSpacing: ".08em",
  textTransform: "uppercase",
  color: "var(--ink)",
  background: "transparent",
  border: "1px solid var(--rule)",
  borderRadius: 4,
  padding: "8px 12px",
  cursor: "pointer",
  minHeight: 38,
};

export default function PseudocodeTrialPage() {
  const [mode, setMode] = useState<"immersive" | "faraday">("immersive");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [run, setRun] = useState(0); // bump to remount the samples + replay

  // Drive <html> the way the reader chrome would; restore on unmount.
  useEffect(() => {
    const el = document.documentElement;
    const prev = { mode: el.dataset.mode, theme: el.dataset.theme };
    el.dataset.mode = mode;
    el.dataset.theme = theme;
    return () => {
      if (prev.mode) el.dataset.mode = prev.mode;
      else delete el.dataset.mode;
      if (prev.theme) el.dataset.theme = prev.theme;
      else delete el.dataset.theme;
    };
  }, [mode, theme]);

  return (
    <main className="reader" style={{ maxWidth: 760 }}>
      <p className="kicker">dev · pseudocode-motion</p>
      <div
        style={{
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          justifyContent: "center",
          margin: "0 0 2rem",
          position: "sticky",
          top: 12,
          zIndex: 20,
        }}
      >
        <button style={btn} onClick={() => setMode((m) => (m === "immersive" ? "faraday" : "immersive"))}>
          mode: {mode}
        </button>
        <button style={btn} onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}>
          theme: {theme}
        </button>
        <button style={btn} onClick={() => setRun((r) => r + 1)}>
          replay ↻
        </button>
      </div>

      <article className="prose" id="pc-trial" key={run}>
        {ROWS.map((r, i) => (
          <section key={i} style={{ margin: "2.4rem 0" }}>
            <p
              style={{
                font: "10.5px/1.4 var(--term)",
                letterSpacing: ".16em",
                textTransform: "uppercase",
                color: "var(--soft)",
                margin: "0 0 .6em",
              }}
            >
              {r.label} — <span style={{ textTransform: "none", letterSpacing: 0 }}>{r.note}</span>
            </p>
            <Manuscript source={r.src} slug="trial" />
          </section>
        ))}
      </article>
      <PseudocodeMotion key={run} slug="trial" rootId="pc-trial" />
    </main>
  );
}
