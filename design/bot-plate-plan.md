# Bot plate — c41n3 abduction portrait (chapter 2)

*Plan drafted 2026-12-21 on branch `feat/web-bot-plate-frames` (frames already committed: `7df13b7`).
Status: gate CLOSED 2026-12-22 — round 1 resolved all seven decisions, round 2 resolved
d7 (Faraday: hidden, by standing rule); delta re-review (Design + Eng, cross-model)
recorded in §8. Zero open decisions; ready for `/implement`.
Producer model: claude-fable-5.*

## 1. What this is

A second image-backed illustration medium for the reader site, sibling to the feed plate:
a one-shot, seed-randomised portrait of the white Workbot **c41n3** that plays as chapter 2's
abduction freezes time. The engine is bot-agnostic (8 bots × 6 variants already in
`web/public/bots/`).

**Canon (author, gate 2026-12-22):** all eight Robot sets are c41n3 — different
variations of it: how it *can* look, not necessarily how it looks. Each reader can
imagine it as they want; no single set is "the" c41n3. The build uses **Robot2** as the
working set; whether the wired plate pins one bot or seeds the pick per visit across
1–8 (both canon-valid) is decided together with placement (deferred — §3.6).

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
  bot-reveal.tsx  static-presence + one-shot play machine: static portrait → arm →
                  decode → play → settle (§3.3)
  bot.css         all layer styles (own file; nothing added to feed.css)
web/app/dev/
  bot-trial/page.tsx  dev gallery + scroll harness
```

Deferred with placement (gate d2): `web/lib/scenes/bot-reveals.ts` and the
`manuscript.tsx` third branch — fully specified in §3.6, built when the author decides
where the plate goes.

**5 touched files, all new — zero edits to shared code** (the one shared-codepath edit,
`manuscript.tsx`, moved into the deferred wiring step). Types live in `plate.ts` —
they'd serve only two consumers, so a separate types module would be a shallow file. No
new dependencies; no GSAP; no next/image; no canvas library — same CSS + React state +
canvas-with-rAF stack as the feed plate.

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
  drift from the frame cuts. The clock starts when play begins (§3.3): the pre-play
  static portrait *is* the `original` frame, so B1's hold reads as a continuation of
  the stillness the reader scrolled up to — the first thing that ever moves is B2's cut.
- **Sizing:** portrait box `width: min(100%, 520px)` centred, with a `max-height: 70vh`
  guard for short viewports (height drives width down via the 3:4 ratio). Frames are
  exactly 3:4 (1752×2336); `object-fit: contain` as belt-and-braces against any future
  frame that isn't.
- **Scroll-out economy:** the settled state's continuous layers (grain boil, breathing)
  pause while the plate is outside the viewport and resume on re-entry — identical
  visuals while read, no perpetual animation running behind paragraphs the reader has
  moved on to. **Observer budget: two IOs total, on the proven feed split** — the reveal
  owns arming (approach, negative-rootMargin pattern, feed-reveal.tsx precedent); the
  stage owns one `data-live` observer with a **threshold array `[0.2, 0.55]`** doing
  double duty from a single callback: ratio ≥ 0.2 drives the pause/resume gate
  (feed-stage precedent), ratio ≥ 0.55 is the **play-onset level** (§3.3) — high enough
  that the sequence starts when the reader is looking at the portrait, not while they
  are still reading the paragraph above it. **The observer is never disconnected;
  play-start is latched by a ref, not by IO teardown** (the repo's one-shot IOs
  disconnect on fire, its pause/resume IO never does — this observer is the second kind
  with a latch, and that exact shape is load-bearing). No third observer.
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
- Continuous layers (grain boil, breathing, leak bloom, paper crinkle, dust drift) are
  CSS keyframes gated by `data-motion`, exactly like feed — **and by the play state**:
  pre-play *nothing* animates (the static portrait is genuinely the "motionless
  photograph" §3.3 claims — a crinkling border or breathing transform would contradict
  it); they start with play and continue through the living settle.

### 3.3 Presence + play (static-first, per gate d6)

The plate is **statically present in the page** — a centred figure in the text column,
rendered after its paragraph — not a from-nothing reveal. Its fixed 3:4 box (§3.2
sizing) is reserved from first paint, so the prose below it never shifts (the feed-style
height-transition open is gone entirely; d6 deletes a layout shift the old design
carried by construction). What shows before play is the **full composition at t = 0**:
the `original` frame on its chalk card with the seeded paper frame, static tooth/grain,
sprockets if drawn — a motionless photograph on the page. Brushes are absent pre-play;
their draw-on is part of the sequence.

Lifecycle: `static → arming (preload + decode() all six frames; approach IO, generous
rootMargin) → ready → playing (clock, one-shot) → settled (living) → pruned (+2 s)`.
**Play trigger (pinned): a level check, not a latched first-entry** — play starts at
the first moment when decode has resolved **and** the plate is in view at the play
level (`data-live` ratio ≥ 0.55, §3.2) *at that moment*. If decode resolves while the
plate is off-screen or below the level, nothing happens; the sequence starts when the
plate next crosses the level. Once played, the ref-latch guarantees it never replays.
(A latched "first entry AND decode, whichever later" would start the one-shot playing
off-screen when decode resolves after the reader scrolled past — the reader would
return to a half-finished sequence they never saw begin.)

Decode is gated on **all six frames: any one failing or hanging** leaves the plate as a
permanent static portrait with one `console.warn` (pid + src) — the illustration
survives, only the sequence is lost. Honest first-paint contract: only the `original`
`<img>` on its card is immediate (server-renderable — the bot number is config, not
seed, so there is no hydration mismatch). The seed-dependent extras (paper frame, tape,
sprockets) exist only after the client seed draw; to avoid a visible snap on slow
devices they mount at `opacity: 0` behind a `seedReady` flag and fade in over ~120 ms,
then sit static until play. If the `original` image itself fails (`onerror`), the whole
plate block hides (no empty chalk card) with one warn.

**Net-new mechanisms (no repo precedent — these are what verification gates on):** the
preload + `decode()` gate on all six frames before play, the stacked-`<img>` opacity
switching for hard cuts, and the canvas `source-atop` silhouette clip. `decode()`
resolving guarantees the bitmap is ready, so the first opacity flip to a frame cannot
flash-of-missing; the jank-free claim for the full six-layer stack is verified on the
dev page per cut (§4.2), Safari included. Theme observed live via the `data-theme`
MutationObserver pattern. `pid` attribute for debugging, matching feed.

Accessibility: the plate block is `aria-hidden="true"` with `alt=""` on every frame —
it is presentational; the prose immediately around it already describes c41n3 fully, so
a screen reader hears the author's description once, not a duplicate. The plate is
non-interactive (no focusable elements, no tab stop).

### 3.4 Gates (motion / Faraday)

- **prefers-reduced-motion (resolved, gate d3):** the plate renders directly in the
  **settled state** — final variant, completed brushes, paper frame, static grain; no
  sequence, no flashes, no crinkle. The illustration survives; only the flourish is
  gated (house rule from the HUD work).
  **Pinned still-list:** under reduce-motion *nothing* animates — no grain boil, no
  handheld breathing, no paper crinkle, no light-leak bloom, no dust drift. A genuinely
  static image, statically present (d6 removed the open transition, so there is nothing
  left to instant-open).
- **Faraday (resolved, gate d7 — author ruling):** the plate renders **nothing** in
  Faraday — `display:none`, no static fallback, no placeholder, no reserved box; the
  prose flows as if the plate does not exist. This is not a per-feature choice: Faraday
  is the Kindle-like reading mode with **zero distractions, always** — every
  illustration and effect is hidden there, whatever its presence model. The
  plain-static-portrait option this plan floated misread the title capital's
  renders-plain behaviour (#39) as a category; the capital only plains because it *is*
  the prose (the title's first letter cannot be removed). An illustration is not prose,
  so it goes. The invariant is now stated explicitly in `web/README.md` (§Faraday Mode)
  and `design/website-plan.md` so no future plan re-opens it. The dev page's Faraday
  toggle verifies the plate disappears entirely.

### 3.5 Failure modes

| Codepath | Failure | Handling | User sees |
|----------|---------|----------|-----------|
| Static `original` img | 404 / `onerror` | whole plate block hides; `console.warn` with pid + src | nothing — prose reads normally |
| Sequence frames decode | **any one of the six** 404s / decode-errors / hangs | sequence never plays; `console.warn` with pid + src | a still illustration — the static portrait stays |
| Slow network | decode unfinished when plate enters view | level check (§3.3): plays only when decode is resolved *and* the plate is at the play level at that moment; never starts off-screen | sequence starts a moment later, on scroll-back, or never (static portrait) |
| Reduce-motion already on at first paint | not a failure — the common case | renders directly in the settled static state; no decode-gated play attempt | a finished still illustration |
| Faraday already on at first paint | not a failure — the zero-distraction mode | plate renders nothing (`display:none`, no reserved box); no arm, no decode, no play attempt | nothing — prose reads normally |
| Tab hidden mid-sequence | rAF paused | clock pauses; resumes on return | sequence continues where it stopped |
| Theme flip mid-sequence | — | MutationObserver re-renders backdrop/frame styles | plate restyles live |
| Anchor text edited in prose *(wiring, deferred d2)* | prefix no longer matches | plate silently absent + dev-mode warn (§3.6) | nothing |
| Reduce-motion flips on mid-sequence | media-query listener | jump to settled state | sequence ends early, cleanly |

### 3.6 Chapter 2 wiring — **deferred (gate d2)**

The author decides placement after reviewing the finished illustration on the dev page
("first let's do the illustration, then we decide where to put them"). Everything below
is the ready-to-go spec for that moment — kept current so wiring is a ~10-minute task —
and none of it is built in v1. Decided at the same time: the bot pick (fixed Robot2 vs a
per-visit seeded pick across 1–8, both canon-valid per §1).
Layout is already decided (gate d6): the plate sits **after its paragraph, centred in
the text column**. Wiring-step detail from the delta review: at the narrow measure
setting (`--measure: 32rem` = 512 px) the 520 px plate fills the column edge-to-edge —
use `width: min(100% - 16px, 520px)` (or equivalent inset) so the plate keeps the
breathing room that makes it read as a framed object.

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
description after. Decided with placement. Note the chapter already carries the SVG van plate at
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

Because chapter wiring is deferred (d2), the dev page is v1's **only** consumer, so it
must exercise the presence/play machine, not just the stage: a **scroll-harness**
section — one plate embedded below ~2 viewports of filler text — verifies static
presence from first paint, arm → decode → play-on-view, the one-shot, the scroll-out
pause/resume, and the gate behaviours (reduce-motion, Faraday toggle).

## 4. Verification plan

No test harness exists in `web/` (no vitest; scripts are dev/build/lint only), so:

1. `npm run lint` + `npm run build` on the final tree (type-level + policy gate).
2. `/dev/bot-trial` manual pass: ≥10 rerolls × both themes × motion off × bots 1–8
   spot-checks; phone check for decode-memory jank; **per-cut first-paint check on
   Safari** (no flash-of-missing-frame on any of the 7 cuts — the decode gate is
   net-new, this is its acceptance test); **silhouette-spill check** on the clipped
   brush strokes across all three reveal variants.
3. Scroll-harness pass on the dev page (§3.7): static presence from first paint with
   zero layout shift (pre-play nothing animates; extras fade in once at `seedReady`);
   play starts only at the play level and post-decode; one-shot (scroll away and back
   after settle — no replay); scroll-out pause/resume mid-sequence; reduce-motion →
   settled static; Faraday toggle → plate disappears entirely (no box, prose reflows);
   decode-block test (devtools: block **one**
   sequence frame → plate stays a static portrait, exactly one warn — one frame
   suffices because the gate is all-six; block the `original` frame → plate block
   hides). Plus the three edge passes the delta review added:
   3a. **Plate in view at page load** (harness variant with the plate at the top, or a
       deep link): arms, decodes, plays once — no double-fire, no missed latch.
   3b. **Scroll past during decode** (throttled network: enter view while arming, scroll
       past before decode resolves): must NOT start playing off-screen; plays on
       scroll-back, or stays static.
   3c. **Gates on at first paint** (OS reduce-motion already set / Faraday already on
       before load, not toggled mid-view): settled-static first paint, zero animation,
       no play attempt.
4. Determinism spot-check on the dev page: same seed (no reroll, refresh with pinned
   seed param) → identical composition.

The paragraph-maker regression sweep (ch1 Naiads feed at "Today he", ch2 van plate at
"He calmly moves forward", ch2 strike at "Then, a tremor") **moves to the deferred
wiring step** — v1 touches no shared code, so there is nothing to regress until
`manuscript.tsx` is edited.

Resolved (gate d5): dev-page-only verification; no vitest. The six pure-function
invariants a future harness would cover (determinism; monotonic timeline; permutation
covers {1,2,3} exactly once; flash-window invariant; durations within the brief's
ranges; frame paths resolve) stay documented here for whenever the repo adopts one.

## 5. NOT in scope

- **Chapter wiring + placement** (gate d2: the author decides after reviewing the
  finished illustration; spec kept ready in §3.6; task T4 deferred, not dropped).
- **vitest** (gate d5: dev-page verification; the invariants are documented in §4 for a
  future harness).
- Pre-emptive downscaled frame sets for all eight bots (the conditional single-bot
  remediation in §3.2 covers the measured risk).
- next/image / Vercel image optimiser adoption (first use would be a new subsystem).
- Wiring bots 1, 3–8 into any chapter (engine supports them; placement is authorial —
  and per §1 canon, any of them is a valid c41n3).
- Any change to feed plate code, SVG scene plates, strikes, or the manuscript prose.
- Looping/re-running the sequence after settle (resolved, gate d4: one-shot + living
  settle).
- Sound.

## 6. Decisions — all resolved by the author (rounds 1–2, 2026-12-22)

1. **uc1 — resolved (canon):** all Robot 1–8 sets are c41n3 — variations of how it *can*
   look, not necessarily how it looks; each reader can imagine it as they want.
   Recorded in §1; the wired bot pick rides with the deferred placement decision.
2. **uc2 — resolved:** brushes ship in v1.
3. **d2 — resolved (deferral):** illustration first; placement decided after the author
   reviews it. Wiring (bot-reveals.ts + manuscript.tsx) deferred — §3.6, task T4.
4. **d3 — resolved (recommendation):** reduce-motion shows the settled static portrait.
5. **d4 — resolved (recommendation):** one-shot + living settle; no ambient loop.
6. **d5 — resolved (recommendation):** dev-page-only verification; no vitest.
7. **d6 — resolved (author's own option):** the plate is statically present — after its
   paragraph, centred in the text column — showing the full composition at t = 0; the
   sequence plays one-shot when scrolled into view. Replaces the from-nothing reveal
   and the 4 px-edge alternative. Specified in §3.3.

8. **d7 — resolved (author ruling, round 2):** Faraday shows **nothing** — it is the
   Kindle-like zero-distraction reading mode, and that is absolute for every
   illustration and effect. The plan's plain-static-portrait recommendation is
   rejected; the plate is `display:none` in Faraday, no box reserved. The invariant is
   a standing rule, not a per-feature decision — written into `web/README.md` and
   `design/website-plan.md` so it is never gated again. Spec in §3.4.

The gate is closed: zero open decisions.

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
| 22 | Gate | uc1: all Robot 1–8 sets are c41n3 — variations of how it can look; readers imagine it freely. Canon recorded in §1; wired bot pick (fixed vs seeded) rides with placement | User decision (canon) | — | Author's gate answer, 2026-12-22 | "Robot2 = c41n3" as the single identity |
| 23 | Gate | uc2: brushes ship in v1 | User decision | — | Author confirmed the brief's absolute | Deferral |
| 24 | Gate | d2: wiring + placement deferred until the author reviews the illustration; T4 out of v1; scope 7 → 5 files, zero shared-code edits; regression sweep moves to the wiring step | User decision (deferral) | 3 | "First let's do the illustration, then we decide where to put them" | Wire now at either anchor |
| 25 | Gate | d3/d4/d5 per recommendation: reduce-motion settled static; one-shot living settle; dev-page-only verification (T8 dropped) | User decision | — | Author took all three recommendations | Full hide; ambient loop; vitest now |
| 26 | Gate | d6: static in-column presence (author's own option) — full composition at t = 0 after its paragraph, centred; sequence plays one-shot in view post-decode; replaces from-nothing reveal | User decision | — | "Keep instead static, after paragraph in the text column (centered)" | From-nothing open; 4 px card-edge hint |
| 27 | Eng-delta | d6 degradations folded in: decode failure now leaves a static portrait (was: nothing); fixed reserved box removes the open transition's layout shift; `original` onerror hides the block (no empty card) | Mechanical | 1, 3 | Static presence makes the illustration the floor, not the ceiling; failure table §3.5 updated | Keep "collapsed on failure" semantics |
| 28 | Design-delta | Faraday behaviour forked by d6 → new gate item d7 (recommend plain static portrait per #39 precedent) | Taste → gate | — | d6 turns the plate from sprung effect into page content; whether Faraday strips it or plains it is authorial | Auto-deciding it |
| 29 | Eng-delta | Play trigger pinned as a level check (decode resolved AND ratio ≥ play level *at that moment*); latched-first-entry language deleted | Mechanical | 5, 1 | Opus delta: "whichever is later" + a latched entry would start the one-shot playing off-screen when decode resolves after a scroll-past — contradicting §3.5 and the one-shot's own rationale | Latched first-entry trigger |
| 30 | Eng+Design-delta | Stage observer: one IO, threshold array `[0.2, 0.55]`; 0.2 = pause/resume, 0.55 = play onset; never disconnected, play latched by ref | Mechanical | 5, 3 | Sonnet: 0.2 fires while the reader is still a paragraph above (portrait ~693 px tall → ~139 px visible); Opus: the repo's one-shot IOs disconnect, its pause/resume IO never does — the fused observer's shape must be written down. A threshold array keeps the 2-IO budget | Single 0.2 threshold; third observer; IO disconnect as the latch |
| 31 | Eng+Design-delta | Seed-dependent extras mount at opacity 0 behind a `seedReady` flag, fade in ~120 ms; spec states only the `original` img is immediate | Mechanical | 1, 5 | Both voices flagged the post-hydration pop-in (bare card → dressed card snap on slow devices); the fade is one state flag; the alternative (server-render extras on a deterministic seed, reroll at mount) would visibly jump the torn-edge shape | Accept the snap; deterministic-seed SSR + reroll |
| 32 | Design-delta | All continuous layers (crinkle, breathing, grain boil, leak bloom, dust) are play-gated as well as motion-gated — pre-play nothing animates | Mechanical | 5, 1 | Sonnet: a crinkling border contradicts the authored pre-play identity ("a motionless photograph on the page"); §2.2's crinkle spec and §3.3's stillness claim conflicted | Crinkle/breathing running pre-play |
| 33 | Eng-delta | §3.5 gains initial-state gate rows (reduce-motion/Faraday on at first paint) + "any one of the six" decode rule; §4.3 gains three edge passes (in-view-at-load, scroll-past-during-decode, gates-on-at-first-paint) | Mechanical | 1 | Opus delta: the common case (gate already on) is a distinct codepath from the mid-flip under the static-first model; the harness as drafted never exercised the at-load race | Table/harness as drafted |
| 34 | Gate r2 | d7: Faraday shows **nothing** — author ruling, rejecting the plain-static-portrait recommendation. Faraday is the Kindle-like zero-distraction mode; hiding is absolute for every illustration/effect; the title capital plains only because it *is* prose. Invariant written into `web/README.md` + `design/website-plan.md`; d7 no longer binds at wiring. No re-review needed: the hidden branch is the simpler, already-specced alternative | User decision (standing rule) | 3 | "Faraday Mode ALWAYS shows nothing. It's our kindle-like reading mode with zero distractions… Double down on the documentation to make sure next time you pick this up yourself" | Plain static portrait in Faraday |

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

**Implementation tasks (post-gate: T4 deferred with d2, T8 dropped with d5):**
- [ ] **T1 (P1, CC: ~25min)** — plate.ts — types + seeded draws + timeline + merged flash invariant + brush generation + frameSrc. Verify: dev-page labels match draws across rerolls.
- [ ] **T2 (P1, CC: ~35min)** — bot-stage.tsx + bot.css — layer stack, rAF clock, canvas brushes (source-atop clip), sizing, a11y, still-list under reduce-motion. Verify: solo rerolls both themes.
- [ ] **T3 (P1, CC: ~20min)** — bot-reveal.tsx — static presence (full composition at t = 0) + IO arm + preload/decode gate + play-on-view + Faraday (renders nothing, d7) / reduce-motion (settled static) + theme observer + scroll-out pause + `original` onerror hide. Verify: §4.3 scroll harness.
- [ ] **T5 (P1, CC: ~25min)** — /dev/bot-trial — draws × themes, seed/bot URL pinning, motion + brush toggles, labels, **scroll-harness section**. Verify: §4.2–4.3.
- [ ] **T6 (P1, human: ~20min)** — full verification pass of §4 incl. phone check.
- [ ] **T7 (P2, conditional)** — 1200 px single-bot set if T6's phone check fails.
- [ ] **T4 (deferred, gate d2 — runs when placement is decided)** — bot-reveals.ts + manuscript.tsx third branch (anchor pasted with U+2019) + paragraph-maker regression sweep (ch1 feed, ch2 van, ch2 strike, ch2 bot).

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

### Phase 4 — Gate round 1 (author, 2026-12-22) + delta re-review

**Author's answers:** uc1 — all Robot 1–8 are c41n3, variations of how it can look;
readers imagine it freely (canon → §1 + memory). uc2 — brushes in v1. d2 — illustration
first, placement decided after (wiring deferred). d3/d4/d5 — per recommendation. d6 —
author's own option: static presence, after its paragraph, centred in the text column.
p1 — "make these changes first" (option b: apply, re-run affected phases, re-present).

**Changes applied:** §1 canon; §3 scope 7 → 5 files (zero shared-code edits; T4
deferred, T8 dropped); §3.3 rewritten static-first; §3.4 d3 resolved + d7 fork; §3.5/§4
reshaped; §3.7 scroll harness; audit rows 22–28.

**Delta re-review (changed areas only; cross-model per Vstack):**

*Design voice (claude-sonnet-4-6): VERDICT: FINDINGS* — 3 WARNING, 8 INFO. It confirmed
static-first is structurally better for this beat than the sprung reveal (the prose
holds a freeze; a portrait already present lets the eye drop and return, instead of the
layout yanking open mid-read), and supplied the CSS evidence that settles d7's
recommendation (Faraday hides overlays but plains inline ornament; d6 made the plate
inline ornament). Warnings accepted: extras pop-in → `seedReady` fade (audit 31);
crinkle/breathing pre-play → play-gating (audit 32); 0.2 play threshold fires a
paragraph early → 0.55 play level (audit 30). INFO: narrow-measure inset → §3.6 wiring
note; density note re-confirmed deferred with d2.

*Eng outside voice (claude-opus-4-8): VERDICT: FINDINGS* — 6 INFORMATIONAL, all
evidence-quoted. Accepted: the trigger-policy contradiction (latched first-entry vs
§3.5's "if still in view") resolved to a level check — flagged as the delta's single
most likely implementation bug (audit 29); the double-duty observer's load-bearing
shape written down (ref latch, never disconnected — audit 30); extras pop-in honest
spec line (audit 31, converges with the design voice); §3.5 initial-state rows +
all-six decode rule and §4.3's three missing edge passes (audit 33). It verified the
SSR claim is sound in the app router but is a third pattern relative to
ornate-initial/inline-plate (hence the pop-in line), and **confirmed the reveal/stage
split survives the scope cut** on interface depth: the dev gallery mounts the stage
headless (12 cells must not each drag IO/decode machinery), and the deferred wiring
mounts the reveal — a second real consumer landing later. No action.

**Consensus (delta):** both voices independently hit the extras pop-in and the
play-trigger seam — convergent, both resolved mechanically. No disagreements; no new
taste forks beyond d7 (already at the gate); no criticals. Audit rows 29–33.

**Gate state after round 1:** uc1, uc2, d2–d6 resolved; **d7 is the only open
decision**; p1 pending re-presentation.

### Phase 4 — Gate round 2 (author, 2026-12-22) — CLOSED

**Author's answer (d7):** "Faraday Mode ALWAYS shows nothing. It's our kindle-like
reading mode with zero distractions." The plan's plain-static-portrait recommendation
is rejected — it misread the title capital's renders-plain behaviour as a category when
the capital only plains because it is the prose itself. The author also directed the
documentation be hardened so the invariant is never re-gated.

**Changes applied:** §3.4 d7 resolved (plate renders nothing in Faraday — no box, no
arm, no decode); §3.5 Faraday row; §3.6 d7 removed from wiring-time decisions; §4.3
Faraday toggle expectation; §6 item 8 resolved; audit row 34; T3/T4 task lines.
**Documentation doubled down** (same commit): the absolute Faraday rule written into
`web/README.md` §Faraday Mode and `design/website-plan.md`, with the title-capital
carve-out explained as prose-not-ornament; standing memory saved so future plans apply
it without asking. No re-review: the hidden branch is the simpler, already-specced
alternative (removes a variant, adds nothing).

**Gate state after round 2: CLOSED — zero open decisions.** Phase 4 complete. The plan
is hardened and final; next step is `/implement` (T1–T3, T5, T6; T7 conditional; T4
waits on placement).
