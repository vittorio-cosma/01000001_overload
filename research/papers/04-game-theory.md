# Game theory

This file holds the papers on game theory.
It is subject 4 of the eight in the
[research folder](../README.md). The questions used to find these papers are in section 4
of the [starting searches](../finding-new-science.md#4-game-theory).

## What these papers cover

The papers below are about three things: how large a committed minority must be to
overturn a social convention, what happens when several agents compete for a resource that
can be divided, and how large numbers of nearly identical agents coordinate without a
centre. We hold no paper on two rivals over a single prize, and no paper on a taboo.

## Questions these papers should answer

- [x] How large must a committed minority be to overturn a social convention? Answered for particular settings: about 25% in an online naming game and about 10% in a mathematical model. The authors of the experiment say that 25% is not expected to be the same everywhere. See the papers below.
- [x] When two agents each try to win the same resource, which stable outcomes exist?
  Answered in part: in a model of traders who compete for a resource that can be divided,
  exactly one stable outcome exists, and it can leave the whole group far worse off than
  cooperation would. We hold no paper on two rivals over a single prize that only one of
  them can win. See the papers below.
- [x] How do large numbers of nearly identical agents coordinate without a centre? Answered in part: in a simple mathematical model, moving agents that copy the average direction of their neighbours end up aligned if they stay linked often enough, and in simple experiments some AI models could agree by following the majority, but only up to a certain group size. See the papers below.

## Papers

**Verified ✅** means that we confirmed the paper exists with this title, these authors
and this year, that the link opens it, and that we read the paper in full and checked
every statement in the note against its text.

### [Experimental evidence for tipping points in social convention](https://doi.org/10.1126/science.aas8827)

Centola, Becker, Brackbill & Baronchelli. *Science*, 2018. Verified ✅

- **What the paper found:** In an online experiment with 194 people in 10 groups of 20 to 30, who were paid for choosing the same name as a partner, a committed minority of about 25% or more, made up of people working for the researchers, overturned the name that the group had agreed on. Smaller minorities failed. The authors stress that 25% is not expected to be the same in every social setting. We read the accepted version of the paper and not the publisher's typeset one.
- **See also:** [Social consensus through the influence of committed minorities](https://doi.org/10.1103/physreve.84.011130). Xie et al. *Physical Review E*, 2011. Verified ✅ This paper calculated a tipping point in a mathematical model of people who change their opinions by talking to one another. In the model, a group that never changes its mind wins over everyone else quickly once it is larger than about 10% of the population. The result comes from equations and computer simulations, and the authors did not test it on real people. We read the version that the authors posted on arXiv, and not the journal version.

### [Learning to Strategically Acquire Resources in Competition](https://openreview.net/forum?id=Z8j6jGVxAZ)

Hossain, Shi, Bennett, Chriss, Kearns, Schneider & Nevmyvaka. *Transactions on Machine Learning Research*, 2026. Verified ✅

- **What the paper found:** The authors built a mathematical model of competitors who buy or sell a limited resource, such as shares or computing time, while their combined demand changes its price. They proved that, when all competitors share the same prior beliefs, the model always has exactly one equilibrium, and that it can be calculated efficiently. An equilibrium is a set of plans that no competitor can improve by changing only their own plan. They also proved that this equilibrium can leave the competitors as a group far worse off than cooperation would. We read the version that the authors posted on arXiv.
- **See also:** [De Finetti's Control Problem with Competition](https://doi.org/10.1007/s00245-022-09940-6). Ekström & Lindensjö. *Applied Mathematics & Optimization*, 2023. Verified ✅ In this mathematical model, several agents draw from one shared resource that grows and shrinks at random. When more agents compete, each one starts taking while less of the resource is left, and each one gains less overall. The shared resource also runs out sooner. This is the logic by which several users exhaust a shared resource too early.

### [AI agents can coordinate via majority-following beyond human scale](https://doi.org/10.1126/sciadv.aea6091)

De Marzo, Castellano & Garcia. *Science Advances*, 2026. Verified ✅

- **What the paper found:** In simple experiments where each AI agent chose between two options after seeing what all the others had chosen, groups of the more capable models could agree on one option with no central control, by following the majority. Above a certain group size, agreement became very unlikely. That size was about 30 agents for one model (Llama 3 70B), about 80 for another (GPT-4o) and about 1,000 or more for the most capable ones tested. Less capable models did not reach agreement even in groups of 50.
- **See also:** [Coordination of groups of mobile autonomous agents using nearest neighbor rules](https://doi.org/10.1109/tac.2003.812781). Jadbabaie, Lin & Morse. *IEEE Transactions on Automatic Control*, 2003. Verified ✅ This is a mathematical proof about a simple model in which each moving agent repeatedly turns towards the average direction of itself and its near neighbours. The whole group ends up moving in one direction, with no central control, provided that the agents stay linked through their neighbours often enough. If some agents are too far apart to be linked, the group may never agree on one direction. The model has no noise, and the authors say that it is very simple and probably does not describe real flocks of birds.

## Related principles of behaviour

- [Social physics](../social-physics.md): principles 8, 11, 12, 15 and 19 (scores, shared rules, bans, clashing systems and the punishing of unfairness).
