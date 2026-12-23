"use client";

import { useEffect, useRef, useState } from "react";
import type { Theme } from "@/lib/scenes/types";
import { paletteRoles } from "@/lib/scenes/palette";
import { hashSeed } from "@/lib/scenes/rng";
import { DojoDraw } from "./dojo-draw";

/**
 * FLOATING SCENE PLATE — a scene illustration confined to the LATERAL GUTTER,
 * never over or inside the text column. As the reader scrolls its anchored
 * passage through the viewport, it floats in from the side at a steady mid-screen
 * height, BUMPS OFF the text-column edge and rebounds a few times (organic, not a
 * straight line), then drifts back out. One pass per encounter; the position is a
 * pure function of scroll, never a clock.
 *
 * Its whole point is the motion, so it renders ONLY when motion is allowed:
 * nothing at all under Faraday (the text-only reader) or the OS reduce-motion
 * setting. Both can flip mid-session, so we observe them live. It needs gutter
 * room — on narrow / mobile widths there is none, so it stays hidden and reading
 * is untouched.
 *
 * Measured on the client. An empty anchor marker renders on the server + first
 * client paint (no hydration mismatch) and doubles as the scroll reference the
 * plate pins itself to. Decorative: aria-hidden, pointer-events:none, drawn
 * behind the text (z-index:-1) as insurance, and its inner edge is hard-clamped a
 * hair shy of the text edge so it never touches, overlaps, or shifts the words.
 */

const PALETTE = "overload"; // project palette; the reader's light/dark picks the variant

// geometry (CSS px / deg) — all tunable by eye
const MIN_GUTTER = 180; // narrower lateral space than this: no room, stay hidden
const MIN_W = 180;
const MAX_W = 300;
const WALL_GAP = 4; // stop the inner edge this far shy of the text edge — it bumps off, never over
const BOB = 16; // gentle vertical bob amplitude
const MAX_TILT = 8; // degrees of tilt
const FADE = 0.12; // fraction of the pass spent fading in / out

type Side = "left" | "right";
// xRest = resting place, mostly off the outer viewport edge; xTouch = inner edge
// a hair shy of the text wall (the closest it ever comes). Both are plate-left-x.
type Geom = { side: Side; w: number; h: number; xRest: number; xTouch: number; ok: boolean };

export function FloatingPlate({
  slug,
  anchorKey,
  side: sideProp,
}: {
  slug: string;
  anchorKey: string;
  side?: Side;
}) {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const geomRef = useRef<Geom | null>(null);

  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");
  // this load's draw variant — the single sanctioned place variety enters (the
  // draw itself stays pure). Null until mount, so the server renders only the
  // anchor marker and there is no hydration mismatch.
  const [variant, setVariant] = useState<number | null>(null);

  // mount: pick the draw, read theme + the two motion gates, and watch them —
  // the reader can toggle Faraday mid-session and the OS can flip reduce-motion.
  useEffect(() => {
    const reduceMq = window.matchMedia("(prefers-reduced-motion:reduce)");
    const readMode = () => {
      const faraday = document.documentElement.dataset.mode === "faraday";
      setActive(!faraday && !reduceMq.matches);
    };
    const readTheme = () =>
      setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    setVariant(Math.floor(Math.random() * 1e9));
    readMode();
    readTheme();

    const modeObs = new MutationObserver(readMode);
    modeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
    const themeObs = new MutationObserver(readTheme);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    reduceMq.addEventListener?.("change", readMode);

    return () => {
      modeObs.disconnect();
      themeObs.disconnect();
      reduceMq.removeEventListener?.("change", readMode);
    };
  }, []);

  const side: Side =
    sideProp ??
    (variant === null
      ? "left"
      : Math.abs(hashSeed(slug, anchorKey, variant, "side")) % 2 === 0
        ? "left"
        : "right");

  // once active, measure the gutter and drive the float on scroll (rAF-debounced,
  // the inline-transform-on-a-ref pattern from the interference layer).
  useEffect(() => {
    if (!active) return;
    const plate = plateRef.current;
    const anchor = anchorRef.current;
    if (!plate || !anchor) return;

    const measure = () => {
      const col = document.querySelector<HTMLElement>("main.reader .prose");
      const vw = document.documentElement.clientWidth;
      const r = col?.getBoundingClientRect();
      // the "wall" is the text edge on the chosen side; the plate bumps off it.
      const wall = r ? (side === "left" ? r.left : r.right) : side === "left" ? 0 : vw;
      const gutter = side === "left" ? wall : vw - wall;
      const ok = gutter >= MIN_GUTTER;
      const w = Math.max(MIN_W, Math.min(gutter * 0.9, MAX_W));
      const h = Math.round((w * 5) / 8);
      // xTouch — inner edge a hair (WALL_GAP) shy of the text wall; xRest — plate
      // resting mostly off the outer viewport edge. Travel runs between the two.
      const xTouch = side === "left" ? wall - w - WALL_GAP : wall + WALL_GAP;
      const xRest = side === "left" ? -w * 0.55 : vw - w * 0.45;
      geomRef.current = { side, w, h, xRest, xTouch, ok };
      plate.style.width = `${w}px`;
      plate.style.height = `${h}px`;
      plate.style.left = "0px";
      plate.style.top = "0px";
      if (!ok) plate.style.display = "none";
    };

    let raf = 0;
    const sync = () => {
      raf = 0;
      const g = geomRef.current;
      if (!g || !g.ok) {
        plate.style.display = "none";
        return;
      }
      const vh = window.innerHeight;
      const top = anchor.getBoundingClientRect().top;
      // p: 0 as the anchor enters at the bottom, 0.5 at viewport centre, 1 at the top.
      const p = (vh - top) / vh;
      if (p <= 0 || p >= 1) {
        plate.style.display = "none";
        return;
      }
      // reach 0→1: 0 resting off the outer edge, 1 inner edge at the wall. The
      // clamped overshoot + the faster secondary wave make it touch the wall and
      // rebound a few times (each dip below 1 is a bump-off); the clamp means the
      // inner edge NEVER crosses into the text column.
      const reach = Math.max(
        0,
        Math.min(1, Math.sin(Math.PI * p) * 1.12 + 0.22 * Math.sin(Math.PI * p * 5)),
      );
      let x = g.xRest + (g.xTouch - g.xRest) * reach;
      // 2nd safety: clamp to the wall side so it can never pass the text edge.
      x = g.side === "left" ? Math.min(x, g.xTouch) : Math.max(x, g.xTouch);
      // vertical: a steady mid-screen band with a gentle drift + bob, decoupled
      // from scroll speed, so it reads as a side visitor — not a rise from below.
      const cy = vh * (0.56 - 0.12 * p) + BOB * Math.sin(Math.PI * p * 2);
      const y = cy - g.h / 2;
      const rot = MAX_TILT * Math.sin(Math.PI * p * 2 + 0.5); // organic tilt through the pass
      const scale = 1 + 0.03 * Math.sin(Math.PI * p * 3); // subtle breathing
      const op = Math.max(0, Math.min(1, Math.min(p, 1 - p) / FADE));
      plate.style.display = "block";
      plate.style.opacity = `${op}`;
      plate.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };
    const onResize = () => {
      measure();
      if (!raf) raf = requestAnimationFrame(sync);
    };

    measure();
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const col = document.querySelector("main.reader .prose");
    const ro = "ResizeObserver" in window && col ? new ResizeObserver(onResize) : null;
    if (ro && col) ro.observe(col);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [active, side]);

  const canDraw = mounted && active && variant !== null;
  const seed = variant === null ? 0 : hashSeed(slug, anchorKey, variant);
  const palette = paletteRoles(PALETTE, theme);

  return (
    <>
      <span className="fp-anchor" aria-hidden ref={anchorRef} />
      {canDraw && (
        <div className="float-plate" aria-hidden ref={plateRef} style={{ display: "none" }}>
          <DojoDraw seed={seed} palette={palette} theme={theme} motion pid={`fp-dojo-${side}`} />
        </div>
      )}
    </>
  );
}
