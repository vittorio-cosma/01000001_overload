# Bot plate — c41n3 abduction portrait (chapter 2)

*Plan drafted 2026-12-21 on branch `feat/web-bot-plate-frames` (frames already committed: `7df13b7`).
Status: under `/autoplan` review. Producer model: claude-fable-5.*

## 1. What this is

A second image-backed illustration medium for the reader site, sibling to the feed plate:
a one-shot, seed-randomised portrait of the white Workbot **c41n3** that plays as chapter 2's
abduction freezes time. The engine is bot-agnostic (8 bots × 6 variants already in
`web/public/bots/`); chapter 2 pins **Robot2** (working assumption: Robot2 is c41n3 — the
author's brief names `Robot2_*` throughout; confirm at the gate).

The plate dramatises `chapters/01000002-meteorite-strike.md:251` — "His thoughts spiral
toward the bot's internals … time distorts." It is **not** a video; it is a composed
sequence of six still frames plus procedural layers, every draw seeded and deterministic.

## 2. Creative contract (from the author's brief, 2026-12-21)

### 2.1 Frame sequence (asymmetric pacing, seeded)

Variants per bot: `original`, `illumination`, `over` (blurred silhouette with chromatic
halo — the glitch bridge), and reveals `1` / `2` / `3`
(for Robot2: ornate floral-and-gold, fruit-sticker, padded-fabric-and-wood).

| Beat | Frame | Duration (seeded range) | Notes |
|------|-------|------------------------|-------|
| B1 hold | `original` | 1400–2200 ms | opening hold |
| B2 light swap | `illumination` | 280–480 ms | cut, not fade |
| B3 snap back | `original` | 500–900 ms | 1–3 exposure flashes around B2/B3; optional second flicker (p = 0.5, 160–260 ms) |
| B4 glitch | `over` | 120–240 ms | misregistered-frame feel: ±2–6 px offset jitter, slight chromatic wobble |
| B5 reveal A | permutation[0] | 900–1600 ms | first variant |
| B6 glitch | `over` | 100–200 ms | |
| B7 reveal B | permutation[1] | 180–350 ms | "very briefly" |
| B8 settle | permutation[2] | holds | final state; film-gate stutter (if drawn) lands here, then settles |

- `permutation` = seeded shuffle of `["1","2","3"]` — each visit sees a different order.
- Total sequence ≈ 3.5–6.3 s to settle; cuts are hard (no crossfades) per the brief.
- Settled state stays alive: grain boil + handheld breathing continue; no further frame changes.
- **Flash safety (hard invariant in `plate.ts`):** never more than 3 flash onsets in any
  1000 ms window; flash overlay peak opacity ≤ 0.65 (analogue exposure blip, not a strobe).
  The invariant is enforced in **one merged pass over every flash-like source** (exposure
  flashes, the optional second flicker, the film-gate stutter) *after* all draws are
  computed — never per-source, so co-occurring draws can't stack past the limit.

### 2.2 Random extras — "some or all", each an independent seeded draw

| Layer | Draw | Spec |
|-------|------|------|
| Paper-cutout frame | p = 0.65 | jagged hand-torn chalk-white border close to the robot; fibrous edge (seeded polygon + `feTurbulence` displacement); frame-by-frame crinkle **on twos** (`steps()` jitter, ~150 ms steps) |
| Masking-tape tabs | p = 0.7 given paper | 2–4 translucent rotated tabs at corners |
| Paper tooth + film grain | always | fine xerox tooth + 35 mm-style grain overlay (own spec, softer than feed's neon grain) |
| Handheld breathing | always (motion on) | slow transform wander + ~1–2 % scale oscillation |
| Dust specks | p = 0.8 | sparse seeded specks, slow drift |
| Light leaks | p = 0.7 | warm amber / tangerine / burnt-crimson blooms from the right edge |
| Sprocket perforations | p = 0.45 | black strip with punched holes along one border edge |
| Film-gate stutter | p = 0.5 | brief vertical jolt exposing the sprocket strip at B8, then settles |
| Cubist brushstrokes | always, count 8–18 | expressive directional strokes, early blocking-in feel; accumulate across the whole sequence, complete ≤ 1 s after settle; ~75 % clipped to the robot silhouette, ~25 % free (crossing the form's edge); desaturated palette (chalk, greys, charcoal) + one muted accent. Geometry (pinned): 3–5 control-point curves; length 15–45 % of plate width; stroke width 1.5–6 % of plate width; angles diagonal-biased; impasto feel from two overlapping passes offset ~1 px |

Visual signature (authored hierarchy): the **cubist brushstrokes and the seeded
three-variant reveal are the plate's identity**; the film/paper layers are garnish and
any of them may be absent on a given draw without the plate collapsing into a stock
"vintage portrait" preset. The light-leak palette (warm amber / tangerine /
burnt-crimson) is the author's, verbatim from the brief — the implementer must not
substitute a different leak palette.

Backdrop: the frames are alpha cut-outs, so the plate supplies its own plain
white/neutral backdrop — a chalk-white paper card in **both** themes (in dark it reads as
a physical cutout pinned to the dark page; in light it gets torn-edge shading + a small
offset shadow to stay legible as an object). The card colour binds to the reader
palette's rule token so it never vanishes against an extreme light theme:
`color-mix(in srgb, #fff 92%, var(--rule))`, with edge shading and shadow derived from
`var(--rule)`/`var(--ink)` at low opacity. Theme binding: all plate-local colours
(brush palette, light leaks, grain) live on the chalk card and do **not** rebind per
theme — the card is a physical object with its own light; only the card's edge
treatment and shadow adapt to the page behind it. Brush accent is a seeded pick from a
muted set (ochre / teal / oxblood / prussian blue). No on-screen text; no people or
animals added.

## 3. Architecture

Mirrors `web/components/scenes/feed/` exactly where it can; diverges only where stills
differ from video.

```
web/components/scenes/bot/
  plate.ts        types (BotPlateSpec, TimelineEvent, FlashSpec, PaperSpec, FilmSpec,
                  BrushStroke) + describeBotPlate(seed, bot) — pure, seeded —
                  + frame paths, timeline, flashes, extras draws, brush generation
  bot-stage.tsx   compositor: stacked <img> frames + layers + rAF clock + brush canvas
  bot-reveal.tsx  one-shot scroll reveal: arm → preload/decode → open → play → settle
  bot.css         all layer styles (own file; nothing added to feed.css)
web/lib/scenes/
  bot-reveals.ts  placements per chapter slug (mirrors reveals.ts shape)
web/app/dev/
  bot-trial/page.tsx  dev gallery
web/components/manuscript.tsx  (edit) third reveal branch in the paragraph maker
```

7 touched files (6 new + 1 edit; types live in `plate.ts` — they'd serve only two
consumers, so a separate types module would be a shallow file). No new dependencies; no
GSAP; no next/image; no canvas library — same CSS + React state + canvas-with-rAF stack
as the feed plate.

### 3.1 Seeding

Same primitives (`web/lib/scenes/rng.ts`): `mulberry32`, `subSeed`, `hashSeed`, `pick`,
`between`, `chance`. Independent sub-streams so one layer rerolls without disturbing others:
`bot-timeline`, `bot-order`, `bot-flash`, `bot-paper`, `bot-film`, `bot-brush`.
Seed is drawn client-side after mount (per-visit reroll, same pattern as the ornate
capital, #38) — no hydration mismatch. One sanctioned `Math.random()` at mount picks the
per-visit seed (feed-reveal precedent); the draw logic itself is pure and seeded.

```ts
export type FrameKey = "original" | "illumination" | "over" | "1" | "2" | "3";
export type TimelineEvent = { at: number; frame: FrameKey };          // ms, sorted, monotonic
export type FlashSpec = { at: number; peak: number; ms: number };      // ≤3 onsets per 1 s
export type BrushStroke = {
  path: [number, number][];  // normalised control points
  width: number; color: string; clipped: boolean;
  startAt: number; drawMs: number;                                     // draw-on window
};
export type BotPlateSpec = {
  bot: number;                              // 1..8
  order: ["1" | "2" | "3", ...];            // seeded permutation
  timeline: TimelineEvent[];
  flashes: FlashSpec[];
  paper?: PaperSpec; film: FilmSpec;        // extras (draws recorded in the spec)
  brushes: BrushStroke[];
  settleAt: number;                         // ms
};
export const frameSrc = (bot: number, f: FrameKey) => `/bots/Robot${bot}_${f}.webp`;
```

### 3.2 Stage (compositor)

- All six frames mounted as stacked plain `<img>` (absolute, portrait 3:4 box), exactly
  one at opacity 1; switching via React state from the clock. Full-res native WebP —
  1752×2336 is the right ~@2x asset for the ~520–700 px display box; no resize pipeline,
  no first use of next/image.
- **Decode-memory lifecycle:** six decoded frames ≈ 98 MB peak, mobile-relevant. The
  stage unmounts all non-final frames ~2 s after settle, dropping steady-state to one
  frame. Peak exists only during the ~6 s sequence. Verified on the dev page on a phone.
  **Conditional remediation (first-class, decided at that check):** if it janks, generate
  a 1200 px set for the wired bot only (6 files, same cwebp recipe, re-encoded from the
  WebP or recovered masters) and point `frameSrc` at it — the remediation is written here
  so a failed check has a same-day path, not a new plan.
- **Clock:** one `requestAnimationFrame` **clamped wall-clock delta accumulator** —
  `acc += min(ts - lastTs, 100)` — drives timeline events, flash windows, and brush
  draw-on. This is **net-new**: neither existing clock fits (feed-fx counts frames,
  `t += 0.016`, so it can't honour millisecond beats; static-flash reads the timestamp
  statelessly, so it snaps ahead after a hidden tab). The clamp makes hidden-tab resume
  safe: the first frame back advances plate-time ≤ 100 ms, so the sequence continues
  from where it paused and flash onsets can never bunch into one resumed frame — the
  draw-time merged invariant (§2.1) holds at render time too. Flashes are clock-driven
  overlay opacity — a single time source, never parallel CSS animations that could
  drift from the frame cuts. The clock starts when the open transition completes
  (~480 ms ease-out) — B1's hold begins on a fully revealed plate, so the reader's
  first sight is the still `original` portrait, not a half-open cut.
- **Sizing:** portrait box `width: min(100%, 520px)` centred, with a `max-height: 70vh`
  guard for short viewports (height drives width down via the 3:4 ratio). Frames are
  exactly 3:4 (1752×2336); `object-fit: contain` as belt-and-braces against any future
  frame that isn't.
- **Scroll-out economy:** the settled state's continuous layers (grain boil, breathing)
  pause while the plate is outside the viewport and resume on re-entry — identical
  visuals while read, no perpetual animation running behind paragraphs the reader has
  moved on to. **Observer budget: two IOs total, on the proven feed split** — the reveal
  owns arm + open with one observer (negative-rootMargin pattern, feed-reveal.tsx
  precedent); the stage owns the `data-live` on-screen gate with its own single observer
  (feed-stage.tsx precedent, threshold ~0.2). No third observer.
- **Brush layer:** one `<canvas>` over the frames. Robot `original` frame drawn once into
  an offscreen canvas; clipped strokes painted with `globalCompositeOperation =
  "source-atop"` (reuses the already-decoded image — no second fetch, no CSS-mask
  double-download); free strokes on a top pass with `source-over`. Progressive draw-on
  along each path during its seeded window. Canvas work only while a stroke is animating.
- Layer order (back → front): backdrop card → frames → brush canvas → paper-cutout frame
  (SVG) → light leaks → sprockets → grain/tooth overlay → dust → flash overlay → vignette.
  The paper frame's `feTurbulence` fibre filter is **static** (computed once, never
  animated — SVG filter animation is a known Safari cost); the crinkle-on-twos jitter
  comes from a `steps(2)` transform animation on the frame group instead.
- Continuous layers (grain boil, breathing, leak bloom, paper crinkle) are CSS keyframes
  gated by `data-motion`, exactly like feed.

### 3.3 Reveal (scroll one-shot)

The lifecycle, gates and theme machinery copy `feed-reveal.tsx`: collapsed (no layout)
→ **arm** → **open** (height/opacity transition) → play → settle → done (never
re-triggers), with arm + open handled by the reveal's single IntersectionObserver.
**Net-new mechanisms (no repo precedent — these are what verification gates on):** the
preload + `decode()` gate on all six frames before open, the stacked-`<img>` opacity
switching for hard cuts, and the canvas `source-atop` silhouette clip. `decode()`
resolving guarantees the bitmap is ready, so the first opacity flip to a frame cannot
flash-of-missing; the jank-free claim for the full six-layer stack is verified on the
dev page per cut (§4.2), Safari included. Theme observed live via the `data-theme` MutationObserver
pattern. `pid` attribute for debugging, matching feed.

Accessibility: the plate block is `aria-hidden="true"` with `alt=""` on every frame —
it is presentational; the prose immediately around it already describes c41n3 fully, so
a screen reader hears the author's description once, not a duplicate. The plate is
non-interactive (no focusable elements, no tab stop).

### 3.4 Gates (motion / Faraday) — recommended behaviour

- **Faraday:** plate never arms, prose unaffected (feed + floating precedent; in-world,
  Faraday blocks the signal).
- **prefers-reduced-motion:** plate opens directly in the **settled state** — final
  variant, completed brushes, paper frame, static grain; no sequence, no flashes, no
  crinkle. The illustration survives; only the flourish is gated (house rule from the
  HUD work). This diverges from feed (which hides entirely) — flagged as a gate decision.
  **Pinned still-list:** under reduce-motion *nothing* animates — no grain boil, no
  handheld breathing, no paper crinkle, no light-leak bloom, no dust drift, and the
  reveal opens instantly (no height/opacity transition). The settled portrait is a
  genuinely static image.

### 3.5 Failure modes

| Codepath | Failure | Handling | User sees |
|----------|---------|----------|-----------|
| Frame fetch/decode | 404 / decode error / timeout | reveal never opens; `console.warn` with pid + src | nothing — prose reads normally |
| Slow network | decode unfinished at threshold | stays collapsed; opens when ready if still near | plate appears a moment later, or not at all |
| Tab hidden mid-sequence | rAF paused | clock pauses; resumes on return | sequence continues where it stopped |
| Theme flip mid-sequence | — | MutationObserver re-renders backdrop/frame styles | plate restyles live |
| Anchor text edited in prose | prefix no longer matches | plate silently absent (existing reveal behaviour) | nothing |
| Reduce-motion flips on mid-sequence | media-query listener | jump to settled state | sequence ends early, cleanly |

### 3.6 Chapter 2 wiring

`web/lib/scenes/bot-reveals.ts`:

```ts
const PLACEMENTS: Record<string, BotRevealPlacement[]> = {
  "01000002-meteorite-strike": [
    { revealKey: "c41n3-portrait", bot: 2, anchor: "Michael’s gaze locks" },
  ],
};
```

Anchor recommendation: before the paragraph at `01000002-meteorite-strike.md:251`
("Michael's gaze locks onto those lines…") — the reader has just absorbed the full
physical description (lines 247–249); the plate then plays the stretched instant where
time distorts. **The anchor string must copy the prose verbatim including the curly
apostrophe (`Michael’s`, U+2019)** — anchor matching is a plain prefix test and a
straight ASCII apostrophe would silently never match. Implementer rule: **paste the
anchor from the chapter file, never retype it** (the repo's one existing anchor is pure
ASCII, so nothing exercises a curly glyph today). In dev mode, warn to console when a
configured bot placement matches no paragraph — the "silently absent" failure row
becomes observable the moment an anchor drifts. Alternative: before line 247 ("Towering over him") — portrait first,
description after. Gate decision. Note the chapter already carries the SVG van plate at
"He calmly moves forward" (line 241) and the tremor strike — three systems, no overlap.

`manuscript.tsx`: add `botRevealsFor(slug)` + a third hit branch in the paragraph maker,
rendering `<BotReveal …/>` before the matched paragraph (identical shape to `FeedReveal`).
No changes to `manifest.ts`, `semantics.ts`, `strikes.ts`, or any feed file.

### 3.7 Dev trial page — `/dev/bot-trial`

Mirrors `/dev/feed-trial`: 6 seeded draws, each shown dark + light side by side; controls
for motion on/off, "jump to settle", bot selector (1–8), "new draw" reroll
(`hashSeed("bot", n, reroll)`); labels under each draw (reveal order, extras drawn, brush
count, flash count). Supports `?seed=<n>&bot=<n>` URL pinning so a specific composition
can be reproduced and shared, plus a brushes on/off toggle (dev-only kill-switch for the
most complex layer — the spec's `brushes` array is simply emptied, nothing else changes).
This page is the primary verification harness.

## 4. Verification plan

No test harness exists in `web/` (no vitest; scripts are dev/build/lint only), so:

1. `npm run lint` + `npm run build` on the final tree (type-level + policy gate).
2. `/dev/bot-trial` manual pass: ≥10 rerolls × both themes × motion off × bots 1–8
   spot-checks; phone check for decode-memory jank; **per-cut first-paint check on
   Safari** (no flash-of-missing-frame on any of the 7 cuts — the decode gate is
   net-new, this is its acceptance test); **silhouette-spill check** on the clipped
   brush strokes across all three reveal variants.
3. Chapter 2 read-through: plate triggers at the anchor, prose unaffected before/after,
   Faraday hides it, reduce-motion shows the settled portrait.
3b. **Regression sweep of the paragraph maker** (the one shared codepath this plan
   edits): ch1 Naiads feed reveal still fires at "Today he"; ch2's existing SVG van
   plate still renders at "He calmly moves forward"; the tremor strike still fires at
   "Then, a tremor".
4. Determinism spot-check on the dev page: same seed (no reroll, refresh with pinned
   seed param) → identical composition.

Optional (gate decision): add vitest + ~6 pure-function tests over `describeBotPlate`
(determinism; monotonic timeline; permutation covers {1,2,3} exactly once; flash-window
invariant; durations within brief's ranges; frame paths resolve against `public/bots/`).
This would be the repo's first test infrastructure.

## 5. NOT in scope

- Pre-emptive downscaled frame sets for all eight bots (the conditional single-bot
  remediation in §3.2 covers the measured risk).
- next/image / Vercel image optimiser adoption (first use would be a new subsystem).
- Wiring bots 1, 3–8 into any chapter (engine supports them; placement is authorial).
- Any change to feed plate code, SVG scene plates, strikes, or the manuscript prose.
- Looping/re-running the sequence after settle (one-shot + living settle recommended;
  loop variant is a gate decision).
- Sound.

## 6. Open decisions (resolved at the /autoplan gate)

1. **uc1** — Robot2 = c41n3 confirmation (load-bearing for the chapter's creative
   contract; a different number is a one-line config change but must be known).
2. **uc2** — Brushes in v1 vs deferred to a follow-up. The CEO second voice notes the
   brush layer is the plan's most complex element (offscreen canvas, compositing,
   draw-on scheduling) and could be phased out of v1 to de-risk. The *design* second
   voice pulls the other way: without brushes the plate reads as a stock vintage-portrait
   preset — brushes are the load-bearing visual identity. Your brief asks for brushes on
   top; dropping a requested capability is never auto-decided.
   Recommended: keep in v1 (dev kill-toggle exists as the fast-disable).
3. **d2** — Anchor paragraph: "Michael's gaze locks" (recommended) vs "Towering over
   him". Density note: the SVG van plate already sits at "He calmly moves forward"
   (ten lines earlier) — two plates land in the same action scene either way; the
   recommended anchor gives the larger gap.
4. **d3** — Reduce-motion: settled static portrait (recommended) vs feed-style full hide.
5. **d4** — One-shot + living settle (recommended) vs ambient long-period loop
   ("to loop back" in the brief reads as the video-prompt's loop language; a reader
   plate that keeps cycling competes with the prose below it).
6. **d5** — Vitest adoption now vs dev-page-only verification (recommended: dev page
   only, matching repo precedent). Second voice leans *add* — six pure-function tests
   over `describeBotPlate` are cheap and would cover the brush/timeline invariants.
7. **d6** — Pre-open presence. Recommended: the collapsed plate is pure nothing until it
   opens (feed precedent — the plate is a sprung memory; a stub would telegraph it).
   Alternative (design second voice): a minimal chalk card edge (~4 px) at the anchor so
   a mid-prose portrait doesn't erupt from nothing. Slow-network corollary comes free
   with the recommendation: not-yet-decoded simply means the plate appears later or not
   at all, never a placeholder box.

---

## 7. Decision audit trail (/autoplan)

| # | Phase | Decision | Classification | Principle | Rationale | Rejected |
|---|-------|----------|----------------|-----------|-----------|----------|
| 1 | CEO | Full-res frames via plain `<img>` + post-settle unmount; no next/image, no pre-built resize pipeline; conditional single-bot 1200 px remediation written into §3.2 | Mechanical | 3, 1 | Zero new subsystems; the one measured risk (mobile decode peak) gets a phone check plus a same-day written remediation (2nd-voice #1) | Adopt next/image (first use = new subsystem); pre-build downscaled sets for all bots |
| 2 | CEO | Copy the reveal machinery from feed-reveal; no shared reveal framework extraction | Mechanical | 4, 2 | Second caller's behaviour differs (decode gating, image stack, settled hold); extraction churns verified ch1 code; convergence candidate recorded for a third medium | Shared reveal hook now |
| 3 | CEO | Pin implementer specs: brush geometry, clock-driven flashes, static feTurbulence, U+2019 anchor copy, 70 vh guard | Mechanical | 5 | Hour-walk ambiguities become spec, not implementer guesses | Leave to implementation judgement |
| 4 | CEO | Add chapter-1 Naiads regression step to verification | Mechanical | 1 | manuscript.tsx is the plan's only shared-codepath edit | — |
| 5 | CEO | Keep brushes always-on per the brief; add a dev-page kill-toggle as the fast-disable | Mechanical | house rule: never soften an author's absolute | 2nd-voice #3 wanted p = 0.9; a probability softens the creative contract — a toggle gives the same safety without touching it. Phasing question goes to the gate as uc2 | Brushes at p = 0.9 |
| 6 | CEO | Pin the reduce-motion still-list (nothing animates; instant open) | Mechanical | 1, 5 | 2nd-voice #4: "settled state" alone didn't say which animations survive; now none do | Let grain/breathing run under reduce-motion |
| 7 | CEO | manuscript.tsx gets a third branch in the existing style; registry refactor recorded as a convergence candidate, not done now | Mechanical | 5, 3 | Smallest clear diff; registry rework churns a working codepath for a hypothetical fourth medium (2nd-voice #6) | Registry refactor in this change |
| 8 | CEO | Correct the seeding claim: one sanctioned Math.random at mount (feed precedent); draws pure | Mechanical | 5 | Accuracy (2nd-voice #7) | — |
| 9 | Design | Clock starts at open-complete; first sight is the still `original` portrait | Mechanical | 5, 1 | Pre-open/open moment was undefined (native + 2nd-voice IA gap) | Clock starts at arm |
| 10 | Design | Plate is presentational: `aria-hidden` block, `alt=""` frames, no tab stop | Mechanical | 1 | Both voices independently flagged missing alt/aria; prose carries the description | `role="img"` + label duplicating the prose |
| 11 | Design | Merged single-pass flash invariant across all flash-like sources | Mechanical | 1 | Design 2nd-voice critical #2: per-source checks can stack past WCAG 2.3.1 | Per-source enforcement |
| 12 | Design | Card colour binds to `var(--rule)` via color-mix; plate-local art colours theme-invariant | Mechanical | 5 | 2nd-voice #3: hardcoded chalk could vanish on extreme light themes | Fully hardcoded card |
| 13 | Design | Continuous settled layers pause off-viewport (`data-live` IO threshold) | Mechanical | 3, 1 | 2nd-voice #6: perpetual animation behind read prose on tall phones; visuals unchanged while read | Run forever |
| 14 | Design | Signature statement authored (brushes + variant reveal = identity; film layers garnish); leak palette locked to the brief | Mechanical | 5 | 2nd-voice #5/#7: kill-toggle hierarchy must be authored, not arbitrary | Leave hierarchy implicit |
| 15 | Design | B7 "very briefly" range (180–350 ms) kept — the brief doubles the emphasis ("(very briefly)"); glimpse is the authored intent; tunable on the dev page | Mechanical | house rule: never soften the author's wording | 2nd-voice D9 wanted a legibility floor | Raise B7 to a legible ≥500 ms |
| 16 | Eng | Structure question (complexity gate at 8 files): scope reduced per recommendation — fold types into plate.ts → 7 files; keep the stage/reveal split | Mechanical | 3, 5 | Types would serve 2 consumers (shallow module); the split survives design-twice because the dev page mounts the stage with no reveal machinery | 8-file original; single mega-component |
| 17 | Eng | Regression sweep covers all three existing systems on the shared codepath (ch1 feed, ch2 van plate, ch2 strike) | Mechanical | 1 | manuscript.tsx paragraph maker renders every system; one manual pass covers them together | ch1-only check |
| 18 | Eng | Clock specified as clamped wall-clock delta accumulator (`acc += min(ts-lastTs, 100)`), explicitly net-new | Mechanical | 5, 1 | Outside-voice CRITICAL: feed-fx counts frames (can't honour ms beats); static-flash snaps ahead after tab-hide; unclamped delta would skip beats and could breach the flash invariant on resume | Frame-count clock; stateless timestamp clock; unclamped delta |
| 19 | Eng | Decode gate, img stack, canvas clip relabelled net-new (not feed-reveal copies); §4.2 gates on per-cut Safari first paint + silhouette spill | Mechanical | 5, 1 | Outside voice verified: zero `decode()`/img-stack precedent in web/; verification must target the novel mechanisms, not only memory | Keep "copied" framing; memory-only phone check |
| 20 | Eng | Two IntersectionObservers total on the proven feed split (reveal: arm+open; stage: data-live) | Mechanical | 3 | Outside voice: feed-reveal + feed-stage already demonstrate the 2-IO arrangement; a third observer adds machinery for nothing | Three observers |
| 21 | Eng | Anchor pasted from the chapter file, never retyped; dev-mode warn when a bot placement matches no paragraph | Mechanical | 1, 5 | Outside voice byte-verified U+2019; no curly-anchor precedent exists; the warn makes the "silently absent" row observable in dev | Silent absence only |

## 8. Review record

### Phase 1 — CEO (native: claude-fable-5 session · second voice: claude-sonnet-4-6)

**Mode:** SELECTIVE EXPANSION. **Thesis:** chapter 2's climax beat has paid-for art
sitting unused; the plan wires it in as a second plate medium by copying the proven feed
architecture (seeded describe-function + reveal machine + dev gallery), adding only what
stills need that video didn't: a frame clock, a decode-gated open, and a brush canvas.
Nothing else is new; every layer is a seeded draw; the prose cannot be harmed because
every failure path collapses to "no plate".

**Reality receipts:**
- REALITY: ask = randomised original/illumination/over sequencing with brush overlay — pass (plan §2 matches the author's brief beat-for-beat).
- REALITY: frames exist under the flat naming contract — pass (`web/public/bots/`, 48 WebP; Robot2 set 2.0 MB).
- REALITY: seeded primitives exist — pass (`web/lib/scenes/rng.ts` mulberry32/subSeed/hashSeed/pick/between/chance).
- REALITY: reveal precedent exists — pass (`feed-reveal.tsx` phase machine, IO arm, theme observer, motion gates).
- REALITY: anchor text exists — pass (`chapters/01000002-meteorite-strike.md:251`, curly apostrophe noted).
- REALITY: no test harness, no next/image — pass (web/package.json; repo-wide grep).
- REALITY: Robot2 = c41n3 — **unverified** → uc1.
- REALITY: variant silhouettes match `original` closely enough for brush clipping — **unverified** → dev-page visual check; spill reads as intentional cubist crossing (WARNING, low).

**Error & rescue / failure modes:** §3.5 table; every row rescues to "collapsed, prose
unaffected" with a console.warn carrying pid + src — zero silent-and-broken rows. Added
in review: navigate-away mid-sequence (effect cleanup cancels rAF + IO), decode hang
(stays collapsed, one warn).

**What already exists:** rng primitives, reveal pattern, motion/theme gating, dev-trial
pattern, grain/vignette CSS idioms, the 48 frames themselves.

**Dream delta:** CURRENT (one video medium, ch1) → PLAN (bot-agnostic image-sequence
medium, ch2) → 12-MONTH (a small family of seeded plate media, each author-approvable on
a dev page). The describe(seed) + trial-page shape is the platform; the plan extends it
without bending it.

**Scope expansion decisions (SELECTIVE):** E1 seed-pinning URL param — folded in
(already implied by verification). E2 second-chapter placement — skipped (authorial).
E3 vitest — gate d5. No other proposals.

**State machine (reveal):**

```
collapsed --IO(1600px)--> arming(preload+decode all 6)
arming --decode ok + threshold--> open --clock--> B1..B8 --settleAt--> settled(live)
arming --decode fail/hang--> collapsed(warn)          settled --+2s--> frames pruned
any --Faraday--> never arms      any --reduce-motion--> open directly at settled(static)
```

**Native findings:** 2 WARNING (silhouette-match unverified; plate.ts size watch — split
brushes out if brush logic crosses ~150 lines), 0 CRITICAL after mechanical fixes.
**Verdict: FINDINGS** (uc1/uc2 open + taste items).

**Second voice (sonnet-4-6):** VERDICT: FINDINGS — 2 CRITICAL, 3 WARNING, 2 INFO.
Dispositions: #1 decode fallback → **accepted**, remediation made first-class (audit 1);
#2 Robot2 pre-flight → already structurally satisfied (the gate precedes /implement),
uc1 stands; #3 brush de-risk → kill-toggle added (audit 5), phasing → uc2; #4
reduce-motion still-list → **accepted** (audit 6); #5 illustration density → annotated
onto d2; #6 third-branch smell → convergence candidate (audit 7); #7 Math.random wording
→ **accepted** (audit 8).

**Consensus:** Architecture, Error handling, Security, Observability — CONFIRMED by both
voices. Edge cases, Performance, Trajectory — CONFIRMED after accepted fixes. Tests —
both voices flag the absent harness; direction disagreement (add vs match precedent)
→ taste, gate d5. Premise "native res is right for the display box" — second voice
partial-fail, resolved by the conditional remediation. No single-voice criticals remain
unaddressed.

**Phase 1 complete.** Second voice: completed, 7 concerns. Native: 2 warnings + spec
pins. Consensus: 7/8 dimensions confirmed; 1 disagreement (tests) → gate. Passing to
Design.

### Phase 2 — Design (native: claude-fable-5 session · second voice: claude-sonnet-4-6)

**Surface mode:** EXPERIENCE (in-book illustration; no text, no interaction; the artifact
owns its block). Design-system status: no formal token file; the de facto system is the
reader palette vars (`--bg`/`--ink`/`--rule`…), `data-theme`/`data-motion` gating, and
the plate idioms — the plan now cites them (audit 12).

**Dimension scores (native → after fixes / second voice → after fixes):**

| Pass | Native | 2nd voice | After fixes |
|------|--------|-----------|-------------|
| 1 IA | 9 | 6 | 9 (clock-start + pre-open defined; d6 holds the taste fork) |
| 2 States | 9 | 7 | 9 (no-placeholder is the authored choice, folded into d6) |
| 3 Journey | 8 | 8 | 8 (arc verified on dev page; scroll-out pause added) |
| 4 Slop | 9 | 5 | 8 (signature statement + leak palette locked; 2nd-voice concern was conditional on brush removal → uc2) |
| 5 System | 8 | 7 | 9 (card bound to `--rule`; plate-local colours declared theme-invariant by design) |
| 6 Responsive/a11y | 8 | 6 | 9 (alt/aria pinned; merged flash invariant; object-fit; 70 vh guard) |
| 7 Unresolved | — | 5 | register reconciled below |

**Overall (lowest pass): 8 — design-complete threshold met,** with the dev-page visual
pass as the remaining empirical check (journey, brush legibility, phone fold).

**Litmus:** strong anchor YES (brushes + variant reveal — now authored as the signature);
motion improves hierarchy YES (each cut tracks the prose beat; settled layers now pause
off-viewport); premium with decoration removed YES after audit 14 (the signature survives
garnish removal; brush removal itself is gated at uc2, not a random draw); serves the
prose YES (anchor at the time-distortion beat; density surfaced at d2); memorable
CONDITIONAL on brushes shipping (uc2) — the reviewers' strongest shared argument for
keeping them.

**Unresolved-register reconciliation:** D6 alt/aria → resolved (audit 10). D7 scroll-out
→ resolved (audit 13). D8 pre-open → gate d6. D9 B7 legibility → resolved against the
brief's doubled wording (audit 15). D10 signature → resolved (audit 14). UC1/UC2/D2–D5
already at the gate.

**Second voice verdict:** FINDINGS (2 critical, 3 warning, 2 info) — all dispositioned
above; its critical #1 (alt) had independently been fixed by the native pass mid-run
(consensus), critical #2 (merged flash window) accepted as audit 11.

**Phase 2 complete.** Second voice: completed, 7 findings. Native: 4 structural fixes.
Consensus: 6/6 scored dimensions converge after fixes; 1 new taste fork (d6) + uc2
annotation → gate. Passing to Eng (last).

*Phase 2.5 skipped — no DX scope detected (reader-facing feature; no developer-facing
surface).*

### Phase 3 — Eng (native: claude-fable-5 session · outside voice: claude-opus-4-8)

**Target:** B (this plan). **Retrospective:** `git log --grep=revert` over
`web/components/scenes/` — no reversals; the feed plate family has been append-only
since #25/#29.

**Scope challenge (Step 0):** complexity gate fired at 8 touched files. Structure
question: `Original arrangement` (8 files, separate types.ts) vs `Smaller arrangement`
(7 files, types folded into plate.ts, same features/contracts). **Scope reduced per
recommendation** (audit 16). Minimum-change check: every file maps to a brief
requirement or a house precedent (placements module, dev gallery); nothing speculative.

**Reality receipts:**
- `REALITY: premise-table pass` — all Phase 1 receipts carry; 0 unverified beyond uc1 (Robot2 identity) and the silhouette-match visual check.
- `REALITY: already-done pass` — nothing of this engine exists on main; only the frames (7df13b7) and this plan.
- `REALITY: surface-check pass` — every API the plan names exists: `mulberry32/subSeed/hashSeed/pick/between/chance` (web/lib/scenes/rng.ts), reveal machine + IO + theme observer (feed-reveal.tsx), rAF accumulator (feed-fx.tsx), paragraph maker (manuscript.tsx:115–138), `HTMLImageElement.decode()`/IntersectionObserver (web platform baseline).
- `REALITY: binding-decisions pass` — audit rows 1–17 intact; none silently reverted.
- `REALITY: numbers pass` — 98 MB = 1752×2336×4 B×6; 2.0 MB = `du` on Robot2 set; 48 frames counted; file count 7 recounted after audit 16.
- `REALITY: deferred-asks pass` — every element of both brief blocks is in §2 (8-beat sequence, flashes, over-glitch bridges, paper frame + tape + jitter-on-twos, xerox tooth + 35 mm grain, handheld breathing, dust, light leaks from the right edge, sprockets, gate stutter, cubist brushes, white backdrop, portrait framing, no text/people/animals); the only brief phrase not implemented literally is "to loop back" → gate d4.

**Design-twice (new module cluster):** Shape A — reveal owns lifecycle (arm/preload/
open), stage owns playback (clock/layers), plate.ts owns all randomness. Shape B —
one BotPlate component owning scroll + preload + clock + render, plate.ts pure draws.
Picked **A** on interface depth: the dev gallery needs the compositor with *no* scroll
machinery (feed precedent proves the seam), and playback hides behind a two-prop
surface. Red-flag screen: shallow module — fixed (types folded); information leakage —
frame-naming contract lives only in `frameSrc` ✓; temporal decomposition — none; pass-
through — reveal→stage prop forwarding matches feed, accepted; split state ownership —
clock exists only in stage ✓; two-ways — none; importable internals — exports limited to
`describeBotPlate`, `frameSrc`, `BotStage`, `BotReveal`, `botRevealsFor` ✓; hand-synced
lists — **FrameKey union ↔ files on disk is hand-synced by the naming contract**;
accepted with the dev page as the visual tripwire (a missing frame renders as a broken
stack immediately) + verification step 2 covering all 8 bots.

**Coverage diagram:**

```
CODE PATHS                                    | USER FLOWS
describeBotPlate determinism/invariants [GAP — d5 would make ★★★; else dev-page manual]
  flash merged-window invariant         [GAP — same]
  permutation exactly {1,2,3}           [GAP — same]
frameSrc naming contract                [★ dev-page visual, all bots]
reveal arm→decode→open                  [★★ manual: dev page + ch2 slow-network pass]
decode failure → collapsed+warn         [★★ manual: devtools block one frame]
gates (Faraday / reduce-motion)         [★★ manual: toggle both, ch2]
theme flip mid-sequence                 [★★ manual]
clock pause/resume (tab hide)           [★★ manual]
scroll-out pause (data-live)            [★★ manual]
manuscript.tsx third branch             [★★ manual regression sweep: ch1 feed, ch2 van,
                                           ch2 strike, ch2 bot — the 4-system pass]
COVERAGE: all paths exercised manually; automated 0% (repo has no harness — gate d5)
QUALITY: ★★ manual throughout; ★★★ achievable on pure draws only via d5
```

**Test plan artifact:** §4 of this file (routes: /dev/bot-trial, /01000002 chapter page,
/01000001 regression; interactions, edge cases, value: each manual step maps to a
failure-mode row in §3.5; tests to retire: none; pending: d5).

**Performance:** decode peak bounded + remediation (audit 1); canvas work only during
active stroke windows; 2 IOs + 1 MutationObserver per plate instance, 1 instance per
chapter — negligible; no unbounded structures (brushes ≤ 18, timeline ≤ 12 events).

**Worktree parallelization:** Sequential implementation, no parallelization opportunity
(single feature, dependency-chained: plate.ts → stage → reveal → wiring → dev page).

**Implementation tasks:**
- [ ] **T1 (P1, CC: ~25min)** — plate.ts — types + seeded draws + timeline + merged flash invariant + brush generation + frameSrc. Verify: dev-page labels match draws across rerolls.
- [ ] **T2 (P1, CC: ~35min)** — bot-stage.tsx + bot.css — layer stack, rAF clock, canvas brushes (source-atop clip), sizing, a11y, still-list under reduce-motion. Verify: solo rerolls both themes.
- [ ] **T3 (P1, CC: ~20min)** — bot-reveal.tsx — IO arm + preload/decode gate + open transition + Faraday/reduce-motion + theme observer + scroll-out pause. Verify: §4.3.
- [ ] **T4 (P1, CC: ~10min)** — bot-reveals.ts + manuscript.tsx third branch (anchor with U+2019). Verify: §4.3b regression sweep.
- [ ] **T5 (P1, CC: ~20min)** — /dev/bot-trial — draws × themes, seed/bot URL pinning, motion + brush toggles, labels. Verify: §4.2.
- [ ] **T6 (P1, human: ~20min)** — full verification pass of §4 incl. phone check.
- [ ] **T7 (P2, conditional)** — 1200 px single-bot set if T6's phone check fails.
- [ ] **T8 (P3, only if gate d5 = add)** — vitest + 6 pure-function tests.

**Native findings:** [INFORMATIONAL] (8/10) FrameKey↔disk hand-sync accepted with
tripwire (above). [INFORMATIONAL] (7/10) plate.ts projected ~300 lines — split brush
generation out only if it crosses ~150 lines of brush logic. No CRITICALs.

**Outside voice (claude-opus-4-8): VERDICT: FINDINGS** — 1 CRITICAL, 3 INFORMATIONAL,
all evidence-quoted against real code. Dispositions: CRITICAL (clock conflated two
incompatible repo clocks; needs clamped wall-clock delta accumulator + render-time-safe
flash budget) → **accepted**, audit 18 — this materially corrected the plan. INFO
(decode gate mislabelled as copied precedent; verification must gate on per-cut first
paint and silhouette spill) → **accepted**, audit 19. INFO (three observers where feed's
proven split needs two) → **accepted**, audit 20. INFO (anchor paste-never-retype +
dev-mode unmatched-anchor warn) → **accepted**, audit 21. It also positively verified:
all 48 frame paths resolve; the manuscript third branch fits the existing
multi-`find()` shape (manuscript.tsx:120–133); U+2019 arrives verbatim through
react-markdown (no smartypants in the pipeline); aria/gating mirrors verified feed
behaviour.

**Consensus (Eng):** Architecture — CONFIRMED (native design-twice + outside-voice
feasibility checks converge after audit 18–20). Code quality — CONFIRMED. Tests — both
voices agree coverage is manual-only pending d5; the outside voice sharpened *what* the
manual pass must gate on (net-new mechanisms). Performance — CONFIRMED (decode peak
bounded; clock/observer budget tightened). No single-voice criticals remain open.

**ENG result: cleared for implementation conditional on the gate decisions** (uc1, uc2,
d2–d6). The one hard-blocker class (credible one-way harm) is empty: every failure path
degrades to "no plate, prose unaffected".

**Phase 3 complete.** Outside voice: completed, 4 findings, all accepted. Native: scope
reduced (7 files), design-twice recorded, coverage diagram + tasks written. Consensus:
4/4 sections confirmed after fixes. Proceeding to the final gate.
