---
name: edit
description: Editorial pass over prose that already exists in the novel "01000001 Overload". The counterpart to /write — where /write generates, /edit evaluates. Reloads the editorial method (craft/04) and the redraft gate (style/05), picks the level of edit, works macro→micro, one concern per pass, and diagnoses and proposes rather than silently overwriting the author's final manuscript. Invoke with /edit (optionally naming a chapter/section and the pass to run).
---

# /edit — work the manuscript of *01000001 Overload* as an editor

This is the repository's own **editing** gate. Run it **before** evaluating, revising, or
polishing any prose that is **already on the page**. Its job is to reload the editorial
method and the house rulings, choose the right level of edit, work the manuscript from
macro to micro, and return a diagnosis with located, proposed changes, protecting anything
the author has already hand-corrected.

**Writer vs editor — which gate is this?** Use **`/write`** to bring new prose into being:
drafting a chapter, redrafting a large portion, discovering the story by adding words. Use
**`/edit`** (here) to work on prose that exists: diagnosing structure, tightening lines,
enforcing consistency, running the AI-tell and redraft passes. Generation and evaluation
are different jobs (`craft/04` §2); doing both at once yields neither. `/write` owns the
first; `/edit` owns the second.

This is a **creative writing** repository, not software. Ignore the global software
workflow harness (`/plan`, `/implement`, Phase 4 QA). None of it applies here.

## Step 0 — the rule that overrides everything: the editor proposes, the author disposes

Once a chapter has been drafted and the author has passed over it and made manual
corrections, **that text is the final manuscript**. An editor works *on* the author's
words; that does not license rewriting them. Your default posture is **marked suggestions
and queries**, not silent replacement.

- Treat every line already in a chapter file (`chapters/0100000X-*.md`) as the author's.
  Diagnose it, propose a change with **before → after**, and leave the decision to the
  author. Do not apply edits to hand-corrected prose unless the author **explicitly** says
  to change that specific passage.
- **Where you may edit directly:** raw, not-yet-hand-corrected material — new prose just
  generated in this session, `chapters/old-drafts/` ore — or the exact passage the author
  has named and told you to fix ("strip the em dashes from ch6", "tighten this scene").
- **Where you must only propose:** anything the author has already set. If a line looks
  like a typo, a stray dash, or an awkward beat, it may be deliberate. **Flag it, query it,
  wait.** Never silently "improve" it.
- Chapters `01000001`–`01000005` are locked canonical prose: edit only on explicit,
  specific instruction, and prefer queries over changes even then.

When in doubt, hand back the note and ask before altering a single word the author has set.

## Step 1 — reload the control plane

Read these (or re-read the relevant sections) so you edit against the settled story, not
your memory of it:

- **`master-state.md`** — the single source of truth / status board. Read §5 (chapter
  status table + latest dated update), §3 (current priorities), §4 (recent decisions).
- **`chapters/beat-sheet.md`** — the chapter map: order, titles, what each chapter must do.
  A structural edit is measured against this.
- **`story-charter.md`** — the design law (premise, canon, structure). Consult for any
  plot/world question.
- **`TODOS.md`** — deferred backlog and the continuity watch-list; log flags back here.

Canon lives in `characters/`, `worldbuilding/`, and `dictionary/glossary.md`. A consistency
edit checks every fact, name, age, place, and timeline detail against them. **Audit the
bible against the draft first** (`craft/04` §Application): revising while the bible reflects
an older iteration is the classic failure.

## Step 2 — reload the editorial method and the house style law

Read these before editing. They are the ruling:

- **`craft/04-editing-and-revision.md`** — **the method**: the editorial hierarchy, the
  drafting-vs-revising mindset, the named self-editing techniques, the line-edit hunts, the
  copyedit style sheet, and the runnable checklists (a–d). This skill *runs* that method.
- **`style/05-redraft-checklist.md`** — the per-chapter pass/fail gate. This is what a
  finished chapter must clear.
- **`style/07-avoiding-ai-tells.md`** — the em-dash ruling, the AI-tell catalogue, and the
  empty-imagery family (§8). **The pass most easily skipped. Read it every time.** The
  *operational* hunt (detect → triage → rewrite) is run by the **`/humanise`** skill,
  which the line edit dispatches as a subagent (Step 5).
- **`style/02-prose-mechanics-and-formatting.md`** — spelling, punctuation, dialogue,
  thoughts, UI text, rhythm: the copyedit reference.
- **`style/04-naming-canon-and-terminology.md`** — name-as-signal law (Michael/Mike,
  Caine/C41N3): style-sheet law for the consistency pass.
- `style/01` (voice/POV/tense), `style/03` (exposition), `style/06` (in-world markup) as
  the pass needs them.

When `style/` and `craft/` seem to conflict, **`style/` wins** here (it is the house
decision) — but log the tension rather than silently deferring.

## Step 3 — pick the level of edit and work macro → micro

Editing is a cascade; the order is **non-negotiable** (`craft/04` §1). Each upstream stage
can invalidate downstream work, so never polish a sentence a structural pass will delete,
and never proofread text a line edit will rewrite.

| Pass | What it fixes | Checklist |
|------|---------------|-----------|
| **Structural / developmental** | Scene function, order, arcs, POV, pacing, stakes, timeline. No sentence edits. | `craft/04` (a) |
| **Line edit** | Voice, rhythm, register, clarity, flow — sentence & paragraph level. | `craft/04` (b) |
| **Copyedit / consistency** | Grammar, spelling, punctuation, and canon consistency against the style sheet. | `craft/04` (c) |
| **Proofread** | Surface/typographic errors on the near-final text. | `craft/04` (d) |

Two rules govern every pass:

1. **One problem per pass.** Assign the pass a single target and hold to it. "Fix
   everything" reads overload the eye and miss more (`craft/04` §2).
2. **Read what is on the page, not what you meant.** Diagnose the text as it actually
   sits, not the intention behind it. Read openings and closings aloud; the ear catches
   what the eye skips.

If the author has not named a pass, state which level the target most needs and why (e.g.
"ch6 is structurally sound but line-level; run a line edit, then the AI-tell pass"), then
confirm before diving in.

## Step 4 — identify the target and the pass; confirm

From `master-state.md` §5 and the argument passed to `/edit`, name the specific chapter or
section under edit and the pass to run. State in one line what this edit is for and where
it sits in the cascade. If the author named a passage to fix, treat only that passage as
editable (Step 0).

## Step 5 — run the pass: diagnose, then propose

Run the chosen checklist from `craft/04`. Work as an editor, not a rewriter:

- **Structural pass** — reverse-outline the target (one sentence per scene *as it is on the
  page*), then check each scene for goal, opposition, turn, and stakes, and each seam for
  **therefore/but**, never "and then". Return an editorial note, not sentence edits.
- **Line edit** — run the hunts one at a time (`craft/04` §5): filter words (*saw, heard,
  felt, realised, watched, knew*), filler (*just, very, suddenly, began/started to, in
  order to*), earned adverbs, reflexive passive, weak *was/were*, told emotions, rhythm
  monotony, dialogue-tag hygiene, word echoes, overwriting. **For the AI-signature and
  empty-imagery sweep, dispatch the `/humanise` pass as a subagent** (the Agent tool): hand
  it the target passage, let it run detect → triage → rewrite against `style/07`, and have
  it return a tagged **before → after** list plus counts; fold those into your hand-back.
  Do not run that hunt inline — `/humanise` owns it, and it carries the same
  propose-don't-overwrite law (Step 0), so it reports rather than silently rewriting unless
  the author has authorised direct edits.
- **Copyedit / consistency** — the full checklist against the style sheet and the bible:
  British English, name canon every instance, invented-term spelling and capitalisation,
  hyphenation, numbers, dialogue punctuation, diegetic-text treatment, timeline facts.
- **Proofread** — literals only, read backwards; no re-editing.

For anything the author has set (Step 0), deliver each change as a located **before →
after** with a one-line reason, and mark genuine judgement calls as **queries** for the
author. Apply edits directly only to raw draft or an explicitly-named passage.

## Step 6 — hand back the editorial pass

Close with the editor's deliverable, not a silent diff:

- **The pass run** and its scope (which chapter, which level).
- **Diagnosis** — the editorial note (structural) or the pass result (line/copy/proof).
- **Located changes** — before → after with reasons; **queries** flagged separately for
  the author to rule on.
- **What you left untouched** of the author's hand-set prose, and why.
- **Evidence** where a count settles it, e.g. the em-dash tally:
  `grep -o '—' chapters/<file>.md | wc -l` (near zero in narration; every survivor must be
  interrupted dialogue).
- **Book-keeping** — update the status board (`master-state.md` §5), and log any continuity
  flag or scope change to `TODOS.md` and `beat-sheet.md`. Where an edit settles a canon
  fact, log it back to `characters/` / `worldbuilding/` / `dictionary/`.

Apply accepted changes to the manuscript only when the author gives the go-ahead (or the
invocation already authorised direct edits per Step 0). Commit or push only when the author
asks.

ARGUMENTS: optional — a chapter code, section, and/or the pass to run (e.g. `/edit ch6
line`, `/edit ch7 consistency`, `/edit ch6 movement B — strip em dashes`). If the pass is
omitted, diagnose which level the target needs and confirm. If the target is omitted, take
the next chapter needing edit from `master-state.md` §5.
