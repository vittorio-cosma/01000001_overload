/**
 * SCENE PLATES — <ScenePlate>.
 *
 * Resolves a scene spec + seed into a plate and draws it as one SVG, viewBox
 * 0 0 800 500, layers in the fixed back-to-front z-order:
 *
 *   base · sky · setting backdrop · life · setting foreground · subject ·
 *   accent · texture · frame
 *
 * Palette and theme are the reader's choice, passed in, never random. Motion is
 * optional and should be off under prefers-reduced-motion (the caller decides).
 * Every SVG id inside derives from `pid`, so many plates can share a page.
 *
 * No hooks, so this renders in a server or a client component alike. It carries
 * no Math.random / Date.now: identical props always draw an identical plate.
 */

import type { CSSProperties } from "react";
import type { LayerKey, PaletteRoles, SceneSpec, Theme } from "@/lib/scenes/types";
import { FRAME } from "@/lib/scenes/types";
import { resolveScene } from "@/lib/scenes/resolve";
import { SETTINGS, SUBJECTS } from "@/lib/scenes/registry";
import { drawRng } from "@/lib/scenes/rng";
import { renderSky } from "./layers/sky";
import { renderRoomLight } from "./layers/room-light";
import { renderLife } from "./layers/life";
import { renderAccents } from "./layers/accent";
import { renderTexture } from "./layers/texture";
import { renderFrame } from "./layers/frame";

export type ScenePlateProps = {
  spec: SceneSpec;
  seed: number;
  palette: PaletteRoles;
  theme: Theme;
  motion?: boolean;
  /** reroll a single layer by overriding its sub-seed (dev gallery) */
  overrides?: Partial<Record<LayerKey, number>>;
  /** per-instance id prefix; defaults to the seed. Pass a unique one per plate
   *  when several plates share a page. */
  pid?: string;
  /** Render only part of the plate, so a caller can stack two aligned passes:
   *  "scene" draws everything except the subject + its accents; "subject" draws
   *  just the subject band + accents over a transparent base. Omit for the whole
   *  plate (the gallery + composite). */
  only?: "scene" | "subject";
  /** Widen the drawing frame (viewBox width + the subject's full-width parts).
   *  Defaults to FRAME.w. The inline reader plate passes a page-wide value on the
   *  "subject" pass so the beam/train run past the column. */
  frameW?: number;
  /** the CSS-pixel width the band is displayed across (the viewport). Passed with
   *  frameW on the reader's "subject" pass so the subject can size screen-fixed
   *  details (the monorail's 30px overhang past the column) in band units. */
  frameVW?: number;
  style?: CSSProperties;
  className?: string;
};

export function ScenePlate({ spec, seed, palette, theme, motion = true, overrides, pid: pidProp, only, frameW, frameVW, style, className }: ScenePlateProps) {
  const resolved = resolveScene(spec, seed, overrides);
  const fw = frameW ?? FRAME.w;
  const scene = only !== "subject"; // sky, setting, life, texture, frame
  const subj = only !== "scene"; // subject band + its accents
  const pid = pidProp ?? `sp${seed >>> 0}`;
  const draw = (k: LayerKey) => drawRng(resolved.subSeeds[k]);

  const subject = SUBJECTS[resolved.subject.kind];
  const setting = SETTINGS[resolved.setting.kind];
  const anchors = subject.anchors(resolved.subject.traits);

  const settingCtx = {
    resolved: resolved.setting,
    ground: resolved.ground,
    sky: resolved.sky,
    pid,
    palette,
    theme,
    motion,
  };

  return (
    <svg
      viewBox={`0 0 ${fw} 500`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      style={{ width: "100%", height: "100%", display: "block", ...style }}
      aria-hidden
    >
      {scene && <rect width={fw} height={500} fill={palette.bg} />}
      {scene &&
        (setting.interior
          ? renderRoomLight({ setting: resolved.setting, rng: draw("sky"), pid, palette, theme }, motion)
          : renderSky({ resolved: resolved.sky, rng: draw("sky"), pid, palette, theme }, motion))}
      {scene && setting.renderBackdrop({ ...settingCtx, rng: draw("setting") })}
      {scene && renderLife({ resolved: resolved.life, rng: draw("life"), pid, palette, theme }, motion)}
      {scene && setting.renderForeground({ ...settingCtx, rng: draw("ground") })}
      {subj && subject.render({ resolved: resolved.subject.traits, rng: draw("subject"), pid, palette, motion, frameW: fw, frameVW })}
      {subj && renderAccents({ accents: resolved.accents, anchors, rng: draw("accent"), pid, palette, theme, frameW: fw })}
      {scene && renderTexture({ resolved: resolved.texture, rng: draw("texture"), pid })}
      {scene && renderFrame({ resolved: resolved.frame, pid, palette, theme }, motion)}
    </svg>
  );
}
