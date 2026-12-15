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
import { resolveScene } from "@/lib/scenes/resolve";
import { SETTINGS, SUBJECTS } from "@/lib/scenes/registry";
import { drawRng } from "@/lib/scenes/rng";
import { renderSky } from "./layers/sky";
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
  style?: CSSProperties;
  className?: string;
};

export function ScenePlate({ spec, seed, palette, theme, motion = true, overrides, pid: pidProp, style, className }: ScenePlateProps) {
  const resolved = resolveScene(spec, seed, overrides);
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
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      style={{ width: "100%", height: "100%", display: "block", ...style }}
      aria-hidden
    >
      <rect width={800} height={500} fill={palette.bg} />
      {renderSky({ resolved: resolved.sky, rng: draw("sky"), pid, palette, theme }, motion)}
      {setting.renderBackdrop({ ...settingCtx, rng: draw("setting") })}
      {renderLife({ resolved: resolved.life, rng: draw("life"), pid, palette, theme }, motion)}
      {setting.renderForeground({ ...settingCtx, rng: draw("ground") })}
      {subject.render({ resolved: resolved.subject.traits, rng: draw("subject"), pid, palette, motion })}
      {renderAccents({ accents: resolved.accents, anchors, rng: draw("accent"), pid, palette, theme })}
      {renderTexture({ resolved: resolved.texture, rng: draw("texture"), pid })}
      {renderFrame({ resolved: resolved.frame, pid, palette, theme }, motion)}
    </svg>
  );
}
