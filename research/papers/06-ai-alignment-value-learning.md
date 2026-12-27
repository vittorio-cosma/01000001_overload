# AI alignment and value learning

This file holds the papers on AI alignment and value learning.
It is subject 6 of the eight in the
[research folder](../README.md). The questions used to find these papers are in section 6
of the [starting searches](../finding-new-science.md#6-ai-alignment-and-value-learning).

## What these papers cover

The papers below are about how an AI system could learn the values of a group of people,
about whether combining many people's preferences into one goal costs a minority, and
about whether AI systems develop preferences that nobody programmed.

## Questions these papers should answer

- [x] What real methods exist for working out the values of a large group of people? The candidates were coherent extrapolated volition (what people would want if they knew more and had thought longer), training from human feedback on the scale of a civilisation, and social choice theory (the study of how to combine many people's preferences into one decision). Answered in part: we hold one real method that collects the values of a group of people and joins them into one map. It was tried once with 500 people, and it deliberately does not simply pick the most popular values. See the papers below.
- [x] Does combining the preferences of individuals into one goal necessarily cost the
  minority? This concerns Arrow's theorem and social choice theory. Answered in part: one
  paper proves, under simplifying assumptions, that a single score cannot serve a small
  group with distinctive preferences well. We could not obtain the full text of the review
  of social choice theory since Arrow, so we removed it, and no paper stored here now
  examines Arrow's theorem, although Gabriel mentions it briefly.
- [x] Do AI systems develop a will of their own, resist correction or exploit their
  rewards? Answered in part: one study finds that large language models have consistent
  preferences that nobody deliberately programmed. It does not test whether a system has a
  will, and it does not show that the models resist being changed. See the papers below.

## Papers

**Verified ✅** means that we confirmed the paper exists with this title, these authors
and this year, that the link opens it, and that we read the paper in full and checked
every statement in the note against its text.

### [Artificial Intelligence, Values, and Alignment](https://doi.org/10.1007/s11023-020-09539-2)

Gabriel. *Minds and Machines*, 2020. Verified ✅

- **What the paper found:** This philosophical article sets out what it could mean to align artificial intelligence with human values. Gabriel argues that the problem is political as well as technical. Gabriel separates six things that a machine could follow: a person's instructions, their intentions, their behaviour, the preferences that they would have if they were well informed, their interests, and their moral values. Because people disagree about morality, Gabriel says that the task is to find fair principles that people with different beliefs can accept. The article discusses three ways to find such principles and does not choose between them.
- **See also:** [What are human values, and how do we align AI to them?](https://doi.org/10.48550/arxiv.2404.10636). Klingefjord, Lowe & Edelman. *arXiv*, 2024. Verified ✅ This is a preprint, which means that it has not been through peer review. The authors describe a method that interviews people about their values and joins the answers into one map. In one trial with 500 Americans, 89.1% of the participants said that they felt well represented by the process. The method does not simply pick the most popular value: participants vote on which of two values is wiser, and the values judged wiser rise to the top of the map. The authors had not yet trained an artificial intelligence on the map.

### [MaxMin-RLHF: Alignment with Diverse Human Preferences](https://doi.org/10.48550/arxiv.2402.08925)

Chakraborty et al. *ICML*, 2024. Verified ✅

- **What the paper found:** The authors studied language models that are trained on many people's choices summed up in one single score. They proved, under simplifying assumptions, that one score cannot serve a small group with distinctive preferences well. They proposed training for the group that is served worst, which is a rule taken from the study of collective decisions. In tests on two language models, with groups that the authors simulated, this improved the results for the minority.

### [Utility Engineering: Analyzing and Controlling Emergent Value Systems in AIs](https://doi.org/10.52202/085713-4705)

Mazeika, Yin, Tamirisa et al. *NeurIPS*, 2025. Verified ✅

- **What the paper found:** The authors asked 23 language models to choose many times between pairs of described outcomes. The larger the model, the more its choices fitted one consistent ranking, although nobody had deliberately programmed that ranking. The authors also retrained one small model so that it agreed more often with a simulated assembly of citizens. The study measured choices between descriptions.
- **See also:** [Intrinsic Barriers and Practical Pathways for Human-AI Alignment: An Agreement-Based Complexity Analysis](https://doi.org/10.1609/aaai.v40i44.41113). Nayebi. *AAAI*, 2026. Verified ✅ Nayebi proved mathematically that agreement between people and machines can become too costly when there are very many goals or participants. When there are very many possible situations, checking a limited sample will miss rare harmful cases. Within this mathematical model, the paper also proves that rational parties can eventually reach approximate agreement, although for parties with limited computing power the time needed can be far too long to be practical. Nayebi advises keeping the goals few and concentrating the checks on the cases that matter most for safety.
