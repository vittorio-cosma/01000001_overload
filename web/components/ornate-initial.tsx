"use client";

import { useEffect, useState } from "react";
import { ornateInitial } from "@/lib/initial";

/**
 * The chapter title's ORNATE opening capital. The letter is fixed (always the
 * title's first character, forced to a capital); only its dressing — size,
 * face, weight, italic, ornamental letterform, set and a faint palette-tinted
 * flourish — varies, and it re-rolls on every visit. Colour is always the
 * reader's palette accent (only its shade re-rolls); see lib/initial.ts.
 *
 * Randomness follows the house rule (lib/scenes/rng.ts, floating-plate.tsx):
 * the draw is pure, and fresh variety enters in exactly one place — a random
 * seed picked on mount. The server and the first client paint both dress the
 * capital from the deterministic slug seed, so they agree (no hydration
 * mismatch); the mount effect then swaps in a random seed, so the capital is
 * dressed anew on each reload. A reader without JS keeps the stable slug draw.
 */
export function OrnateInitial({ char, seedKey }: { char: string; seedKey: string }) {
  // null until mount → server + first paint use the slug seed; this effect is
  // the single sanctioned place per-visit variety enters.
  const [variant, setVariant] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVariant(Math.floor(Math.random() * 0x100000000));
  }, []);

  const { style, flourish } = ornateInitial(variant ?? seedKey);
  return (
    <span className="tinitial" data-fl={flourish} style={style}>
      {char.toUpperCase()}
    </span>
  );
}
