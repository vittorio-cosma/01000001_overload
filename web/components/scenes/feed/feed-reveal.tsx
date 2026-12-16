"use client";

/**
 * FEED REVEAL — the ch1 one-shot inline reveal (placement in lib/scenes/reveals.ts).
 *
 * At rest it renders a single display:none wrapper between the two paragraphs, so
 * the prose reads completely normally: no plate, no extra break, the paragraphs
 * keep their natural 1.42em gap (the reader's paragraphs carry a bottom margin
 * only, so a hidden element between them collapses to exactly one gap). Nothing is
 * mounted and nothing animates.
 *
 * When the reader scrolls the seam into view — the paragraph BELOW the reveal
 * reaching mid-viewport, i.e. the dissolve beat has just been read — it opens ONCE:
 *   open   → the feed plate plays its wipe → clip → dissolve for one cycle
 *   hold   → the Naiads board is pinned on for a beat (feed dimmed, still live)
 *   closing→ the wrapper collapses back to nothing
 *   done   → display:none again, FeedStage unmounted, permanently inert
 *
 * Three no-shift guarantees honour "I don't want the text the reader is on to go
 * up and down":
 *   1. It only arms + opens when the seam is actually on screen. A reader who
 *      jumps straight to a later part never triggers it, so the layout never moves.
 *   2. Once played it is `done` forever — it cannot reopen and jog the page.
 *   3. If the reader scrolls PAST the open plate so it sits fully above the fold,
 *      the collapse is instant and scroll-compensated (no animated tug on the
 *      lines they've moved on to); only an in-view collapse animates.
 *
 * Faraday and prefers-reduced-motion show NOTHING: the reveal never arms, so the
 * beat stays plain prose. Both are observed live. Variety enters once per load via
 * a client-only `variant` folded into the seed (the draw itself stays pure).
 */

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { hashSeed } from "@/lib/scenes/rng";
import type { Theme } from "@/lib/scenes/types";
import { FeedStage } from "./feed-stage";

// one feed→board cycle, in ms AND as the matching --cycle string handed to the
// stage (keep the two in step). The board fades fully in at ~86% of the cycle.
const CYCLE_MS = 10000;
const CYCLE = "10s";
// pin the board once it is fully in (after 86%, before the loop would fade it out).
const BOARD_AT = 0.92;
// linger on the Naiads board after it is pinned.
const HOLD_MS = 2200;
// open / close height transition — must match the CSS transition on .feed-reveal.
const ANIM_MS = 520;
// open when the paragraph below the reveal reaches this far down the viewport
// (0 = top, 1 = bottom): by mid-screen the dissolve paragraph above is read.
const TRIGGER_FROM_TOP = 0.5;
// breathing gap below the plate while open (px); the gap above is the paragraph's
// own bottom margin. Baked into the animated height so opening never pops.
const GAP = 24;

type Phase = "armed" | "open" | "hold" | "closing" | "done";

export function FeedReveal({ slug, revealKey }: { slug: string; revealKey: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("armed");
  const [expanded, setExpanded] = useState(false);
  const [height, setHeight] = useState(0);
  const [theme, setTheme] = useState<Theme>("dark");
  // this load's draw — the one sanctioned place variety enters (the draw stays
  // pure). Null until mount, so server + first client paint render the same empty,
  // hidden wrapper and there is no hydration mismatch.
  const [variant, setVariant] = useState<number | null>(null);

  const phaseRef = useRef(phase);
  // keep the ref's live view of phase for the timers + scroll callbacks, without
  // reading or writing it during render (both disallowed).
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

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

  // arm the trigger + drive the one-shot. Gated by Faraday + reduce-motion, both
  // watched live; never arms (shows nothing) while either is on.
  useEffect(() => {
    if (variant === null) return;
    const wrap = wrapRef.current;
    if (!wrap) return;

    const reduceMq = window.matchMedia("(prefers-reduced-motion:reduce)");
    const allowed = () =>
      document.documentElement.dataset.mode !== "faraday" && !reduceMq.matches;

    const timers: number[] = [];
    const clearTimers = () => {
      timers.forEach(clearTimeout);
      timers.length = 0;
    };

    // the paragraph just below the reveal is the scroll reference — a real prose
    // element always in layout, so it is observable even while the wrapper is
    // display:none. (The wrapper is rendered immediately before it.)
    const target = wrap.nextElementSibling;

    const colWidth = () =>
      document.querySelector<HTMLElement>("main.reader .prose")?.clientWidth ?? wrap.clientWidth;
    const measure = () => Math.round((colWidth() * 9) / 16) + GAP;

    let io: IntersectionObserver | null = null;

    const open = () => {
      if (phaseRef.current !== "armed" || !allowed()) return;
      io?.disconnect();
      io = null;
      setHeight(measure());
      setPhase("open");
      setExpanded(false);
      // paint the height:0 frame first, then expand so the browser animates it.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (phaseRef.current === "open") setExpanded(true);
        }),
      );
      // one cycle of feed → dissolve, then pin the board, hold, then collapse.
      timers.push(
        window.setTimeout(() => {
          if (phaseRef.current === "open") setPhase("hold");
        }, Math.round(CYCLE_MS * BOARD_AT)),
      );
      timers.push(
        window.setTimeout(() => {
          if (phaseRef.current === "hold" || phaseRef.current === "open") beginClose();
        }, Math.round(CYCLE_MS * BOARD_AT) + HOLD_MS),
      );
    };

    const beginClose = () => {
      clearTimers();
      const rect = wrap.getBoundingClientRect();
      // fully above the fold → the reader has moved on. Collapse instantly and hold
      // their scroll position exactly: remove the height and correct scrollTop in
      // the SAME synchronous frame, so nothing they're reading shifts (no flash, no
      // tug). Otherwise animate it shut in view — the intended close.
      if (rect.bottom <= 0) {
        const se = document.scrollingElement || document.documentElement;
        wrap.style.display = "none";
        se.scrollTop -= rect.height;
        setExpanded(false);
        setPhase("done");
        return;
      }
      setPhase("closing");
      setExpanded(false);
      timers.push(window.setTimeout(() => setPhase("done"), ANIM_MS + 40));
    };

    // if Faraday / reduce-motion turns on mid-play, hide at once — the world layer
    // vanishes. Compensate scroll only if it was already above the fold.
    const hardHide = () => {
      clearTimers();
      if (phaseRef.current === "done" || phaseRef.current === "armed") return;
      const rect = wrap.getBoundingClientRect();
      if (rect.bottom <= 0) {
        const se = document.scrollingElement || document.documentElement;
        wrap.style.display = "none";
        se.scrollTop -= rect.height;
      }
      setExpanded(false);
      setPhase("done");
    };

    if (target && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) open();
        },
        { threshold: 0, rootMargin: `0px 0px -${Math.round((1 - TRIGGER_FROM_TOP) * 100)}% 0px` },
      );
      io.observe(target);
    }

    const onResize = () => {
      if (phaseRef.current === "open" || phaseRef.current === "hold") setHeight(measure());
    };
    window.addEventListener("resize", onResize);

    const onModeChange = () => {
      if (!allowed()) hardHide();
    };
    const modeObs = new MutationObserver(onModeChange);
    modeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
    reduceMq.addEventListener?.("change", onModeChange);

    return () => {
      io?.disconnect();
      modeObs.disconnect();
      reduceMq.removeEventListener?.("change", onModeChange);
      window.removeEventListener("resize", onResize);
      clearTimers();
    };
  }, [variant]);

  const visible = phase === "open" || phase === "hold" || phase === "closing";
  const mounted = visible; // FeedStage lives only while the reveal is on screen
  const hold = phase === "hold" || phase === "closing" ? "board" : undefined;
  const seed = variant === null ? 0 : hashSeed(slug, "feed-reveal", revealKey, variant);

  return (
    <div
      ref={wrapRef}
      className="feed-reveal"
      aria-hidden
      data-visible={visible ? "true" : undefined}
      data-expanded={expanded ? "true" : undefined}
      style={visible ? ({ height: expanded ? height : 0 } as CSSProperties) : undefined}
    >
      <div className="feed-reveal__frame">
        {mounted && (
          <FeedStage
            seed={seed}
            theme={theme}
            motion
            hold={hold}
            cycle={CYCLE}
            pid={`reveal-${revealKey}`}
          />
        )}
      </div>
    </div>
  );
}
