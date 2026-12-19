/**
 * PSEUDOCODE MOTION — the plan for how one in-world tag animates.
 *
 * Pure, DOM-free, deterministic. Given a construct's channel (data-kind) and its
 * raw attributes (data-meta), decide WHAT the motion should be — first by the
 * channel, then bent by what the construct actually DOES (a query leaving, a
 * channel severed, an emergency, a scattered field, a null read-out). This
 * mirrors style/06: the same pseudocode always means the same thing.
 *
 * The matching CSS lives in app/globals.css (keyed off the data-pc-* attributes
 * the enhancer stamps); the enhancer is components/pseudocode-motion.tsx. All
 * variety here is seeded — zero Math.random / Date.now.
 */

import { mulberry32 } from "@/lib/glitch";
import { hashSeed } from "@/lib/scenes/rng";

// Primary motion. "sever" is dominant: a cut channel overrides its base look.
export type PcFx = "type" | "decode" | "sweep" | "pulse" | "sever";

export type PcPlan = {
  fx: PcFx;
  caret: boolean; // trailing terminal caret (sys telemetry)
  flush: boolean; // a request is leaving (query=) → an outward wipe before the reply
  scatter: boolean; // output fov:scatter → gather from a scattered field
  stutter: boolean; // a null read-out (DATA INSUFFICIENT / NO MODEL) → a hitched settle
  heat: "" | "warning" | "emergency"; // style priority → tint
  forced: boolean; // !override — a forced action on another's core
  ambient: boolean; // keep the faint idle glow after entry
  sx: number; // seeded scatter offset, px
  sy: number;
};

// Base motion by channel (data-kind), named exactly as manuscript.tsx emits them.
const BASE: Record<string, PcFx> = {
  strm: "type", // raw thought streamed mind-to-mind — types in, word by word
  sys: "sweep", // machine telemetry — a scanline pass + a terminal caret
  net: "decode", // a query/visit resolving from the net
  alert: "pulse", // intrusive alarm — flash, then breathe
  lan: "decode", // person/body transmissions — a quiet decode-in
  slan: "decode",
  cbu: "decode",
  feed: "decode",
};

const NULL_READOUT = /\b(DATA INSUFFICIENT|NO MODEL)\b/;

export type PcInput = {
  kind: string;
  meta: string; // the raw attribute string parked in data-meta ("" if the tag had none)
  text: string; // the payload text content
  slug: string;
  nth: number; // 0-based occurrence of this kind in the chapter (for a stable seed)
};

/**
 * Build the ideal plan for one construct. Base by channel, bent by attribute.
 */
export function planFor({ kind, meta, text, slug, nth }: PcInput): PcPlan {
  const m = meta.toLowerCase();
  const rng = mulberry32(hashSeed(slug, "pc", kind, nth));

  // a BARE "off" value severs the channel (output="off;" / output="off !override;").
  // Must not match group values like snooze:off / vover:off / tactile:off.
  const severed = /output\s*=\s*"\s*off\b/.test(m);
  const forced = /!\s*ov+erride/.test(m); // tolerate the draft spelling "!ovverride"
  const flush = /\bquery\s*=/.test(m); // a request is being sent
  const scatter = /fov\s*:\s*scatter/.test(m);
  const heat: PcPlan["heat"] = /priority\s*:\s*emergency/.test(m)
    ? "emergency"
    : /priority\s*:\s*warning/.test(m)
      ? "warning"
      : "";
  const stutter = NULL_READOUT.test(text);

  const fx: PcFx = severed ? "sever" : (BASE[kind] ?? "decode");

  // a small seeded 2D offset for the scatter gather (stable per construct)
  const ang = rng() * Math.PI * 2;
  const r = 10 + rng() * 14;

  return {
    fx,
    caret: kind === "sys" && fx !== "sever",
    flush: flush && fx !== "sever",
    scatter: scatter && fx !== "sever",
    stutter: stutter && kind === "sys" && fx !== "sever", // null read-outs are a sys emission
    heat,
    forced,
    ambient: fx !== "sever", // a cut channel does not idle-glow
    sx: scatter ? Math.round(Math.cos(ang) * r) : 0,
    sy: scatter ? Math.round(Math.sin(ang) * r) : 0,
  };
}

/**
 * A per-chapter override from SEMANTICS[slug].pseudo. It tunes a construct's
 * motion; the authoring rule (semantic-elements skill §9) forbids it contradicting
 * what the construct does, so this only dials — it does not re-derive the plan.
 */
export type PseudoOverride = {
  match: { kind?: string; nth?: number; contains?: string };
  variant?: PcFx;
  intensity?: "calm" | "default" | "hard";
  ambient?: boolean;
};

export function matchesOverride(
  o: PseudoOverride,
  kind: string,
  nth: number,
  text: string,
): boolean {
  if (o.match.kind && o.match.kind !== kind) return false;
  if (o.match.nth != null && o.match.nth !== nth) return false;
  if (o.match.contains && !text.includes(o.match.contains)) return false;
  return true;
}

export function applyOverride(plan: PcPlan, o: PseudoOverride): PcPlan {
  const next: PcPlan = { ...plan };
  if (o.variant) next.fx = o.variant;
  if (o.ambient != null) next.ambient = o.ambient;
  if (o.intensity === "hard" && !next.heat) next.heat = "warning";
  if (o.intensity === "calm") next.heat = "";
  return next;
}
