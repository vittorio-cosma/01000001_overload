# 04 · Fork Your Own Story

This world is built to be **forkable**. The reader **engine** in
[`../web/`](../web/README.md) is **MIT-licensed** — take it and publish whatever you like.
This particular world, its canon, and its prose are the author's (**CC BY-NC 4.0**) — not
yours to reuse commercially. But the **method** that makes the world hold together is
yours to keep, and this page hands it over.

## Session zero — build a world that holds together

Six rules. The first is the one that matters most.

1. **Grant exactly one thing.** Choose the single impossibility your world runs on — the
   one leapfrog over present-day technology. **One, not two.** (Here it is a full-fidelity
   read/write brain–machine interface; see [`00-prime-axiom.md`](00-prime-axiom.md).)
2. **Extrapolate everything else from today.** No second miracle. If a feature can't be
   reached from the present *plus* your one grant, it isn't in the world.
3. **Name your banned moves.** Decide what you deliberately leave *out*, and write down
   **why** each is out. The cuts shape the story as much as the grant does (see
   [`01-whats-out.md`](01-whats-out.md)).
4. **Trace every strangeness back to the root.** Each odd feature of your world should
   descend, visibly, from your one grant and present-day extrapolation. If it doesn't, cut
   it or earn it.
5. **Set hard limits and keep them.** Limits are what make choices cost something. Decide
   your world's "no FTL" — the walls your characters cannot simply climb — and never quietly
   relax them for plot convenience (see [`02-nanodust-mechanics.md`](02-nanodust-mechanics.md)).
6. **Keep the far future undated.** Resist naming a year. Let the world be about its ideas,
   not a prediction with a timestamp.

## A world needs a rulebook, a setting, a lexicon, and a voice

The way this repository is laid out is itself a template you can copy:

| Layer | Here | Your fork |
|-------|------|-----------|
| The rules of the game | [`canon/`](README.md) | Your own axiom, cuts, mechanics, world |
| The places | [`../worldbuilding/`](../worldbuilding/README.md) | Your geography |
| The lexicon | [`../dictionary/glossary.md`](../dictionary/glossary.md) | Your canonical terms, single-sourced |
| The house voice | [`../style/`](../style/README.md) | How your prose must read |
| The craft method | [`../craft/`](../craft/README.md) | Reusable as-is — general writing craft |

Keep canon **single-sourced**: a term lives in one place (the glossary), a place in
worldbuilding, and nothing is invented twice.

## How to publish it in this engine

The reader engine needs **no code changes** to carry a different story:

1. Replace the Markdown in [`../chapters/`](../chapters/) with your own.
2. Edit [`../web/story.config.ts`](../web/story.config.ts) — title, author, description,
   and your canonical URL.
3. Deploy. The engine discovers your chapters, estimates reading time, renders your
   in-world markup, and ships the reader.

Full engine instructions are in [`../web/README.md`](../web/README.md).

## What's shareable, and what isn't

- **The engine** (`../web/`) — **MIT.** Fork, modify, and ship commercially if you wish.
- **The method** (these six rules) — **yours.** That's what this page is for.
- **This world's canon and the novel's prose** — **CC BY-NC 4.0.** Read and share
  non-commercially, with attribution; don't build a commercial product on the author's
  world or text. See the repository [`LICENSE`](../LICENSE).

Build your own grant. Extrapolate honestly. The rest is writing.
