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
| [`papers/`](papers/) | The papers we have collected. There is one file for each of the eight subjects below, and each paper is a short note with a link. Start here when you want to read what we already have. |
| [`search-questions.md`](search-questions.md) | Questions to paste into [consensus.ai](https://consensus.app), a search engine for scientific papers. They are grouped by the same eight subjects. Start here when you want to find new papers. |
| [`social-physics.md`](social-physics.md) | General principles about how people, crowds and institutions behave, each with its sources. Start here to check whether a society in the story would really act that way. |
| [`_templates/paper-note.md`](_templates/paper-note.md) | The form to copy when you add one paper. |
| [`_templates/subject-file.md`](_templates/subject-file.md) | The layout that every file in `papers/` follows. |

## The eight subjects

1. [Technology: brain-machine interfaces, uploading, Synths and communication](papers/01-tech-bmi-uploading.md)
2. [Psychology](papers/02-psychology.md)
3. [Political science](papers/03-political-science.md)
4. [Game theory](papers/04-game-theory.md)
5. [Philosophy of personal identity](papers/05-philosophy-personal-identity.md)
6. [AI alignment and value learning](papers/06-ai-alignment-value-learning.md)
7. [Neuroscience of memory and consciousness](papers/07-neuroscience-memory-consciousness.md)
8. [Surveillance, privacy and information theory](papers/08-surveillance-privacy-information.md)

## When to open the social physics page

Writers and agents should read the relevant principles in
[`social-physics.md`](social-physics.md) before they:

- invent or change a law, a custom, an institution, a community or a historical event;
- plan or write a scene in which a crowd, a group or the Council makes a decision;
- check whether an existing chapter shows people behaving in a believable way.

The principles describe what people usually do. A scene that breaks one is not an error,
but the reader should be able to understand why.

## How to add a paper

1. Open [`search-questions.md`](search-questions.md), choose a subject, and paste its
   questions into consensus.ai or another search engine for scientific papers.
2. Keep the papers that are worth keeping. Write one note for each paper, using the form
   in [`_templates/paper-note.md`](_templates/paper-note.md), and put it in the matching
   file in [`papers/`](papers/). The title of the paper is the link, so a reader can open
   the paper with one click.
3. Check each paper before you store it. Store only papers that really exist, with the
   real title, authors, journal and year, and a link that works. A DOI link is best. A
   citation that cannot be checked is worse than no citation. If you cannot confirm a
   paper, mark it `⚠ unverified`.
4. If a paper is about how people, groups or institutions behave, also add it to the
   matching principle in [`social-physics.md`](social-physics.md). That page is stricter
   than the rest of this folder: add a paper only if it passes the four tests under "How
   far to trust this page", which include reading the whole paper. Never add a paper
   marked `⚠ unverified`.
5. If a paper changes how something in the world should work, write down what follows from
   it. If it touches the canon, raise the question against the
   [canon](../canon/README.md). Do not edit the story to fit the paper.

There are two ways to write the note:

- **By hand.** Copy [`_templates/paper-note.md`](_templates/paper-note.md) into the file
  for the subject and fill it in. Put the DOI link in the title.
- **With Claude Code.** Copy one of three things from the Consensus results: the paper's
  DOI, its reference (title, authors and year), or a Consensus share link. Paste it into
  a Claude Code session and ask it to file the paper. Claude Code looks the paper up in
  Crossref or OpenAlex, which are free catalogues of published papers. It confirms that
  the paper is real, takes the permanent `https://doi.org/…` link, and writes the note
  into the right file in `papers/`. This works for one paper or for many at once.

This folder is written in British English. The Markdown files here are the source of
truth.
