# Game theory

This file holds the papers on game theory that support the world of
*01000001 · Overload*. It is subject 4 of the eight in the
[research folder](../README.md). The questions used to find these papers are in section 4
of the [starting searches](../finding-new-science.md#4-game-theory).

## What these papers support

These papers are about four things. The first is what happens when two agents each try to
shape the same outcome to their own advantage. The second is the taboo on altering
memory, seen as a rule that people commit to and coordinate on (only one instance of a
mind may run at a time). The third is the theme that a System tuned to the majority has to
be adjusted by the collective: the Mindframe tracks the values of the majority, so when
the collective shifts, the Mindframe follows. The fourth is how large numbers of nearly
identical agents coordinate without a centre.

The papers support the third and fourth of these more directly than the first two. The
two papers that we hold on competition describe any number of agents who share or trade a
resource that can be divided, and neither describes two rivals over a single prize. No paper stored here is about a taboo.

## Questions these papers should answer

- [x] How large must a committed minority be to overturn a social convention? This tells
  us whether it is believable that the collective changes its mind. Answered: about 25%.
  See the papers below.
- [x] When two agents each try to win the same resource, which stable outcomes exist?
  Answered in part: in a model of traders who compete for a resource that can be divided,
  exactly one stable outcome exists, and it can leave the whole group far worse off than
  cooperation would. We hold no paper on two rivals over a single prize that only one of
  them can win. See the papers below.
- [x] How do large numbers of nearly identical agents coordinate without a centre?
  Answered: see the papers below.

## Papers

**Verified ✅** means that we confirmed the paper exists with this title, these authors
and this year, that the link opens it, and that we read the paper in full and checked
every statement in the note against its text.

### [Experimental evidence for tipping points in social convention](https://doi.org/10.1126/science.aas8827)

Centola, Becker, Brackbill & Baronchelli. *Science*, 2018. Verified ✅

- **What it supports in the story:** The theme that a committed minority can shift the collective, and that the Mindframe, which tracks the majority, then follows. It answers the question of how large the minority must be.
- **What the paper found:** In controlled experiments, a committed minority of roughly 25% abruptly overturned an established social convention. The tipping point is real and has been measured.
- **Why it matters for the book:** It puts a number behind the theme. A shift of the collective on this scale is believable in terms of numbers and does not have to be taken on trust.
- **Where the book departs from the science:** The threshold moves with the structure of the network and with people's incentives. The book compresses the shift into a single decisive moment.
- **See also:** [Social consensus through the influence of committed minorities](https://doi.org/10.1103/physreve.84.011130). Xie et al. *Physical Review E*, 2011. Verified ✅ This paper calculated a tipping point in a mathematical model of people who change their opinions by talking to one another. In the model, a group that never changes its mind wins over everyone else quickly once it is larger than about 10% of the population. The result comes from equations and computer simulations, and the authors did not test it on real people.

### [Learning to Strategically Acquire Resources in Competition](https://doi.org/10.48550/arxiv.2606.06882)

Hossain, Shi, Bennett, Chriss, Kearns, Schneider & Nevmyvaka. *Transactions on Machine Learning Research*, 2026. Verified ✅

- **What it supports in the story:** Agents that each try to shape one outcome to their own advantage. It bears on the question of what happens when such agents compete for one resource.
- **What the paper found:** The authors built a mathematical model of competitors who buy or sell a limited resource, such as shares or computing time, while their combined demand changes its price. They proved that the model always has exactly one equilibrium, and that it can be calculated efficiently. An equilibrium is a set of plans that no competitor can improve by changing only their own plan. They also proved that this equilibrium can leave the competitors as a group far worse off than cooperation would.
- **Why it matters for the book:** It gives competition for a scarce resource a formal shape: the model has exactly one stable set of plans, and that set can be far worse for the competitors as a group than cooperation. The model describes trading in markets, with any number of traders and a resource that can be divided. It does not describe a fight between two rivals over one prize that only one of them can win. The image of an uneasy stand-off between two rivals is the book's own.
- **Where the book departs from the science:** The model assumes strategic agents who fix their whole plan in advance, and a simplified price. The contest in the book is messy, involves bodies, and leads to consequences that nobody planned. We read the version that the authors posted on arXiv in June 2026, and we did not compare it with the copy on the journal's site.
- **See also:** [De Finetti's Control Problem with Competition](https://doi.org/10.1007/s00245-022-09940-6). Ekström & Lindensjö. *Applied Mathematics & Optimization*, 2023. Verified ✅ In this mathematical model, several agents draw from one shared resource that grows and shrinks at random. When more agents compete, each one starts taking while less of the resource is left, and each one gains less overall. The shared resource also runs out sooner. This is the logic by which several users exhaust a shared resource too early. Nothing in the model escalates.

### [AI agents can coordinate via majority-following beyond human scale](https://doi.org/10.1126/sciadv.aea6091)

De Marzo, Castellano & Garcia. *Science Advances*, 2026. Verified ✅

- **What it supports in the story:** The way large numbers of nearly identical agents coordinate without a centre.
- **What the paper found:** Groups of AI agents coordinate on their own by following the majority. Above a critical group size of more than about 1,000, they reliably converge.
- **Why it matters for the book:** It describes a way to coordinate without a centre, by following the majority, that works at sizes beyond human groups. It also resembles the Mindframe's own logic of following the majority.
- **Where the book departs from the science:** Real agents coordinate on simple signals. Each agent in the book would carry a full personality and a history.
- **See also:** [Coordination of groups of mobile autonomous agents using nearest neighbor rules](https://doi.org/10.1109/tac.2003.812781). Jadbabaie, Lin & Morse. *IEEE Transactions on Automatic Control*, 2003. Verified ✅ This is a mathematical proof about a simple model in which each moving agent repeatedly turns towards the average direction of itself and its near neighbours. The whole group ends up moving in one direction, with no central control, provided that the agents stay linked through their neighbours often enough. If some agents are too far apart to be linked, the group may never agree on one direction. The model has no noise, and the authors say that it is very simple and probably does not describe real flocks of birds.

## Related principles of behaviour

- [Social physics](../social-physics.md): principles 8, 11, 12 and 15 (scores, shared rules, bans and clashing systems).

## Related canon

- Canon: [`03 World & Society`](../../canon/03-world-and-society.md) for the Mindframe,
  the tyranny of the majority and the divided self.
