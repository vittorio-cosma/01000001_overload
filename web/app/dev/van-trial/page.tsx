/**
 * SCENE PLATES — ch2 van trial (dev preview).
 *
 * The actual shipped `ch02-snowbound-abduction` spec, drawn across a dozen seeds
 * so the author can audit the randomised draws exactly as the reader sees them:
 * same palette ("overload"), same engine, in BOTH light and dark. Deterministic
 * (seed = plateSeed(slug, key, i)), so the grid is stable across reloads — unlike
 * the reader, which picks a fresh draw each load.
 *
 * Dev builds only — 404s in production, like the scene gallery. Pure server
 * render: <ScenePlate> has no hooks and carries no Math.random / Date.now.
 */

import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { SCENE_PLATES } from "@/lib/scenes/manifest";
import { resolveScene, plateSeed } from "@/lib/scenes/resolve";
import { paletteRoles } from "@/lib/scenes/palette";
import type { Theme } from "@/lib/scenes/types";
import { ScenePlate } from "@/components/scenes/plate";

export const metadata = {
  title: "Van trial — ch2 scene draws",
  robots: { index: false, follow: false },
};

const SLUG = "01000002-meteorite-strike";
const PALETTE = "overload"; // the reader's scene palette; light/dark picks the variant
const N = 12; // draws per theme

const card: CSSProperties = {
  position: "relative",
  aspectRatio: "16 / 10",
  border: "1px solid var(--rule, #333)",
  borderRadius: 6,
  overflow: "hidden",
  background: "var(--bg2, #1a1a1a)",
};

function Grid({ theme }: { theme: Theme }) {
  const spec = SCENE_PLATES[SLUG].find((s) => s.key === "ch02-snowbound-abduction");
  if (!spec) return null;
  const palette = paletteRoles(PALETTE, theme);
  const seeds = Array.from({ length: N }, (_, i) => plateSeed(SLUG, spec.key, i));
  return (
    <section style={{ marginTop: 28 }}>
      <h2 style={{ fontSize: 18, textTransform: "capitalize", margin: "0 0 12px" }}>{theme}</h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))",
          gap: 14,
          // a theme-coloured mat so each plate reads against its own light/dark ground
          padding: 14,
          borderRadius: 8,
          background: theme === "light" ? "#ece9e2" : "#14161a",
        }}
      >
        {seeds.map((seed, i) => {
          const r = resolveScene(spec, seed);
          const t = r.subject.traits;
          const caption = `${t.style} · ${t.panel} · ${t.glazing} · ${t.wheels}`;
          return (
            <figure key={seed} style={{ margin: 0 }}>
              <div style={card}>
                <ScenePlate
                  spec={spec}
                  seed={seed}
                  palette={palette}
                  theme={theme}
                  motion={false}
                  pid={`van-${theme}-${i}`}
                  style={{ position: "absolute", inset: 0 }}
                />
              </div>
              <figcaption
                style={{
                  margin: "6px 2px 0",
                  fontSize: 11,
                  letterSpacing: "0.02em",
                  color: theme === "light" ? "#5d6168" : "#9aa0a6",
                }}
              >
                {caption}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}

/** A couple of motion-on tiles so the van's right→left crossing is visible here
 *  (looping in an 800-wide frame). The reader runs it the full page width. */
function MotionDemo() {
  const spec = SCENE_PLATES[SLUG].find((s) => s.key === "ch02-snowbound-abduction");
  if (!spec) return null;
  const palette = paletteRoles(PALETTE, "dark");
  const seeds = Array.from({ length: 2 }, (_, i) => plateSeed(SLUG, spec.key, 100 + i));
  return (
    <section style={{ marginTop: 20 }}>
      <h2 style={{ fontSize: 18, margin: "0 0 12px" }}>Crossing — right → left (loops)</h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 460px), 1fr))",
          gap: 14,
          padding: 14,
          borderRadius: 8,
          background: "#14161a",
        }}
      >
        {seeds.map((seed, i) => (
          <div key={seed} style={card}>
            <ScenePlate
              spec={spec}
              seed={seed}
              palette={palette}
              theme="dark"
              motion
              pid={`van-motion-${i}`}
              style={{ position: "absolute", inset: 0 }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  const spec = SCENE_PLATES[SLUG]?.find((s) => s.key === "ch02-snowbound-abduction");
  return (
    <main
      style={{
        padding: "40px 24px 100px",
        maxWidth: 1240,
        margin: "0 auto",
        fontFamily: "var(--sans, system-ui, sans-serif)",
        color: "var(--ink, #e9e6df)",
        background: "var(--bg, #0e0f12)",
        minHeight: "100vh",
      }}
    >
      <header style={{ marginBottom: 8 }}>
        <h1 style={{ fontSize: 28, margin: 0 }}>Van — ch2 scene draws</h1>
        <p style={{ color: "var(--soft, #9aa0a6)", maxWidth: 820, fontSize: 14 }}>
          The <code>ch02-snowbound-abduction</code> plate, {N} random draws in each theme, exactly as the
          reader draws it (palette <strong>{PALETTE}</strong>). The van&apos;s <strong>shape and style</strong> now
          randomise across four idioms — <em>panel</em>, <em>luton</em>, <em>transit</em>, <em>stepvan</em> — with
          finer draws for panel, glazing and wheels (caption:{" "}
          <code>style · panel · glazing · wheels</code>). Canon holds every draw: clear icy-blue midday, cold
          sun, city with projected ads, no rooftop billboard, no crowds. The grids below are stills (motion
          off) for auditing the shapes.
        </p>
        <p style={{ color: "var(--soft, #9aa0a6)", maxWidth: 820, fontSize: 14 }}>
          In the reader the van is a <strong>spanning</strong> subject — it sweeps the whole page{" "}
          <strong>right → left</strong> (the mirror of the chapter-1 monorail), in from beyond the right edge
          and out past the left, then loops. The strip just below shows that crossing (looping in an
          800-wide frame); the true page-wide runway is on the chapter page{" "}
          <code>/read/01000002-meteorite-strike</code>.
        </p>
        <p style={{ color: "var(--soft, #9aa0a6)", fontSize: 12 }}>
          grounding: {spec?.grounding}
        </p>
      </header>
      <MotionDemo />
      <Grid theme="dark" />
      <Grid theme="light" />
    </main>
  );
}
