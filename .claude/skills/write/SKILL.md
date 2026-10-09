---
name: write
description: Pre-flight before generating new prose for the novel "01000001 Overload" — drafting a chapter or redrafting a large portion from scratch. The counterpart to /edit — where /edit evaluates prose that already exists, /write brings new prose into being. Reloads the control plane and the house style law, restates the hard constraints (em dashes to zero, no AI-tells, present tense, close third, British English), protects the user's hand-edited manuscript, then greenlights the next bit. Invoke with /write (optionally naming a chapter or section).
---

# /write — greenlight the next bit of *01000001 Overload*

This is the repository's own **writing** gate — the writer's desk. Run it **before**
generating new prose: drafting a chapter, or redrafting a large portion from scratch. Its
job is to reload the rules we have already agreed and settled in the repo, restate the
constraints that are easy to backslide on, protect anything the author has already
hand-corrected, and then let the writing begin.

**Writer vs editor — which gate is this?** Use **`/write`** (here) to bring new prose into
being: drafting, redrafting a large portion, discovering the story by adding words. Use
**`/edit`** to work on prose that already exists: diagnosing structure, tightening lines,
enforcing consistency, running the AI-tell and redraft passes as an editor. Generation and
evaluation are different jobs (`craft/04` §2); doing both at once yields neither a good
draft nor a good edit. `/write` generates; `/edit` evaluates. When a turn is really about
improving text already on the page, stop and reach for `/edit`.

This is a **creative writing** repository, not software. Ignore the global software
workflow harness (`/plan`, `/implement`, Phase 4 QA). None of it applies here.

## Step 0 — the rule that overrides everything: the author's edits are final

Once a chapter has been drafted and the author has passed over it and made manual
corrections, **that text is the final manuscript**. Do **not** touch it. Do not "improve"
it, restyle it, re-flow it, or fold it into a rewrite. This includes fixing what look like
typos, dashes, or awkward lines: they may be deliberate.

- Treat every line already in a chapter file (`chapters/0100000X-*.md`) as the author's,
  not yours, unless the author **explicitly** tells you to change that specific passage.
- When asked to "continue" or "write the next bit", **add** new prose; leave existing
  prose alone.
- If you believe an existing line breaks canon or style, **flag it** to the author and
  wait. Never silently edit it.
- Chapters `01000001`–`01000005` are locked canonical prose regardless.

When in doubt, ask before altering a single word the author has already set.

## Step 1 — reload the control plane

Read these (or re-read the relevant sections) so you know exactly where the book is and
what comes next:

- **`master-state.md`** — the single source of truth / status board. Read §5 (chapter
  status table + latest dated update), §3 (current priorities), §4 (recent decisions).
- **`chapters/beat-sheet.md`** — the chapter map: order, titles, what each chapter must do.
- **`story-charter.md`** — the design law (premise, canon, structure). Consult for any
  plot/world question.
- **`TODOS.md`** — deferred backlog and continuity watch-list.

Canon lives in `characters/`, `worldbuilding/`, and `dictionary/glossary.md`. Check them
before inventing or restating any fact, name, age, place, or timeline detail.

## Step 2 — reload the house style law

Read these before drafting. They are short and they are the ruling:

- **`style/01-voice-pov-and-tense.md`** — narrative voice, POV, tense, tone.
- **`style/02-prose-mechanics-and-formatting.md`** — spelling, punctuation, dialogue,
  thoughts, UI text, rhythm.
- **`style/07-avoiding-ai-tells.md`** — keeping the prose human: the em-dash ruling and
  the AI-tell catalogue. **This is the one most easily backslid on. Read it every time.**
- **`style/05-redraft-checklist.md`** — the pass/fail gate for a finished chapter.
- `style/03` (exposition), `style/04` (naming canon), `style/06` (in-world markup) as the
  passage needs them. Craft principles live in `craft/`; the editing *method* (`craft/04`)
  is what **`/edit`** runs — a writing turn only needs the generative craft here.

When `style/` and `craft/` seem to conflict, **`style/` wins** here.

## Step 3 — restate the hard constraints (say them back before writing)

These are the constraints the author has explicitly called out. Restate them to yourself
(and briefly to the author) at the start of a writing turn, then hold to them:

1. **Em dashes drive to zero in narration and interior prose.** Replace each with the mark
   the sentence actually wants: comma (light aside), semicolon (joined clauses), colon
   (a reveal or list), full stop (a hard break), or parentheses (a true digression). Keep
   an em dash **only** for genuinely interrupted or cut-off *dialogue* (`"You can't just—"`).
   Trailing-off takes an ellipsis `…`, not a dash. (`style/07` §1.)
2. **Minimise AI syntax and lingo.** No "not X, but Y" antithesis, no autopilot tricolons,
   no self-answered rhetorical questions, no fortune-cookie closers, no relentless
   symmetry, no paratactic drumming (three or more short declarative sentences in a row
   at similar lengths — the ad-copy cadence; a semicolon between two equal-weight clauses
   does not fix it; vary the *architecture*, not just the length). Avoid the
   "tapestry"/"delve" word clusters and the copula dodge (*serves as/stands as*). Cut
   hedges and boosters (*often, arguably, pivotal, fascinating*). (`style/07` §2–§6.)
3. **Present tense, close third, one POV per scene.** No head-hopping. Past tense only for
   a true flashback. (`style/01`.)
4. **British English** throughout (colour, realise, centre, defence, grey, towards).
5. **Human, not neutral.** Keep a point of view; let the narration judge, and occasionally
   be wrong. Concrete, particular detail over stock sensation. Resist the Urge to Explain:
   say it once, leave the gap, trust the reader. (`style/07` §4–§5, `style/03`.)
6. **Minimal invented vocabulary.** Reuse ordinary present-day words; coinages clutter the
   reader's mind. New coinages must go in `dictionary/glossary.md`, and match existing
   canon spelling.
7. **Keep the earned devices.** The narrator's occasional real philosophical aside,
   free-indirect interiority, `[bracket]` read-outs, and `<angle-tag>` overlays are house
   signature, not tells. Do not "AI-purge" those away.

## Step 4 — identify the next bit and confirm

From `master-state.md` §5 and `beat-sheet.md`, name the specific chapter or section to be
written next (or use the argument passed to `/write`). State in one line what this bit must
accomplish and where it sits in the arc. If the author gave a starting point or an intro to
preserve, keep it verbatim.

## Step 5 — write

Draft in the house voice. Mine `chapters/old-drafts/` for material but treat it as raw ore,
not canon. Never overwrite the author's hand-edited prose (Step 0).

## Step 6 — light self-audit before handing back

Generation and evaluation are separate jobs, so keep this pass light: a writer's sanity
check on fresh prose, not a full edit. Catch the obvious tells and the drift; leave the
deep multi-pass revision to **`/edit`**.

- **Em-dash count:** `grep -o '—' chapters/<file>.md | wc -l`. In narration this should be
  near zero; every survivor must be interrupted dialogue.
- **AI-tell hunt** (`style/07` §7): search for "not X, but Y", stacked tricolons, hollow
  rhetorical questions, aphoristic closers, "tapestry"/"delve" words, hedges/boosters.
- **Read the openings and closings aloud** for rhythm.
- **Banned-drift scan:** no content that contradicts the settled canon (no interstellar /
  rebel-system / Great-War / immortality / alien material; timelines and ages as per the
  bible).
- Update the **status board** (`master-state.md` §5) and, if scope changed, `TODOS.md` and
  `beat-sheet.md`.

For the full redraft gate (`style/05`) and the line/copy/consistency passes, hand the
finished draft to **`/edit`** — that is the editor's work, and doing it here mid-generation
splits the writer's attention and weakens both.

## Output

Open with a one-line confirmation of the constraints and the target bit, write the prose,
then close with the self-audit result (em-dash count, AI-tell pass, what you left untouched
of the author's text). Commit or push only when the author asks.

ARGUMENTS: optional — a chapter code, title, or section to write next (e.g. `/write ch6 movement B`). If omitted, take the next bit from `master-state.md` §5.
