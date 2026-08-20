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
**not** an authorial voice choice: those chapters were **rewritten with AI**, which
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

**The single test — read it aloud.** Does a specific human being, with a point of
view and something at stake, say this, here? If it sounds smooth, balanced, and
unrisked, it will read as AI. Rough it up until it sounds like a person.
