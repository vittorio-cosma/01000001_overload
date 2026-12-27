# Research: the real science behind *01000001 · Overload*

This folder is a library of published research. It keeps the invented world of the novel
close to what science actually says. Three kinds of reader use it:

- **Writers** who want the real paper behind something in the story. The story allows
  itself one impossible technology, which is set out in
  [`../canon/00-prime-axiom.md`](../canon/00-prime-axiom.md).
- **Fans** who write fan fiction, make art or translate in this universe, and who want the
  same factual base. They are welcome under the [licence](../LICENSE) and the
  [contribution guide](../.github/CONTRIBUTING.md).
- **AI agents** that help with the book. They need a checked list of sources, so that they
  do not invent citations.

**This folder contains research only.** It says what published studies found, and it says
nothing about the novel. The work goes in this order:

1. We make sure that every paper is good: on topic, from a respected source, and read in
   full.
2. We draw general principles from the papers.
3. We compare the [canon](../canon/README.md) with the principles.
4. We revisit the plot.

Steps 3 and 4 happen outside this folder. Nothing in this folder is canon, and nothing
here records how the novel uses or departs from a finding.

## What is in this folder

| Path | What it holds |
|------|---------------|
| [`all-papers.md`](all-papers.md) | A list of every paper that this folder cites, with a link to the place where each one is used. Start here when you want to know whether we already have a paper. |
| [`papers/`](papers/) | Notes on the papers about technology, the mind and philosophy. There is one file for each of the eight subjects below, and each paper is a short note with a link. |
| [`finding-new-science.md`](finding-new-science.md) | A guide for an agent or a person who needs to find a new scientific fact or paper. It explains where to search, how to decide whether a source is good enough, and what to do with the result. It also lists searches to start from, grouped by the same eight subjects. Start here when you want to find new papers. |
| [`social-physics.md`](social-physics.md) | General principles about how people, crowds and institutions behave, each with its sources. Start here for research on how societies behave. |
| [`_templates/paper-note.md`](_templates/paper-note.md) | The form to copy when you add one paper. |
| [`_templates/subject-file.md`](_templates/subject-file.md) | The layout that every file in `papers/` follows. |
| [`build-index.py`](build-index.py) | A small program that rebuilds `all-papers.md` from the other files. Run it after you add, move or remove a paper. |

## The eight subjects

1. [Technology: brain-machine interfaces, uploading, synthetic bodies and communication](papers/01-tech-bmi-uploading.md)
2. [Psychology](papers/02-psychology.md)
3. [Political science](papers/03-political-science.md)
4. [Game theory](papers/04-game-theory.md)
5. [Philosophy of personal identity](papers/05-philosophy-personal-identity.md)
6. [AI alignment and value learning](papers/06-ai-alignment-value-learning.md)
7. [Neuroscience of memory and consciousness](papers/07-neuroscience-memory-consciousness.md)
8. [Surveillance, privacy and information theory](papers/08-surveillance-privacy-information.md)

## Where a paper is kept

Every paper is kept in one place, which depends on what the paper is about:

- **A paper about how people, groups or institutions behave** is kept under the principle
  that it supports, in [`social-physics.md`](social-physics.md). It is written there as a
  link followed by a few sentences on what the study did and what it found.
- **A paper about technology, the mind or philosophy** is kept as a note
  in the file for its subject, in [`papers/`](papers/).

Four of the subjects also concern behaviour: psychology, political science, game theory,
and surveillance and privacy. The files for those subjects name the principles that go
with them, under "Related principles of behaviour".

Do not describe one paper in both places. If a paper belongs in both, describe it in one
and link to it from the other. A few papers are still described in both places for
historical reasons. The list in [`all-papers.md`](all-papers.md) covers both places, so
it is the way to find any paper.

## How to add a paper

1. Follow [`finding-new-science.md`](finding-new-science.md). It explains where to search
   and which four tests a source must pass before we store it. One of the tests is that
   you have read the whole paper.
2. Confirm the reference in Crossref or OpenAlex, which are free catalogues of published
   papers. Take the real title, authors, journal and year, and the permanent
   `https://doi.org/…` link. A citation that cannot be checked is worse than no citation,
   so do not store a paper that you cannot confirm.
3. Store the paper in the right place (see "Where a paper is kept" above). A paper about
   behaviour goes under its principle in [`social-physics.md`](social-physics.md). Any
   other paper becomes a note in the matching file in [`papers/`](papers/), written with
   the form in [`_templates/paper-note.md`](_templates/paper-note.md). In both places the
   title of the paper is the link, so a reader can open the paper with one click.
4. Rebuild the list of all papers by running `python3 research/build-index.py`.
5. Do not write in this folder how the novel uses the paper. If the paper seems to touch
   the canon, tell the author.

You can also give Claude Code a DOI, or a reference with the title, authors and year, and
ask it to file the paper. It follows the same five steps.

This folder is written in British English. The Markdown files here are the source of
truth.
