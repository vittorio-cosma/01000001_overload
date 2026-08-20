# Prose mechanics & formatting

## Spelling — British English

The manuscript uses **British English** throughout. Keep it consistent:

`colour`, `favourite`, `realise` / `realisation`, `organise`, `centre`, `defence`,
`grey`, `towards`, `neighbour`, `cosier`, `analyse`, `travelling`.

Not `color`, `favorite`, `realize`, `center`, `defense`, `gray`, `toward`.

## Dialogue

- Spoken dialogue uses **straight double quotes**: `"Hello, adventurer," she murmurs.`
- New speaker → new paragraph.
- Keep speech tags simple (`says`, `asks`, `murmurs`); let the words and action carry
  the emotion rather than adverb-laden tags.

## Internal thoughts & diegetic read-outs — [square brackets]

A signature device. **Square brackets** wrap two related things:

1. **Internal thought** — a character's private, verbatim thought, usually in a lower,
   wry register, often *italicised*:
   > *[wow, that's desperate]* · *[she may be our only solution, but…]* ·
   > *[i need her]*

2. **Diegetic system text** — what the character literally sees/receives from the net,
   an app, a HUD, or a lock state (kept terse, sometimes machine-like):
   > *[locked]* · *[a portal?]* · *[svewR-d43kew!%sK43ftyRfsd4_9821e]*

Guidelines:
- Keep bracketed thoughts short and in the character's voice.
- Italicise thoughts; system read-outs may be italic or plain (plain reads more
  "machine"). Be consistent within a scene.
- Don't overuse — brackets are seasoning. If a whole paragraph is interior, write it
  as close narration instead.

## In-world markup / overlays

The author renders network traffic, system output, and augmented-reality overlays as
literal pseudo-tags in the text, e.g. `<slan src="…" query="…">…</slan>`. These are
**intentional** (a HUD/AR/net layer the character perceives), not stray code. Keep the
convention deliberate and sparing, and make sure the prose still reads cleanly if a
reader skips the tag.

The full tag namespace (`<cbu> <ads> <lan> <slan> <net> <alert> <strm>`), the
attribute grammar (`src`, `query`, `output`, `core`, `target`, `style`, `gps`, `ads`,
…), and the worked examples are catalogued in
**[06-inworld-markup-and-pseudocode.md](06-inworld-markup-and-pseudocode.md)** — the
canonical registry. **Always use the same pseudocode for the same eventuality**: check
that file before coining anything new, and add genuinely new constructs there first.
Note the split — **[brackets]** are private interior thought/read-outs; **`<tags>`**
are transmitted or system-generated.

## Sentence rhythm

- Alternate **long, flowing, sensory sentences** with **short, blunt ones** for
  impact.
  > *"New York feels cosier this morning. Perhaps it's the seven o'clock sunlight, a
  > pale yellow blade cutting long shadows along the concrete façades of the towers."*
- The **em dash (—)** is a device of the voice for asides and interruptions, but use
  it **sparingly and vary the pause** — a comma, full stop, colon or new sentence
  will often do the job. A dash in every paragraph now reads as machine-written; see
  **[07-avoiding-ai-tells.md](07-avoiding-ai-tells.md)** for the full rule. *(This
  supersedes the earlier "core part of the voice" line — the mark stays, rationed.)*
- Prefer concrete, sensory detail over abstraction. Ground big ideas in a physical
  image.

## Paragraphing

- One idea / beat per paragraph; let white space breathe.
- Open scenes on a sensory or spatial anchor before moving into thought.

## Punctuation notes

- Apostrophes/quotes render as typographic (curly) in the prose — that's fine.
- Ellipses `…` are used for trailing thoughts and hesitation; don't overdo them
  outside dialogue and interior voice.
