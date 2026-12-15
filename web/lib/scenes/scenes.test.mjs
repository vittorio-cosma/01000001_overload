// SCENE PLATES - engine tests.
//
// Dependency-free, run by node's built-in test runner against the pure core:
//   npm test   (node --import ./lib/scenes/_alias-loader.mjs --test ...)
//
// These guard the determinism contract that every plate rests on - all
// randomness flows from the seeded Rng, the same inputs always draw the same
// plate, and no renderer reaches for Math.random or Date.now. The subject and
// setting renderers are TSX (JSX), which node cannot load, so resolveScene is
// exercised end to end by `tsc` and `next build`; here we test the primitives
// those renderers draw from, scan the whole engine for banned entropy, and
// check the faraday scene is wired in.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { mulberry32, subSeed, hashSeed, resolveRng, drawRng, pick, between, int, chance, weighted } from "./rng.ts";
import { mix, lum, accentColour, paletteRoles, SCENE_PALETTES } from "./palette.ts";

const HEX = /^#[0-9a-f]{6}$/i;

/* ----------------------------------------------------------- determinism */

test("mulberry32 is deterministic and bounded to [0, 1)", () => {
  const a = mulberry32(12345);
  const b = mulberry32(12345);
  for (let i = 0; i < 2000; i++) {
    const x = a();
    assert.equal(x, b(), "same seed must yield the same sequence");
    assert.ok(x >= 0 && x < 1, "values stay in [0, 1)");
  }
  // different seeds diverge
  assert.notEqual(mulberry32(1)(), mulberry32(2)());
});

test("subSeed and hashSeed are stable, order-sensitive uint32 hashes", () => {
  assert.equal(subSeed(0, "sky"), subSeed(0, "sky"));
  assert.notEqual(subSeed(0, "sky"), subSeed(0, "setting"));
  for (const s of [subSeed(42, "subject"), hashSeed("a", "b", 3)]) {
    assert.ok(Number.isInteger(s) && s >= 0 && s <= 0xffffffff, "uint32 range");
  }
  // the canonical faraday plate seed is reproducible, and order matters
  const slug = "01000001-a-monotonous-life";
  assert.equal(hashSeed(slug, "ch01-faraday-cage-bet", 0), hashSeed(slug, "ch01-faraday-cage-bet", 0));
  assert.notEqual(hashSeed("a", "b"), hashSeed("b", "a"));
});

test("resolveRng and drawRng are separate, reproducible streams", () => {
  const seed = hashSeed("01000001-a-monotonous-life", "ch01-faraday-cage-bet", 0);
  const first = Array.from({ length: 5 }, resolveRng(seed));
  const again = Array.from({ length: 5 }, resolveRng(seed));
  assert.deepEqual(first, again, "resolve stream is reproducible");
  const draw = Array.from({ length: 5 }, drawRng(seed));
  assert.notDeepEqual(first, draw, "resolve and draw streams differ");
});

/* --------------------------------------------------------------- helpers */

test("pick / between / int stay in range and are seed-stable", () => {
  const xs = ["a", "b", "c"];
  const r1 = mulberry32(7);
  const r2 = mulberry32(7);
  for (let i = 0; i < 1000; i++) {
    assert.equal(pick(r1, xs), pick(r2, xs), "pick is seed-stable");
  }
  const rb = mulberry32(9);
  for (let i = 0; i < 1000; i++) {
    const b = between(rb, 10, 20);
    assert.ok(b >= 10 && b < 20, "between stays in [lo, hi)");
  }
  const ri = mulberry32(3);
  for (let i = 0; i < 1000; i++) {
    const n = int(ri, 64, 960); // the bits-readout range
    assert.ok(Number.isInteger(n) && n >= 64 && n <= 960, "int stays in [lo, hi]");
  }
  // chance is a probability gate, so both outcomes occur over many draws
  const rc = mulberry32(11);
  let yes = 0;
  for (let i = 0; i < 1000; i++) if (chance(rc, 0.3)) yes++;
  assert.ok(yes > 150 && yes < 450, "chance(0.3) lands near 30%");
});

test("weighted only ever returns a pool member, and skips zero weights", () => {
  const xs = ["x", "y", "z"];
  const w = [1, 0, 2];
  const r = mulberry32(5);
  for (let i = 0; i < 2000; i++) {
    const v = weighted(r, xs, w);
    assert.ok(xs.includes(v), "stays inside the pool");
    assert.notEqual(v, "y", "a zero-weight option is never chosen");
  }
});

/* ----------------------------------------------------------- palette maths */

test("mix is a deterministic hex blend with correct endpoints", () => {
  assert.equal(mix("#000000", "#ffffff", 0), "#000000");
  assert.equal(mix("#000000", "#ffffff", 1), "#ffffff");
  assert.equal(mix("#000000", "#ffffff", 0.5), mix("#000000", "#ffffff", 0.5));
  assert.match(mix("#123456", "#abcdef", 0.37), HEX);
  const L = lum("#808080");
  assert.ok(L >= 0 && L <= 1, "luminance is normalised");
  assert.ok(lum("#ffffff") > lum("#000000"), "white is brighter than black");
});

test("every palette resolves a full role map in both themes", () => {
  const roles = ["bg", "far", "mid", "near", "day", "glow", "subject", "subjectDetail"];
  for (const p of SCENE_PALETTES) {
    for (const theme of ["light", "dark"]) {
      const r = paletteRoles(p.key, theme);
      for (const role of roles) assert.match(r[role], HEX, `${p.key}/${theme} ${role}`);
      assert.ok(Array.isArray(r.accents) && r.accents.length >= 1, "has accents");
      assert.match(accentColour(r, 99), HEX, "accentColour wraps out-of-range indices");
    }
  }
});

/* ------------------------------------------------- engine purity + wiring */

function sourcesUnder(dirUrl) {
  const dir = fileURLToPath(dirUrl);
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) out.push(...sourcesUnder(new URL(`${e.name}/`, dirUrl)));
    else if (/\.tsx?$/.test(e.name)) out.push(`${dir}${e.name}`);
  }
  return out;
}

test("the scene engine carries no Math.random or Date.now", () => {
  // lib/scenes (the pure engine) and components/scenes (every subject, setting
  // and layer, including the new faraday-door, server-room and room-light).
  // Two places legitimately pick a seed with Math.random and are excluded: the
  // dev gallery under app/dev (event handlers), and inline-plate.tsx, the reader
  // wrapper that chooses this page-load's draw variant on the client. Everything
  // the wrapper feeds the pure <ScenePlate> still resolves deterministically.
  const files = [
    ...sourcesUnder(new URL("./", import.meta.url)),
    ...sourcesUnder(new URL("../../components/scenes/", import.meta.url)),
  ].filter((f) => !/inline-plate\.tsx$/.test(f));
  assert.ok(files.length > 10, "found the engine sources");
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    // match the call form, so a "no Math.random" note in a comment is not a hit
    assert.doesNotMatch(src, /Math\.random\s*\(/, `${f} must not call Math.random`);
    assert.doesNotMatch(src, /Date\.now\s*\(/, `${f} must not call Date.now`);
  }
});

test("faraday-door and server-room are wired into the registry", () => {
  const reg = readFileSync(new URL("./registry.ts", import.meta.url), "utf8");
  assert.match(reg, /import \{ faradayDoor \}/);
  assert.match(reg, /import \{ serverRoom \}/);
  assert.match(reg, /"faraday-door": faradayDoor/);
  assert.match(reg, /"server-room": serverRoom/);
});

test("the ch01 Faraday-cage-bet scene is in the manifest as specified", () => {
  const man = readFileSync(new URL("./manifest.ts", import.meta.url), "utf8");
  assert.match(man, /key: "ch01-faraday-cage-bet"/);
  assert.match(man, /kind: "faraday-door"/);
  assert.match(man, /kind: "server-room"/);
  assert.match(man, /life: false/);
  assert.match(man, /texture: \["clean", "scanlines"\]/);
  assert.match(man, /anchor: "window", format: "bits"/);
  assert.doesNotMatch(man, /\n\s*frame:/, "frame is left free (unspecified)");
});
