# 01000001 Overload — master state

> **Single source of truth for `/sync`.** This is a **novel-writing** project, not a
> software repo, so the section titles below are kept in the format `/sync` expects but
> filled with book content. Read "PIV loops" as **writing/rewriting iterations**.
>
> The story's design law is [`story-charter.md`](story-charter.md) (the one
> technological assumption, what is in and out, the central conflict). The detailed status
> board — chapter/bible status and milestones — is **§5 below**. Deferred backlog lives in
> [`TODOS.md`](TODOS.md). These three root files are the whole control plane.

## 1. Project Overview

*01000001 Overload* — a literary science-fiction novel by Vittorio Cosma (first book of
a planned trilogy: `01000001`=A, `01000010`=B, `01000011`=C). A downtrodden man
discovers he is the solar system's greatest hacker, whose forbidden act — running a
second, living copy of himself, managed by a private mini-Mindframe — set his own AI at
war with the world-governing Mindframe when he was caught, fragmenting him into a
multitude of exiled copies. When those minds crash back into his body at once, he must
survive his own multitude and reckon with a System that faithfully serves the majority
yet crushes anyone outside it. The repo holds the manuscript (`chapters/`) and a story
bible (`characters/`, `dictionary/`, `worldbuilding/`, `ideas/`, `style/`,
`craft/`), all governed by [`story-charter.md`](story-charter.md).

## 2. Current Operational State (What is Working)

- **Story charter defined** (this pass): the spine has been reset to a **minimalist
  science-fiction frame** — one technological assumption (a nanodust brain–machine
  interface); the immortality cure, interstellar travel / FTL, and aliens are **cut**.
  The central conflict is now a private-AI-versus-Mindframe war that spawns the copies,
  driven by the theme of the tyranny of the majority. See [`story-charter.md`](story-charter.md).
- **Bible aligned to the charter** (this pass): character, worldbuilding, ideas,
  dictionary, style, and arc docs brought into line with the new vision. The
  **manuscript (`chapters/`) is deliberately left untouched** — it is a frozen draft,
  aligned later in a dedicated prose pass (`chapters/README.md`).
- **Repo live on GitHub**, `.docx` archive preserved in `old files/`.
- **Manuscript converted:** working draft split into per-chapter Markdown in `chapters/`
  (11 chapters + front matter); formatting preserved.
- **Chapters 1–5 are canonical** (settled prose) and define the house voice. Act I holds
  up against the new charter; the back half (6–12) is draft and awaits the rewrite.

## 3. Current Priorities (WIP for Next PIV Loops)

*One-line pointers; full detail in [`TODOS.md`](TODOS.md).*

- **Priority 1 — Resolve the AI-war mechanics (the linchpin).** How Mike's mini-Mindframe
  (in external compute) interacts with and wars against the System's Mindframe, given the
  wetware holds no AI. Needs a dedicated design session; blocks the back-half rewrite.
- **Priority 2 — Close the remaining story decisions.** The "2b" detection question, the
  single timeline, Meg's husband, Mina's core, Ferguson's new minority, the nanobot-layer
  count. See `TODOS.md` §Story decisions.
- **Priority 3 — Align the draft half.** Once the mechanics are settled, rewrite chapters
  **6–12** into the house voice, consistent with 1–5 and the charter.

## 4. Decisions & Preferences

- **2026-08-21** — **Repo tidy: `narrative arc and progression/` dissolved.** Its overview
  folded into [`story-charter.md`](story-charter.md), its progression board into this file
  (§5), its open threads and continuity watch-list into [`TODOS.md`](TODOS.md); the chapter
  beat sheet moved to [`chapters/beat-sheet.md`](chapters/beat-sheet.md) and the character
  arcs to [`characters/character-arcs.md`](characters/character-arcs.md). The three root
  files are now the whole control plane.
- **2026-08-20** — **Story charter adopted.** One sci-fi assumption only (nanodust BMI);
  immortality cure, interstellar/FTL, and aliens cut; Mindframe = a live tap on the
  collective thought-stream extrapolating majority ethics; the taboo = running two
  concurrent instances of one mind (they drift into separate people you cannot delete);
  the copies are an AI-war replication artifact; Ferguson reassigned as a second minority.
  Full detail in [`story-charter.md`](story-charter.md).
- **2026-08-20** — **`chapters/` is a protected, frozen manuscript** during bible/vision
  work. It is edited only in a dedicated prose pass, not during charter alignment.
- **2026-08-20** — Writing style: **avoid AI-tell phrasing** in the prose *and* in
  working notes (no aphoristic "X is the trap" constructions; keep language plain). See
  `style/07-avoiding-ai-tells.md`.
- **2026-08-20** — `chapters/` is the **editable source of truth** for the prose; the
  `.docx` files are archive only. No separate "final manuscript" folder until a first
  full draft is assembled.
- **2026-08-20** — All working notes are **translated to English**, **British spelling**
  throughout (matches the canonical chapters).
- **2026-08-20** — **`master-state.md` lives at the repo root** (`/sync` resolves the root
  path first; legacy `docs/architecture/master-state.md` kept as a fallback).
- **2026-08-20** — Chapters 1–5 are treated as **canonical**; 6–12 need alignment with
  both the settled voice and the charter.

## 5. Status board (detailed)

*Absorbed from the former `narrative arc and progression/progression.md`. The design law is
[`story-charter.md`](story-charter.md); the beat-by-beat map is
[`chapters/beat-sheet.md`](chapters/beat-sheet.md) and the character arcs are
[`characters/character-arcs.md`](characters/character-arcs.md). Update this at the end of
each session.*

**Legend:** ✅ canonical (settled prose) · 🚧 draft (needs alignment) · 📝 outline/notes ·
🔒 frozen · 🔲 to write/decide

### Where we are now

The spine has been reset to a minimalist science-fiction frame (charter): one technological
assumption (a nanodust brain–machine interface); the immortality cure, interstellar / FTL,
and aliens are cut; the central conflict is a private-AI-versus-Mindframe war that spawns
the copies, driven by the tyranny of the majority. The bible is aligned; the manuscript
(`chapters/`) is frozen this pass. Chapters 1–5 remain canonical and hold up against the
charter; 6–12 are draft and await the rewrite.

### Chapter status

*The back half is blocked by the story decisions in §3 / `TODOS.md`; the manuscript is
frozen this pass.*

| # | Chapter | Status | Next action |
|---|---------|--------|-------------|
| 1 | A Monotonous Life | ✅ | Reference for voice; leave as-is |
| 2 | Meteorite Strike | ✅ | — |
| 3 | Therapy Session | ✅ | — |
| 4 | New And Old | ✅ | — |
| 5 | The Central Intelligence System | ✅ | — |
| 6 | Artificial Friendship | 🚧 | First alignment rewrite target (after the linchpin) |
| 7 | Splitting Selves | 🚧 | Rewrite to house style; make the copy-surplus explicit |
| 8 | The Arena | 🚧📝 | Prose-out the outline; Caine unaware of the mass duplication |
| 9 | Pop-Ups Enabled | 🚧 | Reconcile the "wife" reveal with ch. 10 |
| 10 | Saving Meg | 🚧📝 | Prose-out; land the emotional beat; develop or cut Mina's core |
| 11 | — | 🔲 | Decide: missing chapter or mis-number *(deferred)* |
| 12 | Therapy Session #2 | 🚧📝 | Full draft; drop the Vega reflection, reframe on the System's blind spots |

### Bible status

| Area | Status | Notes |
|------|--------|-------|
| `story-charter.md` | ✅ built | The single source of the story's design |
| `chapters/` | 🔒 frozen | Protected manuscript + `beat-sheet.md` companion; prose not edited during bible work |
| `characters/` | ✅ aligned | 13 files + index + `character-arcs.md`; Ferguson reassigned; some empty templates flagged |
| `dictionary/` | ✅ aligned | Glossary; alien-life / interstellar entries cut; several ❓ stubs remain |
| `worldbuilding/` | ✅ aligned | Intra-solar only; interstellar systems (Vega/Altair/Proxima) cut |
| `ideas/` | ✅ aligned | Immortality/aliens/interstellar cut; central conflict reframed |
| `style/` | ✅ aligned | Voice, mechanics, worldbuilding, naming, avoid-AI-tells, redraft checklist |
| `craft/` | ✅ reference | Writing / worldbuilding / literary-SF / editing best-practice manual |

### Milestones

- [x] **M0 — Repo & conversion.** GitHub; `.docx` → Markdown; build the story bible. *(2026-08-20)*
- [x] **M1 — Story charter.** Reset the spine to one sci-fi assumption; cut immortality /
      interstellar / aliens; reframe the central conflict; align the bible. *(2026-08-20)*
- [ ] **M2 — Resolve the mechanics.** The AI-war design session + the remaining story
      decisions (`TODOS.md`).
- [ ] **M3 — Align the draft half.** Rewrite chapters 6–12 into the house voice, consistent
      with 1–5 and the charter.
- [ ] **M4 — First full manuscript.** Assemble a clean, consistent full draft.

### Updating this board (each session)

1. Move any chapter/bible item whose status changed.
2. Refresh §2 (**Current state**) and §3 (**Priorities**), and **Where we are now** above.
3. Bump the dates; log new tasks in `TODOS.md`; record any design change in
   `story-charter.md`.
