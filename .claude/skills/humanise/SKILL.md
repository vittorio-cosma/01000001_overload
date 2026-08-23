---
name: humanise
description: Detect and rewrite the AI signatures in prose for the novel "01000001 Overload" — the syntactic tells (em-dash drumbeat, "not X but Y", tricolons, participial tails, signposting) and, above all, the empty imagery that sounds meaningful and means nothing ("he turns the word over, unsure what to do with it"). Runs the AI-tell hunt from style/07 as an operational pass: grep-based detection, the delete-test and specify-test, then a concrete before→after rewrite. Usable standalone (/humanise ch6) or dispatched by /edit as its AI-signature subagent.
---

# /humanise — strip the AI signatures out of *01000001 Overload*

This is the repository's **de-AI pass**. It hunts the machine tells in prose that already
exists and rewrites them into something a specific human, with a point of view, would
actually write. It runs the AI-tell hunt in **`style/07-avoiding-ai-tells.md`** as a working procedure:
detect, triage, rewrite.

Two families of tell, and the second matters more:

1. **Syntactic / lexical signatures** — the em-dash drumbeat, "not X, but Y" negative
   parallelism, autopilot tricolons, self-answered rhetorical questions, participial tails
   (*"…, underscoring how far they've drifted"*), signposting (*Moreover, Ultimately, In
   conclusion*), the *tapestry* / *delve* vocabulary, hedges and boosters, significance
   inflation. Word-swappable, easy to grep.
2. **Empty imagery — the "sounds cool, means nothing" gibberish** (`style/07` §8). The
   hollow gesture that stands in for substance: *"he turns the word over, unsure what to do
   with it", "something shifts between them", "the words hang in the air", "a weight
   settled", "something tightened in his chest".* No word-swap fixes this; only substance
   does. **This is the priority.** A page can be free of every em dash and every *delve* and
   still be slop if the sentences gesture at feeling instead of rendering it.

**Where this sits.** `/write` generates, `/edit` evaluates, `/humanise` (here) is the
narrow, high-value pass that `/edit` reaches for during its line edit — and that you can
also run on its own. It is **not** a licence to purge the book's earned devices (Step 0).

This is a **creative writing** repository, not software. Ignore the global software
workflow harness (`/plan`, `/implement`, Phase 4 QA). None of it applies here.

## Step 0 — the rule that overrides everything: propose, don't overwrite

The author's hand-corrected prose is the final manuscript. A de-AI pass is still an edit,
and the same law binds it:

- On anything the author has already set, deliver each fix as a located **before → after**
  with a one-line reason, and let the author decide. Do not silently rewrite hand-set lines.
- **Edit directly only** on raw draft (prose just generated this session, `chapters/old-drafts/`
  ore) or on the exact passage the author named ("de-AI ch6", "clean the em dashes here").
  When `/edit` dispatches this pass against an authorised target, honour that authorisation.
- Chapters `01000001`–`01000005` are locked; propose, do not change, and prefer a query.
- **Do not over-correct.** The narrator's genuine philosophical aside, free-indirect
  interiority, the `[bracket]` read-outs and `<angle-tag>` overlays, a silence that has
  real content, a gesture that carries a second truth: these are house signature, not
  tells (`style/07` guardrails). The target is the *reflexive* tell and the *empty* gesture,
  never deliberate craft.

## Step 1 — reload the law

Read (or re-read) before hunting:

- **`style/07-avoiding-ai-tells.md`** — the whole ruling. §1 (em dash), §2 (machine
  sentence shapes, incl. participial tails), §3 (the *tapestry*/*delve* words), §4 (voice
  over neutrality), §5 (don't explain the shown), **§8 (empty imagery — read this every
  time)**, §7 (the pass this skill runs).
- The concrete-over-generic rule in **`craft/04` §5** (telling-emotions → dramatise) and
  the show-don't-tell principle behind the empty-imagery fix.

## Step 2 — detect: run the sweeps

Density is the signal, never a single instance. Flag, don't yet cut. Run these over the
target file(s); treat each hit as a candidate for Step 3, and require a *cluster* before
rewriting the syntactic families.

```bash
F=chapters/<file>.md

# Em-dash density (narration should be near zero; survivors = interrupted dialogue only)
grep -o '—' "$F" | wc -l

# Negative parallelism — the #1 syntactic tell
grep -inE "not (just|only|merely|simply|about|a)\b|isn'?t (just|only|a)|it'?s not .*\bit'?s\b|more than (just|a)|rather than" "$F"

# Participial tails — near-certain cut after the comma
grep -inE ",[[:space:]]+(underscoring|highlighting|emphasi[sz]ing|reinforcing|reflecting|signalling|showcasing|illustrating|marking|cementing|solidifying)\b" "$F"

# Signposts / hedges / significance-inflation
grep -inE "^[[:space:]]*(Moreover|Furthermore|Additionally|However|Ultimately|Notably|In conclusion|Overall),|it (is|'?s) (important|worth) (to note|noting)|stands as a|serves as a|is a testament|marks a (turning point|shift)|in that moment|everything (changed|was different)" "$F"

# Tapestry / delve vocabulary
grep -inwE "tapestry|landscape|realm|mosaic|symphony|labyrinth|beacon|cornerstone|testament|kaleidoscope|odyssey|delve|underscore|showcase|leverage|foster|navigate|robust|pivotal|seamless|intricate|meticulous|vibrant|myriad" "$F"

# EMPTY IMAGERY — the priority family (§8). Every hit gets the delete-test + specify-test.
grep -inE "turns? (it|the .*) over|something (shifted|stirred|passed|tightened|changed|settled)|hung? in the air|weight (settled|of it all)|(tighten|knot|lump).*(chest|stomach|throat)|breath (he|she|they) didn'?t know|shiver (ran|went)|silence (stretched|hung)|says? nothing for a long|wave of .*(washed|swept)|world (seemed to|slowed|fell away)|time (seemed|stood still)|their eyes met|(held|met) (his|her|their) gaze|a look that said|the air (grew|was|felt) (thick|heavy)" "$F"
```

Regex misses some tells — **read for these**: three stacked adjectives or three-item lists
on every noun (vary some), balanced clauses of near-equal length (force asymmetry), and any
dropped aphorism (*"Some doors, once opened, cannot be closed"*).

## Step 3 — triage: the two tests

For every candidate, especially empty imagery:

1. **Delete-test.** Cut the sentence. If the paragraph loses no concrete fact, image, or
   change, it was empty — leave it cut, no replacement needed.
2. **Specify-test.** If it can't be cut, the gesture must become **specific**: one physical
   action, one exact image, or one real thought that only *this* character in *this* scene
   would have.
3. **Density gate** (syntactic families). One em dash, one *delve*, one tricolon is nothing.
   Rewrite when the pattern *repeats* — a dash in every paragraph, every list a three, every
   description three adjectives. A lone instance that earns its place stays.
4. **Guardrail check** (Step 0). Confirm the flagged line is a reflexive tell, not an earned
   device, before touching it.

## Step 4 — rewrite: on one axis

Every fix moves the same way: **abstract → concrete, told → shown, generic →
character-particular.** And commit to one strong, specific choice instead of the balanced,
risk-free one.

- **Empty imagery** — name the change, give the thought, or ground the sense. *"He turns the
  word over, unsure what to do with it."* → *"Coolaid," he repeats. A child's name for a
  poisoned drink.* (Full pattern-by-pattern rewrites in `style/07` §8.)
- **Negative parallelism** — pick one side and state it. *"It isn't a memory. It's a
  wound."* → *"The wound reopens every time he remembers."*
- **Participial tail** — cut everything after the comma; the sentence already landed.
- **Rhetorical question → answer** — merge into one declarative in close third.
- **Tricolon / symmetry** — break the pattern: a pair, a single, an off-balance four; a
  fragment after a long sentence.
- **Signposting / significance inflation / hedges** — delete; let the scene carry it, and
  let some things be small.
- **Tapestry/delve word** — the plain, particular word; let a noun repeat rather than cycle
  synonyms.
- **Em dash** (narration) — the mark the sentence wants: comma, semicolon, colon, full stop,
  or parentheses (`style/07` §1). Keep it only for interrupted *dialogue*.

The single test after every rewrite: **read it aloud.** Does a specific person, with
something at stake, say this, here? If it is smooth, balanced, and unrisked, keep roughing
it up.

## Step 5 — hand back

- **Counts** — em-dash tally before/after; how many empty-imagery hits, tricolons, negative
  parallelisms found.
- **Located changes** — each as **before → after** with a one-word tag (empty-imagery /
  neg-parallel / participial-tail / em-dash / tricolon / signpost / vocab) and a one-line
  reason.
- **Queries** — judgement calls flagged for the author, not silently resolved.
- **What was left untouched** — the earned devices and lone-instance tells you deliberately
  kept, and why.
- Apply accepted changes to the manuscript only on the author's go-ahead (or the standing
  authorisation per Step 0). Update `master-state.md` §5 if a chapter's status moves; log
  any recurring new tell worth adding to `style/07`.

## Running as /edit's subagent

`/edit` dispatches this pass during its **line edit** (its Step 5). When invoked that way:
operate on the single target `/edit` names, run Steps 2–4, and **return the before→after
list and counts as your result** — do not write to files unless `/edit` passed through the
author's authorisation to edit directly. `/edit` folds your findings into its editorial
hand-back. Keep the report tight: located changes, tagged, with reasons.

ARGUMENTS: optional — a chapter code, section, or passage to de-AI (e.g. `/humanise ch6`,
`/humanise ch6 line 73`, `/humanise ch7 — empty imagery only`). If a specific family is
named, run only that sweep. If the target is omitted, take the next chapter needing a pass
from `master-state.md` §5.
