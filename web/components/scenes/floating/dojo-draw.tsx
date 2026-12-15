/**
 * DOJO DRAW — the chapter-1 "Kano Draws dojo" illustration (promoted from the
 * design-shotgun ★ Mix variant). A pure 800x500 SVG; the floating wrapper
 * (floating-plate.tsx) sizes it, seeds it, and drifts it through the gutter.
 *
 * It MIXES the element pool from the four shotgun directions (Horse / Sword /
 * Temple / Stage) over the base fusion (smooth anime dojo + 16-bit pixel samurai).
 *
 *   - BACKGROUND (verbatim from E / C's smooth cel style): a huge rising-sun disc
 *     with bold smooth radiating rays, a sky gradient, a shoji-panel back wall,
 *     one hanging emblem banner, a smooth tatami floor, and a few sparkle accents.
 *     All VECTOR / SMOOTH — no pixel grid, no crispEdges, no scanlines, no
 *     vignette, no HUD. Reads exactly like E's background.
 *
 *   - SUBJECT: E's 16-bit PIXEL samurai sprite, MOVED OFF-CENTRE (a left band at
 *     ~26–34% of width, or a right band at ~66–74%, chosen by seed), planted on
 *     the floor. The helmet CREST (maedate) randomises by seed among six distinct
 *     styles — kuwagata horns, sun-disc, ken blade, oni horns, crescent moon, or
 *     a forked antler — each drawn in pixels on the same grid, in a seeded accent.
 *
 *   - ELEMENT POOL: six additional pixel elements ported from the siblings —
 *     `horse`, `katana`, `torii`, `lantern`, `carp`, `bonsai`. Per seed a RANDOM
 *     COUNT N∈[1,3] of DISTINCT kinds is chosen and laid out, collision-aware, in
 *     non-overlapping x-slots across the side OPPOSITE the samurai + the
 *     foreground, all grounded on the floor, drawn back-to-front so minor overlap
 *     reads as depth. The torii is drawn back-most; the katana keeps its single
 *     permitted SMOOTH element (its glow halo + `bladeHalo` gradient) only when
 *     chosen.
 *
 * The ONLY pixel-styled things are the samurai (incl. its randomised crest) and
 * the chosen elements; everything else stays smooth. Colours are palette roles +
 * accent inks only (never a hard-coded hex); all ids derive from `pid`; all
 * variation flows from one seeded draw rng; animation is SMIL-only and gated on
 * `motion`. Legible in both themes.
 */

import { Fragment, type ReactElement } from "react";
import type { PaletteRoles, Theme } from "@/lib/scenes/types";
import { mix, accentColour } from "@/lib/scenes/palette";
import { drawRng, between, int, chance, f1, pick } from "@/lib/scenes/rng";

/** The draw contract: one pure 800x500 SVG from palette roles + a seeded rng. */
export type DojoDrawProps = {
  /** plate seed — all randomness in the draw derives from this, deterministically */
  seed: number;
  /** already theme-resolved role map; colours come from here, never hard-coded */
  palette: PaletteRoles;
  theme: Theme;
  /** false under prefers-reduced-motion — gate every animation on it */
  motion: boolean;
  /** per-instance id prefix; every SVG id the draw emits must derive from it */
  pid: string;
};

const W = 800;
const H = 500;

/** The pixel grid for the SPRITE + chosen pixel elements ONLY: one cell = PX. */
const PX = 10;

type Kind = "horse" | "katana" | "torii" | "lantern" | "carp" | "bonsai";

export function DojoDraw({ seed, palette, theme, motion, pid }: DojoDrawProps): ReactElement {
  const rng = drawRng(seed);
  const light = theme === "light";

  /* === SHARED PALETTE ===================================================== */
  // cel tones for the SMOOTH background (lit base → hard shadow → hard highlight)
  const shade = (base: string) => mix(base, palette.near, 0.35);
  const lite = (base: string) => mix(base, palette.glow, 0.4);
  const ink = palette.near; // darkest in both themes — key-lines, outlines, shadows
  const glow = palette.glow; // bright in both — sun, highlights, crest

  // the "absurdly colourful" kit: four vivid accents, one per armour piece
  const kitA = accentColour(palette, 0); // cuirass (dō)
  const kitB = accentColour(palette, 1); // kabuto + pauldrons
  const kitC = accentColour(palette, 2); // kusazuri skirt + legs
  const kitD = accentColour(palette, 3); // sash + banner + element tack / hilt / torii

  /* === SEEDED COMPOSITION JITTER (background) ============================= */
  const rayCount = int(rng, 14, 20);
  const sunX = f1(between(rng, 360, 440));
  const sunY = f1(between(rng, 150, 190));
  const sunR = f1(between(rng, 150, 180));
  const bannerTone = int(rng, 0, 3);

  /* === IDS (all pid-derived) ============================================= */
  const sunGrad = `${pid}-sun`;
  const skyGrad = `${pid}-sky`;
  const rayClip = `${pid}-rayclip`;
  const floorGrad = `${pid}-floor`;
  const bladeHalo = `${pid}-bladehalo`; // emitted only when the katana is chosen

  const floorTop = 380; // horizon ≈ 380

  /* ====================================================================== */
  /* === BACKGROUND — SMOOTH, from E (no pixel grid, no crispEdges) ======== */
  /* ====================================================================== */

  /* --- rising-sun disc + bold smooth rays filling the sky --- */
  const rays: ReactElement[] = [];
  const rayBase = mix(glow, palette.day, 0.25);
  for (let i = 0; i < rayCount; i++) {
    const a0 = (i / rayCount) * Math.PI * 2 + between(rng, -0.04, 0.04);
    const half = (Math.PI / rayCount) * between(rng, 0.42, 0.6);
    const far = 760;
    const x1 = f1(sunX + Math.cos(a0 - half) * far);
    const y1 = f1(sunY + Math.sin(a0 - half) * far);
    const x2 = f1(sunX + Math.cos(a0 + half) * far);
    const y2 = f1(sunY + Math.sin(a0 + half) * far);
    rays.push(
      <polygon
        key={i}
        points={`${sunX},${sunY} ${x1},${y1} ${x2},${y2}`}
        fill={rayBase}
        opacity={i % 2 === 0 ? (light ? 0.5 : 0.62) : light ? 0.26 : 0.34}
      />,
    );
  }

  /* --- shoji screens (smooth dojo back wall) --- */
  const shoji: ReactElement[] = [];
  const paper = light ? mix(palette.far, glow, 0.25) : mix(palette.mid, glow, 0.2);
  const lattice = mix(paper, ink, 0.5);
  const wallTop = 70;
  const wallBot = 352;
  const panels = 6;
  const panelW = (W + 120) / panels;
  for (let i = 0; i < panels; i++) {
    const px0 = f1(-60 + i * panelW);
    shoji.push(
      <Fragment key={i}>
        <rect x={px0} y={wallTop} width={f1(panelW - 6)} height={wallBot - wallTop} fill={paper} opacity={0.82} />
        {/* lattice: 2 mullions + 4 rails */}
        <rect x={f1(px0 + panelW / 3)} y={wallTop} width={2.5} height={wallBot - wallTop} fill={lattice} opacity={0.7} />
        <rect x={f1(px0 + (panelW * 2) / 3)} y={wallTop} width={2.5} height={wallBot - wallTop} fill={lattice} opacity={0.7} />
        {[0.18, 0.4, 0.62, 0.84].map((f, r) => (
          <rect key={r} x={px0} y={f1(wallTop + (wallBot - wallTop) * f)} width={f1(panelW - 6)} height={2.2} fill={lattice} opacity={0.6} />
        ))}
      </Fragment>,
    );
  }

  /* --- hanging emblem banner (noren) behind the hero, smooth cel style --- */
  const bannerCol = accentColour(palette, bannerTone);
  const bannerX = f1(sunX - 52);
  const bannerW = 104;
  const bannerY = 44;
  const bannerH = 250;
  const bannerSway = between(rng, 4, 10);
  const banner = (
    <g>
      <rect x={f1(bannerX - 10)} y={f1(bannerY - 8)} width={f1(bannerW + 20)} height={10} rx={3} fill={ink} />
      <path
        d={`M${bannerX} ${bannerY}
            L${f1(bannerX + bannerW)} ${bannerY}
            L${f1(bannerX + bannerW)} ${f1(bannerY + bannerH)}
            L${f1(bannerX + bannerW / 2 + bannerSway)} ${f1(bannerY + bannerH - 16)}
            L${bannerX} ${f1(bannerY + bannerH)} Z`}
        fill={bannerCol}
      />
      {/* cel shadow down one edge */}
      <path
        d={`M${f1(bannerX + bannerW * 0.66)} ${bannerY}
            L${f1(bannerX + bannerW)} ${bannerY}
            L${f1(bannerX + bannerW)} ${f1(bannerY + bannerH)}
            L${f1(bannerX + bannerW / 2 + bannerSway)} ${f1(bannerY + bannerH - 16)}
            L${f1(bannerX + bannerW * 0.66)} ${f1(bannerY + bannerH - 8)} Z`}
        fill={shade(bannerCol)}
        opacity={0.9}
      />
      {/* a bold emblem disc — abstract, no text */}
      <circle cx={f1(bannerX + bannerW / 2)} cy={f1(bannerY + bannerH * 0.42)} r={26} fill={paper} opacity={0.92} />
      <circle cx={f1(bannerX + bannerW / 2)} cy={f1(bannerY + bannerH * 0.42)} r={16} fill={bannerCol} />
      <circle cx={f1(bannerX + bannerW / 2)} cy={f1(bannerY + bannerH * 0.42)} r={16} fill="none" stroke={ink} strokeWidth={2.5} />
    </g>
  );

  /* --- floor (smooth tatami, low-angle); perspective converges on the hero --- */
  const floorA = light ? mix(palette.far, palette.day, 0.2) : mix(palette.mid, palette.near, 0.3);
  const floorB = mix(floorA, ink, 0.4);

  /* ====================================================================== */
  /* === SAMURAI SIDE (chosen by seed) + element layout bands ============== */
  /* ====================================================================== */

  // the samurai takes a left band (~26–34%) or a right band (~66–74%); the
  // feature elements go on the OPPOSITE side + the foreground.
  const samuraiOnLeft = chance(rng, 0.5);
  const spriteCx = samuraiOnLeft
    ? f1(between(rng, 0.26, 0.34) * W)
    : f1(between(rng, 0.66, 0.74) * W);
  // the reserved samurai band in SVG units — nothing else may intrude on it
  const SAMURAI_HALF = 130; // roughly the sprite's grounded half-width
  const samuraiBand: [number, number] = [spriteCx - SAMURAI_HALF, spriteCx + SAMURAI_HALF];

  const floorLines: ReactElement[] = [];
  for (let i = -3; i <= 3; i++) {
    const topX = f1(spriteCx + i * 46);
    const botX = f1(spriteCx + i * 150);
    floorLines.push(<line key={`v${i}`} x1={topX} y1={floorTop} x2={botX} y2={H} stroke={floorB} strokeWidth={2} opacity={0.5} />);
  }
  for (let r = 0; r < 4; r++) {
    const fy = f1(floorTop + ((H - floorTop) * (r + 1)) / 4.2);
    floorLines.push(<line key={`h${r}`} x1={0} y1={fy} x2={W} y2={fy} stroke={floorB} strokeWidth={2} opacity={0.4} />);
  }

  /* --- a few smooth sparkle accents over the sky --- */
  const sparkles: ReactElement[] = [];
  const spCount = int(rng, 4, 7);
  for (let i = 0; i < spCount; i++) {
    const sxp = f1(between(rng, 60, 740));
    const syp = f1(between(rng, 50, 300));
    const sr = f1(between(rng, 5, 11));
    const col = chance(rng, 0.5) ? glow : accentColour(palette, int(rng, 0, 3));
    sparkles.push(
      <g key={i} opacity={0.9}>
        <path
          d={`M${sxp} ${f1(syp - sr)} L${f1(sxp + sr * 0.28)} ${f1(syp - sr * 0.28)} L${f1(sxp + sr)} ${syp} L${f1(sxp + sr * 0.28)} ${f1(syp + sr * 0.28)} L${sxp} ${f1(syp + sr)} L${f1(sxp - sr * 0.28)} ${f1(syp + sr * 0.28)} L${f1(sxp - sr)} ${syp} L${f1(sxp - sr * 0.28)} ${f1(syp - sr * 0.28)} Z`}
          fill={col}
        >
          {motion && (
            <animate attributeName="opacity" values="0.3;1;0.3" dur={`${f1(between(rng, 2.4, 4))}s`} repeatCount="indefinite" begin={`${f1(between(rng, 0, 2))}s`} />
          )}
        </path>
      </g>,
    );
  }

  /* ====================================================================== */
  /* === SHARED PIXEL CELL HELPER (crispEdges) — sprite + chosen elements == */
  /* ====================================================================== */

  // one chunky pixel cell, grid-snapped and crisp-edged. Each pixel element is
  // laid out in its OWN local cell grid, then its group is translated into place.
  const cell = (cx: number, cy: number, w: number, h: number, fill: string, key: string, opacity?: number) => (
    <rect
      key={key}
      x={f1(cx * PX)}
      y={f1(cy * PX)}
      width={f1(w * PX)}
      height={f1(h * PX)}
      fill={fill}
      opacity={opacity}
      shapeRendering="crispEdges"
    />
  );

  const skin = light ? mix(palette.day, glow, 0.35) : mix(palette.day, glow, 0.45);

  /* ====================================================================== */
  /* === SUBJECT — the samurai sprite with a RANDOMISED crest ============== */
  /* ====================================================================== */

  const OX = 20; // local axis column (cells)
  const FEET = 26; // local feet row (cells)
  const sway = pick(rng, [-1, 0, 0, 1]); // faint seeded nudge, never feels stamped

  // the crest randomises by seed: one of six maedate styles + a seeded accent.
  const crestKind = pick(rng, ["kuwagata", "sundisc", "ken", "oni", "crescent", "antler"] as const);
  const crestCol = accentColour(palette, int(rng, 0, 3));
  const crestLite = mix(crestCol, glow, 0.4);

  const S: ReactElement[] = [];
  // p(dx, dy, w, h): dx = cells RIGHT of the local axis OX; dy = cells from top.
  const p = (dx: number, dy: number, w: number, h: number, fill: string, key: string, opacity?: number) =>
    S.push(cell(OX + dx, dy, w, h, fill, key, opacity));

  /* --- Seven-Gods-of-Luck roundel (mon), a blocky pixel disc behind the helm */
  const monCx = OX; // on the axis
  const monCy = 2; // high above the helm
  const monR = 4; // cells
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2 - Math.PI / 2;
    for (let s = 1; s <= monR; s++) {
      const rx = Math.round(monCx + Math.cos(ang) * s);
      const ry = Math.round(monCy + Math.sin(ang) * s);
      S.push(cell(rx, ry, 1, 1, i % 2 === 0 ? glow : mix(glow, kitD, 0.3), `mon-${i}-${s}`, 0.9));
    }
  }
  S.push(cell(monCx - 1, monCy - 1, 2, 2, ink, "mon-hub"));
  S.push(cell(monCx, monCy, 1, 1, glow, "mon-eye"));

  // cast shadow on the floor — a flat stepped band, pixel-styled like the sprite
  S.push(cell(OX - 9, FEET + 1, 18, 1, ink, "fig-shadow", light ? 0.16 : 0.3));
  S.push(cell(OX - 7, FEET + 2, 14, 1, ink, "fig-shadow2", light ? 0.1 : 0.2));

  // --- legs / hakama: planted, symmetric wide stance ---
  p(-5, 18, 4, 8, kitC, "leg-l");
  p(1, 18, 4, 8, kitC, "leg-r");
  p(-5, 18, 4, 1, mix(kitC, glow, 0.25), "leg-l-top");
  p(1, 18, 4, 1, mix(kitC, glow, 0.25), "leg-r-top");
  p(-1, 20, 2, 6, mix(kitC, ink, 0.3), "hakama-split"); // central split
  p(-5, 26, 4, 1, ink, "foot-l"); // tabi
  p(1, 26, 4, 1, ink, "foot-r");

  // --- kusazuri: skirt of flat tabs below the cuirass (odd count, symmetric) ---
  const tabs = pick(rng, [5, 7]);
  const skirtLeft = -6; // cells left of axis
  const skirtW = 12;
  const tabW = skirtW / tabs;
  for (let i = 0; i < tabs; i++) {
    const tx = skirtLeft + i * tabW;
    const mid = i === (tabs - 1) / 2;
    p(tx, 15, tabW, 3, mid ? mix(kitC, glow, 0.15) : kitC, `kusa-${i}`);
    p(tx, 17, tabW, 1, mix(kitC, ink, 0.35), `kusa-shade-${i}`, 0.8);
  }

  // --- cuirass (dō): the central chest plate, a clean stepped trapezoid ---
  p(-6, 6, 12, 9, kitA, "cuirass");
  p(-6, 6, 12, 1, mix(kitA, glow, 0.3), "cuirass-top"); // lit upper edge
  p(-6, 14, 12, 1, mix(kitA, ink, 0.35), "cuirass-bot"); // shadow lacing
  // odoshi lacing bands across the dō (symmetric)
  p(-6, 9, 12, 1, mix(kitB, glow, 0.1), "lace-a", 0.9);
  p(-6, 11, 12, 1, kitD, "obi"); // bright sash across the waist
  p(-1, 6, 2, 9, mix(kitA, ink, 0.3), "cuirass-seam", 0.6); // central lacing seam

  // --- pauldrons (sode): big colourful shoulder guards, mirror-symmetric ---
  p(-9, 6, 3, 4, kitB, "sode-l");
  p(6, 6, 3, 4, kitB, "sode-r");
  p(-9, 6, 3, 1, mix(kitB, glow, 0.35), "sode-l-top");
  p(6, 6, 3, 1, mix(kitB, glow, 0.35), "sode-r-top");
  p(-9, 9, 3, 1, mix(kitB, ink, 0.35), "sode-l-bot", 0.8);
  p(6, 9, 3, 1, mix(kitB, ink, 0.35), "sode-r-bot", 0.8);

  // --- arms: braced symmetrically at the sides (calm, centred stance) ---
  p(-8, 10, 2, 5, mix(kitA, ink, 0.22), "arm-l");
  p(6, 10, 2, 5, mix(kitA, ink, 0.22), "arm-r");
  p(-8, 14, 2, 1, skin, "hand-l"); // gauntlet/hand
  p(6, 14, 2, 1, skin, "hand-r");

  // --- head + face under the helm ---
  p(-3, 3, 6, 3, skin, "face");
  p(-2, 4, 1, 1, ink, "eye-l"); // two symmetric pixel eyes (centred, facing out)
  p(1, 4, 1, 1, ink, "eye-r");
  p(-3, 5, 6, 1, mix(skin, ink, 0.4), "menpo"); // face-guard shadow

  // --- kabuto (helm): a stepped dome + fukigaeshi flaps (CONSISTENT) ---
  p(-4, 1, 8, 2, kitB, "helm-bowl");
  p(-3, 0, 6, 1, kitB, "helm-crown"); // top step of the dome
  p(-4, 1, 8, 1, mix(kitB, glow, 0.4), "helm-shine");
  p(-4, 3, 8, 1, kitB, "helm-brim");
  // fukigaeshi side-flaps
  p(-5, 2, 1, 2, mix(kitB, ink, 0.2), "fuki-l");
  p(4, 2, 1, 2, mix(kitB, ink, 0.2), "fuki-r");
  // shikoro neck-guard (CONSISTENT) — a stepped lamellar skirt behind the nape
  p(-5, 4, 1, 2, mix(kitB, ink, 0.3), "shikoro-l", 0.85);
  p(4, 4, 1, 2, mix(kitB, ink, 0.3), "shikoro-r", 0.85);

  // --- maedate (crest): ONLY this + its colour randomise ---
  switch (crestKind) {
    case "kuwagata": // twin curved horns sweeping up-and-out + a brow boss
      p(-3, -1, 1, 1, crestCol, "crest-kuwa-l1");
      p(-3, -2, 1, 1, crestCol, "crest-kuwa-l2");
      p(-2, -3, 1, 1, crestLite, "crest-kuwa-l3");
      p(2, -1, 1, 1, crestCol, "crest-kuwa-r1");
      p(2, -2, 1, 1, crestCol, "crest-kuwa-r2");
      p(1, -3, 1, 1, crestLite, "crest-kuwa-r3");
      p(0, -1, 1, 1, crestLite, "crest-kuwa-boss");
      break;
    case "sundisc": // a round maedate disc on the brow
      p(-1, -2, 2, 2, crestCol, "crest-sun-core");
      p(-1, -2, 2, 1, crestLite, "crest-sun-top", 0.9);
      p(-2, -1, 1, 1, crestCol, "crest-sun-l");
      p(1, -1, 1, 1, crestCol, "crest-sun-r");
      break;
    case "ken": // a tall straight blade crest rising from the brow
      p(0, -3, 1, 3, crestLite, "crest-ken-blade");
      p(-1, -1, 1, 1, crestCol, "crest-ken-l");
      p(1, -1, 1, 1, crestCol, "crest-ken-r");
      p(-1, -4, 2, 1, crestLite, "crest-ken-tip", 0.9);
      break;
    case "oni": // thick demon horns angled sharply outward
      p(-3, -1, 2, 1, crestCol, "crest-oni-l1");
      p(-4, -2, 2, 1, crestCol, "crest-oni-l2");
      p(-4, -2, 1, 1, crestLite, "crest-oni-l-tip", 0.9);
      p(1, -1, 2, 1, crestCol, "crest-oni-r1");
      p(2, -2, 2, 1, crestCol, "crest-oni-r2");
      p(3, -2, 1, 1, crestLite, "crest-oni-r-tip", 0.9);
      break;
    case "crescent": // a crescent-moon maedate opening upward
      p(-3, -1, 1, 1, crestCol, "crest-cre-l");
      p(-2, -2, 1, 1, crestCol, "crest-cre-l2");
      p(-1, -2, 2, 1, crestLite, "crest-cre-mid", 0.9);
      p(1, -2, 1, 1, crestCol, "crest-cre-r2");
      p(2, -1, 1, 1, crestCol, "crest-cre-r");
      break;
    default: // "antler": a forked antler crest, two prongs each side
      p(-2, -1, 1, 2, crestCol, "crest-ant-l-stem");
      p(-3, -2, 1, 1, crestCol, "crest-ant-l-fork");
      p(-2, -3, 1, 1, crestLite, "crest-ant-l-tip", 0.9);
      p(1, -1, 1, 2, crestCol, "crest-ant-r-stem");
      p(2, -2, 1, 1, crestCol, "crest-ant-r-fork");
      p(1, -3, 1, 1, crestLite, "crest-ant-r-tip", 0.9);
      break;
  }

  // the sprite group is translated so its local axis OX lands on spriteCx and its
  // feet (FEET) rest on the floor line; a faint seeded sway nudges it sideways.
  const spriteTx = f1(spriteCx - (OX + 0.5) * PX + sway * PX);
  const spriteTy = f1(floorTop - FEET * PX);

  /* ====================================================================== */
  /* === ELEMENT POOL — six pixel builders, each with a cell footprint ===== */
  /* ====================================================================== */

  // Each builder draws at a given ground-centre x (SVG units) and footprint
  // half-width (SVG units), at an optional scale (1 = full, <1 = shrunk so more
  // than one element in a zone stays readable). It returns a group plus the
  // motion overlay it needs (already gated). The TORII reports back-most so the
  // layout can order it behind everything else.

  type Built = {
    node: ReactElement;
    /** smaller draws first (further back) */
    depth: number;
  };

  // shared stone tones (reused by katana mound, lantern, carp pole)
  const stone = mix(palette.mid, palette.far, 0.5);
  const stoneLite = mix(stone, glow, 0.22);
  const stoneDark = mix(stone, ink, 0.4);

  const gleamDur = f1(between(rng, 1.1, 1.8));

  /* --- HORSE: a wide side-on warhorse (from dojo-horse) ------------------ */
  const buildHorse = (groundX: number, scale: number, key: string): Built => {
    const HFEET = 24; // local hoof row (cells)
    const HX = 16; // barrel-centre reference column (cells)
    const Hpx: ReactElement[] = [];
    const hp = (cx: number, cy: number, w: number, h: number, fill: string, k: string, opacity?: number) =>
      Hpx.push(cell(cx, cy, w, h, fill, `${key}-${k}`, opacity));

    const hideA = mix(palette.subject, ink, light ? 0.42 : 0.3);
    const hideHi = mix(hideA, glow, 0.22);
    const hideSh = mix(hideA, ink, 0.4);
    const maneCol = ink;
    const hoofCol = mix(ink, hideA, 0.2);
    const tack = kitD;
    const bridle = kitB;

    hp(5, HFEET + 1, 16, 1, ink, "h-shadow", light ? 0.16 : 0.3);
    hp(7, HFEET + 2, 12, 1, ink, "h-shadow2", light ? 0.1 : 0.2);
    // far pair of legs
    hp(8, 18, 2, 6, hideSh, "leg-far-fore");
    hp(16, 18, 2, 6, hideSh, "leg-far-hind");
    hp(8, 24, 2, 1, hoofCol, "hoof-far-fore");
    hp(16, 24, 2, 1, hoofCol, "hoof-far-hind");
    // near pair
    hp(6, 18, 2, 6, hideA, "leg-near-fore");
    hp(18, 18, 2, 6, hideA, "leg-near-hind");
    hp(6, 18, 2, 1, hideHi, "leg-near-fore-top");
    hp(18, 18, 2, 1, hideHi, "leg-near-hind-top");
    hp(6, 24, 2, 1, hoofCol, "hoof-near-fore");
    hp(18, 24, 2, 1, hoofCol, "hoof-near-hind");
    // barrel / body
    hp(5, 11, 16, 7, hideA, "barrel");
    hp(5, 11, 16, 1, hideHi, "topline");
    hp(5, 17, 16, 1, hideSh, "belly");
    hp(18, 11, 3, 6, mix(hideA, ink, 0.12), "haunch");
    hp(5, 12, 1, 5, hideSh, "chest-edge", 0.8);
    // saddle + blanket
    hp(9, 10, 7, 2, tack, "blanket");
    hp(10, 9, 5, 2, mix(tack, glow, 0.2), "saddle");
    hp(10, 9, 5, 1, mix(tack, glow, 0.4), "saddle-top");
    hp(9, 11, 7, 1, mix(tack, ink, 0.35), "blanket-shade", 0.85);
    hp(7, 12, 1, 5, bridle, "breast-strap");
    // neck
    hp(4, 8, 3, 4, hideA, "neck-a");
    hp(2, 6, 3, 3, hideA, "neck-b");
    hp(2, 6, 3, 1, hideHi, "neck-crest-hi");
    hp(4, 8, 1, 4, hideSh, "neck-shade", 0.8);
    // mane + forelock
    hp(1, 5, 3, 1, maneCol, "mane-a");
    hp(3, 6, 2, 1, maneCol, "mane-b");
    hp(4, 7, 2, 1, maneCol, "mane-c");
    hp(5, 8, 2, 1, maneCol, "mane-d");
    hp(0, 4, 1, 2, maneCol, "forelock");
    // head + muzzle (pointing left)
    hp(0, 5, 3, 3, hideA, "head");
    hp(-2, 6, 2, 2, hideA, "muzzle");
    hp(-2, 7, 2, 1, hideSh, "muzzle-under");
    hp(-2, 7, 1, 1, ink, "nostril");
    hp(1, 6, 1, 1, ink, "eye");
    hp(2, 4, 1, 1, hideA, "ear-a");
    hp(3, 4, 1, 1, hideSh, "ear-b");
    hp(0, 6, 1, 1, bridle, "cheekpiece");
    // tail
    hp(21, 11, 2, 2, maneCol, "tail-a");
    hp(21, 13, 1, 5, maneCol, "tail-b");
    hp(22, 14, 1, 3, mix(maneCol, hideA, 0.3), "tail-wisp", 0.9);

    const tx = f1(groundX - (HX + 0.5) * PX * scale);
    const ty = f1(floorTop - HFEET * PX * scale);
    const tailDur = f1(between(rng, 2.6, 3.6));
    return {
      depth: 1, // wide ground mass, mid depth
      node: (
        <g key={key} transform={`translate(${tx} ${ty}) scale(${scale})`}>
          {Hpx}
          {motion && (
            <>
              <rect x={f1(2 * PX)} y={f1(4 * PX)} width={PX} height={PX} fill={hideHi} shapeRendering="crispEdges">
                <animate attributeName="opacity" values="0;0;0.8;0" dur="5s" repeatCount="indefinite" />
              </rect>
              <rect x={f1(23 * PX)} y={f1(15 * PX)} width={PX} height={2 * PX} fill={maneCol} shapeRendering="crispEdges">
                <animate attributeName="opacity" values="0;0.9;0" dur={`${tailDur}s`} repeatCount="indefinite" />
              </rect>
            </>
          )}
        </g>
      ),
    };
  };

  /* --- KATANA: a tall planted blade in a stone mound (from dojo-sword) --- */
  let katanaHaloNode: ReactElement | null = null; // the one smooth element
  let emitBladeHalo = false;
  const buildKatana = (groundX: number, scale: number, key: string): Built => {
    const K: ReactElement[] = [];
    const KX = 6; // local axis column (cells)
    const k = (dx: number, dy: number, w: number, h: number, fill: string, kk: string, opacity?: number) =>
      K.push(cell(KX + dx, dy, w, h, fill, `${key}-${kk}`, opacity));

    const steel = mix(glow, palette.subject, 0.25);
    const steelEdge = mix(glow, steel, 0.4);
    const steelSpine = mix(steel, ink, 0.35);

    const BLADE_TOP = 1;
    const GUARD = 23;
    const bladeLen = GUARD - BLADE_TOP;

    k(0, BLADE_TOP, 1, 1, steelEdge, "blade-tip");
    k(0, BLADE_TOP + 1, 2, 1, steel, "blade-tip2");
    for (let i = 2; i < bladeLen; i++) {
      const y = BLADE_TOP + i;
      k(0, y, 2, 1, steel, `blade-${i}`);
      k(0, y, 1, 1, steelEdge, `blade-edge-${i}`);
      k(1, y, 1, 1, steelSpine, `blade-spine-${i}`, 0.85);
    }
    // tsuba
    k(-1, GUARD, 4, 1, mix(kitB, ink, 0.2), "tsuba");
    k(-1, GUARD, 4, 1, mix(kitB, glow, 0.3), "tsuba-top", 0.6);
    // hilt + pommel
    const HILT_TOP = GUARD + 1;
    const hiltRows = 5;
    for (let i = 0; i < hiltRows; i++) {
      k(0, HILT_TOP + i, 2, 1, kitD, `hilt-${i}`);
      k(0, HILT_TOP + i, 1, 1, mix(kitD, ink, 0.3), `hilt-wrap-${i}`, i % 2 === 0 ? 0.9 : 0.5);
    }
    k(0, HILT_TOP + hiltRows, 2, 1, mix(kitD, glow, 0.35), "pommel");
    // stone mound
    const kstone = mix(palette.mid, ink, light ? 0.1 : 0.25);
    const kstoneLit = mix(kstone, glow, 0.2);
    const MOUND = HILT_TOP + hiltRows + 1;
    k(-3, MOUND, 8, 1, kstoneLit, "mound-top");
    k(-4, MOUND + 1, 10, 1, kstone, "mound-mid");
    k(-5, MOUND + 2, 12, 1, mix(kstone, ink, 0.3), "mound-bot");

    const tx = f1(groundX - (KX + 1) * PX * scale);
    const ty = f1(floorTop - (MOUND + 2) * PX * scale);

    // smooth glow halo behind the blade, in SVG units (scaled with the element)
    emitBladeHalo = true;
    const haloCy = f1(ty + (BLADE_TOP + bladeLen * 0.4) * PX * scale);
    const haloR = f1(bladeLen * 0.6 * PX * scale);
    const haloDur = f1(between(rng, 3.6, 5.2));
    katanaHaloNode = (
      <g key={`${key}-halo`} opacity={light ? 0.9 : 1}>
        <ellipse cx={groundX} cy={haloCy} rx={f1(haloR * 0.72)} ry={haloR} fill={`url(#${bladeHalo})`}>
          {motion && <animate attributeName="opacity" values="0.7;1;0.7" dur={`${haloDur}s`} repeatCount="indefinite" />}
        </ellipse>
      </g>
    );

    return {
      depth: 2, // narrow vertical, reads mid/front
      node: (
        <g key={key} transform={`translate(${tx} ${ty}) scale(${scale})`}>
          {K}
          {motion && (
            <rect x={f1(KX * PX)} y={f1(BLADE_TOP * PX)} width={PX} height={f1(3 * PX)} fill={steelEdge} shapeRendering="crispEdges">
              <animate attributeName="opacity" values="1;0.3;1" dur={`${gleamDur}s`} repeatCount="indefinite" />
            </rect>
          )}
        </g>
      ),
    };
  };

  /* --- TORII: a large architectural gate (from dojo-temple) -------------- */
  const buildTorii = (groundX: number, scale: number, key: string): Built => {
    const T: ReactElement[] = [];
    const tk = (s: string) => `${key}-torii-${s}`;
    const postCol = kitD;
    const postShade = mix(kitD, ink, 0.4);
    const beamCol = mix(kitD, glow, 0.08);
    const beamShine = mix(kitD, glow, 0.4);
    const beamShade = mix(kitD, ink, 0.3);

    const TFEET = 26;
    const colL = 2;
    const colR = 15;
    const postW = 3;
    const postTopY = 5;

    // cast shadow first (drawn behind)
    T.push(cell(colL - 2, TFEET, 24, 1, ink, tk("shadow"), light ? 0.14 : 0.26));

    for (const px of [colL, colR]) {
      T.push(cell(px, postTopY, postW, TFEET - postTopY, postCol, tk(`post-${px}`)));
      T.push(cell(px, postTopY, 1, TFEET - postTopY, mix(postCol, glow, 0.2), tk(`post-lit-${px}`), 0.9));
      T.push(cell(px + postW - 1, postTopY, 1, TFEET - postTopY, postShade, tk(`post-shade-${px}`)));
      T.push(cell(px - 1, TFEET - 1, postW + 2, 1, mix(palette.far, ink, 0.4), tk(`base-${px}`)));
    }

    const nukiY = 7;
    T.push(cell(colL - 1, nukiY, 20, 2, beamCol, tk("nuki")));
    T.push(cell(colL - 1, nukiY, 20, 1, beamShine, tk("nuki-lit"), 0.8));
    T.push(cell(colL - 1, nukiY + 1, 20, 1, beamShade, tk("nuki-shade"), 0.8));
    T.push(cell(9, nukiY - 2, 2, 2, beamShade, tk("gakuzuka")));

    const kasagiY = 3;
    T.push(cell(colL - 1, kasagiY, 20, 2, beamCol, tk("kasagi")));
    T.push(cell(colL - 1, kasagiY, 20, 1, beamShine, tk("kasagi-lit")));
    T.push(cell(colL, kasagiY + 2, 18, 1, beamShade, tk("shimagi-shade"), 0.9));
    T.push(cell(colL - 2, kasagiY - 1, 2, 2, beamCol, tk("kasagi-end-l1")));
    T.push(cell(colL - 3, kasagiY - 2, 2, 2, beamCol, tk("kasagi-end-l2")));
    T.push(cell(colL - 3, kasagiY - 2, 2, 1, beamShine, tk("kasagi-end-l2-lit"), 0.9));
    T.push(cell(colL + 19, kasagiY - 1, 2, 2, beamCol, tk("kasagi-end-r1")));
    T.push(cell(colL + 20, kasagiY - 2, 2, 2, beamCol, tk("kasagi-end-r2")));
    T.push(cell(colL + 20, kasagiY - 2, 2, 1, beamShine, tk("kasagi-end-r2-lit"), 0.9));
    T.push(cell(colL - 3, kasagiY - 3, 1, 1, ink, tk("kl-l")));
    T.push(cell(colL + 21, kasagiY - 3, 1, 1, ink, tk("kl-r")));

    // hanging lantern (chōchin) under the top beams, on the axis
    const lanternCx = 9.5;
    const lanternTopY = nukiY + 2;
    const lanternG = (
      <g>
        {cell(lanternCx - 0.1, nukiY + 2, 0.2, 1, ink, tk("lant-cord"))}
        {cell(lanternCx - 1, lanternTopY + 1, 2, 3, mix(glow, kitD, 0.15), tk("lant-body"))}
        {cell(lanternCx - 1, lanternTopY + 1, 2, 1, glow, tk("lant-lit"), 0.9)}
        {cell(lanternCx - 1, lanternTopY + 1, 2, 0.4, ink, tk("lant-cap"))}
        {cell(lanternCx - 1, lanternTopY + 3.6, 2, 0.4, ink, tk("lant-base"))}
      </g>
    );

    const toriiTx = f1(groundX - 9.5 * PX * scale);
    const toriiTy = f1(floorTop - TFEET * PX * scale);
    const lanternDur = f1(between(rng, 3, 4.5));
    return {
      depth: 0, // large architectural landmark — BACK-most
      node: (
        <g key={key} transform={`translate(${toriiTx} ${toriiTy}) scale(${scale})`}>
          {T}
          {motion ? (
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values={`-3 ${f1(lanternCx * PX)} ${f1((nukiY + 2) * PX)};3 ${f1(lanternCx * PX)} ${f1((nukiY + 2) * PX)};-3 ${f1(lanternCx * PX)} ${f1((nukiY + 2) * PX)}`}
                dur={`${lanternDur}s`}
                repeatCount="indefinite"
              />
              {lanternG}
            </g>
          ) : (
            lanternG
          )}
        </g>
      ),
    };
  };

  /* --- LANTERN: a small stone tōrō (from dojo-stage) --------------------- */
  const buildLantern = (groundX: number, scale: number, key: string): Built => {
    const L: ReactElement[] = [];
    const LBX = 0; // local axis column (cells)
    const LFEET = 0; // local floor row (cells) — grounded by the group translate
    const lk = (s: string) => `${key}-${s}`;
    L.push(cell(LBX - 4, LFEET, 8, 1, ink, lk("lant-shadow"), light ? 0.14 : 0.26));
    L.push(cell(LBX - 3, LFEET - 2, 6, 2, stoneDark, lk("lant-base")));
    L.push(cell(LBX - 3, LFEET - 2, 6, 1, stone, lk("lant-base-top")));
    L.push(cell(LBX - 1, LFEET - 5, 2, 3, stone, lk("lant-post")));
    L.push(cell(LBX - 1, LFEET - 5, 1, 3, stoneLite, lk("lant-post-lit")));
    L.push(cell(LBX - 3, LFEET - 6, 6, 1, stoneDark, lk("lant-platform")));
    L.push(cell(LBX - 2, LFEET - 9, 4, 3, stone, lk("lant-box")));
    L.push(cell(LBX - 2, LFEET - 9, 1, 3, stoneLite, lk("lant-box-lit")));
    L.push(cell(LBX, LFEET - 9, 1, 3, stoneDark, lk("lant-box-shade")));
    const lantGlow = mix(glow, kitD, 0.18);
    L.push(cell(LBX - 1, LFEET - 8, 2, 2, lantGlow, lk("lant-window")));
    L.push(cell(LBX - 1, LFEET - 8, 1, 1, glow, lk("lant-window-hot")));
    L.push(cell(LBX - 3, LFEET - 10, 6, 1, stoneDark, lk("lant-roof-eave")));
    L.push(cell(LBX - 2, LFEET - 11, 4, 1, stone, lk("lant-roof")));
    L.push(cell(LBX, LFEET - 12, 1, 1, stoneLite, lk("lant-finial")));

    const tx = f1(groundX - LBX * PX * scale);
    const ty = f1(floorTop - LFEET * PX * scale);
    const lantDur = f1(between(rng, 2.2, 3.2));
    return {
      depth: 3, // small foreground prop
      node: (
        <g key={key} transform={`translate(${tx} ${ty}) scale(${scale})`}>
          {L}
          {motion && (
            <rect x={f1((LBX - 1) * PX)} y={f1((LFEET - 8) * PX)} width={2 * PX} height={2 * PX} fill={glow} shapeRendering="crispEdges">
              <animate attributeName="opacity" values="0.35;0.9;0.35" dur={`${lantDur}s`} repeatCount="indefinite" />
            </rect>
          )}
        </g>
      ),
    };
  };

  /* --- CARP: a koinobori streamer on a tall pole (from dojo-stage) ------- */
  const buildCarp = (groundX: number, scale: number, key: string): Built => {
    const K: ReactElement[] = [];
    const KPX = 0; // pole column (cells)
    const KFEET = 0; // floor row (cells) — grounded by the group translate
    const ck = (s: string) => `${key}-${s}`;
    const poleTopRow = -int(rng, 18, 22); // how high the pole reaches (cells above the floor)
    const streamRight = chance(rng, 0.5);
    const dir = streamRight ? 1 : -1;

    K.push(cell(KPX, KFEET - 1, 1, 1 + (KFEET - 1 - poleTopRow), stone, ck("pole")));
    K.push(cell(KPX, poleTopRow, 1, 1, stoneLite, ck("pole-lit")));
    K.push(cell(KPX, poleTopRow - 1, 1, 1, glow, ck("pole-ball")));

    const carpRow = poleTopRow + int(rng, 1, 3);
    const carpLen = 9;
    const carpH = 3;
    const carpA = accentColour(palette, int(rng, 0, 3));
    const carpB = mix(carpA, glow, 0.35);
    const carpShade = mix(carpA, ink, 0.3);
    const noseCol = KPX + dir;
    for (let bx = 0; bx < carpLen; bx++) {
      const col = noseCol + dir * bx;
      const hgt = bx < carpLen - 2 ? carpH : 2;
      const yTop = carpRow + (carpH - hgt);
      const band = bx % 2 === 0 ? carpA : carpB;
      K.push(cell(col, yTop, 1, hgt, band, ck(`carp-body-${bx}`)));
    }
    K.push(cell(Math.min(noseCol, noseCol + dir * (carpLen - 1)), carpRow + carpH - 1, carpLen, 1, carpShade, ck("carp-belly"), 0.75));
    K.push(cell(noseCol, carpRow, 1, 1, glow, ck("carp-eye-white")));
    K.push(cell(noseCol, carpRow, 1, 1, ink, ck("carp-eye"), 0.9));
    const tailCol = noseCol + dir * carpLen;
    K.push(cell(tailCol, carpRow - 1, 1, 1, carpB, ck("carp-tail-u")));
    K.push(cell(tailCol, carpRow + 1, 1, 2, carpB, ck("carp-tail-l")));
    K.push(cell(tailCol + dir, carpRow - 2, 1, 1, carpA, ck("carp-tail-u2")));
    K.push(cell(tailCol + dir, carpRow + 2, 1, 2, carpA, ck("carp-tail-l2")));

    const tx = f1(groundX - KPX * PX * scale);
    const ty = f1(floorTop - KFEET * PX * scale);
    const carpDur = f1(between(rng, 2.6, 3.6));
    return {
      depth: 1, // tall pole, reads mid/back behind foreground props
      node: (
        <g key={key} transform={`translate(${tx} ${ty}) scale(${scale})`}>
          {motion ? (
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values={`0 0; 0 ${dir === 1 ? -3 : 3}; 0 0`}
                dur={`${carpDur}s`}
                repeatCount="indefinite"
                additive="sum"
              />
              {K}
            </g>
          ) : (
            K
          )}
        </g>
      ),
    };
  };

  /* --- BONSAI: a small cherry sapling in a pot (from dojo-stage) --------- */
  const buildBonsai = (groundX: number, scale: number, key: string): Built => {
    const B: ReactElement[] = [];
    const BBX = 0; // axis column (cells)
    const BFEET = 0; // floor row (cells) — grounded by the group translate
    const bk = (s: string) => `${key}-${s}`;
    const leaf = mix(palette.mid, palette.far, 0.4);
    const leafLite = mix(leaf, glow, 0.25);
    const blossom = accentColour(palette, int(rng, 0, 3));
    const blossomLite = mix(blossom, glow, 0.35);
    B.push(cell(BBX - 3, BFEET, 6, 1, ink, bk("bon-shadow"), light ? 0.14 : 0.26));
    B.push(cell(BBX - 2, BFEET - 2, 4, 2, mix(palette.mid, ink, 0.2), bk("bon-pot")));
    B.push(cell(BBX - 2, BFEET - 2, 4, 1, mix(palette.mid, glow, 0.15), bk("bon-pot-rim")));
    B.push(cell(BBX - 2, BFEET - 3, 4, 1, mix(palette.far, ink, 0.1), bk("bon-pot-lip")));
    const lean = pick(rng, [-1, 0, 0, 1]);
    B.push(cell(BBX, BFEET - 5, 1, 2, mix(leaf, ink, 0.45), bk("bon-trunk-0")));
    B.push(cell(BBX + (lean > 0 ? 1 : 0), BFEET - 7, 1, 2, mix(leaf, ink, 0.45), bk("bon-trunk-1")));
    const cTop = BFEET - 11;
    B.push(cell(BBX - 2, cTop + 1, 5, 3, leaf, bk("bon-canopy")));
    B.push(cell(BBX - 1, cTop, 3, 1, leafLite, bk("bon-canopy-top")));
    B.push(cell(BBX - 2, cTop + 1, 1, 3, leafLite, bk("bon-canopy-lit"), 0.9));
    B.push(cell(BBX + 2, cTop + 1, 1, 3, mix(leaf, ink, 0.3), bk("bon-canopy-shade"), 0.9));
    B.push(cell(BBX - 1, cTop, 1, 1, blossom, bk("bon-blossom-0")));
    B.push(cell(BBX + 1, cTop, 1, 1, blossomLite, bk("bon-blossom-1")));
    B.push(cell(BBX, cTop + 1, 1, 1, blossom, bk("bon-blossom-2"), 0.9));
    B.push(cell(BBX + 2, cTop + 2, 1, 1, blossomLite, bk("bon-blossom-3"), 0.9));
    B.push(cell(BBX - 3, cTop + 4, 1, 1, blossom, bk("bon-petal-0"), 0.8));
    B.push(cell(BBX + 3, cTop + 5, 1, 1, blossomLite, bk("bon-petal-1"), 0.8));

    // bonsai sits slightly lower / nearer = foreground
    const tx = f1(groundX - BBX * PX * scale);
    const ty = f1(floorTop + 44 - BFEET * PX * scale);
    return {
      depth: 4, // nearest foreground
      node: (
        <g key={key} transform={`translate(${tx} ${ty}) scale(${scale})`}>
          {B}
        </g>
      ),
    };
  };

  /* ====================================================================== */
  /* === SEEDED SLOT SYSTEM — choose N∈[1,3] distinct kinds, place them ===== */
  /* ====================================================================== */

  // approximate footprint half-width per kind (SVG units) — used to size slots
  const halfWidth: Record<Kind, number> = {
    torii: 130,
    horse: 130,
    katana: 55,
    carp: 45,
    lantern: 45,
    bonsai: 40,
  };

  // choose a random count N∈[1,3] (inclusive), then N distinct kinds at random
  const N = int(rng, 1, 3);
  const poolAll: Kind[] = ["torii", "horse", "katana", "carp", "lantern", "bonsai"];
  const bag = [...poolAll];
  const chosen: Kind[] = [];
  for (let i = 0; i < N && bag.length > 0; i++) {
    const idx = int(rng, 0, bag.length - 1);
    chosen.push(bag.splice(idx, 1)[0]);
  }

  // the feature zone is the side OPPOSITE the samurai, plus the foreground. When
  // the samurai is on the LEFT, the zone runs from the right edge of its band to
  // the right frame edge; when on the RIGHT, from the left frame edge to the left
  // edge of its band. Elements are laid in non-overlapping x-slots within it.
  const zoneLo = samuraiOnLeft ? f1(samuraiBand[1] + 20) : 40;
  const zoneHi = samuraiOnLeft ? W - 40 : f1(samuraiBand[0] - 20);
  const zoneW = Math.max(zoneHi - zoneLo, 1);

  // shrink everything a touch if more than one element shares the feature zone
  const crowd = chosen.length;
  const zoneScale = crowd >= 3 ? 0.72 : crowd === 2 ? 0.86 : 1;

  // partition the zone into `crowd` equal slots; place each kind in its slot,
  // jittered within the slot by seed so reshuffles rearrange the scene.
  const slotW = zoneW / crowd;
  const built: Built[] = [];
  chosen.forEach((kind, i) => {
    const slotLo = zoneLo + i * slotW;
    const slotHi = slotLo + slotW;
    const slotMid = (slotLo + slotHi) / 2;
    const hw = halfWidth[kind] * zoneScale;
    // keep the element inside its slot (and the frame), then jitter within the
    // remaining play, so no two elements heavily overlap.
    const lo = Math.max(slotLo + hw, 40 + hw);
    const hi = Math.min(slotHi - hw, W - 40 - hw);
    const gx = hi > lo ? f1(between(rng, lo, hi)) : f1(Math.min(Math.max(slotMid, 40 + hw), W - 40 - hw));
    const key = `${kind}-${i}`;
    switch (kind) {
      case "horse":
        built.push(buildHorse(gx, zoneScale, key));
        break;
      case "katana":
        built.push(buildKatana(gx, zoneScale, key));
        break;
      case "torii":
        built.push(buildTorii(gx, zoneScale, key));
        break;
      case "lantern":
        built.push(buildLantern(gx, zoneScale, key));
        break;
      case "carp":
        built.push(buildCarp(gx, zoneScale, key));
        break;
      default:
        built.push(buildBonsai(gx, zoneScale, key));
        break;
    }
  });

  // depth order: smaller depth draws first (further back). The samurai sits at a
  // mid depth (2.5) so torii/horse/carp read behind it and foreground props in
  // front; ties keep their chosen order.
  const SAMURAI_DEPTH = 2.5;
  const backElements = built
    .map((b, i) => ({ b, i }))
    .filter(({ b }) => b.depth < SAMURAI_DEPTH)
    .sort((a, z) => a.b.depth - z.b.depth || a.i - z.i)
    .map(({ b }) => b.node);
  const frontElements = built
    .map((b, i) => ({ b, i }))
    .filter(({ b }) => b.depth >= SAMURAI_DEPTH)
    .sort((a, z) => a.b.depth - z.b.depth || a.i - z.i)
    .map(({ b }) => b.node);

  const samuraiNode = (
    <g transform={`translate(${spriteTx} ${spriteTy})`}>
      {S}
      {motion && (
        <rect x={f1((OX - 1) * PX)} y={f1((monCy - 1) * PX)} width={2 * PX} height={PX} fill={glow} shapeRendering="crispEdges">
          <animate attributeName="opacity" values="1;0.25;1" dur={`${gleamDur}s`} repeatCount="indefinite" />
        </rect>
      )}
    </g>
  );

  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%", display: "block" }} aria-hidden>
      {/* base */}
      <rect width={800} height={500} fill={palette.bg} />

      <defs>
        <radialGradient id={sunGrad} cx={`${f1((sunX / W) * 100)}%`} cy={`${f1((sunY / H) * 100)}%`} r="60%">
          <stop offset="0%" stopColor={lite(glow)} />
          <stop offset="55%" stopColor={glow} />
          <stop offset="100%" stopColor={mix(glow, palette.near, 0.45)} />
        </radialGradient>
        <linearGradient id={skyGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={mix(palette.bg, palette.day, light ? 0.35 : 0.22)} />
          <stop offset="100%" stopColor={mix(palette.bg, glow, 0.3)} />
        </linearGradient>
        <linearGradient id={floorGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={mix(floorA, glow, 0.15)} />
          <stop offset="100%" stopColor={floorA} />
        </linearGradient>
        <clipPath id={rayClip}>
          <rect x={0} y={0} width={W} height={floorTop} />
        </clipPath>
        {/* the one permitted SMOOTH element — emitted ONLY when the katana is chosen */}
        {emitBladeHalo && (
          <radialGradient id={bladeHalo} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={glow} stopOpacity={light ? 0.4 : 0.55} />
            <stop offset="55%" stopColor={glow} stopOpacity={light ? 0.14 : 0.22} />
            <stop offset="100%" stopColor={glow} stopOpacity="0" />
          </radialGradient>
        )}
      </defs>

      {/* === SMOOTH BACKGROUND (from E) === */}

      {/* sky */}
      <rect width={W} height={floorTop} fill={`url(#${skyGrad})`} />

      {/* rays + sun, clipped to the sky; rays drift slowly under motion */}
      <g clipPath={`url(#${rayClip})`}>
        <g>
          {motion && (
            <animateTransform attributeName="transform" type="rotate" from={`0 ${sunX} ${sunY}`} to={`360 ${sunX} ${sunY}`} dur="90s" repeatCount="indefinite" />
          )}
          {rays}
        </g>
        <circle cx={sunX} cy={sunY} r={sunR} fill={`url(#${sunGrad})`} />
        <circle cx={sunX} cy={sunY} r={sunR} fill="none" stroke={lite(glow)} strokeWidth={3} opacity={0.6} />
      </g>

      {/* dojo back wall */}
      {shoji}

      {/* hanging banner */}
      {banner}

      {/* floor */}
      <rect x={0} y={floorTop} width={W} height={H - floorTop} fill={`url(#${floorGrad})`} />
      {floorLines}

      {/* smooth sparkle accents over the sky */}
      {sparkles}

      {/* === the one permitted SMOOTH element: katana glow halo (behind blade) === */}
      {katanaHaloNode}

      {/* === PIXEL ELEMENTS behind the samurai (torii back-most, then wide/tall) === */}
      {backElements}

      {/* === PIXEL SAMURAI (off-centre, randomised crest) — crispEdges === */}
      {samuraiNode}

      {/* === PIXEL ELEMENTS in front of the samurai (foreground props) === */}
      {frontElements}
    </svg>
  );
}
