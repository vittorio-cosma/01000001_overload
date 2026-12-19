"use client";

/**
 * METEORITE STRIKE — the ch2 one-shot, scroll-triggered strike on the prose
 * (placement in lib/scenes/strikes.ts).
 *
 * At rest it renders a single display:none marker immediately before the target
 * paragraph, so the prose reads completely normally — nothing mounted, nothing
 * animating. When the reader scrolls the target line to mid-viewport it fires ONCE:
 * a swarm of meteorites sweeps in from beyond the upper-left of the page (the look
 * the author kept from the scene plate), crashes onto the text with red impact
 * flashes, and the struck line trembles — the literal payoff of "Then, a tremor."
 *
 * No layout shift, honouring the reader's no-jog rule: the swarm draws in a
 * position:fixed overlay portalled to <body> (so it clears the reader's stacking
 * context and sits over the prose but under the chrome), and the tremor is a
 * transform-only CSS shake — neither touches document flow or scroll.
 *
 * Fires at most once, then is permanently inert. Faraday and
 * prefers-reduced-motion never arm it (and hard-hide it if toggled on mid-play),
 * both watched live. There is no atmosphere out here, so the trails are hard
 * motion smears, not flaming tails; the red is the "EXTERNAL IMPACT" alert
 * register, not fire.
 */

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const N = 11; // the swarm — "a dozen substantial objects", one spared the frame
const TRAVEL = 0.52; // s, a rock's crossing time
const SPREAD = 0.42; // s, stagger across the swarm so the NW (left) rocks land first
const FLASH = 0.3; // s, one impact flash
const DONE_MS = 1700; // overlay + tremor cleared after this (one-shot)
const TRIGGER_FROM_TOP = 0.55; // fire when the line is this far down the viewport

type Rock = { ix: number; iy: number; dx: number; dy: number; ang: number; begin: number };
type Snapshot = { vw: number; vh: number; rocks: Rock[] };

const r = (n: number): number => Math.round(n * 10) / 10;

/** Lay out the swarm in viewport pixels, once, at the moment of the strike: a loose
 *  diagonal formation off the upper-left, each rock aimed at a point across the
 *  reading column clustered on the struck line, arriving left (NW) first. */
function buildSnapshot(target: Element): Snapshot {
  const col = document.querySelector<HTMLElement>("main.reader .prose");
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  const c = (col ?? target).getBoundingClientRect();
  const t = target.getBoundingClientRect();
  const colL = c.left;
  const colR = c.right;
  const ty = t.top + t.height / 2; // the struck line
  const rocks: Rock[] = [];
  for (let i = 0; i < N; i++) {
    const fx = i / (N - 1); // 0..1, left → right
    const ix = colL + 10 + fx * (colR - colL - 20) + (Math.random() - 0.5) * 40;
    const iy = ty + (Math.random() - 0.5) * 200; // a band around the struck line
    const sx = -160 + fx * 200 + (Math.random() - 0.5) * 60; // off the page-left
    const sy = -180 + fx * 120 + (Math.random() - 0.5) * 50; // and above the top edge
    rocks.push({
      ix: r(ix),
      iy: r(iy),
      dx: r(sx - ix),
      dy: r(sy - iy),
      ang: r((Math.atan2(iy - sy, ix - sx) * 180) / Math.PI),
      begin: r(fx * SPREAD),
    });
  }
  return { vw, vh, rocks };
}

export function MeteoriteStrike({ strikeKey }: { slug: string; strikeKey: string }) {
  const markerRef = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<"armed" | "struck" | "done">("armed");
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker) return;
    // the paragraph immediately after the marker is the strike target + the scroll
    // reference — a real prose element, observable while the marker is display:none.
    const target = marker.nextElementSibling;
    if (!target) return;
    const col = document.querySelector<HTMLElement>("main.reader .prose");

    const reduceMq = window.matchMedia("(prefers-reduced-motion:reduce)");
    const allowed = () => document.documentElement.dataset.mode !== "faraday" && !reduceMq.matches;

    let io: IntersectionObserver | null = null;
    let doneTimer = 0;

    const addTremor = () => {
      target.classList.add("mstrike-hit");
      col?.classList.add("mstrike-quake");
    };
    const clearTremor = () => {
      target.classList.remove("mstrike-hit");
      col?.classList.remove("mstrike-quake");
    };

    const fire = () => {
      if (phaseRef.current !== "armed" || !allowed()) return;
      io?.disconnect();
      io = null;
      setSnap(buildSnapshot(target));
      setPhase("struck");
      addTremor();
      doneTimer = window.setTimeout(() => {
        clearTremor();
        setSnap(null);
        setPhase("done");
      }, DONE_MS);
    };

    // Faraday / reduce-motion turned on mid-play → the world layer vanishes at once.
    const hardHide = () => {
      if (phaseRef.current !== "struck") return;
      window.clearTimeout(doneTimer);
      clearTremor();
      setSnap(null);
      setPhase("done");
    };

    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) fire();
        },
        { threshold: 0, rootMargin: `0px 0px -${Math.round((1 - TRIGGER_FROM_TOP) * 100)}% 0px` },
      );
      io.observe(target);
    }

    const onMode = () => {
      if (!allowed()) hardHide();
    };
    const modeObs = new MutationObserver(onMode);
    modeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
    reduceMq.addEventListener?.("change", onMode);

    return () => {
      io?.disconnect();
      modeObs.disconnect();
      reduceMq.removeEventListener?.("change", onMode);
      window.clearTimeout(doneTimer);
      clearTremor();
    };
  }, []);

  return (
    <>
      <span ref={markerRef} className="mstrike-anchor" aria-hidden data-strike={strikeKey} />
      {phase === "struck" && snap && typeof document !== "undefined"
        ? createPortal(<Overlay snap={snap} />, document.body)
        : null}
    </>
  );
}

function Overlay({ snap }: { snap: Snapshot }) {
  const { vw, vh, rocks } = snap;
  return (
    <div className="mstrike-overlay" aria-hidden>
      <svg viewBox={`0 0 ${vw} ${vh}`} preserveAspectRatio="none">
        {rocks.map((rk, i) => {
          const hit = r(rk.begin + TRAVEL); // when this rock lands
          return (
            <g key={i} transform={`translate(${rk.ix} ${rk.iy})`}>
              {/* the rock crossing in, from its start offset to the impact point */}
              <g opacity={0}>
                <animate
                  attributeName="opacity"
                  values="1;1;0"
                  keyTimes="0;0.8;1"
                  begin={`${rk.begin}s`}
                  dur={`${TRAVEL}s`}
                  fill="freeze"
                />
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  from={`${rk.dx} ${rk.dy}`}
                  to="0 0"
                  begin={`${rk.begin}s`}
                  dur={`${TRAVEL}s`}
                  calcMode="spline"
                  keyTimes="0;1"
                  keySplines="0.3 0 0.7 1"
                  fill="freeze"
                />
                <g transform={`rotate(${rk.ang})`}>
                  <polygon className="mstrike-ink" points="0,-2.4 0,2.4 -46,0" opacity={0.5} />
                  <circle className="mstrike-ink" r={2.8} />
                </g>
              </g>
              {/* the impact flash at the point of contact */}
              <g opacity={0}>
                <animate attributeName="opacity" values="0;1;0" keyTimes="0;0.25;1" begin={`${hit}s`} dur={`${FLASH}s`} fill="freeze" />
                <circle className="mstrike-core" r={7} />
                <circle className="mstrike-hot" r={3} />
                <circle className="mstrike-ring" r={2}>
                  <animate attributeName="r" values="2;20" begin={`${hit}s`} dur={`${FLASH}s`} fill="freeze" />
                  <animate attributeName="opacity" values="0.7;0" begin={`${hit}s`} dur={`${FLASH}s`} fill="freeze" />
                </circle>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
