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

## Internal thoughts: [square brackets]

A signature device. Square brackets mark one thing only: a character's private,
verbatim **thought**. Write it in italics, `*[like this]*`: *[wow, that's desperate]* ·
*[locked]* · *[a portal?]*

**Nothing else takes square brackets.** A status line, a file field, a code or a serial
number belongs inside its pseudocode tag, and the tag already says what it is:
`<sys_log>`, `<sys_chat>`, `<sys_auth>`, `<slan>`, `<lan>`.

Guidelines:
- **Every thought is italic, brackets included, in every chapter.** The asterisks go
  outside the brackets.
- Keep bracketed thoughts short and in the character's voice.
- The brackets already mark a thought, so skip "she thinks" when it's obvious whose it is.
  When it isn't, make the owner clear with a short tag or the sentence beside it.
- A thought's own punctuation goes inside the brackets (`*[what?]*`). Punctuation that
  belongs to the sentence around it goes outside (`*[I know her]*.`).
- A word stressed inside a thought is marked again, and turns upright on the page:
  `*[i need *her*]*`.
- Two thoughts in a row are two pairs of brackets: `*[no sense no]* *[no sense no sense]*`.
- Don't overuse them. Brackets are seasoning. If a whole paragraph is interior, write it
  as close narration instead.

## Reading notation (what the reader sees in Faraday)

Faraday mode has no colour, special font, box or animation, so ordinary typography has
to say what each passage is. This is the full key. Immersive uses the same notation and
adds the effects listed in
[06, section 4](06-inworld-markup-and-pseudocode.md#4--how-the-website-shows-each-element).

| On the page in Faraday | Means | Written in the chapter as |
|---|---|---|
| *[italic in brackets]* | A private thought | `*[…]*` |
| ‹ *italic between single angle marks* › | Words travelling over a network: a message, a search, an ad, a label or serial number in view | `<net>` `<lan>` `<slan>` `<cbu>`, or a bare feed line `<are you seeing this?>` |
| ALL CAPITALS | An alert or public announcement | `<alert>`, with the capitals typed |
| Indented, with a side rule, *italic* | A stream of thought from one mind to another | `<strm>` |
| Indented, with a side rule, upright | A machine speaking: a log, a machine-to-machine message, a clearance | `<sys_log>` `<sys_chat>` `<sys_auth>` |
| *Italic*, no brackets | Emphasis | `*…*` |
| **Bold** | The author's emphasis, or words typed or printed on paper (the typewriter in ch4) | `**…**` |

Inside a stream of thought everything is already italic, so there the brackets alone mark
the thoughts.

Two cases read as ordinary prose, with no marks, because the payload is narration and
not a message: a network tag wrapped around whole paragraphs (the ch5 briefing and
patrol-light scenes), and a tag that describes an action (`malware="…"`, or a body
command such as `<cbu core="…">`).

The site adds the ‹ › marks itself: **never type them in a chapter.** The capitals of an
alert are the opposite: **always type them**, the whole payload, however long. Two things
keep their own case inside an alert: a unit (`8.2 g`) and a private thought that slips
out (`*[…]*`). If a new element cannot be recognised from this table without its effects,
give it a row here before using it.

## In-world markup / overlays

The author renders network traffic, system output, and augmented-reality overlays as
literal pseudo-tags in the text, e.g. `<slan src="…" query="…">…</slan>`. These are
**intentional** (a HUD/AR/net layer the character perceives), not stray code. Keep the
convention deliberate and sparing, and make sure the prose still reads cleanly if a
reader skips the tag.

The full tag namespace (`<cbu> <ads> <lan> <slan> <net> <alert> <strm>` and the
`<sys_*>` family), the
attribute grammar (`src`, `query`, `output`, `core`, `target`, `style`, `gps`, `ads`,
…), and the worked examples are catalogued in
**[06-inworld-markup-and-pseudocode.md](06-inworld-markup-and-pseudocode.md)** — the
canonical registry. **Always use the same pseudocode for the same eventuality**: check
that file before coining anything new, and add genuinely new constructs there first.
Note the split: *[italic brackets]* are private thought; **`<tags>`** are transmitted or
system-generated, and never contain square brackets unless a thought slips out inside one.

How to lay a tag out:
- Quote every attribute and close every tag. An unclosed tag restyles the rest of the
  chapter.
- An inline tag hugs its payload: `<alert>GET OFF NOW!</alert>`, no spaces just inside.
- `<strm>`, `<sys_log>`, `<sys_chat>`, `<sys_auth>`, and any tag around more than one paragraph: put
  the opening and closing tags on lines of their own, with a blank line either side.
- A tag that only triggers something is written empty: `<lan output="off;"></lan>`.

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

- Apostrophes are curly (`’`). Dialogue quotes are straight (`"`).
- Ordinary hyphens and spaces only: no non-breaking or other special ones.
- One blank line between paragraphs, no spaces at line ends.
- Ellipses are the single character `…`, never three full stops. They are used for trailing thoughts and hesitation; don't overdo them
  outside dialogue and interior voice.
