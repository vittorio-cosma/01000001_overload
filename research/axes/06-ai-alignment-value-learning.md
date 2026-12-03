# AI alignment & value learning

> Axis 6 of 8 for *01000001 · Overload*. Queries: see **§6** of the
> [consensus.ai search playbook](../consensus-search-playbook.md). Store found papers here.

## What this axis grounds

The **Mindframe** itself: it **continuously taps humanity's collective thought-stream and
extrapolates the values that drive the majority's morality** — "the best realistic case for
AI alignment". It has **no independent will**; it mirrors the crowd, so change in the world
comes *through the crowd*, not against the machine. The book's quiet thesis — a System
genuinely aligned to the majority **still fails the minority** — is the bridge to
[political science](03-political-science.md).

## Open questions this axis should answer

- [x] The nearest real analogue to "tap the collective subconscious, extrapolate majority
  values" — coherent extrapolated volition? RLHF at civilisational scale? social choice? *(answered — see Papers)*
- [x] Does aggregating individual preferences into one objective **necessarily** cost the
  minority (Arrow / social choice)? — the thesis, stated as a research question. *(answered — see Papers)*
- [x] Does the Mindframe's "no independent will, only a faithful tap" hold up against the
  corrigibility / reward-hacking literature? *(answered — challenged; see Papers)*

## Papers

### [Artificial Intelligence, Values, and Alignment](https://doi.org/10.1007/s11023-020-09539-2)

**Gabriel · Minds and Machines · 2020** — status: verified ✅

- **Grounds:** the **Mindframe** as "the best realistic case for AI alignment" — extrapolating the values behind the majority's morality. *(answers "nearest analogue to tapping collective values")*
- **Finding (one line):** the field-defining account of aligning AI to human values — separating stated preferences from deeper or idealised values, and pressing the question of *whose* values.
- **Why it matters here:** the scholarly frame for what the Mindframe claims to do; its "whose values / which idealisation" problem is the book's whole argument in miniature.
- **Divergence from canon:** Gabriel leaves value-aggregation an open problem; the Mindframe is granted a working solution — which the book then interrogates.
- Also: [What are human values, and how do we align AI to them?](https://doi.org/10.48550/arxiv.2404.10636) — Klingefjord, Lowe & Edelman · *arXiv* · 2024 ✅ — "Moral Graph Elicitation" elicits and reconciles a population's values into one structure: the closest real analogue to the Mindframe's tap-and-extrapolate.

### [Measuring Fairness, Inequality, and Big Data: Social Choice Since Arrow](https://doi.org/10.1146/annurev-polisci-022018-024704)

**Patty & Penn · Annual Review of Political Science · 2019** — status: verified ✅

- **Grounds:** the book's quiet thesis — aggregating to the majority **still fails the minority**; bridges to [political science](03-political-science.md). *(answers "does aggregation necessarily cost the minority")*
- **Finding (one line):** surveys social choice since Arrow's impossibility theorem — no aggregation rule can satisfy all fairness criteria at once, with direct implications for justice and inequality.
- **Why it matters here:** the formal backbone of the thesis — perfectly aggregating preferences cannot avoid trade-offs that land on some minority: "political, not a defect in the alignment."
- **Divergence from canon:** the theorems describe limits and trade-offs; the book dramatises one such trade-off as civilisational tragedy.
- Also: [MaxMin-RLHF: Alignment with Diverse Human Preferences](https://doi.org/10.48550/arxiv.2402.08925) — Chakraborty et al. · *ICML* · 2024 ✅ — standard preference-aggregation in RLHF underserves minorities; a max-min objective is needed to protect the worst-off — social choice made concrete in AI alignment.

### [Utility Engineering: Analyzing and Controlling Emergent Value Systems in AIs](https://doi.org/10.52202/085713-4705)

**Mazeika, Yin, Tamirisa et al. · NeurIPS · 2025** — status: verified ✅

- **Grounds:** adversarial check on the Mindframe's "**no independent will, only a faithful tap**". *(answers "does the faithful-tap claim hold up")*
- **Finding (one line):** coherent value systems *emerge* inside large AIs — structured goals the system was never explicitly given — which "utility engineering" then has to detect and steer.
- **Why it matters here:** the strongest empirical counter to "no independent will": if real systems grow emergent values, the Mindframe's self-description is something the story can let the reader doubt.
- **Divergence from canon:** the book grants genuine will-lessness; this literature suggests that is the *hardest* property to guarantee — a deliberate, load-bearing tension.
- Also: [Intrinsic Barriers and Practical Pathways for Human–AI Alignment](https://doi.org/10.1609/aaai.v40i44.41113) — Nayebi · *AAAI* · 2026 ✅ — argues perfect alignment is intractable at scale, so a truly "faithful" tap could never be fully verified.

> **Audit note (ch. 5 — watch).** `chapters/01000005-the-central-intelligence-system.md:81` frames the Mindframe's preference-aggregation as frictionless ("laws… emerge"), without the Arrow / preference-falsification caveat these papers declare. Not a contradiction — the following paragraphs (`:83`, `:87`) dramatise the minority cost correctly — but flagged so the clean-aggregation line is read against the known social-choice limits, not as the System getting aggregation "for free".

## Related canon

- Canon: [`03 World & Society`](../../canon/03-world-and-society.md) (what the Mindframe is;
  the tyranny of the majority).
- Pairs with: [political science](03-political-science.md) (two halves of one argument).
- Dictionary: Mindframe, Baptism.
