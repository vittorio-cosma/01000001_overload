# 01000001 Overload — master state

> **Single source of truth for `/sync`.** This is a **novel-writing** project, not a
> software repo, so the section titles below are kept in the format `/sync` expects but
> filled with book content. Read "PIV loops" as **writing/rewriting iterations**.
>
> The detailed, human-facing status board is
> [`narrative arc and progression/progression.md`](narrative%20arc%20and%20progression/progression.md);
> keep it and this file in step. Deferred backlog lives in [`TODOS.md`](TODOS.md).

## 1. Project Overview

*01000001 Overload* — a literary science-fiction novel by Vittorio Cosma (first book of
a planned trilogy: `01000001`=A, `01000010`=B, `01000011`=C). A downtrodden man
discovers he is the solar system's greatest hacker, fragmented by the State into a
thousand exiled copies to bury a cure for death; when those minds crash back into him,
he must survive his own multitude. The repo holds the manuscript (`chapters/`) and a
story bible (`characters/`, `dictionary/`, `worldbuilding/`, `ideas/`, `style/`,
`narrative arc and progression/`).

## 2. Current Operational State (What is Working)

- **Repo live on GitHub**, `.docx` archive preserved in `old files/`.
- **Manuscript converted:** the working draft is split into per-chapter Markdown in
  `chapters/` (11 chapters + front matter). Formatting (italics, strikethrough, in-world
  `<slan>` markup) preserved.
- **Chapters 1–5 are canonical** (settled prose) and define the house voice.
- **Story bible built** (this pass): character files, glossary, worldbuilding + maps,
  systematised ideas, a five-part style guide, and the narrative arc + progression
  tracker. All source `.docx` notes translated to English (British spelling).
- **All 24 embedded images extracted, identified and placed** (17 portraits →
  `characters/images/`, 5 maps → `worldbuilding/maps/`, 2 → `ideas/images/`).

## 3. Current Priorities (WIP for Next PIV Loops)

*One-line pointers; full detail in [`TODOS.md`](TODOS.md) and the arc's
[`03-open-threads-and-continuity.md`](narrative%20arc%20and%20progression/03-open-threads-and-continuity.md).*

- **Priority 1 — Lock the arc.** Settle Act III shape, the missing `01000011`, the
  copy count (on-page **1,473 vs 2,207**), and the Caine-awareness / Mina-Core /
  timeline continuity contradictions. *(Caine / C41N3 spelling: settled.)*
- **Priority 2 — Align the draft half.** Rewrite chapters **6–12** into the house voice,
  consistent with 1–5 (start at `01000006: Artificial Friendship`).
- **Priority 3 — Fill bible gaps as the rewrite needs them** (empty character templates,
  ❓ glossary terms, worldbuilding open items).

## 4. Decisions & Preferences

- **2026-08-20** — `chapters/` is the **editable source of truth**; the `.docx` files
  are archive only. No separate "final manuscript" folder until we assemble a first full
  draft (avoids duplication).
- **2026-08-20** — All working notes are **translated to English**, **British spelling**
  throughout (matches the canonical chapters).
- **2026-08-20** — Geography and world lore live in a new **`worldbuilding/`** folder.
- **2026-08-20** — Embedded images are **extracted and visually identified**, not left in
  the `.docx`.
- **2026-08-20** — **`master-state.md` lives at the repo root** (not `docs/architecture/`).
  `/sync` and its `~/skills/_shared/project-state.md` contract were updated to resolve the
  root path first (legacy `docs/architecture/master-state.md` kept as a fallback for
  un-migrated repos).
- **2026-08-20** — Chapters 1–5 are treated as **canonical**; 6–12 are the right
  direction but need alignment.
- **2026-08-20** — New house rule **`style/07-avoiding-ai-tells.md`**: keep the prose
  human, strip the em dash and avoid AI-tell patterns. The heavy em-dash density in the
  early chapters (~8–15 per 1,000 words) is an **AI-rewrite artifact, not a voice
  feature** — those chapters were rewritten with AI. This **reverses** the earlier
  "em dash is a core part of the voice" line. Action: replace narrative aside-dashes
  with commas / semicolons / colons / full stops / parens across all chapters; keep an
  em dash only for genuinely interrupted *dialogue*. Sweep run 2026-08-20 (ch 1–6, 8).
