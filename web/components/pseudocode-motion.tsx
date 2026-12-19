"use client";

/**
 * PSEUDOCODE MOTION — animates the in-world .iw tags as the reader reaches them.
 *
 * A progressive-enhancement overlay, like GlitchLayer: the prose is fully legible
 * with no JS. On mount it classifies each .iw node off its data-kind (channel) and
 * data-meta (what the construct does), stamps a set of data-pc-* flags + CSS vars,
 * and lets the stylesheet drive the motion. One shared IntersectionObserver fires
 * each tag's entry ONCE as it is reached, then a faint idle rides after.
 *
 * Immersive only. Faraday and prefers-reduced-motion are watched live and strip
 * every tag back to flat, final text at once (never hidden). All variety is seeded
 * in lib/pseudocode-motion.ts — zero Math.random / Date.now here.
 *
 * Nothing is rendered: the component is a behaviour attached to existing DOM.
 */

import { useEffect } from "react";
import { SEMANTICS } from "@/lib/semantics";
import { applyOverride, matchesOverride, planFor, type PcPlan } from "@/lib/pseudocode-motion";

// aside blocks longer than this (chars) fall back to decode — multi-line type-on
// is phased out of this pass (it is the one effect that risks a reflow jump).
const TYPE_MAX_CHARS = 90;

// trigger the entry once the tag has climbed into the top ~70% of the viewport —
// by then the line it sits on has actually been reached.
const ROOT_MARGIN = "0px 0px -30% 0px";

function stamp(el: HTMLElement, plan: PcPlan) {
  const d = el.dataset;
  d.pcFx = plan.fx;
  if (plan.caret) d.pcCaret = "1";
  if (plan.flush) d.pcFlush = "1";
  if (plan.stutter) d.pcStutter = "1";
  if (plan.heat) d.pcHeat = plan.heat;
  if (plan.forced) d.pcForced = "1";
  if (!plan.ambient) d.pcAmbient = "off";
  if (plan.scatter) {
    d.pcScatter = "1";
    el.style.setProperty("--pc-sx", `${plan.sx}px`);
    el.style.setProperty("--pc-sy", `${plan.sy}px`);
  }
  // type/decode durations scale with payload length so short strings do not crawl
  // and long ones do not blink past.
  const chars = Math.max(6, Math.min(72, (el.textContent ?? "").length));
  el.style.setProperty("--pc-chars", String(chars));
}

export function PseudocodeMotion({ slug, rootId }: { slug: string; rootId?: string }) {
  useEffect(() => {
    const root: ParentNode | null = rootId
      ? document.getElementById(rootId)
      : document.querySelector("main.reader .prose");
    if (!root) return;

    const nodes = Array.from(root.querySelectorAll<HTMLElement>(".iw"));
    if (!nodes.length) return;

    const overrides = SEMANTICS[slug]?.pseudo ?? [];
    const counters: Record<string, number> = {};

    for (const el of nodes) {
      const kind = el.dataset.kind ?? "";
      const nth = counters[kind] ?? 0;
      counters[kind] = nth + 1;
      const meta = el.dataset.meta ?? "";
      const text = el.textContent ?? "";
      let plan = planFor({ kind, meta, text, slug, nth });
      // phased type-on: inline spans + short blocks type; longer blocks decode.
      if (plan.fx === "type" && el.tagName === "ASIDE" && text.length > TYPE_MAX_CHARS) {
        plan = { ...plan, fx: "decode", caret: false };
      }
      const ov = overrides.find((o) => matchesOverride(o, kind, nth, text));
      if (ov) plan = applyOverride(plan, ov);
      stamp(el, plan);
    }

    const reduceMq = window.matchMedia("(prefers-reduced-motion:reduce)");
    const allowed = () =>
      document.documentElement.dataset.mode !== "faraday" && !reduceMq.matches;

    // arm = drop not-yet-played tags into their hidden pre-reveal state, but only
    // while motion is allowed. Removing the flag restores flat, legible text.
    const arm = () => {
      for (const el of nodes) {
        if (allowed() && !el.dataset.pcPlayed) el.dataset.pcArmed = "1";
        else delete el.dataset.pcArmed;
      }
    };
    arm();

    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              for (const e of entries) {
                const el = e.target as HTMLElement;
                if (e.isIntersecting) {
                  el.dataset.pcOnscreen = "1";
                  if (allowed() && !el.dataset.pcPlayed) {
                    delete el.dataset.pcArmed;
                    el.dataset.pcPlay = "1";
                    el.dataset.pcPlayed = "1";
                  }
                } else {
                  delete el.dataset.pcOnscreen;
                  // already scrolled past (above the viewport): the reader never saw
                  // the entry, so reveal it instantly rather than leave it hidden.
                  if (!el.dataset.pcPlayed && e.boundingClientRect.bottom < 0) {
                    delete el.dataset.pcArmed;
                    el.dataset.pcPlayed = "1";
                  }
                }
              }
            },
            { threshold: 0, rootMargin: ROOT_MARGIN },
          )
        : null;
    if (io) nodes.forEach((el) => io.observe(el));

    // live gating: Faraday / reduced-motion → every tag to final text at once.
    const onGate = () => {
      if (allowed()) {
        arm();
      } else {
        for (const el of nodes) {
          delete el.dataset.pcArmed;
          delete el.dataset.pcPlay;
          el.dataset.pcPlayed = "1";
        }
      }
    };
    const modeObs = new MutationObserver(onGate);
    modeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-mode"],
    });
    reduceMq.addEventListener?.("change", onGate);

    return () => {
      io?.disconnect();
      modeObs.disconnect();
      reduceMq.removeEventListener?.("change", onGate);
    };
  }, [slug, rootId]);

  return null;
}
