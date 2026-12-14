# Interference layer — varied interactions + scroll-driven lifecycle (plan)

> Status: **PLAN for local review.** Produced by `/autoplan` on 2026-12-14 (single-model —
> `codex` not installed on this machine, so the usual dual-model cross-check is Claude-only;
> flagged where that matters). Branch: to be created at `/implement` time (currently on `main`;
> planning is read-only on product code).
> Target: the Immersive reader's "interference" collage layer, shipped to `main` as `066c5a5` (PR #17).

## 1. What we're building

Two changes to the interference layer, both scoped to the **random / generic** scatter — the
semantically-aware stickers keep their current, more restrained behaviour.

1. **Varied per-element interactions.** Today every random sticker runs the same click-reaction
   table. Instead, each **random** sticker is assigned one *personality* at spawn (re-rolled when it
   recycles), drawn from a vocabulary of ~8 distinct reactions including real physics (a pinball
   fling with momentum that bounces off the prose wall). Click it and it does *its* thing — a
   different thing on the next element, and a different thing after it recycles.

2. **Scroll-driven lifecycle.** Today elements only ever accumulate (peel-respawn and siblings grow
   the array; nothing is ever removed), so the screen fills up. Instead the on-screen population is
   **bounded to a budget** and **churns as you scroll**: elements leave with a varied exit animation
   (fade / slide / glitch-out) while fresh ones enter with a varied entrance (fade / slide /
   glitch-in). Fewer on screen at once, always turning over.

### Locked decisions (from the approval gate)

| # | Decision | Choice |
|---|----------|--------|
| D1 | Interaction vocabulary + physics | **Rich set (~8), with real physics** (pinball fling + wall-bounce) |
| D2 | Lifecycle mechanism + budget | **Bounded budget with scroll-driven churn** (~4–6 stickers, ~6–10 glyphs at once) |
| D3 | Which families get the treatment | **Stickers lead** (full varied reactions + churn); **tapes/glyphs lighter** — keep retune/flip, but join the scroll churn so the whole layer thins out and turns over together |

## 2. Review lenses

### CEO — scope + value (single-model)

"Too many at once" is a genuine UX defect: the collage currently competes with the prose instead of
haloing it, and it only gets worse the longer you read (the array never shrinks — `glitch-layer.tsx`
peel-respawn at ~361–373 and sibling-append at ~352/379 both grow it). Bounding the population is the
highest-value half of this work. The varied interactions deepen the "playable margin" delight that
the layer is for. Scope stays entirely inside the interference engine — **no manuscript, canon,
Faraday, or reader-chrome impact**. Boil-the-lake call: do the enabling refactor (stable element
identity + split RNG streams) properly, because bolting recycle onto index-addressed state is the
exact thing the code map flags as fragile. Blast radius is 3 files (`glitch.ts`, `glitch-layer.tsx`,
`globals.css`) plus the dev gallery — well under a day of CC effort, so it clears the auto-expand bar.

### Design — UX (single-model)

- The layer stays **ambient and never demands interaction**: root `pointer-events:none` +
  `aria-hidden` unchanged (`glitch-layer.tsx:340,767`); objects opt in; no tab stops; cursor
  affordances only. All of feature 1 is reward-for-poking, not a task.
- **Budget numbers** chosen so the gutter reads as "alive but uncluttered": ~4–6 stickers and ~6–10
  glyphs visible at once (down from 7 base cutouts that only grow, + up to 84 glyphs on a long
  chapter). Tapes stay at ~3.
- **Enter/exit must be quick and peripheral** (≈250–450 ms) so churn never pulls the eye off the
  line you're reading. Exits resolve *away* from the column; entrances resolve *in the gutter*.
- **Legibility law holds for every new motion**: never-cross-the-prose must survive drift, drag, *and*
  the new pinball physics (bounce wall = the live column box).
- **Reduced-motion**: churn degrades to instant swap (no enter/exit animation), physics is disabled
  (click falls back to a static nudge or nothing), but the **budget still applies** — fewer elements
  is strictly better for reduced-motion users. Faraday still strips everything.

### Eng — architecture (single-model; this is the load-bearing section)

The code map surfaced six constraints; the plan addresses each head-on.

**Enabling refactor (prerequisite for both features):**

- **E1 — Stable element identity.** Add a monotonic `id` (a plain counter in a ref — deterministic,
  *not* `Math.random`, so seed purity is intact) to every glyph / cutout / tape. Address pointer
  targets **by id** (`data-gl-cutout={id}`, looked up in the array by id) and key React children **by
  id**, replacing the current index scheme (`key={i}`, `data-gl-cutout={i}` at ~787/794/797). Without
  this, splicing an element out on scroll renumbers every sibling → wrong element reacts, and every
  child remounts (losing animation + dragged `home`).
- **E2 — Split RNG streams.** Click reactions currently advance the same `rngRef` that rolls elements
  (`glitch-layer.tsx:337–401`, `glitch.ts` rolls). If the lifecycle also rolls new elements off that
  stream, the seeded sequence diverges unpredictably as the reader scrolls/clicks in different
  orders. Fix: a **second seeded stream** for lifecycle spawns, seeded deterministically from the same
  `rollSeed()` via a fixed offset. Determinism preserved; the two concerns stop interfering.

**Feature 1 — varied reactions:**

- Add `react?: ReactionKind` to `CutoutSpec`, assigned in `rollCutout()` **only when `!sem`**
  (semantic stickers keep the current restrained table, including the `kind===0 && !sem` elf-wink
  guard at ~384–389). Re-rolled whenever a sticker is (re)spawned by the lifecycle.
- Reaction vocabulary (data-driven table so new ones are one-line additions, matching the file's
  "named single constants" idiom):
  1. **dodge** — on pointer-down it darts to a new gutter spot (the click "misses"); clamped to never
     enter the column.
  2. **squish** — compresses under the cursor then rebounds (CSS scale on a transform-origin at the
     click point).
  3. **carry** — the current drag behaviour (press + move), with the existing `clampHome` wall.
  4. **pinball** — click launches it with seeded velocity; a shared rAF integrator moves it with
     friction, bouncing off the **column wall** (reuse `columnBox()` at ~221–230) and viewport edges;
     comes to rest in the gutter. The only genuinely new physics code.
  5. **spin-off** — fast rotation + fling to a new resting spot.
  6. **shatter-respawn** — breaks up (quick glitch-out) and a fresh design pastes in (reuses the
     peel→respawn path at ~361–373, shortened).
  7. **inflate-pop** — scales up then pops out; refilled by the lifecycle.
  8. **magnet-wobble** — jitters in place toward the cursor then settles (no translation).
  Plus the honest **nothing** (a dead sticker is part of the joke) stays in the mix.
- **Physics invariants:** launch params seeded (purity intact); integrator deterministic; the column
  wall and viewport edges are hard limits so the never-cross-the-prose guarantee is unconditional;
  disabled under reduced-motion (falls back to a non-physics reaction); runs only while the in-flight
  set is non-empty (no idle rAF).

**Feature 2 — scroll-driven lifecycle:**

- **Element anchoring differs, so churn differs by family** (design nuance worth stating up front):
  - **Glyphs** are document-anchored inside the scroll-tracked `.gl-flow` track
    (`glitch-layer.tsx:579–604`). For these, true **viewport-band cull** is natural: cull glyphs whose
    document position is well outside a band around the viewport; spawn fresh glyphs within the band
    ahead as you scroll.
  - **Stickers and tapes** are viewport-fixed (they drift in the gutter and stay in view). They don't
    literally scroll off, so their churn is driven by **accumulated scroll distance**: as you scroll,
    the oldest/most-scrolled element exits and a fresh one enters, holding the population at budget.
    Same felt behaviour ("exit on scroll, others appear"), correct mechanism for a fixed element.
- Hook into the **existing** scroll rAF (`glitch-layer.tsx:586–604`) — no new scroll listener; the
  cull/refill runs on the same throttled frame.
- **Budget** enforced per family (constants): stickers ~4–6, glyphs ~6–10, tapes ~3. `makeScatter`
  seeds the *initial* budgeted population; the lifecycle maintains it thereafter.
- **Preserve user intent:** a sticker the reader has **dragged** (`home` set) or the **Watcher**
  singleton (`watcher:true`, ~309–314) are **exempt from auto-retire** — dragged positions and the
  mascot persist. Semantic stickers churn too (so in-zone motifs refresh with the prose) but keep
  restrained reactions.
- **CSS:** add paired enter/exit keyframe families (`glin-*` / `glout-*`: fade, slide-left/right,
  glitch) and the feature-1 reaction classes (squish, pinball rest, spin, pop, dodge). Everything
  lives in the existing INTERFERENCE block; the ~900px hide, reduced-motion kill, and Faraday gate
  are untouched.

**Invariants preserved (verbatim from the house list):** seed purity (`Math.random` only in
`rollSeed`, `glitch.ts:46–48`; the id counter is deterministic); never-cross-the-prose for drift +
drag + physics; Faraday strips all (`html[data-mode]`); <900px hides scatter; reduced-motion keeps
still dressing + kills motion (and glyph scroll-tracking deliberately stays); root
`pointer-events:none` + opt-in objects + `aria-hidden`; manuscript never mutated.

### DX — maintainability + testing (single-model)

- **Reaction table is data, not a switch ladder** — `{ kind, weight, run }` entries, so adding a 9th
  personality later is a one-liner. Tuning knobs (budget per family, viewport-band size, reaction
  weights, physics friction/launch range, enter/exit durations) are **single named constants** at the
  top of the module, matching the current style.
- **Dev gallery** (`/dev/glitch-gallery`, dev-only) gains a small "interaction sandbox" row: one
  random sticker per reaction kind so each can be poked in isolation. Optional but cheap.
- **No JS test suite exists** (honest residual risk). Ship with a manual QA matrix:
  each reaction fires; drag + pinball both respect the prose wall at a narrow (~900–1000px) viewport
  and after a previous drag; budget holds while scrolling a long chapter (population doesn't grow);
  enter/exit read as peripheral; reduced-motion disables physics + animation but keeps the budget;
  Faraday strips everything; <900px shows no scatter; seeded determinism (same seed → same layout).

## 3. Work breakdown (for `/implement`)

1. **E1 stable ids + E2 split RNG** — the enabling refactor. (`glitch.ts`, `glitch-layer.tsx`)
2. **Lifecycle engine** — budgeted cull/refill on the existing scroll rAF; glyph band-cull +
   sticker/tape scroll-distance turnover; enter/exit animation wiring. (`glitch-layer.tsx`, `globals.css`)
3. **Reaction vocabulary** — `react` field + data-driven table for `!sem` stickers; keep semantic
   table as-is. (`glitch.ts`, `glitch-layer.tsx`)
4. **Pinball physics** — shared deterministic rAF integrator with column + edge bounce; reduced-motion
   fallback. (`glitch-layer.tsx`, `globals.css`)
5. **CSS** — enter/exit + reaction keyframes/classes in the INTERFERENCE block. (`globals.css`)
6. **Dev gallery** interaction sandbox (optional). (`app/dev/glitch-gallery/page.tsx`)
7. **Docs** — `web/README.md` wiring row + `design/website-plan.md` phase-4 record.

**Branch** at step 1 per house rule (one branch per session, before the first edit). Local review of
the diff in VS Code before any PR.

## 4. Risks / open flags

- **Single-model plan** — `codex` absent, so no cross-model check on the architecture. The stable-id +
  split-RNG refactor is the part most worth a second pair of eyes before merge; `/review` on the PR
  covers that.
- **Physics tuning is taste-heavy** — launch speed, friction, and bounce elasticity need feel-tuning;
  they're isolated constants so iteration is cheap.
- **"Dodge" needs pointer-approach handling**, slightly more than a click handler (it reacts on
  pointer-down before the click resolves). Contained, but the one reaction that touches the gesture
  pipeline rather than just the reaction table.
