# 01000001 · Overload

A literary science-fiction novel by **Vittorio Cosma** 

This repository holds the **manuscript** and a complete **story bible**. 

## Map of the project

| Folder | What's inside | Start here |
|--------|---------------|-----------|
| [`chapters/`](chapters/README.md) | The manuscript — one Markdown file per chapter (11 + front matter). Ch. 1–5 canonical, 6–12 draft. | [index](chapters/README.md) |
| [`characters/`](characters/README.md) | Character bible — one file per character, with visual references. | [index](characters/README.md) |
| [`dictionary/`](dictionary/README.md) | The worldbuilding glossary (73 terms) + A–Z index. | [glossary](dictionary/glossary.md) |
| [`worldbuilding/`](worldbuilding/README.md) | Places — solar system, Earth, Moon, Mars, the frontier — with maps. | [index](worldbuilding/README.md) |
| [`ideas/`](ideas/README.md) | The author's systematised ideas, by theme, plus open research questions. | [index](ideas/README.md) |
| [`style/`](style/README.md) | House writing rules: voice, mechanics, worldbuilding, naming, a redraft checklist. | [index](style/README.md) |
| [`craft/`](craft/README.md) | The **craft manual** — best-practice guides for writing, worldbuilding, literary-SF technique, and a multi-pass **editing** method (rooted in cited authorities). | [index](craft/README.md) |
| [`research/`](research/README.md) | **Scientific grounding** — real, citable papers behind the speculative tech, across eight axes (tech, psychology, politics, game theory, identity, AI alignment, neuroscience, surveillance), plus a consensus.ai search playbook. | [index](research/README.md) |

> **The control plane** lives in three root files: [`story-charter.md`](story-charter.md)
> (the story's design law), [`master-state.md`](master-state.md) (live status board, §5),
> and [`TODOS.md`](TODOS.md) (backlog). The arc overview now lives in the charter; the
> chapter beat sheet in [`chapters/beat-sheet.md`](chapters/beat-sheet.md); the character
> arcs in [`characters/character-arcs.md`](characters/character-arcs.md).

## Where we are

The first half (chapters 1–5) is settled prose and sets the house voice; the second
half (6–12) is the right direction but needs to be brought into line and drafted out of
outline form. Full status: **[master-state.md](master-state.md)** (§5 status board).

## Working conventions

- **Language:** British English throughout (the notes have been translated from the
  author's original Italian/English).
- **Source of truth:** edit the Markdown here; `old files/*.docx` are archive only.
- **Canon is single-sourced:** invented terms live in `dictionary/`, people in
  `characters/`, places in `worldbuilding/`. If you coin something while writing, add it
  there in the same pass.
- **Published online:** the repo is connected to Vercel (project `01000001_overload`,
  team `matters2`) and deploys from `main` to **https://01000001-overload.com**.
- **Everything ships through a pull request** — no direct commits to `main`. Branch → PR
  (Vercel builds a preview deployment) → merge to `main` (production deploy). Full rule in
  [`CLAUDE.md`](CLAUDE.md).
- **Resuming:** `/sync` reads [`master-state.md`](master-state.md)
  and [`TODOS.md`](TODOS.md). Update the status board (`master-state.md` §5) at the end of
  each session, and open a PR for the work — nothing lands on `main` directly.

## Licence

© 2026 Vittorio Cosma. The manuscript and story bible in this repository are licensed
under [**Creative Commons Attribution–NonCommercial 4.0 International (CC BY-NC 4.0)**](LICENSE).
You may read, share, and build on the work — with attribution, for **non-commercial**
purposes.

This is a single-author creative work, so the repository itself stays closed to changes:
pull requests from anyone other than the author are closed automatically and Issues are
disabled — this keeps the book's authorship in one hand, nothing more. You are warmly
invited to **share it and to build on it**, though: fan fiction, fan art, translations, and
your own stories set in this universe are all welcome, non-commercially and with credit.
See [`.github/CONTRIBUTING.md`](.github/CONTRIBUTING.md).
