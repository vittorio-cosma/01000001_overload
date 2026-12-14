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
  type Variant,
} from "@/lib/glitch";
import { CutoutArt, INK, PAPER } from "@/components/cutout-art";

/**
 * INTERFERENCE — the glitch-collage layer (Immersive only).
 *
 * In-world this is signal interference on the MINDFRAME uplink: rare bursts of
 * tracking error, chroma split and tape grain, with halftone stickers from the
 * collage library (components/cutout-art.tsx — eyes above all) that peek in
 * from the gutters on the bigger tears, each peek a freshly seeded design.
 * Everything is dressed per visit from one seed (see lib/glitch.ts) and driven
 * by a single data-glitch attribute on <html> — the visuals are pure CSS.
 *
 * Three triggers, per the author's brief:
 *   · AMBIENT  — rare bursts on a seeded schedule; more frequent once the
 *                Cognitive Load gauge runs hot (scroll ratio > ~0.72).
 *   · SEEDED   — glyph scatter + cutout placement rolled once per pageload.
 *   · STORY    — an in-world alert entering the viewport can tear the feed.
 *
 * Guard rails: the engine never runs in Faraday or under reduced-motion (the
 * still set dressing — vignette, grain, glyphs — survives reduced-motion; CSS
 * strips the lot in Faraday). Prose is CANON: the only prose contact is a
 * sub-half-second additive text-shadow on an existing .ann wrapper — the DOM
 * text is never touched.
 */

const COOLDOWN = 9000; // min gap between story-triggered bursts

function Glyph({ g }: { g: GlyphSpec }) {
  const edge = `calc(50% - var(--measure)/2 - ${Math.round(g.off)}px)`;
  const style: React.CSSProperties = {
    top: `${g.top.toFixed(1)}vh`,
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
  const edge = `calc(50% - var(--measure)/2 - ${Math.round(c.size * 0.9)}px)`;
  const style: React.CSSProperties & { "--rot": string } = {
    width: c.size,
    height: c.size * 0.6,
    top: `${c.top.toFixed(1)}vh`,
    "--rot": `${c.rot.toFixed(1)}deg`,
    ...(c.side === "left" ? { left: edge } : { right: edge }),
  };
  return (
    <span className={c.stay ? "gl-cutout stay" : "gl-cutout"} style={style} data-gl-cutout={i}>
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

export function GlitchLayer({ variant = "reader" }: { variant?: Variant }) {
  const [scatter, setScatter] = useState<Scatter | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const rng = mulberry32(rollSeed());
    // Seeded per visit: the scatter can only roll client-side (randomness at
    // render would break SSR hydration), so setState in an effect is the point.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScatter(makeScatter(rng, variant));

    // Reduced-motion: keep the still set dressing, never fire a burst.
    if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;

    const H = document.documentElement;
    let burstT: ReturnType<typeof setTimeout> | null = null;
    let nextT: ReturnType<typeof setTimeout> | null = null;
    let peekT: ReturnType<typeof setTimeout> | null = null;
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
        if (vis.length && rng() < 0.7) {
          flickEl = vis[Math.floor(rng() * vis.length)];
          flickEl.classList.add("gl-flick");
        }
      }
      if (recipe === "heavy" || (recipe === "slice" && rng() < 0.4)) {
        const eyes = rootRef.current?.querySelectorAll<HTMLElement>("[data-gl-cutout]:not(.stay)");
        if (eyes && eyes.length) {
          const eye = eyes[Math.floor(rng() * eyes.length)];
          eye.classList.add("peek");
          peekT = setTimeout(() => {
            eye.classList.remove("peek");
            // Re-dress the slot once it's hidden again: the next peek pastes a
            // fresh design from the library (same spot, so the gutters stay calm).
            const idx = Number(eye.dataset.glCutout);
            setScatter((prev) => {
              if (!prev || !prev.cutouts[idx] || prev.cutouts[idx].stay) return prev;
              const cutouts = prev.cutouts.slice();
              const old = cutouts[idx];
              cutouts[idx] = { ...rollCutout(rng, false), side: old.side, top: old.top };
              return { ...prev, cutouts };
            });
          }, 1550);
        }
      }
      H.dataset.glitch = recipe;
      burstT = setTimeout(() => {
        delete H.dataset.glitch;
        flickEl?.classList.remove("gl-flick");
        flickEl = null;
      }, BURST_MS[recipe]);
    };

    // Ambient schedule — rare; leans in once the Cognitive Load runs hot. The
    // first burst lands early enough that a reader actually meets one.
    const schedule = (first = false) => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const hot = h > 0 && window.scrollY / h > 0.72;
      const base = variant === "landing" ? 16 + rng() * 34 : 42 + rng() * 96;
      const delay = (first ? 11 + rng() * 13 : base * (hot ? 0.55 : 1)) * 1000;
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
            if (Date.now() - lastBurst > COOLDOWN && rng() < 0.65) {
              burst(rng() < 0.5 ? "micro" : "slice");
            }
          }),
        { rootMargin: "-10% 0px -20% 0px" },
      );
      alerts.forEach((a) => io?.observe(a));
    }

    return () => {
      if (burstT) clearTimeout(burstT);
      if (nextT) clearTimeout(nextT);
      if (peekT) clearTimeout(peekT);
      io?.disconnect();
      delete H.dataset.glitch;
      flickEl?.classList.remove("gl-flick");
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
      {scatter?.glyphs.map((g, i) => (
        <Glyph key={i} g={g} />
      ))}
      {scatter?.cutouts.map((c, i) => (
        <Cutout key={i} c={c} i={i} />
      ))}
    </div>
  );
}
