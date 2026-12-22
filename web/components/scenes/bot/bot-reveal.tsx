"use client";

/**
 * BOT REVEAL — static presence + the one-shot play machine (plan §3.3).
 *
 * The plate is STATICALLY PRESENT in the page: a centred figure holding a fixed
 * 3:4 box from first paint, so the prose below it never shifts. What shows
 * before play is the full composition at t = 0 — the `original` frame on its
 * chalk card (server-renderable: the bot number is config, not seed) with the
 * seed-dependent extras fading in once the client draw lands. The first thing
 * that ever moves is the sequence's first cut.
 *
 * Lifecycle: static → arming (approach IO, generous rootMargin → preload +
 * decode() ALL SIX frames) → ready → playing (stage clock, one-shot) → settled
 * (living) → pruned. The play trigger itself is the stage's level check; this
 * component only reports decode completion. Any one frame failing or hanging
 * leaves the plate as a permanent static portrait with one console.warn — the
 * illustration survives, only the sequence is lost. If the original image
 * itself fails, the whole block hides (no empty chalk card).
 *
 * Gates: Faraday renders NOTHING — display:none via CSS on the html[data-mode]
 * attribute (set before paint), no reserved box, and because a display:none
 * element never intersects, the approach IO cannot fire: no arm, no decode, no
 * play attempt. prefers-reduced-motion renders the settled static portrait
 * (stage motion=false), observed live — flipping it on mid-sequence jumps to
 * settled cleanly.
 */

import { useEffect, useRef, useState } from "react";
import { hashSeed } from "@/lib/scenes/rng";
import type { Theme } from "@/lib/scenes/types";
import { frameSrc, FRAME_KEYS } from "./plate";
import { BotStage } from "./bot-stage";

const ARM_MARGIN = "1600px 0px"; // start decoding well before the plate is seen

export function BotReveal({
  slug,
  revealKey,
  bot,
}: {
  slug: string;
  revealKey: string;
  bot: number;
}) {
  const wrapRef = useRef<HTMLElement>(null);
  // this load's draw — the one sanctioned place variety enters (the draw stays
  // pure). Null until mount: server + first client paint agree on the seedless
  // baseline, extras are hidden behind seedReady, no hydration mismatch.
  const [variant, setVariant] = useState<number | null>(null);
  const [theme, setTheme] = useState<Theme>("dark");
  const [motion, setMotion] = useState(true);
  const [framesReady, setFramesReady] = useState(false);
  const [hidden, setHidden] = useState(false);
  const armedRef = useRef(false);
  const warnedRef = useRef(false);

  // theme + per-load variant (client only); theme tracks the reader live.
  useEffect(() => {
    const readTheme = () =>
      setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    const pickDraw = () => setVariant(Math.floor(Math.random() * 1e9));
    pickDraw();
    readTheme();
    const obs = new MutationObserver(readTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  // reduce-motion, observed live. On at first paint → settled static, no
  // decode-gated play attempt; flipped on mid-sequence → the stage jumps to
  // the settled state.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion:reduce)");
    const sync = () => setMotion(!mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  // arm on approach: preload + decode all six frames, then hand the stage its
  // level check. The observer stays connected until arming actually runs, so a
  // gate that blocked one pass (Faraday off→on→off, reduce-motion flipped off)
  // gets another chance on the next intersection change.
  useEffect(() => {
    if (variant === null || hidden) return;
    const el = wrapRef.current;
    if (!el) return;

    const allowed = () =>
      document.documentElement.dataset.mode !== "faraday" &&
      !window.matchMedia("(prefers-reduced-motion:reduce)").matches;

    const arm = () => {
      if (armedRef.current) return;
      armedRef.current = true;
      Promise.all(
        FRAME_KEYS.map((k) => {
          const src = frameSrc(bot, k);
          const img = new Image();
          img.src = src;
          return img.decode().catch(() => Promise.reject(src));
        }),
      )
        .then(() => setFramesReady(true))
        .catch((src: string) => {
          // any one of the six failing (or hanging: this never resolves) keeps
          // the plate a permanent static portrait — one warn, nothing breaks.
          if (!warnedRef.current) {
            warnedRef.current = true;
            console.warn(
              `[bot-plate reveal-${revealKey}] frame failed to decode — sequence stays a still portrait: ${src}`,
            );
          }
        });
    };

    if (!("IntersectionObserver" in window)) {
      if (allowed()) arm();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && allowed()) {
          arm();
          io.disconnect();
        }
      },
      { rootMargin: ARM_MARGIN, threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [variant, hidden, bot, revealKey]);

  if (hidden) return null;

  const seed =
    variant === null
      ? hashSeed(slug, "bot-reveal", revealKey)
      : hashSeed(slug, "bot-reveal", revealKey, variant);

  return (
    <figure ref={wrapRef} className="bot-reveal" aria-hidden="true">
      <div className="bot-box">
        <BotStage
          seed={seed}
          bot={bot}
          theme={theme}
          motion={motion}
          framesReady={framesReady}
          seedReady={variant !== null}
          pid={`botreveal-${revealKey}`}
          onOriginalError={() => setHidden(true)}
        />
      </div>
    </figure>
  );
}
