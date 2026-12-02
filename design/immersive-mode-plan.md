# Immersive mode — implementation plan (for /plan-eng-review)

**Design source:** `design/mockups/take-i-overload.html` ("Overload / the Register") —
the merged direction chosen by the author:
- **Dark** = phosphor palette + binary-decode **boot** (`01000001→A`) + CRT scanlines + blinking cursor.
- **Light** = Mindframe telemetry HUD in ink-on-paper hairlines (signal-blue).
- **Faraday** = the already-shipped calm reading mode (collapses all chrome).
- Controls relocated from a floating pill to a sticky **top bar**.

This plan is about wiring that skin into the live Next.js app as the Immersive mode.
It does **not** touch manuscript prose (CANON) at runtime.

## 1. Component model
- Keep the chapter page a **server component** rendering canonical Markdown (unchanged;
  `lib/chapters.ts` already strips the H1 and never mutates source).
- Add a client `<ImmersiveChrome>` overlay mounted alongside the existing `<ReaderChrome>`.
  All HUD layers are `position:fixed; pointer-events:none` so prose stays scrollable/selectable.
- The existing disabled `⊚` button in `reader-chrome.tsx` becomes the Faraday⇄Immersive toggle.

## 2. State axes & persistence
- Two orthogonal axes: `data-theme` × `data-mode` on `<html>`.
- **Open question for review:** the live app has **three** themes (light/sepia/dark); the
  mockup has light+dark. Proposal: Immersive maps `sepia→light HUD`, `dark→phosphor`; Faraday
  keeps all three. Confirm.
- Persistence: extend the existing `faraday` localStorage object with `mode`; do **not** add a
  second competing key. Reconcile keys `faraday` / `faraday:pos` / `faraday:last`.
- Boot-time inline script already sets theme pre-hydration (avoids FOUC) — extend it to set `data-mode`.

## 3. Boot / decode loader (the "loading")
- Render **client-side only, after hydration**; never block SSR content or cause CLS.
- Gate: `mode==="immersive" && !prefers-reduced-motion && once-per-session` (sessionStorage) —
  must **not** replay on every chapter navigation.
- `role="status"`, skippable on tap/key; hard-hidden under reduced-motion.

## 4. Canon integrity (critical)
- Manuscript prose is CANON — never rewritten at runtime by any AI/regeneration.
- The in-world tags already in the manuscript markup (`net · vover:insura49`, thought tags,
  red alerts, the EAT SHIT tote) are **styled** by the engine, not generated.
- **AR annotation** of charged words (Michael/Naiads/insurance/alert) must come from an
  **engine-side term→chip registry** applied at render, NOT by editing `chapters/*.md`.
  Deterministic; additive decoration only. **Review: where does this registry live, and how
  do we guarantee it can never mutate prose?**
- Fixed-element registry (EAT SHIT tote et al.) renders exactly; lives per `website-plan.md`.

## 5. Regeneration hooks (Layer A now, Layer B later)
- Telemetry numbers, cognitive-load, ticker thoughts = **Layer A** seeded client RNG (zero LLM).
- Ticker/flavour pool is a candidate for **Layer B** (throttled Haiku) later — pool content only,
  **never** manuscript, never the fixed registry. Define the seam now; don't build Layer B yet.

## 6. Performance & a11y
- `setInterval(1400ms)` telemetry must pause on `document.hidden` and when `mode==="faraday"`.
- Scroll via rAF (already). Overlay is fixed → no CLS. Fonts: preload + `font-display:swap`.
- Reduced-motion kills all animation + the boot. Controls keyboard-reachable; aria labels on toggles.
- Resume-reading (Phase 2) must keep working in **both** modes.

## 7. Incremental PRs
1. `<ImmersiveChrome>` shell + top-bar controls + `data-mode` persistence (no boot yet).
2. Telemetry HUD + AR annotation registry (Layer A).
3. Decode boot + phosphor dark + scanlines/cursor.
4. Reconcile themes (sepia mapping) + mobile pass + reduced-motion/a11y audit.

Each PR → its own Vercel preview; merge to `main` only once the preview looks right.

## Decisions (from /plan-eng-review)

- **D1 — Theme axis: two orthogonal toggles, Faraday untouched.** Light/Dark × Faraday/Immersive.
  **Faraday is the already-shipped clean Kindle/iPad reader** — only the readability adjustments
  (size, line-height, font, width, and its light/sepia/dark options), **nothing layered on it**
  (no hairline frame, no HUD). Immersive layers its own treatment ON TOP per theme
  (light → blue-signal HUD, dark → phosphor green). Faraday's shipped themes stay byte-for-byte
  unchanged; phosphor lives only under `[data-mode="immersive"][data-theme="dark"]`.
  Minor open item (non-blocking): sepia in Immersive maps to the warm/light HUD.
- **D2 — AR annotation ships in v1, canon-safe.** Built inside the existing server render pipeline
  (extend `manuscript.tsx` + a small term→chip registry), deterministic, never mutates source.
- **D3 — Boot plays once per session** (sessionStorage), Immersive-only, skipped under reduced-motion.

## What already exists (reuse, don't rebuild)

- `components/manuscript.tsx` — renders in-world tags as `.iw[data-kind]` by transforming a **copy**
  at render; comment at :26 already anticipates *"Immersive will make them glow later."* → glow via CSS.
- `app/layout.tsx:54` — `BOOT` inline script sets `data-theme` pre-hydration from `localStorage['faraday']`
  → extend to set `data-mode` (FOUC-free seam).
- `app/read/[slug]/page.tsx:58` — `<ReaderChrome>` (client) already overlays server `<Manuscript>` (canon);
  `<ImmersiveChrome>` is a sibling island.
- `components/reader-chrome.tsx:186` — the disabled `⊚` Immersive button is ready to wire.

## Failure modes

- **Boot overlay traps the reader (CRITICAL, mitigated):** SSR renders `.boot` hidden by default; JS
  *reveals* it only in Immersive + motion, with a 3200 ms failsafe. No-JS readers get prose, never a
  stuck screen. Test + error-handled; not silent.
- **Telemetry interval leaks across SPA nav:** `clearInterval` on unmount + pause on `visibilitychange`.
- **localStorage unavailable (private mode):** try/catch, default Immersive. Handled.

## NOT in scope

- Layer B (throttled Haiku) regeneration — define the seam only; defer the pass.
- Sepia-specific Immersive palette — maps to light HUD for now (D1 minor item).
- Any new in-world tag kinds — none needed; the renderer already covers them.

## Implementation Tasks
Synthesized from this review's findings. P1 blocks ship; P2 same branch; P3 follow-up.

- [ ] **T1 (P1, human: ~3h / CC: ~30min)** — manuscript — AR annotation transform (canon-safe)
  - Surfaced by: Architecture — annotation must run in the existing remark/rehype pipeline, not a client DOM walker
  - Files: `web/components/manuscript.tsx`, `web/lib/annotations.ts` (new, forkable term→chip registry)
  - Verify: unit — idempotent, whole-word, never wraps inside tags/links; canon snapshot unchanged
- [ ] **T2 (P1, human: ~2h / CC: ~20min)** — state — add `data-mode` axis + wire the toggle
  - Surfaced by: Architecture — extend BOOT (layout.tsx:54), persist `mode` in the `faraday` object, wire ⊚ (reader-chrome.tsx:186)
  - Files: `web/app/layout.tsx`, `web/components/reader-chrome.tsx`
  - Verify: no FOUC; theme×mode persist/restore across reload
- [ ] **T3 (P1, human: ~5h / CC: ~45min)** — immersive-chrome — HUD island + boot + telemetry
  - Surfaced by: Architecture/Perf — sibling client island; boot once/session SSR-hidden+JS-reveal+failsafe; telemetry cleanup + pause on hidden
  - Files: `web/components/immersive-chrome.tsx` (new), `web/app/read/[slug]/page.tsx`
  - Verify: E2E — boot once/session; prose selectable under HUD; CLS≈0; no stuck overlay with JS off
- [ ] **T4 (P1, human: ~2h / CC: ~20min)** — styles — Immersive tokens + glow existing `.iw` wrappers
  - Surfaced by: Code Quality — one token source under `[data-mode=immersive][data-theme]`; Faraday themes untouched; Faraday drops the frame entirely
  - Files: `web/app/globals.css`
  - Verify: regression — Faraday dark accent still amber; AA contrast both Immersive palettes
- [ ] **T5 (P1 test, human: ~2h / CC: ~20min)** — tests — canon regression + state/reduced-motion
  - Surfaced by: Test review — rendered prose text === source (minus H1) in BOTH modes; toggles + reduced-motion + resume both modes
  - Files: `web/__tests__/canon.test.tsx` (new), RTL + Playwright specs
  - Verify: `npm test` + Playwright green
- [ ] **T6 (P1, human: ~4h / CC: ~40min)** — nav — responsive chapter/home navigation
  - Surfaced by: mobile/tablet UX research (2026-12-02); spec demonstrated in `design/mockups/take-i-overload.html`
  - Model: **phone (<640px)** → bottom **dock** in the thumb zone (Contents · prev/next · Aa · mode)
    + draggable scrubber, tap-/scroll-to-reveal chrome; **tablet/desktop** → top-right cluster,
    Contents as an anchored popover, measure capped. Shared: a **Contents sheet** (chapter list +
    "Cover/Home" + per-chapter progress) and an always-present **end-of-chapter pager**.
    **Vertical scroll is the page-turn — NO horizontal swipe** (keep the browser Back gesture).
  - Files: `web/components/reader-chrome.tsx` (exists: back-to-cover link, Aa, disabled `⊚`),
    `web/components/toc-progress.tsx` (reuse per-chapter progress), new `web/components/reader-dock.tsx`
    + a contents sheet island; `web/app/globals.css`
  - Verify: touch targets ≥44px; safe-area insets honoured; no collision with iOS/Android edge-swipe-back;
    works with JS off (SSR end-pager + crawlable TOC); Faraday top-left stays empty

### Worktree parallelization
| Lane | Steps | Modules | Notes |
|------|-------|---------|-------|
| A | T2 → T3 | `app/`, client components | sequential (shared page.tsx / client state) |
| B | T1 → T4 | `components/manuscript.tsx`, `lib/`, `globals.css` | sequential (shared globals.css) |
| — | T5 | tests | after A + B merge |

Execution: **launch A + B in parallel worktrees**, merge both, then T5. No cross-lane module overlap (globals.css touched only in B).

## GSTACK REVIEW REPORT

| Review | Trigger | Why | Runs | Status | Findings |
|--------|---------|-----|------|--------|----------|
| CEO Review | `/plan-ceo-review` | Scope & strategy | 0 | — | not run |
| Codex Review | `/codex review` | Independent 2nd opinion | 0 | — | not run |
| Eng Review | `/plan-eng-review` | Architecture & tests (required) | 1 | ✅ CLEAR | ~11 issues, 1 critical gap (boot-stuck — mitigated) |
| Design Review | `/plan-design-review` | UI/UX gaps | 0 | — | available |
| DX Review | `/plan-devex-review` | Developer experience gaps | 0 | — | not run |

- **UNRESOLVED:** 0 — D1/D2/D3 decided; sepia-in-Immersive is a noted non-blocking detail.
- **VERDICT:** ENG CLEARED — ready to implement (optionally run `/plan-design-review` on the merged skin first).
