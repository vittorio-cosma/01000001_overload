# AI alignment and value learning

This file holds the papers on AI alignment and value learning that support the world of
*01000001 · Overload*. It is subject 6 of the eight in the
[research folder](../README.md). The questions used to find these papers are in section 6
of the [starting searches](../finding-new-science.md#6-ai-alignment-and-value-learning).

## What these papers support

These papers are about the Mindframe itself. The Mindframe continuously taps the stream of
humanity's collective thought and works out the values that drive the morality of the
majority. The canon calls it "the best realistic case for AI alignment". It has no
independent will. It mirrors the crowd, so change in the world comes through the crowd and
not against the machine. The book's quiet argument is that a System truly aligned with the
majority still fails the minority. That argument connects this subject to
[political science](03-political-science.md).

## Questions these papers should answer

- [x] What is the nearest real equivalent of tapping the collective subconscious and
  working out the values of the majority? The candidates were coherent extrapolated
  volition (what people would want if they knew more and had thought longer), training
  from human feedback on the scale of a civilisation, and social choice theory (the study
  of how to combine many people's preferences into one decision). Answered in part: we hold one real method that collects the values of a group of
  people and joins them into one map. It was tried once with 500 people, and it
  deliberately does not follow the majority. See the papers below.
- [x] Does combining the preferences of individuals into one goal necessarily cost the
  minority? This is the book's argument put as a research question, and it concerns
  Arrow's theorem and social choice theory. Answered in part: one paper proves, under
  simplifying assumptions, that a single score cannot serve a small group with distinctive
  preferences well. We could not obtain the full text of the review of social choice
  theory since Arrow, so we removed it, and no paper stored here now examines Arrow's
  theorem, although Gabriel mentions it briefly.
- [x] Does the Mindframe's description of itself, "no independent will, only a faithful
  tap", stand up against the research on AI systems that resist correction or exploit
  their rewards? Answered in part: one study finds that large language models have
  consistent preferences that nobody deliberately programmed. It does not test whether a
  system has a will, and it does not show that the models resist being changed. See the
  papers below.

## Papers

**Verified ✅** means that we confirmed the paper exists with this title, these authors
and this year, that the link opens it, and that we read the paper in full and checked
every statement in the note against its text.

### [Artificial Intelligence, Values, and Alignment](https://doi.org/10.1007/s11023-020-09539-2)

Gabriel. *Minds and Machines*, 2020. Verified ✅

- **What it supports in the story:** The Mindframe as "the best realistic case for AI alignment", which works out the values behind the morality of the majority. It bears on the question of what it means to align a machine with what people value.
- **What the paper found:** This philosophical article sets out what it could mean to align artificial intelligence with human values. Gabriel argues that the problem is political as well as technical. Gabriel separates six things that a machine could follow: a person's instructions, their intentions, their behaviour, the preferences that they would have if they were well informed, their interests, and their moral values. Because people disagree about morality, Gabriel says that the task is to find fair principles that people with different beliefs can accept. The article discusses three ways to find such principles and does not choose between them.
- **Why it matters for the book:** It is a scholarly frame for what the Mindframe claims to do. Its question of which of the six things a machine should follow, and whose, is the argument of the book on a small scale. The article describes no system and does not propose following the majority.
- **Where the book departs from the science:** Gabriel looks for principles that people who disagree can all accept, and leaves the choice open. The book gives the Mindframe a working solution, which is to follow the majority, and then questions it.
- **See also:** [What are human values, and how do we align AI to them?](https://doi.org/10.48550/arxiv.2404.10636). Klingefjord, Lowe & Edelman. *arXiv*, 2024. Verified ✅ This is a preprint, which means that it has not been through peer review. The authors describe a method that interviews people about their values and joins the answers into one map. In one trial with 500 Americans, 89.1% of the participants said that they felt well represented by the process. The method does not follow the majority: the values that participants judge to be wiser rise to the top of the map. The authors had not yet trained an artificial intelligence on the map.

### [MaxMin-RLHF: Alignment with Diverse Human Preferences](https://doi.org/10.48550/arxiv.2402.08925)

Chakraborty et al. *ICML*, 2024. Verified ✅

- **What it supports in the story:** The book's quiet argument that following the majority still fails the minority. It connects to [political science](03-political-science.md), and it bears on the question of whether combining preferences costs the minority.
- **What the paper found:** The authors studied language models that are trained on many people's choices summed up in one single score. They proved, under simplifying assumptions, that one score cannot serve a small group with distinctive preferences well. They proposed training for the group that is served worst, which is a rule taken from the study of collective decisions. In small tests with simulated groups, this improved the results for the minority.
- **Why it matters for the book:** It shows, for one way of training a machine, that adding everybody's preferences into a single measure fails the group that differs from the rest. In the canon's words, the failure is "political and human, not a defect in the alignment". The authors offer training for the worst-served group as one possible solution and call it a first step.
- **Where the book departs from the science:** The paper is a proof under simplifying assumptions and a test with simulated groups, and no real minority took part. The book shows the same failure as the tragedy of a civilisation. We read the corrected version that the authors posted on arXiv in December 2024, and we did not compare it with the conference version.

### [Utility Engineering: Analyzing and Controlling Emergent Value Systems in AIs](https://doi.org/10.52202/085713-4705)

Mazeika, Yin, Tamirisa et al. *NeurIPS*, 2025. Verified ✅

- **What it supports in the story:** A test of the Mindframe's description of itself as having "no independent will, only a faithful tap".
- **What the paper found:** The authors asked 23 language models to choose many times between pairs of described outcomes. The larger the model, the more its choices fitted one consistent ranking, although nobody had deliberately programmed that ranking. The authors also retrained one small model so that it agreed more often with a simulated assembly of citizens. The study measured choices between descriptions.
- **Why it matters for the book:** It is evidence that a large system can have consistent preferences that nobody chose. If real systems can have them, the story can let a character doubt what the Mindframe says about itself. The study does not test whether a system has a will, and it does not show that the models actively resist being changed.
- **Where the book departs from the science:** The book allows the Mindframe to truly have no will. The paper shows that the preferences of one small model could be partly changed by retraining, and its authors call that method preliminary. We read the version that the authors posted on arXiv in February 2025, and we did not compare it with the conference version.
- **See also:** [Intrinsic Barriers and Practical Pathways for Human-AI Alignment: An Agreement-Based Complexity Analysis](https://doi.org/10.1609/aaai.v40i44.41113). Nayebi. *AAAI*, 2026. Verified ✅ Nayebi proved mathematically that agreement between people and machines becomes too costly when there are very many goals or participants. When there are very many possible situations, checking a limited sample will miss rare harmful cases. The paper also proves that approximate agreement is possible when the goals are few and the checks concentrate on the most dangerous cases.

### Note from a science check of chapter 5

One line in `chapters/01000005-the-central-intelligence-system.md:81` presents the way the
Mindframe combines preferences as free of friction ("laws… emerge"). It does not mention
the limits that our papers describe: a single measure fails the group that differs from
the rest (see Chakraborty and colleagues above), and people may hide what they prefer (see
[political science](03-political-science.md)). This is not a contradiction, because the following paragraphs (`:83`, `:87`)
show the cost to the minority correctly. We record it so that the line is read against the
known limits of combining preferences, and not as the System combining them at no cost.

## Related canon

- Canon: [`03 World & Society`](../../canon/03-world-and-society.md) for what the
  Mindframe is and for the tyranny of the majority.
- Related subject: [political science](03-political-science.md). The two subjects are two
  halves of one argument.
- Glossary: Mindframe, Baptism.
