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
discovers he is the solar system's greatest hacker, whose forbidden act, running a
second living copy of himself managed by a private mini-Mindframe, pitted his own AI
against the world-governing Mindframe when he was caught, fragmenting him into a
multitude of exiled copies. When those minds crash back into his body at once, he must
survive his own multitude and reckon with a System that faithfully serves the majority
yet crushes anyone outside it. The repo holds the manuscript (`chapters/`) and a story
bible (`characters/`, `dictionary/`, `worldbuilding/`, `ideas/`, `style/`,
`craft/`), all governed by [`story-charter.md`](story-charter.md).

## 2. Current Operational State (What is Working)

- **Story charter defined** (this pass): the spine has been reset to a **minimalist
  science-fiction frame** — one technological assumption (a nanodust brain–machine
  interface); the immortality cure, interstellar travel / FTL, and aliens are **cut**.
  The central conflict is now a collision between Mike's private AI and the Mindframe that spawns
  the copies, driven by the theme of the tyranny of the majority. See [`story-charter.md`](story-charter.md).
- **Bible aligned to the charter** (this pass): character, worldbuilding, ideas,
  dictionary, style, and arc docs brought into line with the new vision. The
  **manuscript (`chapters/`) is deliberately left untouched** — it is a frozen draft,
  aligned later in a dedicated prose pass (`chapters/README.md`).
- **Repo live on GitHub**, `.docx` archive preserved in `old files/`.
- **Published online:** the repo is connected to Vercel (project `01000001_overload`,
  team `matters2`) and deploys from `main` to **https://01000001-overload.com** (domain
  registered + verified 2026-12-02). Every PR builds a preview deployment. Working rule:
  **all changes ship via a pull request — no direct commits to `main`** (see
  [`CLAUDE.md`](CLAUDE.md)).
- **Reader website is live** (the **Faraday** reading mode shipped via PRs #2–#3): per-chapter
  Markdown rendered under `web/`, deployed to the domain. A second **Immersive** mode and a design
  refresh are in **exploration** (standalone mockups in `design/mockups/`; live-app wiring planned
  in `design/immersive-mode-plan.md`) — not yet merged.
- **Licensed CC BY-NC 4.0; going public, single-author.** The repo is being made public
  for reading under Creative Commons Attribution–NonCommercial 4.0 (`LICENSE`, notice in
  `README.md`). External PRs are auto-closed
  (`.github/workflows/close-external-prs.yml`), Issues are disabled, and `main` is
  branch-protected. Archive `old files/` removed from the working tree.
- **Manuscript converted:** working draft split into per-chapter Markdown in `chapters/`
  (11 chapters + front matter); formatting preserved.
- **Chapters 1–5 are canonical** (settled prose) and define the house voice. Act I holds
  up against the new charter; the back half (6–13) is redesigned and now being written, starting
  with **ch.6 (Artificial Friendship)**.
- **Ch.6 Kudras–Moses scene complete through line 172** (2026-10-17/18): Full rooftop scene from the opening through the "Find it" closer is now clean. Session 2026-10-17 covered lines 1–136 (opening continuity fix, CIS clearance pseudocode, emotional beat, line edits). Session 2026-10-18 covered lines 137–172: sync-hypothesis exchange; resonance-threshold pseudocode; `style/06` data-gap pattern; `/edit` skill updated with "never change meaning when fixing form" rule.
- **Ch.6 Herrera section drafted and partially edited** (2026-10-24): Moses transition paragraph added between the two halves (lines 171–173). Herrera entry rewritten — bot-movement-as-tell insight; walk-back description; lift paragraph with twelve-second callback. Office paragraph tightened. Moses dramatic irony added: rooftop knowledge surfaces via interiority (*[Ward. Or one of them.]*) and his held stillness while the room reacts. Bot-as-furniture worldbuilding fix applied — officer's objection corrected (bot hides in plain sight as machinery; android would read as a person on Earth). `/ai-slop-review` skill updated: Rewrite option now proposes 3 alternatives. **Herrera section (lines 183–211) still needs further work — bot/android logic may need more passes; parts-hunt closing unedited.**
- **Style rule added — paratactic drumming** (2026-10-09): `style/07-avoiding-ai-tells.md` §2 now names the ad-copy cadence (3+ short declarative sentences in a row at similar lengths) as a distinct tell; propagated to `/write` constraint #2 and global `/ai-slop-write` / `/ai-slop-review` skills.

## 3. Current Priorities (WIP for Next PIV Loops)

*One-line pointers; full detail in [`TODOS.md`](TODOS.md).*

- **Priority 1 — Establish the narrative arc. ✅ DONE (2026-08-22).** The whole arc is now
  mapped. It was rebuilt **backwards from the ending** (last chapter fixed first, then each
  chapter before it) into a clean **12-chapter** book. Chapters 1–5 stay canonical; 6–12 are
  redesigned from scratch. The ending was also corrected: the Mindframe never doubts — it mirrors
  the majority, so the crowd's shift is what changes things; the real outcome is the **first rival
  to the one mind (Coolaid accepted as a second system)** and **Mike living** as the first legal
  outsider; the injection kills Mike alone (no cascade); the book **ends on a reflection, not a
  cliffhanger.** Map in [`chapters/beat-sheet.md`](chapters/beat-sheet.md); design law in
  `story-charter.md` §5.
- **Priority 2 — Write the back half (6–13) to the new map. ✍️ ACTIVE (started 2026-08-23 with ch.6).**
  Chapters 6–13 are redesigned; **ch.6 (Artificial Friendship) in progress** — rooftop scene clean through
  line 172; Herrera section drafted through line 211 but needs further editing passes (bot/android logic,
  parts-hunt closing). Old drafts archived in [`chapters/old-drafts/`](chapters/old-drafts/) to mine. Two
  open questions still gate the later chapters: **who Meg is** (reconceive from scratch) and whether the
  **dangerous copies get a real showdown** (see `TODOS.md`).
- **Priority 3 — Bible plant + cleanup.** Seed Coolaid / the nanodust layers / the multitude
  early enough in the prose to pay off. Fill the flagged empty character templates and glossary
  stubs. **Ferguson** and **Meg** may return as reconceived characters (`TODOS.md`).
- **Parallel track — reader-website design (not prose).** Design exploration active: merged
  dual-mode preview `design/mockups/take-i-overload.html`; **this session added responsive
  chapter/home navigation** to it. Live-app wiring is planned in `design/immersive-mode-plan.md`
  (T1–T6, not started). **PR #6 open** (`design/theme-shotgun`), not merged.

## 4. Decisions & Preferences

- **2026-12-02** — **Reader-website navigation model decided (design; PR #6, not merged).** For the
  dual-mode reader, chapter/home navigation is **responsive and device-aware** (grounded in a
  mobile/tablet UX research pass): on **phone (<640px)** the controls live in a **bottom dock** in
  the thumb zone (Contents · prev/next · Aa · mode) with a draggable progress scrubber and
  tap-/scroll-to-reveal chrome; on **tablet/desktop** they sit in the **top-right cluster** with
  Contents as an anchored popover and the measure capped so lines don't stretch. A **Contents
  sheet** (chapter list + "Cover/Home" + per-chapter progress) and an always-present
  **end-of-chapter pager** work in both modes and with JS off. **Vertical scroll is the page-turn —
  no horizontal swipe** (preserves the browser's Back gesture); Faraday's top-left stays empty.
  Demonstrated in `design/mockups/take-i-overload.html`; to be wired into the live `web/` app per
  `design/immersive-mode-plan.md` (T6).
- **2026-12-02** — **Repo going public under CC BY-NC 4.0; external contributions blocked.**
  Decision to make the GitHub repo **public** — "building in the open", so the full
  plot/bible is intentionally visible (spoilers accepted). Licensed under **Creative Commons
  Attribution–NonCommercial 4.0** (`LICENSE`; copyright + summary in `README.md`). Kept
  single-author: a GitHub Action (`.github/workflows/close-external-prs.yml`) **auto-closes
  any PR** not opened by the author; `.github/CONTRIBUTING.md` + a PR template state no
  contributions are accepted; **Issues disabled**; **branch protection** on `main` (a PR is
  required; only the author merges). Archive `old files/` (`.docx`/`.jpg`) removed from the
  working tree (still in history — acceptable, since everything is public). The visibility
  flip + repo-settings are manual `gh`/API steps, not commits.

- **2026-12-02** — **Repo now publishes online; workflow shifts to PRs-only.** The repo is
  connected to Vercel (project `01000001_overload`, team `matters2`) and deploys from `main`
  to **https://01000001-overload.com** (domain registered + verified today). **New working
  rule: every change ships via a pull request — no direct commits to `main`** (overrides the
  global "pure `.md` may land on `main`" exception). Flow: branch → PR (Vercel builds a
  preview deployment) → merge to `main` → production deploy. Recorded in a new root
  [`CLAUDE.md`](CLAUDE.md) + `README.md`. Note: the Vercel **MCP connection can't see this
  project** (token scoped to `brain-matters2*`), so verify deploys in the dashboard, not via
  MCP `list_projects`.

- **2026-10-24** — **Ch.6 Herrera section (lines 173–211) drafted and partially edited; worldbuilding fix applied.**
  Moses transition paragraph added. Herrera entry rewritten around the bot-movement-as-human-tell insight. Moses dramatic irony (*[Ward. Or one of them.]*) planted. Officer's objection corrected: the disguise is social camouflage (a bot on Earth is furniture; an android reads as a person). `/ai-slop-review` Rewrite option updated to propose 3 alternatives. **Herrera section still needs further work — bot/android logic and parts-hunt closing (lines 201–211) unedited.**

- **2026-10-18** — **Ch.6 lines 137–172 edited; resonance-threshold pseudocode; style/06 data-gap pattern; /edit skill rule added.**
  Sync-hypothesis exchange (lines 137–143) confirmed clean. New pseudocode at lines 140–145: `<slan target="IP:CIS;" query="est:prob; est:measure;" src="data:file;" core="ip:jack;" output="fov:fixed;">` queries the CIS for the resonance threshold; `<sys_log>` returns `[resonance:threshold] — DATA INSUFFICIENT / [sync:scale] — NO MODEL`; narrative beat "The two lines sit fixed in the air between them" grounds the visual overlay. "At least one got out" line rewritten (capability profile: skill set + unreachable network + fifteen years to plan). "That bot" closer tightened (cut "I think" / "really"; fixed "We'd better"). `style/06` `<sys_log>` entry extended with data-gap pattern and ch6 added to "Seen in." `/edit` skill updated: **Never change meaning when fixing form** rule added to Step 0. **Next session: line 173 (Herrera parts-hunt).**

- **2026-10-17** — **Ch.6 major rework through line 136; opening continuity fixed; style/06 extended.**
  The Kudras–Moses rooftop scene was reworked in full from line 25. Key changes: (1) **Opening continuity fix** — Jack's original first line asked about "thousands of copies" before the CIS clearance was granted, which was logically impossible. New opening has Jack asking about the Fermi Planes (public news); Kudras replies "Not a backup — not exactly"; the "one more thing" close loops back with "Not his backup, Jack / His cores." (2) **CIS clearance pseudocode** added at lines 29–31 (`query="auth:classify;"` and `<sys_auth output="confirm:approved;">`); both constructs registered in `style/06` with grammar notes. (3) **Emotional beat** at line 101 — Jack's reaction to the cascade revelation. (4) Multiple line edits: cascade paragraph, Coolaid instincts, biological Ward sentence, Kudras ethical speech. (5) Numerous proof fixes throughout. **Next session: line 137 onward.** Committed on `main`.

- **2026-10-09** — **Ch.6 rooftop opening edited; paratactic-drumming rule added to style system.**
  Ch.6 prose reviewed and hand-edited through line 25 (Jack's forehead-crease line; Kudras mechanism
  sentence; minor dialogue tweaks). New AI-tell rule — **paratactic drumming** (three or more short
  declarative sentences in a row at similar lengths = ad-copy cadence; survives punctuation; fix is
  architectural variety, not length variety) — added to `style/07` §2, `/write` constraint #2,
  and global `/ai-slop-write` / `/ai-slop-review` skills. Committed on `main`.

- **2026-08-23** — **Ch.6 reordered to the explanation; back half is now 13 chapters; writing begins
  (session 7).** Structural correction: **Mike can only be *himself* after the tangled selves are
  extracted**, so **"Mike Meets His Copy" moves to ch.8** (after "The Split"), and **ch.6 reverts to
  the old draft's form** — the **Kudras–Moses rooftop explanation** of what happened (Ward's crimes →
  off-grid on Coolaid → faked death / the Decoy → forced reintegration → the reintegration collision → the multitude),
  followed by **Herrera's parts-hunt**, under the old draft's title **"Artificial Friendship."** The book now runs to **13
  chapters** (`chapters/beat-sheet.md` reordered; from-end numbers shifted to −12…0). The Kudras
  explanation of the multitude and the majority-morality theme are kept from the old draft (already
  on-canon). **Also locked: the meteorite is 100% an accident.** The CIS's suspicion that the Fermi
  Plains strike is connected to the abduction is a **red herring** (ch.5's locked prose already plants
  the suspicion); ch.6 plays it straight but leaves Kudras unable to make it fit, and the debunk lands
  later. **Cut** the old draft's interstellar-war line, the blanked "rebel system," and the
  "farthest reaches of the galaxy" (→ intra-solar). Drafting in `chapters/01000006-artificial-friendship.md`.

- **2026-08-22** — **Arc rebuilt backwards; ending corrected; old drafts archived (session 6).**
  The back half was redesigned by working **backwards from the ending**, one chapter at a time,
  into a clean **12-chapter** book (may grow to 13–14 if the Meg rescue or the ending splits). New
  map in `chapters/beat-sheet.md`; forward order: **06** Mike meets his copy · **07** the split ·
  **08** the Arena · **09** getting Meg back (folds old 9+10) · **10** Mike & Caine make peace
  (fills the old 10→12 gap) · **11** getting ready (rebuilds old therapy #2) · **12** the second
  system (the ending). **Ending correction:** the Mindframe **never doubts** — it only mirrors the
  majority, so the climax works by **moving the crowd**, not cornering the machine; the real outcome
  is the **first rival to the one mind** (Coolaid accepted as a **second system**) and **Mike
  living** as the first legal outsider (his survival and the precedent are one event). The
  reintegration injection is **lethal to Mike alone — no cascade** to other Mikes (supersedes the
  old shared-core-cascade risk). The book **ends on a reflection, not a cliffhanger**
  (self-contained; the trilogy continues but Book 1 has no hook). **Old drafts 6+ archived** in
  `chapters/old-drafts/` (kept to mine, not canon). `story-charter.md` §5 Act III updated to match.
- **2026-08-21** — **Beat-sheet rebuilt to the new arc (session 5).** `chapters/beat-sheet.md`
  is now the **forward map** (not the old frozen-draft audit): a chapter-by-chapter beat map of
  the charter §5 arc across **13 chapters** — `01`–`03` Act I, `04`–`07` Act II, `08`–`13`
  Act III. Two chapters added to the old 12: **`11` The Realer Self** (Mike↔Caine reconcile → Mike
  decides to turn himself in — fills the old `10`→`12` gap) and **`13` Recalibration** (the climax:
  turn-in → Mina's live broadcast → reopening → off-world cliffhanger — the charter's "`08`–`12`+").
  Status per chapter: `01`–`05` ✅ canonical (deltas noted), `06`–`10`/`12` 🔧 rewrite, `11`/`13` 🆕.
  Also resolved this session: **inciting cause = accidental meteorite** (the CIS "not a coincidence"
  suspicion becomes a red herring); **"who can upload" = wording fix** (everyone uploads whole minds;
  only Mike/Caine *split & parallel-run*). Both logged in `TODOS.md`. **Superseded (2026-08-22):**
  the 13-chapter structure (with `11` The Realer Self and `13` Recalibration) was replaced by the
  backward rebuild into a clean 12-chapter book — see the 2026-08-22 entry above.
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
  **Mina's Tetride** cause. Write-up: `story-charter.md` §5. **Superseded in part (2026-08-22):**
  no cascade (the injection kills Mike alone); the Mindframe **never doubts** (the crowd shifts and
  it follows); **Mike lives** (he keeps his own system, the first legal outsider); the book ends on
  a **reflection, not a cliffhanger** — see the 2026-08-22 entry above.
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
- **2026-08-21** — **Reintegration-cascade mechanics resolved (the linchpin).** Written into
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
  the copies are a reintegration-collision replication artifact; Ferguson reassigned as a second minority.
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
and aliens are cut; the central conflict is a collision between Mike's private AI and the Mindframe that spawns
the copies, driven by the tyranny of the majority. The bible is aligned; the manuscript
(`chapters/`) is frozen this pass. Chapters 1–5 remain canonical and hold up against the
charter; 6–13 are redesigned from scratch (old drafts archived) and the writing has begun — ch.6
(*Artificial Friendship*) first. See the 2026-08-23 update below.

**Update 2026-08-21 (reintegration-cascade design session).** The blocking **linchpin is resolved** and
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

**Update 2026-08-22 (arc rebuilt backwards — session 6).** The arc was rebuilt **backwards from
the ending** into a clean **12-chapter** book (`chapters/beat-sheet.md`): the last chapter fixed
first, then each chapter before it. Chapters 1–5 stay canonical; **6–12 are redesigned from
scratch** and the old drafts are archived in `chapters/old-drafts/` (kept to mine, not canon). The
**ending was corrected**: the Mindframe never doubts (it mirrors the majority), so the climax works
by **moving the crowd**; the outcome is the **first rival to the one mind** (Coolaid accepted as a
**second system**) with **Mike living** as the first legal outsider; the reintegration injection
kills Mike alone (**no cascade**); the book **ends on a reflection, not a cliffhanger.** Charter §5
Act III updated to match. Next: **write chapters 6→12**, gated on **who Meg is** and the
**dangerous-copy showdown** question (`TODOS.md`).

**Update 2026-08-23 (ch.6 reorder + writing begins — session 7).** Writing has started. A structural
correction reshaped the back half: **Mike can only be *himself* after the tangled selves are extracted**,
so "Mike Meets His Copy" moves to **after** the split (now **ch.8**), and **ch.6 reverts to the old
draft's form** — the **Kudras–Moses rooftop explanation** of what happened, plus **Herrera's parts-hunt**
(keeping the title **"Artificial Friendship"**). The book now runs to **13 chapters** (`chapters/beat-sheet.md` reordered).
Also **locked: the meteorite is 100% an accident** — the CIS's "connection" between the Fermi Plains strike
and the abduction is a **red herring**, consistent with ch.5's already-planted suspicion; the debunk lands
later. Ch.6 prose is being drafted in `chapters/01000006-artificial-friendship.md`.

### Chapter status

*Chapters 1–5 are canonical prose. Chapters 6–13 are redesigned (map in `chapters/beat-sheet.md`)
but not yet written; the old drafts live in `chapters/old-drafts/` to mine. Titles for 6–13 are
working titles. **Reordered 2026-08-23:** ch.6 is now the Kudras–Moses explanation (old ch.6 form);
"Mike Meets His Copy" moved to ch.8 (post-split); book runs to 13 chapters.*

| # | Chapter (working title) | Status | Next action |
|---|-------------------------|--------|-------------|
| 1 | A Monotonous Life | ✅ | Voice reference; leave as-is |
| 2 | Meteorite Strike | ✅ | — |
| 3 | Therapy Session | ✅ | — |
| 4 | New And Old | ✅ | — |
| 5 | The Central Intelligence System | ✅ | — |
| 6 | Artificial Friendship | 🔧 | **In progress** — Kudras–Moses scene clean through line 172; next session from line 173 (Herrera parts-hunt) |
| 7 | The Split | ✍️ | Write: the mind-split; Caine discovers the multitude (midpoint); plant Meg |
| 8 | Mike Meets His Copy | ✍️ | Write: post-split, Mike (now himself) meets Caine as an equal; deepen Meg |
| 9 | The Arena | ✍️ | Write: divided self at scale; dangerous copies; launch the Meg rescue |
| 10 | Getting Meg Back | ✍️ | Write: the rescue; a dangerous copy interferes *(may split into two)* |
| 11 | Mike And Caine Make Peace | ✍️ | Write: reconcile as one self; Mike decides to turn himself in |
| 12 | Getting Ready | ✍️ | Write: Mina arms the broadcast (Fabiana scene); Mike readies |
| 13 | The Second System | ✍️ | Write: turn-in → broadcast → the first rival → reflection *(may split)* |

### Bible status

| Area | Status | Notes |
|------|--------|-------|
| `story-charter.md` | ✅ built | The single source of the story's design |
| `chapters/` | 🚧 in progress | 1–5 canonical; 6–13 redesigned; ch.6 being written; old drafts in `old-drafts/`; map in `beat-sheet.md` |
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
- [x] **M2 — Resolve the mechanics and the arc.** Reintegration-cascade design **done (2026-08-21)**; the arc
      **rebuilt backwards into a 12-chapter map (2026-08-22)** and the ending corrected (the
      second system; Mike lives; no cascade; reflection not cliffhanger). The old "story
      decisions" (Meg's husband, Mina's core, Ferguson) were dropped.
- [ ] **M3 — Write the back half.** Write chapters 6–13 to the new map (they are redesigned from
      scratch, not merely aligned), in the house voice, consistent with 1–5 and the charter.
      **Started 2026-08-23 with ch.6 (Artificial Friendship).**
- [ ] **M4 — First full manuscript.** Assemble a clean, consistent full draft.

### Updating this board (each session)

1. Move any chapter/bible item whose status changed.
2. Refresh §2 (**Current state**) and §3 (**Priorities**), and **Where we are now** above.
3. Bump the dates; log new tasks in `TODOS.md`; record any design change in
   `story-charter.md`.
4. Commit on the session branch and **open a PR** — nothing lands on `main` directly (see
   [`CLAUDE.md`](CLAUDE.md)); merging the PR publishes to https://01000001-overload.com.
