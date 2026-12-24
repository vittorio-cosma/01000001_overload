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

**Nothing in this folder is canon.** Science informs the story, but it never overrules the
[canon](../canon/README.md). Where a paper and the canon disagree, the canon wins, and we
record the disagreement next to the paper. The book allows itself exactly one
impossibility, which is nanodust that reads and writes the whole brain at full fidelity.
Everything else is meant to be a believable extension of real science.

## What is in this folder

| Path | What it holds |
|------|---------------|
| [`all-papers.md`](all-papers.md) | A list of every paper that this folder cites, with a link to the place where each one is used. Start here when you want to know whether we already have a paper. |
| [`papers/`](papers/) | Notes on the papers about the technology, the mind and the ideas of the story. There is one file for each of the eight subjects below, and each paper is a short note with a link. |
| [`finding-new-science.md`](finding-new-science.md) | A guide for an agent or a person who needs to find a new scientific fact or paper. It explains where to search, how to decide whether a source is good enough, and what to do with the result. It also lists searches to start from, grouped by the same eight subjects. Start here when you want to find new papers. |
| [`social-physics.md`](social-physics.md) | General principles about how people, crowds and institutions behave, each with its sources. Start here to check whether a society in the story would really act that way. |
| [`_templates/paper-note.md`](_templates/paper-note.md) | The form to copy when you add one paper. |
| [`_templates/subject-file.md`](_templates/subject-file.md) | The layout that every file in `papers/` follows. |
| [`build-index.py`](build-index.py) | A small program that rebuilds `all-papers.md` from the other files. Run it after you add, move or remove a paper. |

## The eight subjects

1. [Technology: brain-machine interfaces, uploading, Synths and communication](papers/01-tech-bmi-uploading.md)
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
- **A paper about the technology, the mind or the ideas of the story** is kept as a note
  in the file for its subject, in [`papers/`](papers/).

Four of the subjects also concern behaviour: psychology, political science, game theory,
and surveillance and privacy. The files for those subjects name the principles that go
with them, under "Related principles of behaviour".

Do not describe one paper in both places. If a paper belongs in both, describe it in one
and link to it from the other. A few papers are still described in both places for
historical reasons. The list in [`all-papers.md`](all-papers.md) covers both places, so
it is the way to find any paper.

## When to open the social physics page

Writers and agents should read the relevant principles in
[`social-physics.md`](social-physics.md) before they:

- invent or change a law, a custom, an institution, a community or a historical event;
- plan or write a scene in which a crowd, a group or the Council makes a decision;
- check whether an existing chapter shows people behaving in a believable way.

The principles describe what people usually do. A scene that breaks one is not an error,
but the reader should be able to understand why.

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
5. If the paper changes how something in the world should work, write down what follows
   from it. If it touches the canon, raise the question against the
   [canon](../canon/README.md). Do not edit the story to fit the paper.

You can also give Claude Code a DOI, or a reference with the title, authors and year, and
ask it to file the paper. It follows the same five steps.

This folder is written in British English. The Markdown files here are the source of
truth.
