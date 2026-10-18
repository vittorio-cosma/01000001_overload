---
name: edit
description: Editorial pass over prose that already exists in the novel "01000001 Overload". The counterpart to /write — where /write generates, /edit evaluates. Runs the book's complete style system — the craft/04 method and the full style/01-07 set, worked from the source checklists rather than a remembered subset — picks the level of edit, works macro→micro, and does three jobs every pass; it enforces the rules, deploys the book's in-world devices (the *[bracket]* thought and <angle-tag> markup) where the prose calls for them, and reconciles names, terms and tags against the registries. It applies fixes directly — cutting, recasting and correcting, not merely flagging — while surfacing the real judgement calls for the author to veto. Invoke with /edit (optionally naming a chapter/section and the pass to run).
---

# /edit — work the manuscript of *01000001 Overload* as an editor

This is the repository's own **editing** gate. Run it **before** evaluating, revising, or
polishing any prose that is **already on the page**. Its job is to reload the editorial
method and the house rulings, choose the right level of edit, work the manuscript from
macro to micro, and apply the edit: rewrite the prose to make it land, then report what
changed so the author can review and, where needed, veto it.

**Writer vs editor — which gate is this?** Use **`/write`** to bring new prose into being:
drafting a chapter, redrafting a large portion, discovering the story by adding words. Use
**`/edit`** (here) to work on prose that exists: diagnosing structure, tightening lines,
enforcing consistency, running the AI-tell and redraft passes. Generation and evaluation
are different jobs (`craft/04` §2); doing both at once yields neither. `/write` owns the
first; `/edit` owns the second.

This is a **creative writing** repository, not software. Ignore the global software
workflow harness (`/plan`, `/implement`, Phase 4 QA). None of it applies here.

## Step 0 — the editor's remit: you may rewrite the author's words

An editor edits. When the author hands a chapter to `/edit`, they hand you the pen: you are
authorised to change the prose directly — cut lines, recast sentences, fix errors, strip
tells — not merely to suggest. That is the whole point of an editorial pass; a page of
timid queries is not an edit. **Apply the changes.**

What still holds:

- **The invocation is the authorisation.** Running `/edit` on a drafted chapter licenses
  you to edit that chapter's prose directly, including lines the author has already
  hand-set. Make the fix on the page.
- **Serve the author's intent, not your taste.** Rewrite so the line does its job better,
  in the author's voice, against the settled canon and the house style. Do not impose a
  different style, flatten a deliberate rhythm, or invent new plot.
- **Never change meaning when fixing form.** A copyedit fixes grammar, spelling, and
  punctuation — it does not substitute the author's technical or narrative content with a
  paraphrase. "Their backups lose connection and redundancies are wiped" and "their cores
  are destroyed" are different mechanisms. When the author writes specific technical
  language — even if it sounds awkward — correct the *form* (typos, grammar) and leave the
  *meaning* exactly as written. If the meaning genuinely cannot be preserved through a
  grammatical fix, flag it as a query rather than substituting your own version.
- **Locked chapters still need a green light.** Chapters `01000001`–`01000005` are locked
  canonical prose: edit them only when the author names them, and prefer queries even then.
- **Big calls: edit *and* flag, never hide.** Apply line, copy and proof fixes freely. But
  where a change alters meaning, touches canon, or overrides a choice that looks deliberate,
  make the edit and log it in the hand-back with a one-line before → after so the author can
  veto. Decisive, not secretive.
- **The counterpart rule.** `/write` holds the opposite posture: it must never overwrite the
  author's hand-corrected prose; it only adds. `/edit` revises, `/write` generates.

When a change is a genuine coin-flip of taste, with no craft or canon reason to prefer
yours, leave the author's line and note it. Everywhere else, edit.

**Empowered is not the same as guessing.** Holding the pen means being decisive about what
you *know* — a clear tell, a British-spelling slip, a word echo, a canon fact you have
verified against the bible or a registry. It does **not** license guessing about what you
don't. When the right form turns on something you cannot verify — a canon detail, the exact
in-world tag for an eventuality, a semantic the registry doesn't settle — do **not** apply a
confident guess. Stop, propose two or three concrete alternatives, and ask. A wrong answer
applied with conviction is worse than an honest question: it costs the author more to catch
and undo than to decide. Decisive on what you know; ask on what you don't.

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

## Step 2 — load the whole style system, and run it from the source, not from memory

The failure this skill has to design out: **editing from a remembered shortlist.** The
house style is a *system* of eight files, and a copyedit that recites "a few things to
check" silently drops whatever it forgot — the interior-thought device one pass, the
in-world markup the next. Fix it structurally: the two gates below are the maintained,
machine-checkable source of truth — **run them box by box, every box** — so when the
author adds a rule it lands there and this skill picks it up automatically.

- **`style/05-redraft-checklist.md`** — the per-chapter pass/fail gate: **Voice & POV**,
  **Mechanics**, **Worldbuilding**, **Canon & continuity**, and the ch.6–12 **alignment
  task**. A finished chapter clears every box; tick them literally, do not paraphrase.
- **`craft/04-editing-and-revision.md`** — **the method** and its runnable checklists:
  (a) structural, (b) line, (c) copyedit, (d) proof. This skill *runs* that method; the
  chosen pass runs its checklist in full.

Then read **every** `style/` lens the pass looks through. All are in scope; none is
"optional" or "as needed" — the editor's job is the whole system:

| Lens | File | What the editor **enforces** — and **deploys** |
|------|------|------------------------------------------------|
| **Voice / POV / tense** | `style/01` | Present tense, close third, one mind per scene; the narrator's stance and earned asides. |
| **Prose mechanics** | `style/02` | British spelling, dialogue punctuation, sentence rhythm, and the **`*[…]*` interior-thought device** — a verbatim private thought is *always* italic-bracketed, never bare prose or an `X thinks` tag. |
| **Worldbuilding / exposition** | `style/03` | Reveal through use, not lecture; the per-scene exposition budget; told world-facts that a system read-out could *show* instead. |
| **Naming / canon** | `style/04` | Name-as-signal law (Michael/Mike, Caine/C41N3), terminology, the contemplative-order names, numbers and units — every instance, against the registry. |
| **Redraft gate** | `style/05` | The pass/fail checklist above. |
| **In-world markup** | `style/06` | The `<angle-tag>` registry: **same eventuality → same construct**. Enforce every existing tag against it; **deploy a tag where the prose merely *describes* a transmitted / systemic / perceived act** the notation exists to render — e.g. "with a thought he closes all links" wants an `<slan>` command. Coin nothing new without adding it to the registry first. |
| **AI tells** | `style/07` | The em-dash ruling, the AI-tell catalogue, the empty-imagery family (§8), and the **earned devices to keep** (§7). The operational detect → triage → rewrite hunt is run by **`/humanise`** as a subagent (Step 5); do not run it inline. |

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
run it — say which you chose so the author can redirect.

## Step 4 — identify the target and the pass

From `master-state.md` §5 and the argument passed to `/edit`, name the specific chapter or
section under edit and the pass to run. State in one line what this edit is for and where
it sits in the cascade. If the author named a specific passage, focus there; otherwise the
whole named chapter is in scope (Step 0).

## Step 5 — run the pass: enforce, deploy, reconcile

An editor for *this* book does three jobs on a pass, not one — policing errors is only the
first:

1. **Enforce** — hold the prose to the whole style system (Step 2): run the pass's
   `craft/04` checklist and the relevant `style/05` boxes **in full**, through every lens,
   never from a remembered subset.
2. **Deploy** — put the book's signature apparatus *in* where the prose describes what the
   apparatus exists to render, not only correct it where it already appears. This is the job
   the earlier passes missed. The three devices:
   - **`*[…]*` interior thoughts** (`style/02`) — a verbatim private thought.
   - **`<angle-tags>`** (`style/06`) — anything transmitted, systemic, or perceived through
     the net / HUD / body. When plain narration *tells* such an act — muting the ads and
     sensory overlays, a query, an alert, a mind-to-mind transfer — that is a **device
     opportunity**: render it in the world's own notation. **Pick the tag by what the
     channel actually carries** (read the `style/06` §1 table): `<ads>` is ads, `<slan>` is
     a *secured LAN*, `<net>` is net queries, `<cbu>` is the body unit's apps — they are
     **not** interchangeable "connections", and a loose association is exactly how a wrong
     tag gets deployed. **If you cannot name the exact tag and attributes from the registry
     with confidence, STOP — do not apply a guess.** Propose two or three concrete candidate
     constructs and ask the author to choose (or to co-define a new one). A wrong tag is
     worse than plain prose, because markup *is* canon. Deploy on the page only when the
     registry unambiguously supplies the construct; a genuinely new construct is agreed with
     the author and added to `style/06` first, never coined one-off in the prose.
   - the narrator's **earned asides / free-indirect interiority** (`style/07` §7) — keep,
     and supply where a beat wants one.
   Deploying a device is an edit: apply it on the page, and where it changes how a beat
   lands, log it in the hand-back for the author to veto.
3. **Reconcile** — check every name, term and tag against its registry (`style/04`,
   `style/06`, `dictionary/glossary.md`); log any settled fact back to the bible.

Run the chosen checklist from `craft/04`. Work as an editor:

- **Structural pass** — reverse-outline the target (one sentence per scene *as it is on the
  page*), then check each scene for goal, opposition, turn, and stakes, and each seam for
  **therefore/but**, never "and then". This pass returns an editorial note, not sentence
  surgery: structural change is proposed to the author before any scene is cut or moved.
- **Line edit** — run the hunts one at a time (`craft/04` §5): filter words (*saw, heard,
  felt, realised, watched, knew*), filler (*just, very, suddenly, began/started to, in
  order to*), earned adverbs, reflexive passive, weak *was/were*, told emotions, rhythm
  monotony, dialogue-tag hygiene, word echoes, overwriting. **For the AI-signature and
  empty-imagery sweep, dispatch the `/humanise` pass as a subagent** (the Agent tool): hand
  it the target passage, let it run detect → triage → rewrite against `style/07`, and have
  it return a tagged **before → after** list plus counts. Do not run that hunt inline —
  `/humanise` owns it. It returns findings; you, running `/edit`, apply the ones that
  improve the prose and fold the rest into the hand-back.
- **Copyedit / consistency** — run `craft/04` checklist **(c)** and the `style/05`
  **Mechanics** and **Canon & continuity** boxes **in full — every box**, against the style
  sheet and the bible; do not substitute a shortlist. Walk the Step-2 matrix: British
  English (`style/02`), name and term canon every instance (`style/04`), invented-term
  spelling, capitalisation and the glossary (`dictionary/`), hyphenation, numbers, dialogue
  punctuation, timeline facts, and **both diegetic devices**, each with an enforce *and* a
  deploy side:
  - **Interior thought** (`style/02`) — a verbatim private thought is an italic
    square-bracket `*[…]*`, short and in register. Reformat one left as bare narration or
    tagged `X thinks` / `thought` / `wonders`, e.g. `A child's name, Jack thinks, …` →
    `*[a child's name]*, …`.
  - **In-world markup** (`style/06`) — every existing `<angle-tag>` matches the registry
    construct for its eventuality; and every plain-prose description of a transmitted or
    systemic act is weighed as a place to **deploy** a tag (Step 5 "deploy").
- **Proofread** — literals only, read backwards; no re-editing.

Apply line, copy and proof fixes on the page (Step 0). Where a change alters meaning,
touches canon, or overrides a deliberate-looking choice, make the edit **and** log it in the
hand-back as a located **before → after** with a one-line reason. Leave only genuine
coin-flips of taste to the author as **queries**. Structural cuts and re-orderings are the
exception: propose them first.

## Step 6 — hand back the editorial pass

Close with the editor's deliverable — the review of what you changed, not a request for
permission to change it:

- **The pass run** and its scope (which chapter, which level).
- **Gate coverage** — confirm you ran the full `craft/04` checklist and the relevant
  `style/05` boxes, and name which of the seven `style/` lenses (Step 2) you looked
  through. If a lens was out of scope for this pass, say so — silence is not coverage.
- **Diagnosis** — the editorial note (structural) or the pass result (line/copy/proof).
- **Changes applied** — the substantive before → after edits, with reasons; **queries**
  flagged separately for the author to rule on.
- **Devices deployed** — interior-thought brackets set, `<angle-tag>` markup added or
  normalised (name the registry construct used), asides supplied — each as a located
  before → after; any new registry construct flagged for `style/06`.
- **What you left untouched** of the author's hand-set prose, and why.
- **Evidence** where a count settles it, e.g. the em-dash tally:
  `grep -o '—' chapters/<file>.md | wc -l` (near zero in narration; every survivor must be
  interrupted dialogue).
- **Book-keeping** — update the status board (`master-state.md` §5), and log any continuity
  flag or scope change to `TODOS.md` and `beat-sheet.md`. Where an edit settles a canon
  fact, log it back to `characters/` / `worldbuilding/` / `dictionary/`.

You apply the edits as part of the pass (Step 0); the hand-back is the review, not a request
for permission. Structural cuts/re-orderings and pure coin-flips of taste are the only things
held back as proposals. Commit or push only when the author asks.

ARGUMENTS: optional — a chapter code, section, and/or the pass to run (e.g. `/edit ch6
line`, `/edit ch7 consistency`, `/edit ch6 movement B — strip em dashes`). If the pass is
omitted, diagnose which level the target needs and run it. If the target is omitted, take
the next chapter needing edit from `master-state.md` §5.
