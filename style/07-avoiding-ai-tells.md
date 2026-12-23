# Keeping the prose human — avoiding AI tells

Since late 2024, readers have learned to recognise — and distrust — prose that
"sounds like AI". The feeling is real and it is corrosive: the moment a reader
suspects a machine wrote a line, they disengage from the whole page, however good
the story underneath. This book is written by a human; it must **read** like one.

The tells below are not banned marks or forbidden words. Most are ordinary tools
of good writing — the em dash, the rule of three, a rhetorical question. What
brands prose as machine-made is the **mechanical, uniform over-use** of them, at a
smooth, risk-free, taste-free rhythm where every choice is the statistically safe
one. The antidote is the same throughout: **commit to one strong, specific choice,
vary the cadence deliberately, cut the scaffolding, and let a real point of view
show — imperfections included.** A confident, uneven, opinionated voice is the one
thing no model reliably fakes.

> Don't over-correct. This book has earned signature devices that a naïve
> "AI purge" would wrongly flag — the narrator's philosophical aside
> (`01-voice-pov-and-tense.md`), free-indirect interiority, `[bracket]` read-outs,
> the `<angle-tag>` overlays. Those stay. The target is *reflexive* tells, not
> deliberate craft.

## 1. The em dash — strip it back, and vary the pause

The em dash became *the* AI signature because ChatGPT scatters one through nearly
every paragraph, always for the same dramatic-aside beat. It is a genuine, ancient,
human mark (Woolf, Dickinson, Nabokov and King all lean on it), but the machine
massively over-uses it, and readers now pattern-match the frequency.

**Origin note for this book.** The heavy em-dash density in the early chapters is
**not** an authorial voice choice: those chapters were written by hand, then **fully reprocessed with AI**, which
is where the dashes came from. They are an artifact to remove, not a feature to
preserve, and the early-chapter density (~8–15 per 1,000 words) is **not** a target
to aim at. This **reverses** the earlier line that the em dash is "a core part of the
voice" (`02-prose-mechanics-and-formatting.md`).

**The rule.** In narration and interior prose, drive em dashes toward **zero**;
replace each with the mark the sentence actually wants:

- **comma** — a light aside or appositive (paired commas for a mid-sentence aside);
- **semicolon** — to join two closely related independent clauses;
- **colon** — when what follows explains, expands, or delivers a list or reveal;
- **full stop** — for a hard break or a snapped-on punch (start a new sentence);
- **parentheses** — a true digression, or an aside that already contains commas.

Vary them; don't turn every dash into a comma. Two more points:

- **Keep the em dash only where it is genuinely the right mark:** interrupted or
  cut-off *dialogue* (`"You can't just—"`). That is not the tell; the narrative
  aside-dash is.
- **Trailing-off** takes an ellipsis `…`, not a dash (house convention, `02`).
- **Audit:** `grep -o '—' chapters/<file>.md | wc -l`. In a finished chapter this
  should be near zero, and every survivor should be interrupted speech.

## 2. Sentence shapes that read as machine

- **Negative parallelism — the biggest tell.** The "not X, but Y" antithesis and
  its cousins: *"It's not X. It's Y."* · *"not just X, but Y"* · *"less about X,
  more about Y."* Models use explicit negation to telegraph a point and fake depth.
  State the point directly, or make the contrast implicit and earned.
  > ✗ *It isn't a city any more. It's a wound.*
  > ✓ *The city has become a wound.*
- **Rule-of-three on autopilot.** One well-made tricolon is elegant; three in a row,
  or a reflexive "adjective, adjective, and adjective" on every noun, is the mean
  showing. Break the pattern — a pair, a single, an off-balance four.
- **Self-answered rhetorical questions** used for hollow drama: *"The result?
  Devastating." · "Why does this matter? Because…"* Merge into a statement.
  **Not** to be confused with the narrator's earnest philosophical question
  (`01-voice`), which asks something real and leaves it open — that stays.
- **Fortune-cookie closers.** The quotable, empty one-liner that ends a scene:
  *"And that's the real story." · "That was the paradox."* Earn the closing line
  or cut it; don't end every scene on an aphorism.
- **Relentless symmetry.** Perpetually balanced clauses (*"While X is true, Y
  matters too"*) and even paragraph lengths read as machine regularity. This is
  the same call as our **sentence-rhythm** rule (`02`): short then long, a
  fragment where it lands, deliberate asymmetry.
- **Paratactic drumming — the ad-copy cadence.** Three or more short declarative
  sentences in a row at similar lengths, with no connective tissue between them.
  Each hit lands at the same weight and spacing — a drum machine, not a voice:
  *"But not today. The rooftop works alone. It has never once worked with a
  witness."* The model chains bare declarations because constructing syntax that
  shows how ideas relate is harder than listing them. The tell survives
  punctuation changes: a semicolon joining two clauses of equal length and equal
  weight is still symmetric and still reads as machine. The fix is not variety of
  *length* but variety of *architecture* — subordinate clauses, relative clauses,
  conjunctions that carry causation, contrast, or qualification, so the syntax
  shows how the parts belong together rather than just that they follow each other.
  > ✗ *But not today. The bridges are where they always are. None of it is helping.*
  > ✓ *But not today; the harbour case has been sitting in him since the file was
  > sealed years ago, and this morning it finally comes out.*
- **Participial tails.** A sentence makes its point, then a trailing *-ing* clause
  re-states it: *"…, underscoring how far they've drifted"*, *"…, highlighting what
  is at stake."* It is the car alarm going off after the car is already stolen. Cut
  everything after that comma; the sentence has already landed. (Watch *underscoring,
  highlighting, emphasising, reflecting, signalling, showcasing, marking, cementing.*)

## 3. Words the model reaches for

Fiction is less prone to this than essays, but watch the **narratorial and
system-voice registers**, where abstraction creeps in. Treat these as yellow flags —
if one appears, check it earns its place:

- **The "tapestry" cluster** (ornate abstract nouns for cheap grandeur): *tapestry,
  landscape, realm, mosaic, symphony, labyrinth, beacon, cornerstone, testament,
  kaleidoscope, odyssey.*
- **The "delve" cluster**: *delve, underscore, showcase, leverage, foster, navigate,
  robust, pivotal, seamless, intricate, meticulous, vibrant, myriad.*
- **The copula dodge**: *serves as, stands as, functions as* in place of plain
  *is/are.*
- **Stakes-inflation padding**: *a testament to, plays a crucial/pivotal role, marks
  a turning point, in the ever-evolving…* Everything is "pivotal"; let some things
  be small.

Choose the plain, concrete, particular word. Let a noun **repeat** rather than
cycling synonyms (feed → stream → channel → portal) — "elegant variation" is itself
a tell.

## 4. Voice, not neutrality

- **Have a point of view.** The deepest reader complaint about AI prose is that
  "no one is there" — no opinion, no risk, nothing the writer would stand behind or
  get wrong. Our narration is close and judging (`01-voice`); keep it opinionated
  and let it be, occasionally, wrong.
- **Stop hedging.** *often, generally, arguably, can be, may, tends to* — reflexive
  softeners that dodge commitment. Assert; a narrator with a mind takes the risk.
- **Kill relentless positivity.** Not everything is fascinating, majestic,
  captivating. Neutral where neutral, sharp where sharp, cold where cold.
- **No vague attribution.** *studies show, experts say, observers note* — weasel
  sourcing. In fiction, let a **named character** assert it, or cut it.
- **Concrete over generic sensation.** Models label emotion flatly (*she felt
  nervous*) or reach for stock somatics (*a shiver ran down her spine, heart
  pounding*). This is our **show-don't-tell / telling-emotions** rule
  (`craft/04` §5): the one true, particular detail that only *this* character in
  *this* world would notice.

## 5. Don't explain what you've shown

Over-explanation, self-summary, and hand-holding signposting (*"Firstly… Secondly…",
"In short,", "What this means is…"*) are core machine habits. This is already house
law under two names — **RUE (Resist the Urge to Explain)** and **trust the reader**
(`03-worldbuilding-and-exposition.md`, `craft/04` §3). Say it once, well; leave the
gap; let the reader infer.

## 6. Formatting hygiene (prose and notes)

- **In the prose:** no title-case headers, no emoji, no bullet-ified narrative, no
  bold-for-emphasis, no stray Unicode glyphs (→, ✓, decorative dividers). The only
  intentional non-prose marks are our own `[brackets]` and `<angle-tags>`
  (`06-inworld-markup-and-pseudocode.md`).
- **In the bible/notes:** sentence-case headings, prose over bullet-spray, and no
  emoji bullets — the docs should read as human too.

## 7. The AI-tell pass (add to the line-edit)

Run this as one focused hunt during revision (it slots into the redraft gate,
`05-redraft-checklist.md`, and the line-edit list in `craft/04` §5):

1. **Em dashes** — count per page; break up any page with one in every paragraph;
   swap some for comma / full stop / colon / brackets.
2. **"Not X, but Y"** and **"It's not X. It's Y."** — search and recast.
3. **Tricolons** — is every list a three? Vary some.
4. **Hollow rhetorical questions** and **aphoristic closers** — cut or earn.
5. **"Tapestry"/"delve" words** — search; justify or replace each.
6. **Hedges and boosters** — *often, arguably, fascinating, pivotal* — assert or cut.
7. **Explaining the shown** — delete the sentence that restates the inferred.
8. **Empty imagery** (§8) — the hollow gesture that stands in for substance
   (*"turns the word over", "something shifts", "the words hang in the air"*).
   Delete-test each; keep only what survives, and make it specific.

**The single test — read it aloud.** Does a specific human being, with a point of
view and something at stake, say this, here? If it sounds smooth, balanced, and
unrisked, it will read as AI. Rough it up until it sounds like a person.

## 8. Empty imagery — gesture that sounds meaningful and means nothing

The most machine-proof tell is not a word or a mark; it is **hollow substance**. Strip
every em dash and every "delve" and the prose still reads as AI if the sentences merely
*gesture at* feeling without rendering it: a character "turns the word over", "something
shifts between them", "the words hang in the air". These sound literary and carry no
information. They are the prose equivalent of a knowing nod at nothing.

The mechanism is **synthetic profundity**: fluent syntax wrapped around a vague gesture,
so the line implies depth while stating no fact, image, or change. The model reaches for
it because it is summarising *the feeling a reader might have* instead of building the
scene that would cause it. This is the one tell no amount of word-swapping fixes; the cure
is substance, not vocabulary.

**Two tests, run on every suspect line:**

- **Delete-test.** Cut the sentence. If the paragraph loses no concrete fact, image, or
  change, it was empty. Leave it cut.
- **Specify-test.** If it can't be cut, the gesture must become **specific**: one physical
  action, one exact image, or one real thought that only *this* character in *this* scene
  would have. Abstract → concrete, told → shown, generic → particular.

The recurring patterns and the fix — name the change, give the thought, ground the sense:

- *"He turns the word over, unsure what to do with it."* → give us the thought:
  *"Discontinued," he repeats. The shop's word for a body no one keeps.*
- *"Something shifted between them."* → name the change: *He stops using her first name.*
- *"The words hang in the air."* → cut it; react instead: *She looks at the door, not at
  the man who just spoke.*
- *"A weight settled on his shoulders." / "the weight of it all."* → make the weight real:
  *He reads the message twice, then folds it into his pocket.*
- *"Something tightened in her chest." / "a knot in his stomach."* → don't narrate the
  organs; think instead: *She works it out: there is no version of tomorrow where they
  both walk away.*
- *"She says nothing for a long time." / "the silence stretched."* → give the silence
  content: *She counts the ceiling tiles before she answers.*
- *"He lets out a breath he didn't know he was holding."* → cut, or specify the release:
  *His grip on the railing loosens, finger by finger.*
- *"Their eyes met; something passed between them." / "a look that said everything."* →
  make the look do something: *He looks at her, then at the exit. She nods.*
- *"A wave of grief washed over her."* → *Her hand finds the chair before she decides to
  sit.*
- *"The world seemed to slow / stop." / "time stood still."* → slow the prose with one
  detail: *The second hand on the clock has stopped between the four and the five.*
- *"Something stirred inside him."* → name it: *He remembers the code his brother taught
  him, and wants to use it.*
- *A dropped aphorism — "Some doors, once opened, cannot be closed."* → delete. If a
  character genuinely thinks in maxims, particularise it so it reveals *them*, not the
  machine.

**Guardrail (as at the top of this file).** This is not a ban on interiority, silence, or
image. A silence with *content*, a gesture that carries a second truth the dialogue does
not, the narrator's earned philosophical aside: all stay. The target is only the **empty**
gesture — the one that survives deletion with nothing lost.

## 9. Calibration from the author's own edits

Distilled from the author's hand-pass over the rulebook prose (`canon/04`, Dec 2026).
These sharpen the plain-voice preference above and apply across the project's prose —
narration and, especially, the **bible/canon register** (§6). They refine the earlier
sections; they are not exceptions to them.

- **Plain function over grandeur.** Describe a capability by what it *does* and a
  constraint by what it *limits*; reach past the dramatic abstraction for the working
  word. This is §3's "tapestry" instinct applied to the systems register.
  > ✗ *it's worth knowing what it grants and what it refuses*
  > ✓ *it's worth knowing what it can do and its limitations*
  > ✗ *The walls around those powers matter just as much*
  > ✓ *The limits around this setup matter just as much*

- **The knife falls on ornament, not on information.** Cut the clever turn and the
  flourish that exists only to sound good; never cut the concrete fact under it. Thinning
  the decoration and thinning the content are different acts (see the next rule).
  > ✗ *a city readers already half-know*  → ✓ *a city readers already know*
  > ✗ *your prose should read like it belongs on the shelf next to the novel rather than landing there by accident*  → cut

- **Add the real specific, and the honest caveat.** Where generic prose has smoothed a
  fact flat, put the mechanism and the exception back. A qualifying clause that carries
  information is the opposite of a hedge; keep it (contrast §4, which kills *empty*
  softeners).
  > ✗ *people travel as signals while almost nothing solid moves at all*
  > ✓ *people travel between planets as signals while almost nothing solid moves at all, bar the slow cargo ships that take months or years, scheduled long in advance*
  > ✗ *a running mind on a machine, as an AI or inside a virtual world*
  > ✓ *depending on the hardware, a machine can host a human mind or an AI, in a physical body or as software in a datacentre, while the mind roams an infinite set of virtual worlds*

- **Scope every claim to the truth.** Keep an absolute that is genuinely absolute; scale
  down a superlative that is really one-of-several. Precision, not timidity — this is
  about the *scope* of a claim, not the reflexive hedging §4 bans.
  > ✗ *almost everyone stays connected to the Mindframe*  → ✓ *everyone stays connected to the Mindframe* (no exception; the lone unlinked mind is the rare, story-making case)
  > ✗ *the deepest taboo the world has* / *that is what holds a speculative world together*
  > ✓ *one of the deepest taboos the world has* / *an excellent way to hold a speculative world together*

- **The rulebook speaks as "we," and names the ambition.** In the bible/canon docs (not
  the narrative), the invitation is editorial and plain: say what kinds of story the world
  is *for* rather than dressing it in toy plot examples.
  > ✗ *whether it's a marriage coming apart under backup law or a long argument about who still counts as a person*
  > ✓ *we encourage exploring the psychological, social and political questions this setting raises, and what it says about the seemingly immutable nature of man*
