# Reader Website — Build Plan (autoplan)

> Status: **DRAFT PLAN** for review. Produced by `/autoplan` on 2026-12-02.
> Branch: `feat/reader-website`. Nothing here is built yet; this is the design law for the build.
> Companion artefacts: `design/mockups/` (4 manuscript-page takes + gallery).

---

## 1. Goal

A public website that lets anyone **read** *01000001 · Overload*, **feel the world** it's set in,
**resume** where they left off, and **fork** the whole thing to publish their own story — generated
as autonomously as possible, and shipped incrementally through PRs with Vercel previews.

Five pillars, from the brief:

1. **Read** — the canonical Markdown in `chapters/` rendered beautifully. *The prose is canon and is never mutated at runtime.*
2. **Two modes** — **Focus** (distraction-free) and **Immersive** (the world happening around the text), one persisted toggle.
3. **Mimic the world** — an overloaded, AI-saturated near-future: HUD overlays, inner-thought streams, ambient ads, binary/ASCII motifs.
4. **Stay a bit crazy** — most of the ambient layer regenerates; a **fixed registry** (e.g. the "EAT SHIT" tote) never changes.
5. **Forkable** — clean engine/content split so someone can drop in their own chapters and deploy.

---

## 2. Stack decision — Next.js (App Router) on Vercel

**Chosen** (open to override in §12). Rationale: every hard requirement maps to a first-class Next/Vercel feature —

| Requirement | Next.js / Vercel mechanism |
|---|---|
| Serve old page, regenerate in background | **ISR + `stale-while-revalidate`**, on-demand `revalidateTag()` |
| Throttled AI pass | **Route Handler** + **Vercel Cron**, guarded by a cooldown |
| Ambient pool storage | **Vercel KV** (recommended) — small JSON fragments, atomic swap |
| Resume reading | cookies via `next/headers` + `localStorage` mirror |
| Beautiful manuscript | **MDX** / `next-mdx-remote` over the existing `chapters/*.md` |
| The AI calls | **Vercel AI SDK** (`ai`) → Anthropic Haiku (`claude-haiku-4-5`) |

Supporting: Tailwind CSS v4 + CSS variables for theming, Framer Motion **or** GSAP for the immersive layer
(GSAP if we lean on the `/gsap-*` skills), `rehype`/`remark` for the in-world `<alert>`/`<net>` tags.

**Repo layout** (engine vs content — the forkability spine):

```
/web                 ← the engine (MIT-licensed)
  app/ components/ lib/ styles/
  content.config.ts  ← points at the story source
/chapters            ← the story (CC BY-NC 4.0) — unchanged, still the author's source of truth
/design              ← mockups + this plan
story.config.ts      ← title, author, theme, fixed-registry path (a forker edits THIS + /chapters)
```

A forker keeps `/web`, replaces `/chapters` + `story.config.ts`, and deploys. No engine edits needed.

---

## 3. Reading experience

- **Typography first.** Measure ~34rem, 1.7–1.8 line-height, real serif for prose. Focus mode is the baseline; Immersive adds chrome on top, never at the cost of legibility.
- **Two modes, one toggle** (persisted in cookie + `localStorage`):
  - **Faraday Mode** (the Focus mode — name locked, Take B) — reads **like a Kindle**: warm, comfortable, zero chrome, zero motion, in-world tags demoted to quiet typography. The default entry point. Honours `prefers-reduced-motion` automatically (reduced-motion users get Faraday calm even in Immersive).
    **Standing rule (author, absolute): Faraday ALWAYS shows nothing but the prose.** Every illustration, plate, collage, overlay and effect — present or future, sprung or statically placed in the text column — renders *nothing* there: no static fallback, no "plain version", no placeholder, no reserved space. A new visual feature inherits this by default; it is never re-opened as a design decision or review-gate question. The single lookalike exception, the chapter title's opening capital, plains instead of disappearing only because it *is* the prose (the title's first letter cannot be removed) — that carve-out extends to nothing that is not itself the text.
  - **Immersive** — Take A: dark Mindframe HUD, peripheral widgets, drifting ambient cards, animated `<alert>`/`<net>` overlays, news ticker.
- **Scene plates.** Generative per-chapter illustrations (`web/lib/scenes`) that, unlike the gutter scatter, **interrupt the prose: they drop in as block elements between paragraphs**, at full text-column width. A plate may **bleed past the column edges**, and some of its layers are deliberately **not bound to the measure — they spill into the outer page space** beyond the text column (a playful overflow the author wants, not a clipping bug). Immersive only; **Faraday strips them** like the rest of the world layer, and the reduced-motion / narrow-viewport gates apply as elsewhere. Which plate drops where is set in `web/lib/scenes/inline.ts` (each plate anchored to the paragraph it precedes), reading the per-chapter manifest `web/lib/scenes/manifest.ts`; chapter 1 is wired, further chapters to follow. The `/semantic-elements` skill *chooses* the plates and the chapter zones they belong to.

### 3.1 Mobile-first + Faraday reading controls
- **Mobile-first is a hard requirement.** Must read effortlessly on iPad and phone: fluid type, generous tap targets, no horizontal scroll, bottom-reachable controls, tested at 390px / 768px / desktop. This governs every phase, not a late polish.
- **Faraday Mode = e-reader.** Kindle-like comfort: large tap zones for next/prev, a clean single-column measure, optional page-turn feel, no distractions. Reading state (position, settings) persists via cookie so iPad→phone→desktop resumes.
- **Compact readability panel** (one small, dismissible control cluster, not a settings page): **dark / light / sepia**, **text size** (A− / A+), **line-height**, **font** (serif ⇄ a dyslexia-friendly option), **margin/width**. All choices persist in cookie/`localStorage`. Collapses to a single icon on phone.
- **In-world markup renderer.** `<alert …>`, `<net …>`, `<slan …>` in the source become styled overlay components (glowing in Immersive, quiet in Focus). Inner thoughts `*[…]*` get a dedicated style. This is a remark/rehype plugin so it's pure transform — no manuscript edits.
- **Resume** (manuscript pages only): persist `{chapterId, scrollRatio, paragraphIndex}`; on return, restore position and show a "resume / start over" affordance. Per-chapter progress hairline.
- **Accessibility:** semantic HTML, focus-visible, skip-to-content, AA contrast in both modes, full keyboard nav, reduced-motion guard on every animation.

---

## 4. Fixed registry vs mutable zone

The single most important safety boundary. Two explicit zones:

- **FIXED registry** — `story.config.ts → fixed[]`: canonical Easter eggs & artefacts that must render **exactly**, forever. Seeded example: the tote bag with **"EAT SHIT"** (poop-emoji eating spaghetti / rotating acidic palette). Rendered from static assets/components. **Never** passed to any AI or RNG mutation.
- **MUTABLE zone** — everything in the ambient layer explicitly tagged mutable: background flavour text, in-world ads/propaganda, decorative chrome, widget variations, marginalia (Take D's gutter). Only this zone is touched by Layers A/B below.
- **The manuscript is in NEITHER zone — it is immutable content**, rendered read-only. No code path sends `chapters/*` prose to an AI.

---

## 5. Regeneration architecture (the "crazy" layer)

Two layers so we get per-visit craziness **for free** and reserve LLM spend for depth.

### Layer A — algorithmic chaos (every visit, $0, instant, client/edge)
Seeded RNG (seed = `hash(path + visitorSalt + epoch)`) drives: which ambient widgets show, animation variants, glitch intensity, marginalia selection/order, palette jitter within brand bounds. Deterministic per seed (reproducible, debuggable) but different every visit. **This alone delivers the "a bit crazy each time" feel.**

### Layer B — AI regeneration (throttled, cached, background)
A **pool** of ambient fragments lives in Vercel KV (`ambient:pool:vN`). Flow:

1. Visitor hits a page → served the **current** pool instantly (stale-while-revalidate). Zero latency, zero LLM on the hot path.
2. If the pool is older than the **cooldown** (**Lively** setting — RESOLVED 2026-12-02 — ~**5–10 min/route**) **and** under budget, a background Route Handler fires **one** Haiku pass that regenerates N fragments → writes `vN+1` → `revalidateTag()`. "Lively" also means a higher token cap and a more frequent cron floor — noticeably more alive, and more expensive, so the budget cap and kill-switch below matter more, not less.
3. Visitor *N+1* sees the fresher pool. Exactly the user's "serve old, update behind it" model — but debounced, not per-raw-hit.

**Guardrails (non-negotiable):**
- **Budget cap** — hard monthly token ceiling in env; when hit, Layer B pauses and Layer A carries the show alone.
- **Cooldown + lock** — at most one regen per route per cooldown; KV lock prevents stampede under traffic bursts.
- **Scope lock** — the prompt only ever gets the *mutable-zone schema* + world style guide; it is structurally incapable of seeing manuscript or fixed-registry content.
- **Validation** — every AI fragment is schema-validated and length-capped before it can enter the pool; invalid → discarded, keep prior.
- **Kill switch** — `AMBIENT_AI=off` env flag disables Layer B entirely (fork-friendly: forks run Layer A only, no API key needed).

Alternative considered: regenerate via Edge Config (cheaper reads, but write-rate limits make it worse for frequent swaps) — **KV preferred**. Cron-only (no on-hit trigger) is simpler but less "alive"; we do **hit-triggered-with-cooldown + a nightly cron floor**.

---

## 6. Interactions catalogue (reader-facing)

- Mode toggle (Focus ⇄ Immersive); theme skins incl. optional **Terminal** skin (Take C).
- Resume / progress; chapter nav; keyboard reading controls.
- Hover/tap an in-world tag to "inspect" it (expand the HUD overlay).
- Ambient widgets that react to scroll/idle (compass drift, ticker, ad dismissal).
- **Interaction model — RESOLVED (2026-12-02): ephemeral, cookie-persisted, no backend.** Highlights, reactions, mode, and reading state live entirely in the reader's own browser (cookies + `localStorage`). Nothing is public, nothing is moderated, no datastore for reader marks. Keeps the build small and private.

---

## 7. Dual-licensing

- `/web` and all site code → **MIT** (`web/LICENSE` or root `LICENSE-CODE`).
- `/chapters` + story bible → **CC BY-NC 4.0** (existing `LICENSE`).
- Root `README` + `LICENSING.md` state the split in one paragraph; GitHub license detection stays pointed at the canonical CC file, MIT noted alongside. (Current repo-wide CC BY-NC from PR #1 is correct *today* while there's no code; this work introduces the split.)

---

## 8. Forking kit

- `story.config.ts` as the single edit-point (title, author, theme tokens, fixed registry, AI on/off).
- "Fork this" doc: clone → replace `/chapters` → edit config → `AMBIENT_AI=off` or add your own key → deploy to Vercel in one click.
- A tiny sample story so a fresh fork runs green immediately.
- Forking for one's **own non-commercial story** is explicitly compatible with CC BY-NC + MIT and is *separate* from the "no external PRs to THIS repo" stance.

---

## 9. Phased roadmap (one PR per phase, each with a Vercel preview)

1. ✅ **Scaffold** — Next.js 16 + Tailwind v4 in `/web`; `story.config.ts`; MIT `web/LICENSE`; prebuild content sync. *(Done — branch `feat/reader-website`.)*
2. ✅ **Reader core** — chapter discovery + in-world markup renderer (`react-markdown` + `rehype-raw`, not MDX — see note), cover + chapter nav, Faraday Mode, Literata typography, a11y baseline, resume + progress. *(Done — readable book online; all 6 chapters render.)*
3. ✅ **Modes + resume** — Immersive shell + mode toggle persistence. *(Done — PR #9; resume shipped in Phase 2.)*
4. **World layer** *(partial — PR #9; interference layer in PR from `feat/glitch-visual-language`)* — **shipped:** in-world tag glow, dark Mindframe HUD with a cognitive-load gauge, canon-safe AR annotation (render-time term→chip registry in `web/lib/annotations.ts` — never mutates the manuscript), decode-boot opening animation, palette set, responsive nav, and the **interference glitch layer** (`web/lib/glitch.ts` + `web/components/glitch-layer.tsx`: per-visit seeded scatter, frequent ambient bursts (~15–35 s), story-triggered tears on in-world alerts, a halftone sticker library of 28 motif families / 156 discrete designs (`web/components/cutout-art.tsx`, eye-weighted; dev audit sheet at `/dev/glitch-gallery`) — always visible, each on a seeded drift path that turns back short of the text column, burst-jolted into fresh designs — plus pixel glyphs that ride with the prose on a scroll-synced track, torn broadcast-tape strips (ink/paper/alert tones, gutter-clamped, some burst-only) and CRT framing — the first slice of §5 Layer A; visual reference: Rational Animations' "EMERGENCY VIDEO"). The collage now **answers the pointer** (seeded per-click reaction tables on stickers — jolt-and-swap, peel-off, sibling spawn, wink, nothing, or a real tear — plus drag with the same never-cross-the-prose wall as the drift, tape retunes, glyph flips; the layer root stays `pointer-events:none`, only objects opt in) and **loosely tracks the chapter**: per-chapter manifests in `web/lib/semantics.ts` zone motifs and tape lines to reading progress, drawn by `web/components/semantic-art.tsx` (ch. 1: 14 text-grounded motif families / 35 designs); every roll picks ~65% in-zone semantic / ~35% generic noise, evaluated live at the reader's scroll position. New chapters get their manifests via the repo `/semantic-elements` skill. The author then approved **all four colour-expansion directions at once** ("mix and match, embrace the chaos", Dec 2026 — brief in `design/glitch-expansion-directions.md`, labs in `design/mockups/glitch-expansion-lab*.html`): colour is **gated by the cognitive-load gauge** (`data-heat` on `<html>` set by the chrome; `lib/glitch.ts` keeps a pure twin of the gauge maths for roll-time pools) — stickers print with heat-pooled **spot inks** on the halftone dots, ~5% get three-ink holo-foil paper, and some eyes print oil-slick iridescent (direction A); the chroma split runs **three channels** (`--gl-r/--gl-c/--gl-m`) on a heat-widened offset, bursts land flat **datamosh blocks**, the HUD gains a CH readout + session REC timecode, and the boot opens with a tune-in breath of static (B); one or two captioned **FIG. plates** hang the in-zone semantic motifs at exhibit scale in the gutters, wide screens only (C); a per-visit **carrier hue** (`data-carrier`, reported as `CARRIER λ <NAME> · LOCK` in the readout) tints the alert tapes and the lead mosh block (D). Mascots: the **Watcher** (one always-on eye per visit, iris tracks the pointer, winks when poked, never burst-swapped), the **Ad-Ant** (semantic family 8 — poking it multiplies it; a heavy tear can flatten one), the **Anchor** (library family 28, the TV-head — heavy tears like to cameo it), and the **decoded A** (glyph pool + the test-card 404 at `web/app/not-found.tsx`). The cb palettes fold every interference colour back to palette tokens; reduced-motion keeps all colour (state, not motion) and sheds only the flourishes. **Remaining:** the fixed registry (`story.config.ts → fixed[]`; the FIG.-plate slot is its natural display case — level-2 direction C), ambient widgets (apply `/ui-ux-pro-max`, `/gsap-*`); Layer A's seed is currently per-pageload — move to the §5 `hash(path + visitorSalt + epoch)` scheme when the registry lands.
5. **Regeneration** — Vercel KV pool, Haiku Route Handler, cooldown/budget/kill-switch, cron floor.
6. **Fork kit** — fork docs, sample story, final license polish (`story.config.ts` landed in Phase 1).

> **Stack note (resolved during build):** the manuscript uses malformed in-world tags
> (unquoted `output=fov:fixed;`, underscore names like `<sys_log>`, free-form `<did you…?>`).
> Strict MDX/JSX parsing crashes on these, so the engine renders plain `.md` via
> `react-markdown` + `remark-gfm` + `rehype-raw` with a normalising preprocessor. This is also
> friendlier for forkers (plain Markdown, no MDX). The manuscript is read-only; tags are
> transformed on a copy at render time.

---

## 10. Decisions

**Shipped 2026-12-03:**
- **Immersive mode + world layer (partial)** landed via **PR #9** (`fix/immersive-polish`, squashed to `main`): dual-mode skin, palette set, Mindframe HUD cognitive-load gauge, canon-safe AR annotation, decode-boot opening animation, responsive nav. See §9 phases 3–4.
- **Reader-reported polish** fixed in the same PR: an accidental strikethrough-formatting artifact in ch1's horse passage restored to plain prose (manuscript correction, not a canon change); the load gauge now visibly climbs with scroll; AR annotation chips are legible in **both** light and dark (were near-black-on-near-black in dark).

**Resolved 2026-12-02:**
- **Interaction model** → ephemeral, cookie-persisted, no backend (§6).
- **Regeneration aggressiveness** → **Lively**: ~5–10 min cooldown, higher cap, frequent cron floor, guardrails intact (§5).
- **Reading baseline** → **mobile-first**; must read effortlessly on iPad/phone. See §3.1.
- **Faraday Mode** (name locked) is the Focus mode and must **read like a Kindle** — paginated-feeling, comfortable, with a **compact readability panel**: dark/light, text size, line-height, font, margin/width. See §3.1.

**Still open:**
- **Winning design direction** — *parked by author.* Build proceeds direction-neutral (scaffold + Faraday/Focus reader core first); the Immersive skin (A) and optional Terminal skin (C) layer on once a direction is chosen.
- **AI provider/key** — Anthropic Haiku assumed; Lively needs an API key + budget (persisted locally per env-var policy) before Phase 5.

---

## 11. Risks

- **Runaway LLM cost** → mitigated by cooldown + hard budget + kill switch + Layer A fallback.
- **Accidental manuscript mutation** → structurally prevented (scope lock; manuscript never enters a mutable path).
- **Fork drift / engine coupling** → single config edit-point; sample story in CI keeps the fork path green.
- **Motion overload hurting reading** → Focus is the baseline; reduced-motion honoured; Immersive chrome never blocks the text column.
