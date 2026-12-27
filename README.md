# 01000001 · Overload

A literary science-fiction novel by **Vittorio Cosma**

This repository holds the **manuscript**, the public **story bible** — the "rules of the
game" for the world it's set in — and the **reader engine** that publishes it online at
**https://01000001-overload.com**.

The book is also a way of exploring a practical question: how could people use AI, and keep
using it, in a way that works for them and for society at large? The story takes today's
technology to its extreme and looks for viable paths through what follows.

## Not quite Hard Sci-Fi

This whole world runs on a single premise: **one** technological leapfrog — a nanodust
brain–machine interface — with everything else extrapolated from today's technology. This leapfrog is the only *miracle* of technology. Everything else is taken to its **extreme** conclusions, in a far future deliberately left undated. If you want to understand how the world works, or write your own story set in it, start
with the rulebook in [`canon/`](canon/README.md).

## Map of the project

| Folder | What's inside | Start here |
|--------|---------------|-----------|
| [`chapters/`](chapters/README.md) | The manuscript — one Markdown file per chapter. | [index](chapters/README.md) |
| [`canon/`](canon/README.md) | **The rules of the game** — the world's design constitution: the one premise, what's deliberately left out, the technology's limits, the society. | [The Rulebook](canon/README.md) |
| [`characters/`](characters/README.md) | A **spoiler-free** guide to the cast — who they are and how they think. | [the cast](characters/README.md) |
| [`dictionary/`](dictionary/README.md) | The worldbuilding glossary + A–Z index. | [glossary](dictionary/glossary.md) |
| [`worldbuilding/`](worldbuilding/README.md) | Places — solar system, Earth, Moon, Mars, the frontier. | [index](worldbuilding/README.md) |
| [`style/`](style/README.md) | House writing rules: voice, mechanics, worldbuilding, naming, a redraft checklist. | [index](style/README.md) |
| [`craft/`](craft/README.md) | The **craft manual** — best-practice guides for writing, worldbuilding, literary-SF technique, and a multi-pass **editing** method (rooted in cited authorities). | [index](craft/README.md) |
| [`research/`](research/README.md) | **Scientific grounding** — the real, citable papers behind the speculative tech, across eight subjects, with a guide to finding new science, and a page of [principles about how people and societies behave](research/social-physics.md). | [index](research/README.md) |
| [`web/`](web/README.md) | The **reader engine** (Next.js) that powers the website. | [README](web/README.md) |

## Where we are

The first half (chapters 1–5) is settled prose that sets the house voice; the chapters
after it are being written. New chapters appear on the site as they're finished.

## How it was written

The early chapters (up to chapter 11) were written entirely by hand, then fully reprocessed with AI. The one
exception is the Naiad scene: it began as a random, unusable hallucination from ChatGPT 3.0
in its playground, which the author transformed into the abrupt change of scene of the
Naiad ads. The artwork and video were generated with Nano Banana, with further layers added
in Claude Code.

## Working conventions

- **Language:** British English throughout.
- **Source of truth:** edit the Markdown here.
- **Canon is single-sourced:** the rules live in `canon/`, invented terms in `dictionary/`,
  people in `characters/`, places in `worldbuilding/`. If you coin something while writing,
  add it in the right place in the same pass.
- **Published online:** the repo deploys from `main` to
  **https://01000001-overload.com** (Vercel).

## Read it, or write in it

The reader engine lives in [`web/`](web/README.md) and reads the manuscript straight from
`chapters/`. To write your own story set in this universe and publish it with the same
engine, see [`canon/04-forking-your-own-story.md`](canon/04-forking-your-own-story.md).

## Licence

© 2026 Vittorio Cosma. The manuscript and story bible in this repository are licensed
under [**Creative Commons Attribution–NonCommercial 4.0 International (CC BY-NC 4.0)**](LICENSE).
You may read, share, and build on the work — with attribution, for **non-commercial**
purposes. The reader **engine** in [`web/`](web/LICENSE) is **MIT** — fork it freely; the
author's story is not yours to use commercially. The artwork and video in
`web/public/bots/` and `web/public/feed/` are covered by neither licence.

This is a single-author creative work, so the repository itself stays closed to changes:
pull requests from anyone other than the author are closed automatically and Issues are
disabled — this keeps the book's authorship in one hand, nothing more. You are warmly
invited to **share it and to build on it**, though: fan fiction, fan art, translations, and
your own stories set in this universe are all welcome, non-commercially and with credit.
See [`.github/CONTRIBUTING.md`](.github/CONTRIBUTING.md).
