---
name: check-science
description: Scientific-continuity audit for the novel "01000001 Overload". Scans the manuscript against the real-paper library in research/axes/ and the charter's canon rule, in both directions — storyline → evidence and evidence → storyline — to validate what is grounded and surface where the two disagree. Classifies every science-touching beat as grounded, a declared divergence, an undeclared contradiction, a breach of the one-impossibility budget, a missing-grounding research gap, or a stale/unverified citation; locates each by file:line; and hands back a decision list. Read-only on the author's prose — it flags and proposes, never rewrites (the counterpart posture to /edit, which holds the pen). It may update its own ledger: the research-library divergence notes, the TODOS continuity watch-list, and new playbook queries for gaps. Invoke with /check-science (optionally naming a chapter or an axis to scope the scan).
---

# /check-science — audit the manuscript against the evidence library

This is the repository's **scientific-continuity** gate. Run it to cross-check the
manuscript of *01000001 · Overload* against the standing library of real, citable papers
in [`research/axes/`](../../../research/axes/) and the charter's canon rule, and to report
where the storyline and the evidence **agree, deliberately diverge, or quietly contradict**
each other.

**Where this sits among the gates.** `/write` *generates* prose; `/edit` *evaluates* prose
craft; `/check-science` (here) audits the **factual spine beneath the prose** — not whether
a sentence reads well, but whether the science it leans on is grounded by a paper we hold,
is a divergence we meant, or is a contradiction we did not. It is the enforcement arm of the
research library: the library files the evidence, this gate holds the manuscript to it.

This is a **creative writing** repository, not software. Ignore the global software workflow
harness (`/plan`, `/implement`, Phase 4 QA). None of it applies here.

## Step 0 — the remit: audit, do not rewrite

`/check-science` is an **auditor**, not an editor. It reads the author's manuscript and
**flags**; it does **not** change a word of chapter prose. This is the opposite posture to
`/edit` (which holds the pen): a science audit that quietly rewrote a scene would destroy
the very thing it is meant to check.

- **Never edit `chapters/0100000X-*.md`.** Not to "fix" a contradiction, not to tighten a
  claim. Surface it and propose; the author (via `/edit` or by hand) decides.
- **You may update the audit's own ledger** — this is its domain, not the author's prose:
  - the **Divergence from canon** note on a paper in `research/axes/*.md`, when the scan
    establishes a deliberate departure that was not yet written down;
  - the **continuity watch-list** in `TODOS.md`, where findings are logged;
  - new **queries** in `research/consensus-search-playbook.md` for a grounding gap the scan
    exposes (so the next research pass knows what to go find).
- **Verify before you lean on a paper.** The library rule holds (`research/README.md` §3):
  cite only papers that exist, with a working link. If the audit wants to invoke a *new*
  paper to settle a point, resolve it against Crossref/OpenAlex first and file it the normal
  way; never invent a citation to win an argument. Mark anything unconfirmed `⚠ unverified`.
- **Propose prose fixes as queries, never as edits.** Where a line should change, write the
  recommended before → after into the hand-back for the author, and leave the page alone.

## Step 1 — reload the control plane

Read these (or re-read the relevant sections) so you audit against the settled story, not
your memory of it:

- **`story-charter.md`** — the design law. **§1 (the one technological assumption)** and
  **§2 (what is out, and why)** are the spine of this whole gate; read them first and in
  full. §3 (the world) and §5 (the arc) for the mechanics the science grounds.
- **`master-state.md`** — the status board. §5 for which chapters are drafted and which are
  locked canonical; §2 for the standing note that the manuscript is a **frozen draft** to be
  aligned in a later prose pass (so some beats may still carry pre-rewrite content).
- **`chapters/beat-sheet.md`** — the chapter map, for placing a flagged beat in the arc.
- **`TODOS.md`** — the deferred backlog and continuity watch-list; findings are logged here.

Canon lives in `characters/`, `worldbuilding/`, and `dictionary/glossary.md`. A term's
in-world meaning is settled there, not guessed.

## Step 2 — the arbiter: the charter outranks the paper

The research library states the rule this gate enforces (`research/README.md`): **nothing in
`research/` is canon. Science *informs* the story; it never overrides the charter. Where a
paper and the charter disagree, the charter wins and the paper is noted as a divergence.**

So a mismatch between the prose and a paper is **not automatically a problem.** It is a
problem only when it is one of these:

1. **Undeclared divergence** — the prose departs from what a held paper shows, and that
   departure is *not* written down in that paper's **Divergence from canon** note. The fix is
   usually to the *note*, not the prose: document the deliberate departure so it reads as a
   choice, not an error.
2. **A second impossibility** — the charter grants exactly **one** thing today's science
   cannot do: a full-fidelity read/write nanodust BMI (charter §1). Everything else must be
   *plausible extrapolation*. If the prose quietly assumes a **second** impossibility, that
   breaches the budget — and §2 names the ones already cut (the immortality/ageing cure,
   interstellar travel / FTL, aliens). A frozen-draft chapter still carrying a deleted thread
   (an alien virus, a star system, a cure for death) is exactly this finding.
3. **A plain factual error** — a science claim that is simply wrong by current understanding
   *and* is not serving a deliberate conceit. The standard is plausibility, not proof: "could
   this follow from today's science by reasonable extrapolation?" If no, and nothing in the
   charter sanctions it, flag it.

Agreement, and *declared* divergence, both pass. Report them too — validation is half the job.

## Step 3 — build the evidence map

Load the library and turn it into a checklist. Read `research/README.md` (the canon rule and
the paper-note shape), `research/consensus-search-playbook.md` (the eight axes and the exact
story mechanic each one grounds), and **every** `research/axes/0[1-8]-*.md`.

For each stored paper, capture the four fields the note already carries:

- **Grounds** — the story mechanic / charter § / dictionary term it informs. *(this is the
  hook that ties the paper to a place in the manuscript.)*
- **Finding** — the one result that matters.
- **Why it matters here** — how it anchors the fiction.
- **Divergence from canon** — the departure already declared (may be empty).

The eight axes and their mechanics (playbook headings): **1** tech — BMI, uploading, synths,
comms · **2** psychology — the divided self, minutes-fast copy drift, real/virtual confusion,
savant-memory-beside-amnesia · **3** political science — monism, the minority cost,
self-determination · **4** game theory — two-AI collision, the taboo-as-commitment, the
crowd flip (~25%), the Arena · **5** philosophy of identity — continuity-carries-identity,
fission, moral status of a copy · **6** AI alignment — tap-and-extrapolate the majority's
values, aggregation fails the minority, the faithful-tap doubt · **7** neuroscience — the
memory purge, reconsolidation window, cortical parcellation (copy count), pre-verbal thought,
engram editing · **8** surveillance/info — the baptism link, memory as evidence, chilling
effect, the First Principle (free energy / negentropy), data ownership.

## Step 4 — identify the surface to scan

Default scope is the **whole drafted manuscript** — every `chapters/0100000X-*.md` marked
drafted in `master-state.md` §5 (chapters 1–6 at time of writing; 1–5 locked canonical, 6 in
progress). If `/check-science` was given a **chapter** (`/check-science ch6`), scan that
chapter against all axes. If given an **axis** (`/check-science axis 7`), scan the whole
manuscript for that axis's mechanics only. State the chosen scope in one line.

For a full-manuscript sweep, the read can be large. You may dispatch **read-only** subagents
to keep context clean — one per axis, or one per chapter — each handed the evidence map from
Step 3 and this method, returning located findings in the Step 5 taxonomy (the pattern `/edit`
uses to dispatch `/humanise`). Subagents **read and report**; they never edit. Fold their
findings into one report yourself. For a single named chapter or axis, just run it inline.

## Step 5 — cross-check, both directions

Run the scan **both ways** — each direction catches what the other misses.

**A. Storyline → evidence.** Walk the prose for every science-touching beat: a mechanic, a
claim about mind/memory/identity, a piece of world-physics, a number. For each, ask: which
axis and paper grounds it? Then classify (Step 2's arbiter decides). A beat with no paper
behind it is not automatically wrong — but if it leans on science, it is a **grounding gap**
worth a query.

**B. Evidence → storyline.** Walk each paper's **Grounds** hook and find where that mechanic
appears in the prose. Does the manuscript honour the finding, or contradict it? Is the
declared divergence still accurate to what the prose actually does? Papers whose mechanic has
**not yet appeared** in drafted prose are **coverage notes**, not faults — the beat may be in
an unwritten chapter; record it so later drafts know the evidence is waiting.

Classify every finding into one verdict, and locate it (`chapters/<file>:line` for prose, the
axis file + paper title for evidence):

| Verdict | Meaning | Default action |
|---------|---------|----------------|
| ✅ **Grounded** | prose agrees with a held paper | note it; no action |
| ✅ **Declared divergence** | prose departs, and the note already says so | confirm the note still matches |
| ⚠ **Undeclared divergence** | prose departs, note is silent | **propose the divergence note** (axis file) |
| ⚠⚠ **Second impossibility** | prose assumes a hand-wave beyond the one BMI grant (charter §1–2) | **flag to author** — breaks the budget |
| ⚠ **Factual error** | wrong by current science, not a conceit | **flag to author** with the correcting source |
| 🔎 **Grounding gap** | science-leaning beat, no paper behind it | **propose a playbook query** |
| 🕓 **Coverage note** | paper's mechanic not yet in drafted prose | record for later chapters |
| 🚩 **Stale / unverified citation** | paper no longer supports its filing, or is `⚠ unverified` | **flag for re-verification** |

Assign a severity in plain terms (breaks canon / weakens plausibility / tidy-up) so the
author can triage.

## Step 6 — hand back the audit

Close with the auditor's deliverable — a report the author can act on, not a rewritten
manuscript:

- **Scope & coverage** — what was scanned (which chapters, which axes), and confirmation that
  both directions (Step 5 A and B) were run. If a chapter or axis was out of scope, say so.
- **Scorecard** — counts per verdict (e.g. "11 grounded, 2 declared divergences, 1 undeclared,
  1 second-impossibility, 3 grounding gaps"). Lead with the health of the spine.
- **Findings** — a table or located list: each with `file:line` (or axis + paper), the mechanic,
  the paper it ties to, the verdict, the severity, and the recommended action. Order by
  severity: breaches of canon first, tidy-ups last.
- **Decision list for the author** — the handful of calls only the author can make, each one
  line: approve a proposed divergence note, rule on a second-impossibility flag, approve a
  prose before → after, greenlight a research query.
- **Book-keeping applied** — the ledger updates you made in your own domain (Step 0): divergence
  notes added to `research/axes/*.md`, findings logged to `TODOS.md`, queries added to the
  playbook. List them. Everything touching chapter prose stays a proposal, never an applied edit.

Remember the frozen-draft caveat (`master-state.md` §2): a contradiction in an unaligned draft
chapter may be known and parked for the later prose-alignment pass. Flag it anyway, but say so,
so the author is not re-told what they already deferred. Commit or push only when the author asks.

ARGUMENTS: optional — a chapter code or an axis to scope the scan (e.g. `/check-science ch6`,
`/check-science axis 7`, `/check-science surveillance`). If omitted, scan the whole drafted
manuscript against all eight axes.
