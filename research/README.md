# Research — scientific grounding for *01000001 · Overload*

A standing library of **real, citable science** that grounds the novel's speculative
world. It exists so three audiences can keep the fiction anchored:

- **the repo** — writers reaching for the real paper behind a mechanic (the charter's
  "one technological assumption" and its consequences in [`../story-charter.md`](../story-charter.md));
- **fans** — people writing fan fiction, art, or translations in this universe
  (welcomed under the [licence](../LICENSE) / [CONTRIBUTING](../.github/CONTRIBUTING.md))
  who want the same factual spine;
- **agents** — automated helpers that need a vetted source list rather than inventing
  citations.

This extends the convention started in
[`../ideas/08-technology-research-sources.md`](../ideas/08-technology-research-sources.md):
pair each piece of worldbuilding with the actual research it extrapolates from, so the
book stays anchored to plausible science rather than hand-waving.

> **Canon rule.** Nothing here is canon. Science *informs* the story; it never overrides
> the [charter](../story-charter.md). Where a paper and the charter disagree, the charter
> wins and the paper is noted as a divergence (the book grants exactly **one**
> impossibility — the full-fidelity nanodust BMI — and everything else is meant to be a
> plausible extrapolation).

## How this folder is organised

| Path | What it holds |
|------|---------------|
| [`consensus-search-playbook.md`](consensus-search-playbook.md) | **The search areas.** Ready-to-paste [consensus.ai](https://consensus.app) queries, grouped by the eight axes, each tied to the exact story mechanic it informs. Start here when you want to *find* papers. |
| [`axes/`](axes/) | **The store.** One file per research axis. Found papers are filed here as short notes. Start here when you want to *read* what's been gathered. |
| [`_templates/paper-note.md`](_templates/paper-note.md) | Copy this to capture one paper consistently. |
| [`_templates/axis-bibliography.md`](_templates/axis-bibliography.md) | The shape every `axes/*.md` file follows. |

## The eight axes

1. [Technology — BMI, uploading, synths, comms](axes/01-tech-bmi-uploading.md)
2. [Psychology](axes/02-psychology.md)
3. [Political science](axes/03-political-science.md)
4. [Game theory](axes/04-game-theory.md)
5. [Philosophy of personal identity](axes/05-philosophy-personal-identity.md)
6. [AI alignment & value learning](axes/06-ai-alignment-value-learning.md)
7. [Neuroscience of memory & consciousness](axes/07-neuroscience-memory-consciousness.md)
8. [Surveillance, privacy & information theory](axes/08-surveillance-privacy-information.md)

## Workflow

1. Open [`consensus-search-playbook.md`](consensus-search-playbook.md), pick an axis, and
   paste its queries into consensus.ai (or another scholarly search tool).
2. Keep the papers worth keeping. Every stored paper is **one entry led by a clickable
   linked title** — the title *is* the link, so a reader opens the paper in one click. Use
   the [`_templates/paper-note.md`](_templates/paper-note.md) shape and file it into the
   relevant `axes/*.md`.
3. **Verify before you store.** Record only papers that actually exist — real title,
   authors, venue, year, and a working link (DOI preferred). An unverifiable citation is
   worse than none; mark anything unconfirmed as `⚠ unverified`.
4. If a paper reshapes a mechanic, note the implication and, where it touches canon, raise
   it against the [charter](../story-charter.md) rather than editing prose directly.

### Two ways to add a paper

- **By hand** — copy [`_templates/paper-note.md`](_templates/paper-note.md) into the axis
  file and fill it in. Put the DOI in the title's link so the heading opens the paper.
- **Hand it to Claude Code** — from the Consensus results panel, copy the paper's **DOI**,
  its **reference block** (title + authors + year), or a **Consensus share link**, paste it
  into the session, and ask it to file them. It resolves each against a free metadata source
  (Crossref / OpenAlex), confirms the paper is real, grabs a canonical `https://doi.org/…`
  link, and writes the link-first note into the correct `axes/*.md` for you. One paper or a
  whole batch.

> British English throughout. Source of truth is the Markdown here.
