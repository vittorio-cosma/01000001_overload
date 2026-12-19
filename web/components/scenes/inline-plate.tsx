"use client";

import { useEffect, useState } from "react";
import type { SceneSpec, Theme } from "@/lib/scenes/types";
import { FRAME } from "@/lib/scenes/types";
import { SUBJECTS } from "@/lib/scenes/registry";
import { paletteRoles } from "@/lib/scenes/palette";
import { hashSeed } from "@/lib/scenes/rng";
import { ScenePlate } from "./plate";

/**
 * INLINE SCENE PLATE — a scene plate dropped between two paragraphs in the
 * reader (placement in lib/scenes/inline.ts).
 *
 * Two layouts, chosen by the subject's `spanning` flag:
 *  · SPANNING (the monorail): the scene (sky, city, ground) is framed at the
 *    TEXT COLUMN width, like a window onto the world, and the subject band
 *    (beam, pylons, train) is drawn across the whole PAGE in a second, aligned
 *    pass, so the train runs past the column edges — entering the window from
 *    outside it. The two SVGs share one vertical unit scale by construction, so
 *    the beam lines up exactly and nothing is stretched.
 *  · COLUMN-CONTAINED (a centred subject like the brainfarm or the van): the
 *    whole plate — scene and subject together — is drawn once at the column
 *    width, with no page-wide band. This is the same full-plate render the dev
 *    gallery uses.
 *
 * Measured on the client (column + viewport width) and only drawn once measured,
 * so there is no SSR/hydration mismatch. Palette tracks the reader's light/dark;
 * motion follows prefers-reduced-motion. CSS strips the whole plate in Faraday,
 * like the rest of the world layer.
 */

const SCENE_PALETTE = "overload"; // the project palette; reader light/dark chooses the variant
const FALLBACK_H = Math.round((608 * FRAME.h) / FRAME.w); // pre-measure placeholder height

type Dim = { measure: number; vw: number };

export function InlinePlate({ spec, slug }: { spec: SceneSpec; slug: string }) {
  const [dim, setDim] = useState<Dim | null>(null);
  const [theme, setTheme] = useState<Theme>("dark");
  const [motion, setMotion] = useState(true);
  // A fresh composition on every load: this load's seed variant, chosen once on
  // the client (in the effect below, never on the server). The scene engine stays
  // pure — a seed always resolves to the same plate; this is the single place
  // variety enters. Null until mount, so the server renders the empty placeholder
  // below and there is no SSR / hydration mismatch.
  const [variant, setVariant] = useState<number | null>(null);

  useEffect(() => {
    const read = () => {
      const col = document.querySelector<HTMLElement>("main.reader .prose");
      const measure = col?.clientWidth ?? Math.min(document.documentElement.clientWidth, 608);
      setDim({ measure, vw: document.documentElement.clientWidth });
    };
    const syncTheme = () =>
      setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    const reduceMq = window.matchMedia("(prefers-reduced-motion:reduce)");
    const syncMotion = () => setMotion(!reduceMq.matches);
    // one draw per mount — a different composition each reload, stable across
    // resizes (read() reruns on resize; this runs once).
    const pickDraw = () => setVariant(Math.floor(Math.random() * 1e9));

    read();
    syncTheme();
    syncMotion();
    pickDraw();

    const col = document.querySelector("main.reader .prose");
    const ro = "ResizeObserver" in window ? new ResizeObserver(read) : null;
    if (ro && col) ro.observe(col);
    window.addEventListener("resize", read);
    const mo = new MutationObserver(syncTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    reduceMq.addEventListener?.("change", syncMotion);

    return () => {
      ro?.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", read);
      reduceMq.removeEventListener?.("change", syncMotion);
    };
  }, []);

  // Empty, sized placeholder on the server + first client render (dim/variant
  // null), so hydration matches; filled once the client has measured the layout
  // and picked this load's draw.
  if (!dim || variant === null)
    return <div className="scene-plate" aria-hidden style={{ height: FALLBACK_H }} />;

  const { measure, vw } = dim;
  const sceneH = Math.round((measure * FRAME.h) / FRAME.w);
  const palette = paletteRoles(SCENE_PALETTE, theme);
  const seed = hashSeed(slug, spec.key, variant);
  const spanning = SUBJECTS[spec.subject.kind]?.spanning ?? false;

  // A column-contained plate (a centred subject: the brainfarm, the van): draw the
  // whole plate once at the text-column width. No page-wide band — that pass only
  // serves a subject that runs past the column (the monorail, below).
  if (!spanning)
    return (
      <div className="scene-plate" aria-hidden style={{ height: sceneH }}>
        <div className="sp-scene" style={{ width: measure, height: sceneH }}>
          <ScenePlate
            spec={spec}
            seed={seed}
            palette={palette}
            theme={theme}
            motion={motion}
            pid={`rp-${spec.key}`}
          />
        </div>
      </div>
    );

  // the band's frame, in the SAME unit scale as the scene (so the beam aligns):
  // FRAME.w units map to the column, so the page is FRAME.w * vw / measure units.
  const frameW = Math.max(FRAME.w, Math.round((FRAME.w * vw) / measure));

  return (
    <div
      className="scene-plate"
      aria-hidden
      style={{ width: vw, marginLeft: Math.round((measure - vw) / 2), height: sceneH }}
    >
      {/* the scene: a column-wide window */}
      <div className="sp-scene" style={{ width: measure, height: sceneH }}>
        <ScenePlate
          spec={spec}
          seed={seed}
          palette={palette}
          theme={theme}
          motion={motion}
          only="scene"
          pid={`rp-${spec.key}-scene`}
        />
      </div>
      {/* the monorail band: the whole page, aligned to the scene's beam */}
      <div className="sp-band" style={{ width: vw, height: sceneH }}>
        <ScenePlate
          spec={spec}
          seed={seed}
          palette={palette}
          theme={theme}
          motion={motion}
          only="subject"
          frameW={frameW}
          frameVW={vw}
          pid={`rp-${spec.key}-band`}
        />
      </div>
    </div>
  );
}
