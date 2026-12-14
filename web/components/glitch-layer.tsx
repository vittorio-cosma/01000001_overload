"use client";

import { useEffect, useRef, useState } from "react";
import {
  BURST_MS,
  STAMPS,
  makeScatter,
  mulberry32,
  pickRecipe,
  rollCutout,
  rollSeed,
  type CutoutSpec,
  type GlyphSpec,
  type Recipe,
  type Scatter,
  type TapeSpec,
  type Variant,
} from "@/lib/glitch";
import { CutoutArt, INK, PAPER } from "@/components/cutout-art";

/**
 * INTERFERENCE — the glitch-collage layer (Immersive only).
 *
 * In-world this is signal interference on the MINDFRAME uplink: bursts of
 * tracking error, chroma split and tape grain over a collage dressed loud.
 * Three scatter families, all seeded per visit (lib/glitch.ts) and driven by
 * a single data-glitch attribute on <html> — the visuals are pure CSS:
 *
 *   · GLYPHS  — small faint bitmap marks. In a chapter they belong to the
 *               prose: a document-height track is translated against the
 *               scroll, so the marks ride with the text.
 *   · CUTOUTS — halftone stickers from the library (components/cutout-art.tsx
 *               — eyes above all), always on, each adrift on its own seeded
 *               path. A drift leg eases toward the text column and turns back
 *               short of it — a sticker never crosses the prose. Bursts jolt
 *               one and swap in a fresh design under the flash.
 *   · TAPES   — torn broadcast strips: the authority voice of an emergency
 *               feed (PLEASE STAND BY), taped at the frame edges and clamped
 *               to the gutter. A couple only appear while a burst is live.
 *
 * Triggers: AMBIENT (seeded schedule, leaning in once the Cognitive Load
 * gauge runs hot), SEEDED (the scatter above), STORY (an in-world alert
 * entering the viewport can tear the feed).
 *
 * Guard rails: the engine never fires in Faraday or under reduced-motion
 * (the still set dressing survives reduced-motion; CSS strips the lot in
 * Faraday). Glyph scroll-tracking stays on under reduced-motion — it is
 * positioning, not motion, like the HUD gauges. Prose is CANON: the only
 * prose contact is a sub-half-second additive text-shadow on an existing
 * .ann wrapper — the DOM text is never touched.
 */

const COOLDOWN = 5000; // min gap between story-triggered bursts

function Glyph({ g, fixed }: { g: GlyphSpec; fixed: boolean }) {
  const edge = `calc(50% - var(--measure)/2 - ${Math.round(g.off)}px)`;
  const style: React.CSSProperties = {
    top: `${g.top.toFixed(2)}${fixed ? "vh" : "%"}`,
    fontSize: g.size,
    transform: g.rot ? `rotate(${g.rot}deg)` : undefined,
    ...(g.side === "left" ? { left: edge } : { right: edge }),
  };
  return (
    <span className={g.accent ? "gl-glyph acc" : "gl-glyph"} style={style}>
      {g.ch}
    </span>
  );
}

/** A halftone sticker from the library — drawn inline, seeded per paste. */
function Cutout({ c, i }: { c: CutoutSpec; i: number }) {
  const pid = `gl-ht-${i}`;
  // Base position leaves drift headroom: at the innermost point of its leg
  // the sticker is still 10px short of the text column. Approach, turn back.
  const edge = `calc(50% - var(--measure)/2 - ${Math.round(c.size + c.ampx + 10)}px)`;
  const style: React.CSSProperties &
    Record<"--rot" | "--ax" | "--ay" | "--adur" | "--adel" | "--rw", string> = {
    width: c.size,
    height: c.size * 0.6,
    top: `${c.top.toFixed(1)}vh`,
    "--rot": `${c.rot.toFixed(1)}deg`,
    "--ax": `${(c.side === "left" ? c.ampx : -c.ampx).toFixed(1)}px`,
    "--ay": `${c.ampy.toFixed(1)}px`,
    "--adur": `${c.dur.toFixed(2)}s`,
    "--adel": `${c.delay.toFixed(2)}s`,
    "--rw": `${c.wob.toFixed(1)}deg`,
    ...(c.side === "left" ? { left: edge } : { right: edge }),
  };
  return (
    <span className="gl-cutout" style={style} data-gl-cutout={i}>
      <svg viewBox="0 0 120 72" width="100%" height="100%" aria-hidden>
        <defs>
          {/* paper + dots: the sticker stays paper-white in both themes, like
              a physical cutout pasted over the page */}
          <pattern id={pid} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill={PAPER} />
            <circle cx="3" cy="3" r={c.dot.toFixed(2)} fill={INK} opacity=".55" />
          </pattern>
        </defs>
        <CutoutArt kind={c.kind} vs={c.vs} pid={pid} />
      </svg>
    </span>
  );
}

/** A torn broadcast strip taped at the frame edge. */
function Tape({ t }: { t: TapeSpec }) {
  const style: React.CSSProperties & Record<"--rot" | "--fdur", string> = {
    top: `${t.top.toFixed(1)}vh`,
    fontSize: t.size,
    "--rot": `${t.rot.toFixed(1)}deg`,
    "--fdur": `${t.fdur.toFixed(1)}s`,
    ...(t.side === "left" ? { left: Math.round(t.edge) } : { right: Math.round(t.edge) }),
  };
  return (
    <span className={`gl-tape ${t.tone}${t.flash ? " flash" : ""}`} style={style}>
      {t.text}
    </span>
  );
}

export function GlitchLayer({ variant = "reader" }: { variant?: Variant }) {
  const [scatter, setScatter] = useState<Scatter | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLSpanElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rng = mulberry32(rollSeed());
    const pages =
      variant === "reader"
        ? Math.max(1, document.documentElement.scrollHeight / Math.max(1, window.innerHeight))
        : 1;
    // Seeded per visit: the scatter can only roll client-side (randomness at
    // render would break SSR hydration), so setState in an effect is the point.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScatter(makeScatter(rng, variant, pages));

    // In a chapter the glyphs belong to the prose, not the glass: a document-
    // height track is translated against the scroll so the marks ride with
    // the text. Positioning, not motion — stays on under reduced-motion.
    let ro: ResizeObserver | null = null;
    let raf = 0;
    let onScroll: (() => void) | null = null;
    const flow = flowRef.current;
    if (variant === "reader" && flow) {
      const size = () => {
        flow.style.height = `${document.documentElement.scrollHeight}px`;
      };
      const sync = () => {
        raf = 0;
        flow.style.transform = `translate3d(0,${-window.scrollY}px,0)`;
      };
      onScroll = () => {
        if (!raf) raf = requestAnimationFrame(sync);
      };
      size();
      sync();
      if ("ResizeObserver" in window) {
        ro = new ResizeObserver(size);
        ro.observe(document.body);
      }
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    const cleanFlow = () => {
      ro?.disconnect();
      if (onScroll) window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };

    // Reduced-motion: still set dressing + scroll tracking, never a burst.
    if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) return cleanFlow;

    const H = document.documentElement;
    let burstT: ReturnType<typeof setTimeout> | null = null;
    let nextT: ReturnType<typeof setTimeout> | null = null;
    let joltT: ReturnType<typeof setTimeout> | null = null;
    let swapT: ReturnType<typeof setTimeout> | null = null;
    let flickEl: HTMLElement | null = null;
    let lastBurst = 0;

    const burst = (recipe: Recipe) => {
      // Mode can flip mid-session; CSS hides the layer in Faraday but don't
      // even set the attribute (it also styles the chrome + titles).
      if (H.dataset.mode !== "immersive" || H.dataset.glitch) return;
      lastBurst = Date.now();
      // The tracking-error bands land somewhere new every time.
      rootRef.current?.style.setProperty("--gs1", `${Math.round(10 + rng() * 70)}vh`);
      rootRef.current?.style.setProperty("--gs2", `${Math.round(10 + rng() * 76)}vh`);
      if (recipe === "heavy" && stampRef.current) {
        stampRef.current.textContent = STAMPS[Math.floor(rng() * STAMPS.length)];
      }
      if (recipe !== "micro") {
        // One charged word flickers — additive shadow on the existing .ann
        // wrapper, always legible, gone in under half a second.
        const ws = Array.from(document.querySelectorAll<HTMLElement>(".ann > .w"));
        const vis = ws.filter((w) => {
          const r = w.getBoundingClientRect();
          return r.top > 0 && r.bottom < window.innerHeight;
        });
        if (vis.length && rng() < 0.85) {
          flickEl = vis[Math.floor(rng() * vis.length)];
          flickEl.classList.add("gl-flick");
        }
      }
      // Jolt a sticker on most bursts; the flash covers a design swap, so the
      // collage keeps turning over fresh pastes from the library.
      if (recipe !== "micro" || rng() < 0.15) {
        const pool = rootRef.current?.querySelectorAll<HTMLElement>("[data-gl-cutout]");
        if (pool && pool.length) {
          const el = pool[Math.floor(rng() * pool.length)];
          const idx = Number(el.dataset.glCutout);
          el.classList.add("jolt");
          swapT = setTimeout(() => {
            setScatter((prev) => {
              if (!prev || !prev.cutouts[idx]) return prev;
              const cutouts = prev.cutouts.slice();
              const old = cutouts[idx];
              cutouts[idx] = { ...rollCutout(rng), side: old.side, top: old.top };
              return { ...prev, cutouts };
            });
          }, 300);
          joltT = setTimeout(() => el.classList.remove("jolt"), 660);
        }
      }
      H.dataset.glitch = recipe;
      burstT = setTimeout(() => {
        delete H.dataset.glitch;
        flickEl?.classList.remove("gl-flick");
        flickEl = null;
      }, BURST_MS[recipe]);
    };

    // Ambient schedule — dialled loud: a burst every quarter-minute or so,
    // sooner once the Cognitive Load runs hot, the first within seconds.
    const schedule = (first = false) => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const hot = h > 0 && window.scrollY / h > 0.72;
      const base = variant === "landing" ? 7 + rng() * 12 : 13 + rng() * 22;
      const delay = (first ? 3 + rng() * 5 : base * (hot ? 0.55 : 1)) * 1000;
      nextT = setTimeout(() => {
        burst(pickRecipe(rng));
        schedule();
      }, delay);
    };
    schedule(true);

    // Story-triggered — an in-world alert entering the viewport can tear the
    // feed (with a cooldown so a cluster of alerts doesn't strobe).
    const alerts = document.querySelectorAll('span.iw[data-kind="alert"]');
    let io: IntersectionObserver | null = null;
    if (alerts.length && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (ents) =>
          ents.forEach((e) => {
            if (!e.isIntersecting) return;
            io?.unobserve(e.target);
            if (Date.now() - lastBurst > COOLDOWN && rng() < 0.85) {
              burst(pickRecipe(rng));
            }
          }),
        { rootMargin: "-10% 0px -20% 0px" },
      );
      alerts.forEach((a) => io?.observe(a));
    }

    return () => {
      if (burstT) clearTimeout(burstT);
      if (nextT) clearTimeout(nextT);
      if (joltT) clearTimeout(joltT);
      if (swapT) clearTimeout(swapT);
      io?.disconnect();
      delete H.dataset.glitch;
      flickEl?.classList.remove("gl-flick");
      cleanFlow();
    };
  }, [variant]);

  return (
    <div className={`glitchfx ${variant}`} ref={rootRef} aria-hidden>
      <div className="gl-vignette" />
      <div className="gl-noise" />
      <div className="gl-slice s1" />
      <div className="gl-slice s2" />
      <span className="gl-stamp" ref={stampRef}>
        UPLINK DEGRADED
      </span>
      {variant === "reader" ? (
        <div className="gl-flow" ref={flowRef}>
          {scatter?.glyphs.map((g, i) => (
            <Glyph key={i} g={g} fixed={false} />
          ))}
        </div>
      ) : (
        scatter?.glyphs.map((g, i) => <Glyph key={i} g={g} fixed />)
      )}
      {scatter?.tapes.map((t, i) => (
        <Tape key={i} t={t} />
      ))}
      {scatter?.cutouts.map((c, i) => (
        <Cutout key={i} c={c} i={i} />
      ))}
    </div>
  );
}
