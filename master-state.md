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

- **Priority 1 — Revisit and establish the narrative arc.** The story holds through ch. 5,
  then loses coherence. Before any prose rewrite, rework the arc from the ground up: fix the
  **main moments / beats** and a coherent through-line for the whole book, now that the
  underlying mechanics are settled (`story-charter.md` §5). This **gates** the rewrite.
- **Priority 2 — Rewrite the back half (6–12)** into the house voice and the new arc —
  *after* Priority 1. The mechanics linchpin, **2b**, the **15-year timeline**, and the
  **nanobot-layer count** are already resolved (2026-08-21), so the rewrite is unblocked on
  the design side; it now waits on the arc.
- **Priority 3 — Bible plant + old-plot cleanup.** Seed Coolaid / the nanodust layers / the
  multitude early enough in the prose to pay off. The old-plot **story decisions** (Meg's
  husband, Mina's core, Ferguson's minority) are **dropped** with the arc revisit; Meg and
  Ferguson may return as reconceived characters (`TODOS.md`). Fill the flagged empty
  character templates and glossary stubs.

## 4. Decisions & Preferences

- **2026-08-21** — **Beat-sheet rebuilt to the new arc (session 5).** `chapters/beat-sheet.md`
  is now the **forward map** (not the old frozen-draft audit): a chapter-by-chapter beat map of
  the charter §5 arc across **13 chapters** — `01`–`03` Act I, `04`–`07` Act II, `08`–`13`
  Act III. Two chapters added to the old 12: **`11` The Realer Self** (Mike↔Caine reconcile → Mike
  decides to turn himself in — fills the old `10`→`12` gap) and **`13` Recalibration** (the climax:
  turn-in → Mina's live broadcast → reopening → off-world cliffhanger — the charter's "`08`–`12`+").
  Status per chapter: `01`–`05` ✅ canonical (deltas noted), `06`–`10`/`12` 🔧 rewrite, `11`/`13` 🆕.
  Also resolved this session: **inciting cause = accidental meteorite** (the CIS "not a coincidence"
  suspicion becomes a red herring); **"who can upload" = wording fix** (everyone uploads whole minds;
  only Mike/Caine *split & parallel-run*). Both logged in `TODOS.md`.
- **2026-08-21** — **Caste naming resolved (session 4).** The contemplative order is named in
  plain words (author rule: invent as little language as possible): **Monks** (the order —
  tech-Buddhist meditation-teachers) → **Elders** (senior monks; the rank licensed to dive the
  Mindframe) → **Council of Elders** (the governing body that monitors the Collective Mind and can
  move public opinion). **Retired:** *Thera, Philosopher, Observer, Guardian*, and *Master* as a
  rank-name. Mina = a **former Elder** cast out of the Council. Normalised across the bible +
  chapter drafts; canon in `style/04-naming-canon-and-terminology.md`; character file
  `09-mike-the-thera.md` renamed `09-mike-the-elder.md`.
- **2026-08-21** — **Specific climax issue resolved (session 3).** The Act III payload is the
  System's **monism** — one Mindframe, one rule-set on every mind and world, a state that
  **accreted by organic drift** (no founding war) and **closed the one-and-many question**. The
  climax is **not** a broadcast-speech win: **Mike turns himself in**, the System moves to
  reintegrate him (**certain** death by over-injection; **possible** shared-core cascade to all
  Mikes), and **Mina publicises it live** so the System can't bury it as before. The
  **recalibration is a reopening, not a victory** — the Mindframe readmits doubt; the question
  stays open (a reflection on the human condition). **Caine stays independent** (shadows by
  choice); **Mike is a now-legal exile** who can never rejoin the one mind. Ends on a
  **cliffhanger**: an off-world **split** forming, Mina (a Mars bot) championing an alternative,
  Mike ambivalent at its centre — seeding Book B. This revises the book to a **self-contained
  personal arc + political cliffhanger** (not fully self-contained). Consequent tasks logged
  (`TODOS.md`): retire the deep-past **Great War** (`ideas/03`; utilitarian streak re-sourced to
  the merger), rework the **influx** (Caine re-directs copies from surviving backups), trim
  **Mina's Tetride** cause. Write-up: `story-charter.md` §5.
- **2026-08-21** — **Narrative arc rebuilt top-down (session 2).** The old plot was dropped
  and the arc re-derived from premise/theme (`story-charter.md` §5, "The present-day arc").
  Decisions: **braided Mike + Caine** as protagonist (the copy is the *truer* self; "who is
  the real me?" is the engine); a **reckoning** spine carrying a Mike↔Caine
  clash-and-reconciliation plus Caine's own discovery of the multitude; all three (Mike,
  Caine, **Mina**) fight to **better** the System, Mina reclaiming her public voice to move
  the majority; **one self-contained book** (maximum impact), full payload lands here.
  **Fixed anchors:** meteorite influx, the Arena of Mikes, the public broadcast →
  recalibration. The **wife/Meg thread is KEPT as a real relationship** (reconceived from
  scratch). Three old-plot "story decisions" (Meg's husband, Mina's core, Ferguson's
  minority) **dropped**; the "implanted prejudices against the Monks" idea **retired**. Two
  content decisions deferred to dedicated sessions: **caste naming** (now resolved) and the
  **specific climax issue** (`TODOS.md` → Arc-design sessions).
- **2026-08-21** — **AI-war mechanics resolved (the linchpin).** Written into
  `story-charter.md` §5. **Coolaid** = Mike's private mini-Mindframe (a fork of the
  Mindframe's architecture, address **1001**, mirrored across hideouts + Brainfarms; name =
  the Kool-Aid joke). Four-layer **nanodust stack** (L1 Baptism → L2 off-grid/Coolaid → L3
  CIS re-link/Mindframe → L4 Caine), each blocking the one beneath; **permeation takes
  minutes** — the window where both AIs share the brain. **Death-reboot exploit:** Mike
  stages his death so the Mindframe reboots a lawful **citizen synth** (the *first* copy)
  while he lives on off-grid. **The cascade:** Coolaid (having pre-sent **Caine**, its one
  copy, off-grid) erases evidence; the Mindframe, as identity custodian, reads each edited
  brain-state as a "new mind" and instances it → the **multitude**, caged from birth in
  separate Mental Worlds. **Memory gradient:** later copies keep less, bio-Mike emptiest.
  The reset is **accidental**, the erasure **Coolaid's**, never the System's. Also settled:
  **2b** (Mindframe-node dive fingerprints Coolaid; only Mina can approach), the **15-year
  timeline** (swept manuscript + bible), and **compensation-years** (→ Herrera). **Caine
  reconciled** as the insurance self, not "the first copy".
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

**Update 2026-08-21 (AI-war design session).** The blocking **linchpin is resolved** and
written into `story-charter.md` §5 (Coolaid = private mini-Mindframe at address 1001; the
four-layer nanodust stack; the death-reboot exploit → citizen synth; the permeation-window
cascade in which the Mindframe, as identity custodian, spawns the caged multitude; the
memory gradient with bio-Mike emptiest; the accidental reset, erasure by Coolaid not the
System). The **2b** detection rule, the **15-year timeline** (swept across manuscript +
bible), and the **four nanobot layers** are settled. Compensation-years (→ Herrera),
memory-as-evidence + the memory taboo, and Elders-only diving added to the bible.

**Update 2026-08-21 (narrative-arc rebuild).** With the mechanics settled, the **arc was
rebuilt top-down** (`story-charter.md` §5, "The present-day arc"): braided **Mike + Caine**
(the copy is the truer self), a **reckoning** spine with a Mike↔Caine clash-and-reconciliation,
all three (Mike, Caine, Mina) fighting to **better** the System, and **one self-contained
book** whose climax is the public broadcast → recalibration. Fixed anchors: meteorite influx,
the Arena, the broadcast. The **wife/Meg thread is kept as a real relationship**; the three
old-plot decisions (Meg's husband, Mina's core, Ferguson) are **dropped**. Two decisions now
sit in their own sessions: the **caste naming** and the **specific climax issue** (`TODOS.md`).
The next build step is the **beat-by-beat** map — rebuild `chapters/beat-sheet.md` to the new
arc — before any prose rewrite.

**Update 2026-08-21 (specific climax issue — session 3).** The specific-issue decision is now
resolved (`story-charter.md` §5, *Act III payload — the specific issue*): the climax turns on the
System's **monism** (one mind, one rule-set, accreted by **organic drift**) and its **closing of
the one-and-many question**. **Mike turns himself in** and **Mina publicises** the System's
attempt to reintegrate/bury him, forcing a **recalibration that reopens doubt rather than winning
a policy**. **Caine stays independent; Mike becomes a legal exile.** The book is now
**self-contained on Mike's personal reckoning but ends on an off-world-split cliffhanger** (seeds
B). New follow-on tasks logged (`TODOS.md`): retire the deep-past **Great War**, rework the
**influx** (Caine re-directs copies from surviving backups), trim **Mina's Tetride** cause. The
one remaining arc-design session is the **caste naming**; then the **beat-by-beat** rebuild.

**Update 2026-08-21 (caste-naming — session 4).** The contemplative caste is canonised in plain
words — **Monks** (the order) → **Elders** (senior monks; the only rank that may dive the
Mindframe) → **Council of Elders** (governs; monitors the Collective Mind; moves public opinion).
*Thera, Philosopher, Observer, Guardian,* and *Master*-as-a-rank are **retired**; Mina is a
**former Elder**. Swept across the bible and the chapter drafts (canon in
`style/04-naming-canon-and-terminology.md`). **Both** deferred arc-design decisions are now
closed — the next build step is the **beat-by-beat** rebuild of `chapters/beat-sheet.md`.

**Update 2026-08-21 (beat-sheet rebuild — session 5).** `chapters/beat-sheet.md` is **rebuilt to
the new arc** — a forward chapter-by-chapter map (superseding the frozen-draft audit) of the
charter §5 arc across **13 chapters**: `01`–`03` Act I, `04`–`07` Act II, `08`–`13` Act III. Two
chapters added — **`11` The Realer Self** (reconciliation → Mike turns himself in) and **`13`
Recalibration** (the climax + cliffhanger) — resolving the old `10`→`12` gap. Two small story
decisions closed alongside: **inciting cause = accidental meteorite**, and **"who can upload"** =
a wording fix (everyone uploads whole minds; only Mike/Caine *split & parallel-run*). With the arc
now mapped beat-by-beat, the next build step is the **chapter-6→13 prose rewrite** (align the draft
half + write the two new chapters), gated on the still-open **enemy-copy roster** and **Meg
reconception** (`TODOS.md`).

### Chapter status

*The back half is now **unblocked** (the linchpin is resolved); the full house-voice
rewrite of 6–12 is the next prose pass. The manuscript is otherwise frozen — the one
authorised exception this pass was a targeted **15-year timeline sweep** (20 arrest-clock
references corrected across chapters).*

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
- [~] **M2 — Resolve the mechanics.** AI-war design session **done (2026-08-21)** — the
      linchpin, 2b, timeline, and nanobot-layer count are settled. Remaining: the story
      decisions Meg's husband, Mina's core, Ferguson (`TODOS.md`).
- [ ] **M3 — Align the draft half.** Rewrite chapters 6–12 into the house voice, consistent
      with 1–5 and the charter.
- [ ] **M4 — First full manuscript.** Assemble a clean, consistent full draft.

### Updating this board (each session)

1. Move any chapter/bible item whose status changed.
2. Refresh §2 (**Current state**) and §3 (**Priorities**), and **Where we are now** above.
3. Bump the dates; log new tasks in `TODOS.md`; record any design change in
   `story-charter.md`.
