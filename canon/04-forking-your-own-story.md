# 04 · Fork Your Own Story

This world holds more than one story by design, so you don't have to invent a whole universe to tell a new one. You need two things instead: the rules this world runs on, and a corner of the net nobody has written in yet. This page is about both. It's how you write a story set in *Overload* and publish it on the same engine that runs the novel, and, if the setting isn't what you're after, how to take that engine somewhere else.

## What you inherit, and may not bend

Five things come with the world. Keep all five and whatever you write stays recognisably part of it; break one and you've quietly written a different book.

- **One technological leap.** The world grants exactly one thing that isn't possible today: a full-fidelity, read/write brain–machine interface, grown from injected nanodust that bridges your neurons to outside computers. Everything else is extrapolated from present technologies and trends, with no additional leap forward. You get the one *technological miracle* and no second one, however badly a given scene would like another (see [`00-prime-axiom.md`](00-prime-axiom.md)).

- **The cuts.** Some familiar science-fiction furniture is deliberately missing. Nobody has cured ageing, nothing travels or signals faster than light, and there are no aliens anywhere. Each of those would take its own separate *miracle*, and a second *miracle* is the one thing the world refuses, so they stay out (see [`01-whats-out.md`](01-whats-out.md)).

- **The system, and the walls around it.** The read/write link is the engine the whole world runs on, so it's worth knowing what it can do and its limitations. Because the link reads a mind in full, it can save that mind like a file; and because it can write a saved mind back into a new body, death stops being the end and becomes something you recover from, waking up from your last save (this is backup-continuity, and makes everyone with a back-up virtually immortal). Depending on the hardware, a machine can host a human mind, or an AI, in a physical body, or just run its software from a datacentre, while the mind roams around an infinite set of virtual worlds. At the same time, everyone stays connected to the shared Mindframe and the open net every waking moment.
  The limits around this setup matter just as much. A mind is only data, and data can't outrun light, so crossing the solar system takes minutes or hours of transmission and never a single instant. Similarly, minds are quick and cheap while matter stays slow and costly, which is why people travel between planets as signals while almost nothing solid moves at all - if not for slow cargo ships that take months and years to complete their journeys, long scheduled in advance. The link between the primary brain (whether biological or synthetic) and each back-up holds only while the body stays clear of shielding, so a person can be cut off or stranded - albeit this is quite a rare occurance. Editing another mind's memories is possible, and it's one of the deepest taboo the world has. A mind only dies for good when both of its halves, the Core and the Virtual Core, the brain and its back-up, die together, so losing just one still leaves a way back (see [`02-nanodust-mechanics.md`](02-nanodust-mechanics.md)).

- **The society.** The world these rules built has its own fixed furniture: 
the Mindframe tuned to the collective mind, 
the Baptism that links every child at eleven, 
the Welding, 
the public record of what the Mindframe reads, and the journalists who report on it 
(see [`03-world-and-society.md`](03-world-and-society.md)).

- **The words, and the voice.** There's one home for canonical terms, the [`glossary`](../dictionary/glossary.md), and one place that sets the voice and style of this novel, [`style/`](../style/README.md). 

## What is yours to invent

Everything the canon doesn't nail down is yours to make up. That starts with your characters and the particular way each of them thinks, and it runs through your own patch of the net or the solar system: a mining moon the book never reaches, a virtual city built for a single purpose, a frontier habitat out past the edge of the maps, or just an apartment block in a city readers already know. Your plot is yours too, and we encourage exploring psychoogical, social and political issues linked to both this specific settings and seemingly immutable nature of man.

You can invent new words and name new places, on a single condition: write each one down in exactly one place. A new term goes in the glossary and a new location goes in worldbuilding, both in the same pass, so you never end up inventing the same thing twice under two slightly different names (the [root README](../README.md) spells out the convention). The job is to extend the world, never to overwrite what's already true in it.

## The one discipline

If there's a single habit that keeps a story feeling like *this* world instead of some neighbouring one it's this: keeping the limits when they cost you a scene you wanted, because those are exactly the moments the walls and limitations of this world make it special.

## Checking that your society is believable

If your story invents a law, a custom, a community or a conflict, compare it with [`../research/social-physics.md`](../research/social-physics.md). That page lists what people, crowds and institutions usually do, with the research behind each point. It isn't canon, and your characters may behave differently as long as the reader can understand why.

## Publishing it in the engine

The reader engine will carry a completely different story without a line of code changing. Three steps:

1. Put your chapters in [`../chapters/`](../chapters/) as Markdown files, one chapter per file.
2. Open [`../web/story.config.ts`](../web/story.config.ts) and set your own title, your name, your description, and the canonical URL you'll publish at.
3. Deploy. From there the engine takes over: it picks up your chapters, works out how long each one takes to read, renders the in-world markup the way it does for the novel, and serves the whole thing as a finished reader.

If you want the detail behind any of that, it's in [`../web/README.md`](../web/README.md).

## What you may share, and how

The engine and the world are two different things under two different licences, and that split is the whole point, so don't blur them:

- **The engine** ([`../web/`](../web/README.md)) is **MIT.** Run it for your own story, rewrite as much of it as you like, and build a commercial product on top of it if that's where you're headed. It's yours. The artwork and video in `web/public/bots/` and `web/public/feed/` are the exception: neither licence covers them.
- **The world** (its canon, its lexicon, and the novel's actual prose) is **CC BY-NC 4.0.** Write your *Overload* story and share it freely as long as you credit the source, but don't sell a product built on the author's world or words. The full terms are in the [`LICENSE`](../LICENSE).

Fan fiction, translations, and your own stories set in this universe are all welcome under those terms, and welcome in earnest rather than grudgingly (the [`.github/CONTRIBUTING.md`](../.github/CONTRIBUTING.md) explains the terms).

## Or build a world of your own

Maybe none of this setting appeals and you just want the machinery. That's fair; the engine is MIT, so take it and go. If you carry one lesson out the door with it, make it the method rather than the world: grant yourself a single impossibility, choose it deliberately, then work out everything that follows as honestly as you can from the present we already live in. That is an excellent way to hold a speculative world together no matter who builds it or what they decide to grant. Files [`00`](00-prime-axiom.md), [`01`](01-whats-out.md), and [`02`](02-nanodust-mechanics.md) are that method carried out once in full, so they double as a worked example to read before you try your own.
