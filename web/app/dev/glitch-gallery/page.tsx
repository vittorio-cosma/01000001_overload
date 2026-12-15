import { notFound } from "next/navigation";
import { CutoutArt, DESIGN_COUNT, FAMILIES, INK, PAPER } from "@/components/cutout-art";
import { SEM_COUNT, SEM_FAMILIES, SemanticArt } from "@/components/semantic-art";
import { TAPES } from "@/lib/glitch";
import { SEMANTICS } from "@/lib/semantics";

/**
 * Dev-only audit sheet for the interference sticker library: every motif
 * family, six seeds each, so the whole design space can be eyeballed in one
 * scroll. 404s in production — this is a workbench, not a page.
 */

export const metadata = { title: "Interference gallery (dev)" };

const SEEDS = [11, 211, 3011, 40111, 500011, 6000011];

export default function GlitchGallery() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main style={{ padding: "48px 24px 96px", maxWidth: 1180, margin: "0 auto", fontFamily: "var(--term)" }}>
      <h1 style={{ fontSize: 17, letterSpacing: ".1em", textTransform: "uppercase" }}>
        Interference — sticker library
      </h1>
      <p style={{ opacity: 0.7, fontSize: 13, maxWidth: 640 }}>
        {FAMILIES.length} motif families · {DESIGN_COUNT} discrete designs · endless seeded
        variation on top. Six seeds per family below. Dev builds only.
      </p>
      {FAMILIES.map((fam, k) => (
        <section key={fam.name}>
          <h2
            style={{
              fontSize: 12,
              marginTop: 30,
              marginBottom: 10,
              letterSpacing: ".16em",
              textTransform: "uppercase",
              opacity: 0.8,
            }}
          >
            {fam.name}{" "}
            <span style={{ opacity: 0.55 }}>
              — {fam.designs} design{fam.designs > 1 ? "s" : ""}
            </span>
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
            {SEEDS.map((s, i) => {
              const pid = `gal-${k}-${i}`;
              return (
                <svg key={i} viewBox="0 0 120 72" style={{ width: "100%" }} aria-hidden>
                  <defs>
                    <pattern id={pid} width="6" height="6" patternUnits="userSpaceOnUse">
                      <rect width="6" height="6" fill={PAPER} />
                      <circle cx="3" cy="3" r={1.1 + ((s + i) % 5) * 0.15} fill={INK} opacity=".55" />
                    </pattern>
                  </defs>
                  <CutoutArt kind={k} vs={s * 7919 + k * 104729} pid={pid} />
                </svg>
              );
            })}
          </div>
        </section>
      ))}
      <section>
        <h2
          style={{
            fontSize: 12,
            marginTop: 30,
            marginBottom: 10,
            letterSpacing: ".16em",
            textTransform: "uppercase",
            opacity: 0.8,
          }}
        >
          broadcast tape <span style={{ opacity: 0.55 }}>— {TAPES.length} lines + seeded timecodes · three tones</span>
        </h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
          {TAPES.map((t, i) => (
            <span
              key={t}
              className={`gl-tape ${(["ink", "paper", "alert"] as const)[i % 3]}`}
              style={{
                position: "static",
                maxWidth: "none",
                animation: "none",
                fontSize: 10,
                transform: `rotate(${(i % 5) - 2}deg)`,
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </section>
      <section>
        <h2 style={{ fontSize: 12, marginTop: 44, marginBottom: 10, letterSpacing: ".16em", textTransform: "uppercase", opacity: 0.8 }}>
          semantic — all families{" "}
          <span style={{ opacity: 0.55 }}>— {SEM_FAMILIES.length} families · {SEM_COUNT} discrete designs</span>
        </h2>
        {SEM_FAMILIES.map((fam, k) => (
          <div key={fam.name}>
            <h3 style={{ fontSize: 11, marginTop: 22, marginBottom: 8, letterSpacing: ".16em", textTransform: "uppercase", opacity: 0.8 }}>
              {fam.name} <span style={{ opacity: 0.55 }}>— {fam.designs} design{fam.designs > 1 ? "s" : ""}</span>
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
              {SEEDS.map((s, i) => {
                const pid = `sem-all-${k}-${i}`;
                return (
                  <svg key={i} viewBox="0 0 120 72" style={{ width: "100%" }} aria-hidden>
                    <defs>
                      <pattern id={pid} width="6" height="6" patternUnits="userSpaceOnUse">
                        <rect width="6" height="6" fill={PAPER} />
                        <circle cx="3" cy="3" r={1.1 + ((s + i) % 5) * 0.15} fill={INK} opacity=".55" />
                      </pattern>
                    </defs>
                    <SemanticArt kind={k} vs={s * 7919 + k * 104729} pid={pid} />
                  </svg>
                );
              })}
            </div>
          </div>
        ))}
      </section>
      {Object.entries(SEMANTICS).map(([slug, sem]) => (
        <section key={slug}>
          <h2
            style={{
              fontSize: 13,
              marginTop: 44,
              marginBottom: 4,
              letterSpacing: ".16em",
              textTransform: "uppercase",
            }}
          >
            semantic — {slug}
          </h2>
          <p style={{ opacity: 0.6, fontSize: 12, marginTop: 0 }}>
            {sem.motifs.length} chapter motifs · {SEM_COUNT} discrete designs · zones in lib/semantics.ts
          </p>
          {sem.motifs.map((m) => {
            const fam = SEM_FAMILIES[m.kind];
            return (
              <div key={m.key}>
                <h3
                  style={{
                    fontSize: 11,
                    marginTop: 22,
                    marginBottom: 8,
                    letterSpacing: ".16em",
                    textTransform: "uppercase",
                    opacity: 0.8,
                  }}
                >
                  {m.key}{" "}
                  <span style={{ opacity: 0.55 }}>
                    — {fam.designs} design{fam.designs > 1 ? "s" : ""} ·{" "}
                    {m.zones.map(([a, b]) => `${Math.round(a * 100)}–${Math.round(b * 100)}%`).join(", ")}
                  </span>
                </h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
                  {SEEDS.map((s, i) => {
                    const pid = `sem-${m.kind}-${i}`;
                    return (
                      <svg key={i} viewBox="0 0 120 72" style={{ width: "100%" }} aria-hidden>
                        <defs>
                          <pattern id={pid} width="6" height="6" patternUnits="userSpaceOnUse">
                            <rect width="6" height="6" fill={PAPER} />
                            <circle cx="3" cy="3" r={1.1 + ((s + i) % 5) * 0.15} fill={INK} opacity=".55" />
                          </pattern>
                        </defs>
                        <SemanticArt kind={m.kind} vs={s * 7919 + m.kind * 104729} pid={pid} />
                      </svg>
                    );
                  })}
                </div>
              </div>
            );
          })}
          <h3
            style={{
              fontSize: 11,
              marginTop: 26,
              marginBottom: 8,
              letterSpacing: ".16em",
              textTransform: "uppercase",
              opacity: 0.8,
            }}
          >
            chapter tape <span style={{ opacity: 0.55 }}>— {sem.tapes.length} zoned lines</span>
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            {sem.tapes.map((t, i) => (
              <span
                key={t.text}
                className={`gl-tape ${(["ink", "paper", "alert"] as const)[i % 3]}`}
                style={{
                  position: "static",
                  maxWidth: "none",
                  animation: "none",
                  fontSize: 10,
                  transform: `rotate(${(i % 5) - 2}deg)`,
                }}
              >
                {t.text}
              </span>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
