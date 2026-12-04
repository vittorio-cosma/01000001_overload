# 04 · Fork Your Own Story

This world is built to hold more than one story. You do not need to invent a universe to
tell a new tale inside this one; you need its rules, and a corner of the solar system no one has written yet. 
This page is for writing your own story set in *Overload* and publishing it with the same engine that runs the
novel.

## What you inherit, and may not bend

Write here and you take the world's spine whole. These are fixed:

- **The one grant.** A full-fidelity read/write brain–machine interface, built from
  nanodust: one leapfrog over present-day technology, and only one (see
  [`00-prime-axiom.md`](00-prime-axiom.md)).
- **The cuts.** No cure for ageing, no faster-than-light travel or signal, no aliens. Each
  is a second miracle the world refuses, so your story refuses it too (see
  [`01-whats-out.md`](01-whats-out.md)).
- **The system and its limits.** Backup, restore, hosting, and the continuous link; and the
  walls around them: matter moves slowly, a mind travels only as light-speed data, the link
  breaks only at bodily death or behind shielding, altering a memory is taboo, and a mind
  dies for good only when its Core and Virtual Core die together (see
  [`02-nanodust-mechanics.md`](02-nanodust-mechanics.md)).
- **The society.** The Mindframe tuned to the collective mind, Baptism at eleven, the
  two-century Earth lifecycle, the Welding, and the Monks with their Council (see
  [`03-world-and-society.md`](03-world-and-society.md)).
- **The lexicon and the voice.** Canonical terms live in one place, the
  [`glossary`](../dictionary/glossary.md); the house voice is set in
  [`style/`](../style/README.md). A Synth is a Synth, and your prose should sound like it
  belongs on the same shelf as the novel.

## What is yours to invent

Everything the canon does not fix. Your characters, and how they think. Your patch of the
system: a mining moon, a virtual city, a frontier habitat the novel never visits. Your
plot — a crime, a quiet love story, a slow argument about who still counts as a person. You
may coin a word or name a place on one condition: single-source it. Add the term to the
glossary and the place to worldbuilding in the same pass, so nothing is invented twice (the
convention is in the [root README](../README.md)). Extend the world; do not contradict it.

## The one discipline

The rule that keeps a story feeling like *this* world rather than some other: every strange
thing traces back to the grant. Before you write a new power in, ask whether it reaches from
the present plus the read/write link. If it needs a second miracle, it is not in the world,
however badly the plot wants it.

Keep the limits when they cost you something, especially then. The walls are what make a
character's choices matter. If a rescue across the system could be instant it carries no
weight, so let it stay a light-speed data-transfer and make the waiting minutes the drama.
If a memory could be wiped clean the taboo against it would mean nothing, so hold the taboo.
Pay the price the world charges, and the scene is worth more for it.

## Publishing it in the engine

The reader engine carries a different story with no code changes:

1. Put your chapters in [`../chapters/`](../chapters/) as Markdown, one file per chapter.
2. Edit [`../web/story.config.ts`](../web/story.config.ts): your title, your name, your
   description, your canonical URL.
3. Deploy. The engine finds your chapters, estimates their reading time, renders the
   in-world markup, and ships the reader.

Full instructions are in [`../web/README.md`](../web/README.md).

## What you may share, and how

- **The engine** ([`../web/`](../web/README.md)) is **MIT.** Run it for your story, modify
  it, ship it commercially if you wish.
- **This world** — its canon, its lexicon, and the novel's prose — is **CC BY-NC 4.0.**
  Write your *Overload* story and share it for free, with attribution; do not sell a product
  built on the author's world or text. See the [`LICENSE`](../LICENSE).

Fan fiction, translations, and your own stories set in this universe are welcome on those
terms, and warmly (see [`.github/CONTRIBUTING.md`](../.github/CONTRIBUTING.md)).

## Or build a world of your own

If you want your own universe instead of this one, the engine is still yours: take it and
go. Keep one habit from the way this world was built — grant a single impossibility, then
extrapolate everything else honestly from the present. That is what holds a speculative
world together, whoever is writing and whatever the grant turns out to be. Files
[`00`](00-prime-axiom.md), [`01`](01-whats-out.md) and [`02`](02-nanodust-mechanics.md) show
how it was done here.

Read it, or write in it. The invitation is real either way.
