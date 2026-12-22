"use client";

/* eslint-disable @next/next/no-img-element */
/* plain <img>: the frames are full-res native WebP stacked for hard opacity
 * cuts — a first use of next/image would be a new subsystem (plan §3.2). */

/**
 * BOT PLATES — the stage compositor.
 *
 * Stacks the six frames as plain <img> (exactly one at opacity 1; hard cuts,
 * no crossfades), back to front: chalk card → frames → brush canvas → paper
 * frame → light leaks → sprockets → tooth/grain → dust → flash → vignette.
 *
 * The clock is a clamped wall-clock delta accumulator — acc += min(ts-lastTs,
 * 100) — driving timeline cuts, flash windows, the film-gate stutter and the
 * brush draw-on from ONE time source. The clamp makes hidden-tab resume safe:
 * the first frame back advances plate-time ≤ 100ms, so the sequence continues
 * where it paused and flash onsets can never bunch into one resumed frame.
 *
 * One IntersectionObserver, threshold [0.2, 0.55], NEVER disconnected: 0.2
 * drives the pause/resume gate (data-live), 0.55 is the play-onset level. Play
 * starts at the first moment framesReady (decode resolved, owned by the
 * reveal) AND the ratio is at the play level AT THAT MOMENT — a level check,
 * not a latched first entry — and is latched by a ref so it never replays.
 *
 * Brush clipping reuses the already-decoded original frame on a mask canvas.
 * The composite op is destination-in — source-atop with the operands swapped:
 * the same silhouette clip, but it leaves only the strokes, so the canvas
 * never repaints the original robot over a reveal frame.
 *
 * ~2s after settle the non-final frames unmount, dropping the decode-memory
 * peak to a single frame. motion=false (reduce-motion) or settled renders the
 * settled state directly: final variant, completed brushes, nothing animating.
 */

import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import type { Theme } from "@/lib/scenes/types";
import {
  describeBotPlate,
  frameSrc,
  FRAME_KEYS,
  type BotPlateSpec,
  type BrushStroke,
  type FrameKey,
} from "./plate";
import "./bot.css";

export type BotStageProps = {
  seed: number;
  bot: number; // 1..8
  theme: Theme;
  /** false → settled static (reduce-motion): nothing animates, ever */
  motion: boolean;
  /** all six frames decoded (the reveal owns arming); play may start at level */
  framesReady: boolean;
  /** the client seed draw has happened; seeded extras fade in (~120ms) */
  seedReady: boolean;
  /** render directly in the settled state (dev jump-to-settle) */
  settled?: boolean;
  /** dev kill-switch for the brush layer: empties the strokes, nothing else */
  noBrushes?: boolean;
  pid: string;
  /** the static original failed to load — the whole plate block should hide */
  onOriginalError?: () => void;
};

const PLAY_LEVEL = 0.55; // in view enough that the reader is looking at it
const LIVE_LEVEL = 0.2; //  pause/resume gate for the settled living layers
const MAX_DELTA = 100; //   hidden-tab resume clamp, ms
const PRUNE_AFTER = 2000;

export function BotStage({
  seed,
  bot,
  theme,
  motion,
  framesReady,
  seedReady,
  settled,
  noBrushes,
  pid,
  onOriginalError,
}: BotStageProps) {
  const spec: BotPlateSpec = useMemo(() => {
    const s = describeBotPlate(seed, bot);
    return noBrushes ? { ...s, brushes: [] } : s;
  }, [seed, bot, noBrushes]);

  const settledStatic = !motion || !!settled;

  const [frame, setFrame] = useState<FrameKey>(settledStatic ? spec.finalFrame : "original");
  const [playing, setPlaying] = useState(settledStatic);
  const [live, setLive] = useState(false);
  const [pruned, setPruned] = useState(settledStatic);

  const stageRef = useRef<HTMLDivElement>(null);
  const joltRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const originalRef = useRef<HTMLImageElement>(null);

  const specRef = useRef(spec);
  const ratioRef = useRef(0);
  const liveRef = useRef(false);
  const playedRef = useRef(settledStatic);
  const framesReadyRef = useRef(framesReady);
  const gatesRef = useRef({ motion, settledStatic });
  const accRef = useRef(0);
  const lastTsRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const tlIdxRef = useRef(0);
  const settleFiredRef = useRef(false);
  const pruneTimerRef = useRef<number | null>(null);
  const maskRef = useRef<HTMLCanvasElement | null>(null);
  const maskImgRef = useRef<HTMLImageElement | null>(null);
  const scratchRef = useRef<HTMLCanvasElement | null>(null);
  const warnedRef = useRef(false);

  /* ------------------------------------------------------------ canvas */

  const paint = (acc: number) => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || !cv.width || !cv.height) return;
    const { brushes } = specRef.current;
    const w = cv.width;
    const h = cv.height;
    ctx.clearRect(0, 0, w, h);
    const clipped = brushes.filter((b) => b.clipped);
    if (clipped.length && maskRef.current && scratchRef.current) {
      const sctx = scratchRef.current.getContext("2d");
      if (sctx) {
        sctx.clearRect(0, 0, w, h);
        for (const b of clipped) drawStroke(sctx, b, progress(b, acc), w, h);
        sctx.globalCompositeOperation = "destination-in";
        sctx.drawImage(maskRef.current, 0, 0);
        sctx.globalCompositeOperation = "source-over";
        ctx.drawImage(scratchRef.current, 0, 0);
      }
    }
    for (const b of brushes) if (!b.clipped) drawStroke(ctx, b, progress(b, acc), w, h);
  };
  const paintRef = useRef(paint);

  const buildMask = () => {
    const cv = canvasRef.current;
    const img = maskImgRef.current;
    if (!cv || !img || !cv.width) return;
    const m = maskRef.current ?? document.createElement("canvas");
    m.width = cv.width;
    m.height = cv.height;
    m.getContext("2d")?.drawImage(img, 0, 0, cv.width, cv.height);
    maskRef.current = m;
  };

  /** the silhouette source: the mounted original <img> when it's there and
   *  loaded, else a fresh Image (cache hit) — needed on the settled-static and
   *  post-prune paths, where the original is not in the stack. */
  const ensureMask = () => {
    if (maskImgRef.current) return;
    const mounted = originalRef.current;
    if (mounted && mounted.complete && mounted.naturalWidth) {
      maskImgRef.current = mounted;
      buildMask();
      return;
    }
    const img = new Image();
    img.src = frameSrc(bot, "original");
    img
      .decode()
      .then(() => {
        maskImgRef.current = img;
        buildMask();
        paintRef.current(gatesRef.current.settledStatic ? Infinity : accRef.current);
      })
      .catch(() => {}); // original failing is handled by the mounted img's onError
  };
  const ensureMaskRef = useRef(ensureMask);

  /* ------------------------------------------------------------- clock */

  const tick = (acc: number) => {
    const s = specRef.current;
    // frame cuts
    const tl = s.timeline;
    let i = tlIdxRef.current;
    let next: FrameKey | null = null;
    while (i < tl.length && tl[i].at <= acc) {
      next = tl[i].frame;
      i++;
    }
    if (next !== null) {
      tlIdxRef.current = i;
      setFrame(next);
    }
    // exposure flashes — clock-driven overlay opacity, one time source
    if (flashRef.current) {
      let op = 0;
      for (const f of s.flashes) {
        if (acc >= f.at && acc <= f.at + f.ms) {
          const p = (acc - f.at) / f.ms;
          op = Math.max(op, f.peak * (p < 0.3 ? p / 0.3 : 1 - (p - 0.3) / 0.7));
        }
      }
      flashRef.current.style.opacity = op ? op.toFixed(3) : "0";
    }
    // film-gate stutter: a damped vertical jolt at settle, exposing the edge
    if (joltRef.current) {
      const g = s.film.gate;
      let t = "";
      if (g && acc >= g.at && acc <= g.at + g.ms) {
        const p = (acc - g.at) / g.ms;
        t = `translateY(${(Math.sin(p * Math.PI * 3) * (1 - p) * 4).toFixed(2)}%)`;
      }
      if (joltRef.current.style.transform !== t) joltRef.current.style.transform = t;
    }
    // brush draw-on — repaint only while a stroke window is active
    if (s.brushes.some((b) => acc >= b.startAt && acc <= b.startAt + b.drawMs + 120))
      paintRef.current(acc);
    // settle
    if (!settleFiredRef.current && acc >= s.settleAt) {
      settleFiredRef.current = true;
      pruneTimerRef.current = window.setTimeout(() => setPruned(true), PRUNE_AFTER);
    }
    // everything transient is over ≤1s after settle (brushes) — stop the clock
    if (acc >= s.settleAt + 1700 && rafRef.current !== null) {
      paintRef.current(Infinity);
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };
  const tickRef = useRef(tick);

  const startClock = () => {
    setPlaying(true);
    ensureMaskRef.current();
    accRef.current = 0;
    lastTsRef.current = null;
    tlIdxRef.current = 0;
    const step = (ts: number) => {
      rafRef.current = requestAnimationFrame(step);
      if (!liveRef.current) {
        // scrolled out below the live level: hold plate-time where it stands
        lastTsRef.current = null;
        return;
      }
      if (lastTsRef.current === null) {
        lastTsRef.current = ts;
        return;
      }
      accRef.current += Math.min(ts - lastTsRef.current, MAX_DELTA);
      lastTsRef.current = ts;
      tickRef.current(accRef.current);
    };
    rafRef.current = requestAnimationFrame(step);
  };

  /** the play trigger — a level check, not a latched first entry: fires at the
   *  first moment decode has resolved AND the plate is at the play level. */
  const maybePlay = () => {
    const g = gatesRef.current;
    if (playedRef.current || !framesReadyRef.current || !g.motion || g.settledStatic) return;
    if (ratioRef.current < PLAY_LEVEL) return;
    playedRef.current = true;
    startClock();
  };
  const maybePlayRef = useRef(maybePlay);

  /* ---------------------------------------------------------- effects */

  // keep the clock's view of the latest render fresh — assigned post-commit
  // (ref writes during render are disallowed), initialised by the useRef args
  // above so the refs are valid from the very first paint.
  useEffect(() => {
    specRef.current = spec;
    gatesRef.current = { motion, settledStatic };
    paintRef.current = paint;
    ensureMaskRef.current = ensureMask;
    tickRef.current = tick;
    maybePlayRef.current = maybePlay;
  });

  // the one stage observer: pause/resume at 0.2 + play onset at 0.55, from a
  // single callback. Never disconnected (only on unmount); play is latched by
  // playedRef, not by IO teardown.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      ratioRef.current = 1;
      liveRef.current = true;
      setLive(true);
      maybePlayRef.current();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          ratioRef.current = e.isIntersecting ? e.intersectionRatio : 0;
          const l = ratioRef.current >= LIVE_LEVEL;
          liveRef.current = l;
          setLive(l);
          maybePlayRef.current();
        }
      },
      { threshold: [LIVE_LEVEL, PLAY_LEVEL] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // decode resolved → level check at this moment
  useEffect(() => {
    framesReadyRef.current = framesReady;
    if (framesReady) maybePlayRef.current();
  }, [framesReady]);

  // reduce-motion on (at first paint or mid-sequence) / dev jump-to-settle →
  // settled state directly: final frame, completed brushes, frames pruned.
  useEffect(() => {
    if (!settledStatic) return;
    playedRef.current = true;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (flashRef.current) flashRef.current.style.opacity = "0";
    if (joltRef.current) joltRef.current.style.transform = "";
    setFrame(specRef.current.finalFrame);
    setPlaying(true);
    setPruned(true);
    ensureMaskRef.current();
    paintRef.current(Infinity);
  }, [settledStatic, seed, bot]);

  // size the canvases to the box (device pixels), rebuild the mask, repaint at
  // the current plate-time. Runs on mount + resize.
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(cv.clientWidth * dpr));
      const h = Math.max(1, Math.round(cv.clientHeight * dpr));
      if (cv.width === w && cv.height === h) return;
      cv.width = w;
      cv.height = h;
      const sc = scratchRef.current ?? document.createElement("canvas");
      sc.width = w;
      sc.height = h;
      scratchRef.current = sc;
      buildMask();
      paintRef.current(gatesRef.current.settledStatic ? Infinity : accRef.current);
    };
    size();
    if (!("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    return () => ro.disconnect();
  }, []);

  // unmount: cancel the clock + prune timer
  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (pruneTimerRef.current !== null) clearTimeout(pruneTimerRef.current);
    },
    [],
  );

  /* ------------------------------------------------------------ render */

  // pre-arm only the original is mounted (the static portrait — fetching the
  // other five is the reveal's arm step); post-decode all six; post-prune (or
  // settled static) just the final frame.
  const keys: readonly FrameKey[] = pruned
    ? [spec.finalFrame]
    : framesReady
      ? FRAME_KEYS
      : ["original"];

  const onOrigError = () => {
    if (!warnedRef.current) {
      warnedRef.current = true;
      console.warn(`[bot-plate ${pid}] original frame failed: ${frameSrc(bot, "original")}`);
    }
    onOriginalError?.();
  };

  return (
    <div
      ref={stageRef}
      className="botstage"
      aria-hidden="true"
      data-theme={theme}
      data-motion={motion ? "on" : "off"}
      data-play={playing ? "on" : "off"}
      data-live={live ? "on" : "off"}
      data-seedready={seedReady ? "true" : undefined}
    >
      <div className="bot-breathe">
        <div ref={joltRef} className="bot-jolt">
          {keys.map((k) => (
            <img
              key={k}
              ref={k === "original" ? originalRef : undefined}
              className="bot-frame"
              src={frameSrc(bot, k)}
              alt=""
              draggable={false}
              data-on={k === frame ? "true" : undefined}
              onError={k === "original" ? onOrigError : undefined}
            />
          ))}
          <canvas ref={canvasRef} className="bot-brush" />
        </div>
      </div>
      {/* seeded garnish: paper frame, leaks, sprockets (fade in at seedReady) */}
      <div className="bot-seed">
        {spec.paper && (
          <svg
            className="bot-paper"
            viewBox="0 0 100 133"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <filter id={`bfib-${pid}`} x="-6%" y="-6%" width="112%" height="112%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.12 0.09"
                  numOctaves="2"
                  seed={spec.paper.fSeed}
                  result="t"
                />
                <feDisplacementMap in="SourceGraphic" in2="t" scale="2.6" />
              </filter>
            </defs>
            <g className="bot-paper-g">
              <path
                d={`M${spec.paper.outer.split(" ").join("L")}Z M${spec.paper.inner.split(" ").join("L")}Z`}
                fillRule="evenodd"
                fill="#fbfaf4"
                filter={`url(#bfib-${pid})`}
              />
              {spec.paper.tape.map((t, i) => (
                <rect
                  key={i}
                  x={t.x - t.w / 2}
                  y={t.y - t.h / 2}
                  width={t.w}
                  height={t.h}
                  transform={`rotate(${t.rot} ${t.x} ${t.y})`}
                  fill="#eee6cf"
                  opacity="0.6"
                />
              ))}
            </g>
          </svg>
        )}
        {spec.film.leaks.map((l, i) => (
          <div
            key={i}
            className="bot-leak"
            style={
              {
                top: `${l.y}%`,
                width: `${l.size}%`,
                height: `${l.size * 1.4}%`,
                background: `radial-gradient(ellipse at 100% 50%, ${l.color}, transparent 70%)`,
                "--lk-op": l.opacity,
                "--lk-dur": `${l.dur}ms`,
              } as CSSProperties
            }
          />
        ))}
        {spec.film.sprockets && <div className="bot-sprockets" data-edge={spec.film.sprockets} />}
      </div>
      <div className="bot-tooth" />
      <div className="bot-grain" style={{ "--bot-grain-op": spec.film.grainOpacity } as CSSProperties} />
      <div className="bot-seed">
        {spec.film.dust.map((d, i) => (
          <span
            key={i}
            className="bot-speck"
            style={
              {
                left: `${d.x}%`,
                top: `${d.y}%`,
                width: d.s,
                height: d.s,
                "--dk-delay": `${d.delay}ms`,
                "--dk-dur": `${d.dur}ms`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div ref={flashRef} className="bot-flash" />
      <div className="bot-vignette" />
      <span className="bot-pid" data-pid={pid} hidden />
    </div>
  );
}

/* --------------------------------------------------------------- strokes */

const progress = (b: BrushStroke, acc: number) =>
  Math.min(1, Math.max(0, (acc - b.startAt) / b.drawMs));

/** progressive polyline draw-on; two overlapping passes offset ~1px for the
 *  impasto feel (plan §2.2 pinned geometry). */
function drawStroke(
  ctx: CanvasRenderingContext2D,
  b: BrushStroke,
  t: number,
  w: number,
  h: number,
) {
  if (t <= 0 || b.pts.length < 2) return;
  const upTo = Math.max(2, Math.round(b.pts.length * t));
  const lw = Math.max(1, b.width * w);
  const off = Math.max(1, w * 0.0022);
  const passes: [number, number, number, number][] = [
    [0, 0, 0.9, 1],
    [off, off, 0.45, 0.82],
  ];
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = b.color;
  for (const [dx, dy, alpha, scale] of passes) {
    ctx.globalAlpha = alpha;
    ctx.lineWidth = lw * scale;
    ctx.beginPath();
    ctx.moveTo(b.pts[0][0] * w + dx, b.pts[0][1] * h + dy);
    for (let i = 1; i < upTo; i++) ctx.lineTo(b.pts[i][0] * w + dx, b.pts[i][1] * h + dy);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
