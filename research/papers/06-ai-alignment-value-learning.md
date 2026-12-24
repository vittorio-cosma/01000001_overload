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
  volition, training from human feedback on the scale of a civilisation, and social choice
  theory. Answered: see the papers below.
- [x] Does combining the preferences of individuals into one goal necessarily cost the
  minority? This is the book's argument put as a research question, and it concerns
  Arrow's theorem and social choice theory. Answered: see the papers below.
- [x] Does the Mindframe's description of itself, "no independent will, only a faithful
  tap", stand up against the research on AI systems that resist correction or exploit
  their rewards? Answered: the research challenges it. See the papers below.

## Papers

**Verified ✅** means that we confirmed the paper exists with this title, these authors
and this year, and that the link opens it.

### [Artificial Intelligence, Values, and Alignment](https://doi.org/10.1007/s11023-020-09539-2)

Gabriel. *Minds and Machines*, 2020. Verified ✅

- **What it supports in the story:** The Mindframe as "the best realistic case for AI alignment", which works out the values behind the morality of the majority. It answers the question of the nearest real equivalent.
- **What the paper found:** This is a defining account of how to align AI with human values. It separates the preferences that people state from their deeper or ideal values, and it presses the question of whose values should count.
- **Why it matters for the book:** It is the scholarly frame for what the Mindframe claims to do. Its problem of whose values to follow, and in which ideal form, is the whole argument of the book on a small scale.
- **Where the book departs from the science:** Gabriel leaves the combining of values as an open problem. The book gives the Mindframe a working solution and then questions it.
- **See also:** [What are human values, and how do we align AI to them?](https://doi.org/10.48550/arxiv.2404.10636). Klingefjord, Lowe & Edelman. *arXiv*, 2024. Verified ✅ The authors describe "Moral Graph Elicitation", a method that collects the values of a population and reconciles them into one structure. It is the closest real equivalent of what the Mindframe does.

### [Measuring Fairness, Inequality, and Big Data: Social Choice Since Arrow](https://doi.org/10.1146/annurev-polisci-022018-024704)

Patty & Penn. *Annual Review of Political Science*, 2019. Verified ✅

- **What it supports in the story:** The book's quiet argument that following the majority still fails the minority. It connects to [political science](03-political-science.md), and it answers the question of whether combining preferences necessarily costs the minority.
- **What the paper found:** This review covers social choice theory since Arrow's impossibility theorem. No rule for combining preferences can satisfy every test of fairness at once, and this has direct consequences for justice and inequality.
- **Why it matters for the book:** It is the formal basis of the argument. Even a perfect combination of preferences cannot avoid trade-offs that fall on some minority. In the canon's words, the failure is "political and human, not a defect in the alignment".
- **Where the book departs from the science:** The theorems describe limits and trade-offs. The book shows one such trade-off as the tragedy of a civilisation.
- **See also:** [MaxMin-RLHF: Alignment with Diverse Human Preferences](https://doi.org/10.48550/arxiv.2402.08925). Chakraborty et al. *ICML*, 2024. Verified ✅ The usual way of combining preferences when AI is trained from human feedback serves minorities poorly. To protect the people who are worst off, the training needs a goal that maximises the worst outcome. This is social choice theory applied directly to AI alignment.

### [Utility Engineering: Analyzing and Controlling Emergent Value Systems in AIs](https://doi.org/10.52202/085713-4705)

Mazeika, Yin, Tamirisa et al. *NeurIPS*, 2025. Verified ✅

- **What it supports in the story:** A hostile test of the Mindframe's description of itself as having "no independent will, only a faithful tap".
- **What the paper found:** Coherent systems of values emerge inside large AI systems. These are structured goals that the system was never explicitly given. The authors call the work of detecting and steering them "utility engineering".
- **Why it matters for the book:** It is the strongest evidence against "no independent will". If real systems grow values of their own, the story can let the reader doubt what the Mindframe says about itself.
- **Where the book departs from the science:** The book allows the Mindframe to truly have no will. This research suggests that having no will is the hardest property to guarantee. The tension is deliberate and the story depends on it.
- **See also:** [Intrinsic Barriers and Practical Pathways for Human–AI Alignment](https://doi.org/10.1609/aaai.v40i44.41113). Nayebi. *AAAI*, 2026. Verified ✅ Nayebi argues that perfect alignment cannot be achieved at scale, so nobody could ever fully check that a tap is faithful.

### Note from a science check of chapter 5

One line in `chapters/01000005-the-central-intelligence-system.md:81` presents the way the
Mindframe combines preferences as free of friction ("laws… emerge"). It does not mention
the limits that the papers above describe: Arrow's theorem and the hiding of true
preferences. This is not a contradiction, because the following paragraphs (`:83`, `:87`)
show the cost to the minority correctly. We record it so that the line is read against the
known limits of social choice, and not as the System combining preferences at no cost.

## Related canon

- Canon: [`03 World & Society`](../../canon/03-world-and-society.md) for what the
  Mindframe is and for the tyranny of the majority.
- Related subject: [political science](03-political-science.md). The two subjects are two
  halves of one argument.
- Glossary: Mindframe, Baptism.
