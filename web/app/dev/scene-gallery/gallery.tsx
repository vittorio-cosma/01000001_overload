"use client";

/**
 * SCENE PLATES — dev gallery (studio).
 *
 * Three things, matching the audit the author needs:
 *   1. one main plate with per-layer lock + reroll, subject trait dropdowns
 *      (each trait: free or a locked value), palette / theme / setting, motion,
 *      and a "copy spec" button that prints the current locks as a SceneSpec;
 *   2. a trait matrix per subject — one row per trait, one plate per option,
 *      everything else random — the author's way to audit a subject;
 *   3. a grid of twelve fully-random draws.
 *
 * Math.random lives only here, in event handlers and the client-only initial
 * seeds (the engine under lib/scenes and components/scenes stays pure). Initial
 * seeds are deterministic so server and client first-render match.
 */

import { useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";
import type { LayerKey, Lockable, SceneSpec, Theme } from "@/lib/scenes/types";
import { LAYER_KEYS } from "@/lib/scenes/types";
import { resolveScene } from "@/lib/scenes/resolve";
import { hashSeed } from "@/lib/scenes/rng";
import { SETTINGS, SETTING_KEYS, SUBJECTS, SUBJECT_KEYS } from "@/lib/scenes/registry";
import { SCENE_PALETTES, paletteRoles } from "@/lib/scenes/palette";
import { ScenePlate } from "@/components/scenes/plate";

const rnd = () => (Math.random() * 0x100000000) >>> 0;

/** The reader's reduced-motion preference, read without a set-state effect. */
function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(prefers-reduced-motion: reduce)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

const LAYER_LABELS: Record<LayerKey, string> = {
  sky: "Sky",
  setting: "Setting (backdrop)",
  life: "Life",
  ground: "Ground + foreground",
  subject: "Subject",
  accent: "Accent (readout)",
  texture: "Texture",
  frame: "Frame",
};

/* --------------------------------------------------------------- styles */

const panel: CSSProperties = { background: "var(--bg2)", border: "1px solid var(--rule)", borderRadius: 8, padding: 16 };
const h3: CSSProperties = { fontSize: 13, color: "var(--soft)", margin: "16px 0 8px", textTransform: "uppercase", letterSpacing: "0.06em" };
const chip = (on: boolean): CSSProperties => ({
  border: `1px solid ${on ? "var(--accent)" : "var(--rule)"}`,
  color: on ? "var(--accent)" : "var(--ink)",
  background: "var(--bg)",
  borderRadius: 20,
  padding: "6px 12px",
  fontSize: 13,
  cursor: "pointer",
});
const btn: CSSProperties = { border: "1px solid var(--rule)", background: "var(--bg)", color: "var(--ink)", borderRadius: 6, padding: "6px 10px", fontSize: 13, cursor: "pointer" };

function PlateBox({ children, caption }: { children: React.ReactNode; caption?: string }) {
  return (
    <div>
      <div style={{ position: "relative", aspectRatio: "16 / 10", border: "1px solid var(--rule)", borderRadius: 6, overflow: "hidden", background: "var(--bg2)" }}>
        {children}
      </div>
      {caption && <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--soft)" }}>{caption}</p>}
    </div>
  );
}

/* --------------------------------------------------------------- gallery */

export function SceneGallery() {
  const [subjectKind, setSubjectKind] = useState(SUBJECT_KEYS[0]);
  const [settingKind, setSettingKind] = useState("city");
  const [paletteKey, setPaletteKey] = useState(SCENE_PALETTES[0].key);
  const [theme, setTheme] = useState<Theme>("dark");
  const [motion, setMotion] = useState(true);

  const [base] = useState(() => hashSeed("scene-gallery", "main"));
  const [overrides, setOverrides] = useState<Partial<Record<LayerKey, number>>>({});
  const [locks, setLocks] = useState<Partial<Record<LayerKey, boolean>>>({});
  const [traitLocks, setTraitLocks] = useState<Record<string, string | number>>({});
  const [settingTraitLocks, setSettingTraitLocks] = useState<Record<string, string>>({});
  const [gridSeeds, setGridSeeds] = useState<number[]>(() => Array.from({ length: 12 }, (_, i) => hashSeed("scene-gallery", "grid", i)));
  const [copied, setCopied] = useState(false);

  // reduced-motion always wins over the toggle
  const prefersReduced = usePrefersReducedMotion();
  const effectiveMotion = motion && !prefersReduced;

  const palette = useMemo(() => paletteRoles(paletteKey, theme), [paletteKey, theme]);
  const subjectTraits = SUBJECTS[subjectKind].traits;
  const settingTraitDefs = SETTINGS[settingKind].traits;
  // the current subject's first anchor, so a readout attaches to a point it
  // actually has (monorail "roof", faraday-door "window"); the anchor key names
  // do not vary by trait value, so an empty sample is enough to read them.
  const subjectAnchor = Object.keys(SUBJECTS[subjectKind].anchors({}))[0] ?? "roof";

  const spec = useMemo<SceneSpec>(() => {
    const traits: Record<string, Lockable<string | number>> = {};
    for (const name of Object.keys(subjectTraits)) if (name in traitLocks) traits[name] = traitLocks[name];
    const sTraits: Record<string, Lockable<string>> = {};
    if (settingTraitDefs) for (const name of Object.keys(settingTraitDefs)) if (name in settingTraitLocks) sTraits[name] = settingTraitLocks[name];
    return {
      key: "gallery",
      grounding: "dev gallery preview",
      zones: [[0, 1]],
      subject: { kind: subjectKind, traits: Object.keys(traits).length ? traits : undefined },
      setting: { kind: settingKind, traits: Object.keys(sTraits).length ? sTraits : undefined },
      accents: [{ kind: "readout", anchor: subjectAnchor }],
    };
  }, [subjectKind, subjectTraits, settingKind, settingTraitDefs, traitLocks, settingTraitLocks, subjectAnchor]);

  const gridSpec = useMemo<SceneSpec>(
    () => ({
      key: "gallery-grid",
      grounding: "random draws",
      zones: [[0, 1]],
      subject: { kind: subjectKind },
      setting: { kind: settingKind },
      accents: [{ kind: "readout", anchor: subjectAnchor }],
    }),
    [subjectKind, settingKind, subjectAnchor],
  );

  const resolved = useMemo(() => resolveScene(spec, base, overrides), [spec, base, overrides]);

  const layerValue = (k: LayerKey): string => {
    switch (k) {
      case "sky": {
        // an interior draws the room-light layer in this slot instead of a sky
        if (SETTINGS[resolved.setting.kind].interior) {
          const t = resolved.setting.traits;
          return `room light · ${t.light ?? "?"} · ${t.darkness ?? "?"} dark`;
        }
        return `${resolved.sky.time}, ${resolved.sky.celestial}${resolved.sky.weather !== "clear" ? `, ${resolved.sky.weather}` : ""}`;
      }
      case "setting": {
        const ts = Object.entries(resolved.setting.traits).map(([tk, tv]) => `${tk} ${tv}`).join(", ");
        return `${resolved.setting.kind}${ts ? ` · ${ts}` : ""}${SETTINGS[resolved.setting.kind].stub ? " · stub" : ""}`;
      }
      case "life":
        return resolved.life.kind;
      case "ground": {
        const g = Object.entries(resolved.ground);
        return g.length ? g.map(([gk, gv]) => `${gv} ${gk}`).join(", ") : "-";
      }
      case "subject": {
        const t = resolved.subject.traits;
        return Object.values(t).join(" · ");
      }
      case "accent":
        return resolved.accents[0] ? `${resolved.accents[0].shape}, ${resolved.accents[0].leader}` : "—";
      case "texture":
        return resolved.texture;
      case "frame":
        return resolved.frame;
    }
  };

  const shuffle = () => {
    const next = { ...overrides };
    for (const k of LAYER_KEYS) if (!locks[k]) next[k] = rnd();
    setOverrides(next);
  };

  const specSnippet = (): string => {
    const tl: string[] = [];
    for (const name of Object.keys(subjectTraits))
      if (name in traitLocks) tl.push(`${name}: ${typeof traitLocks[name] === "string" ? `"${traitLocks[name]}"` : traitLocks[name]}`);
    const lines = [
      "{",
      '  key: "chNN-scene-key",',
      '  grounding: "what the chapter text depicts",',
      "  zones: [[0, 1]],",
      `  subject: { kind: "${subjectKind}"${tl.length ? `, traits: { ${tl.join(", ")} }` : ""} },`,
      `  setting: { kind: "${settingKind}" },`,
    ];
    if (locks.sky) lines.push(`  sky: { time: "${resolved.sky.time}", weather: "${resolved.sky.weather}", celestial: "${resolved.sky.celestial}" },`);
    if (locks.life) lines.push(`  life: ${resolved.life.kind === "none" ? "false" : `"${resolved.life.kind}"`},`);
    if (locks.texture) lines.push(`  texture: "${resolved.texture}",`);
    if (locks.frame) lines.push(`  frame: "${resolved.frame}",`);
    lines.push(`  accents: [{ kind: "readout", anchor: "${subjectAnchor}" }],`, "}");
    return lines.join("\n");
  };

  const copySpec = async () => {
    try {
      await navigator.clipboard.writeText(specSnippet());
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main style={{ padding: "40px 24px 100px", maxWidth: 1240, margin: "0 auto", fontFamily: "var(--sans, system-ui, sans-serif)", color: "var(--ink)" }}>
      <header style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 30, margin: 0 }}>Scene plates</h1>
        <p style={{ color: "var(--soft)", maxWidth: 760 }}>
          One subject, one place, fixed by canon; everything else drawn fresh from a seed. Lock a layer to keep it while the rest change.
          Dev builds only. {SUBJECT_KEYS.length} subject{SUBJECT_KEYS.length > 1 ? "s" : ""}, {SETTING_KEYS.length} settings
          ({SETTING_KEYS.filter((k) => !SETTINGS[k].stub).length} with art).
        </p>
      </header>

      {/* main studio */}
      <section style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 340px", gap: 20 }}>
        <div>
          <PlateBox>
            <ScenePlate spec={spec} seed={base} overrides={overrides} palette={palette} theme={theme} motion={effectiveMotion} pid="main" style={{ position: "absolute", inset: 0 }} />
          </PlateBox>
          <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button style={btn} onClick={shuffle}>Shuffle unlocked</button>
            <button style={btn} onClick={copySpec}>{copied ? "Copied" : "Copy spec"}</button>
            <button style={chip(effectiveMotion)} onClick={() => setMotion((m) => !m)} aria-pressed={effectiveMotion}>Motion {effectiveMotion ? "on" : "off"}</button>
          </div>
        </div>

        <aside style={panel}>
          <h3 style={{ ...h3, marginTop: 0 }}>Palette</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {SCENE_PALETTES.map((p) => (
              <button key={p.key} style={chip(p.key === paletteKey)} aria-pressed={p.key === paletteKey} onClick={() => setPaletteKey(p.key)}>{p.label}</button>
            ))}
          </div>

          <h3 style={h3}>Theme</h3>
          <div style={{ display: "flex", gap: 6 }}>
            {(["dark", "light"] as const).map((t) => (
              <button key={t} style={chip(t === theme)} aria-pressed={t === theme} onClick={() => setTheme(t)}>{t}</button>
            ))}
          </div>

          <h3 style={h3}>Subject</h3>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {SUBJECT_KEYS.map((k) => (
              <button key={k} style={chip(k === subjectKind)} aria-pressed={k === subjectKind} onClick={() => setSubjectKind(k)}>{SUBJECTS[k].label}</button>
            ))}
          </div>

          <h3 style={h3}>Setting</h3>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {SETTING_KEYS.map((k) => (
              <button key={k} style={chip(k === settingKind)} aria-pressed={k === settingKind} onClick={() => setSettingKind(k)}>
                {SETTINGS[k].label}{SETTINGS[k].stub ? " ·stub" : ""}
              </button>
            ))}
          </div>

          {settingTraitDefs && (
            <>
              <h3 style={h3}>Setting traits</h3>
              <div style={{ display: "grid", gap: 6 }}>
                {Object.entries(settingTraitDefs).map(([name, pool]) => (
                  <label key={name} style={{ display: "grid", gridTemplateColumns: "1fr 130px", alignItems: "center", gap: 8, fontSize: 13 }}>
                    <span>{name}</span>
                    <select
                      value={name in settingTraitLocks ? settingTraitLocks[name] : ""}
                      onChange={(e) => {
                        const v = e.target.value;
                        setSettingTraitLocks((prev) => {
                          const next = { ...prev };
                          if (v === "") delete next[name];
                          else next[name] = v;
                          return next;
                        });
                      }}
                      style={{ ...btn, padding: "5px 8px" }}
                    >
                      <option value="">free</option>
                      {(pool as readonly string[]).map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </>
          )}

          <h3 style={h3}>Subject traits</h3>
          <div style={{ display: "grid", gap: 6 }}>
            {Object.entries(subjectTraits).map(([name, pool]) => {
              const numeric = typeof pool[0] === "number";
              return (
                <label key={name} style={{ display: "grid", gridTemplateColumns: "1fr 130px", alignItems: "center", gap: 8, fontSize: 13 }}>
                  <span>{name}</span>
                  <select
                    value={name in traitLocks ? String(traitLocks[name]) : ""}
                    onChange={(e) => {
                      const v = e.target.value;
                      setTraitLocks((prev) => {
                        const nextLocks = { ...prev };
                        if (v === "") delete nextLocks[name];
                        else nextLocks[name] = numeric ? Number(v) : v;
                        return nextLocks;
                      });
                    }}
                    style={{ ...btn, padding: "5px 8px" }}
                  >
                    <option value="">free</option>
                    {(pool as readonly (string | number)[]).map((opt) => (
                      <option key={String(opt)} value={String(opt)}>{String(opt)}</option>
                    ))}
                  </select>
                </label>
              );
            })}
          </div>

          <h3 style={h3}>Layers — lock + reroll</h3>
          <div style={{ display: "grid", gap: 4 }}>
            {LAYER_KEYS.map((k) => (
              <div key={k} style={{ display: "grid", gridTemplateColumns: "1fr auto auto", alignItems: "center", gap: 6, padding: "4px 0", borderTop: "1px solid var(--rule)" }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13 }}>{LAYER_LABELS[k]}</div>
                  <div style={{ fontSize: 12, color: "var(--soft)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{layerValue(k)}</div>
                </div>
                <button style={chip(!!locks[k])} aria-pressed={!!locks[k]} title="Lock" onClick={() => setLocks((p) => ({ ...p, [k]: !p[k] }))}>{locks[k] ? "locked" : "lock"}</button>
                <button style={btn} title="Reroll" onClick={() => setOverrides((p) => ({ ...p, [k]: rnd() }))}>↻</button>
              </div>
            ))}
          </div>
        </aside>
      </section>

      {/* trait matrix per subject */}
      <section style={{ marginTop: 48 }}>
        <h2 style={{ fontSize: 22 }}>Trait matrix — {SUBJECTS[subjectKind].label}</h2>
        <p style={{ color: "var(--soft)", fontSize: 14 }}>One row per trait, one plate per option, everything else random. Current palette and theme.</p>
        {Object.entries(subjectTraits).map(([name, pool]) => (
          <div key={name} style={{ marginTop: 20 }}>
            <h4 style={{ margin: "0 0 8px", fontSize: 14, color: "var(--soft)" }}>{name}</h4>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${(pool as readonly unknown[]).length}, minmax(0, 1fr))`, gap: 12 }}>
              {(pool as readonly (string | number)[]).map((opt, j) => (
                <PlateBox key={String(opt)} caption={String(opt)}>
                  <ScenePlate
                    spec={{ key: "matrix", grounding: "trait audit", zones: [[0, 1]], subject: { kind: subjectKind, traits: { [name]: opt } }, setting: { kind: settingKind }, accents: [{ kind: "readout", anchor: subjectAnchor }] }}
                    seed={hashSeed("matrix", name, String(opt))}
                    palette={palette}
                    theme={theme}
                    motion={false}
                    pid={`m-${name}-${j}`}
                    style={{ position: "absolute", inset: 0 }}
                  />
                </PlateBox>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* trait matrix per setting (room-light + elements for an interior) */}
      {settingTraitDefs && (
        <section style={{ marginTop: 48 }}>
          <h2 style={{ fontSize: 22 }}>Setting matrix: {SETTINGS[settingKind].label}</h2>
          <p style={{ color: "var(--soft)", fontSize: 14 }}>One row per setting trait, one plate per option, everything else random. Current subject, palette and theme.</p>
          {Object.entries(settingTraitDefs).map(([name, pool]) => (
            <div key={name} style={{ marginTop: 20 }}>
              <h4 style={{ margin: "0 0 8px", fontSize: 14, color: "var(--soft)" }}>{name}</h4>
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${(pool as readonly unknown[]).length}, minmax(0, 1fr))`, gap: 12 }}>
                {(pool as readonly string[]).map((opt, j) => (
                  <PlateBox key={opt} caption={opt}>
                    <ScenePlate
                      spec={{ key: "smatrix", grounding: "setting trait audit", zones: [[0, 1]], subject: { kind: subjectKind }, setting: { kind: settingKind, traits: { [name]: opt } }, accents: [{ kind: "readout", anchor: subjectAnchor }] }}
                      seed={hashSeed("smatrix", settingKind, name, opt)}
                      palette={palette}
                      theme={theme}
                      motion={false}
                      pid={`sm-${name}-${j}`}
                      style={{ position: "absolute", inset: 0 }}
                    />
                  </PlateBox>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* twelve random draws */}
      <section style={{ marginTop: 48 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <h2 style={{ fontSize: 22 }}>Twelve draws</h2>
          <button style={btn} onClick={() => setGridSeeds(Array.from({ length: 12 }, () => rnd()))}>Draw twelve more</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))", gap: 14, marginTop: 16 }}>
          {gridSeeds.map((s, i) => (
            <PlateBox key={`${s}-${i}`}>
              <ScenePlate spec={gridSpec} seed={s} palette={palette} theme={theme} motion={false} pid={`grid${i}`} style={{ position: "absolute", inset: 0 }} />
            </PlateBox>
          ))}
        </div>
      </section>
    </main>
  );
}
