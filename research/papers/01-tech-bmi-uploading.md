# Technology: brain-machine interfaces, uploading, synthetic bodies and communication

This file holds the papers on technology.
It is subject 1 of the eight in the [research folder](../README.md). The questions used to
find these papers are in section 1 of the
[starting searches](../finding-new-science.md#1-technology).

## What these papers cover

The papers below are about reading from the brain and writing to it, about how much data a
brain holds, and about a drink that changes how well the brain conducts electricity. We
hold no paper on restoring a mind into a new body, on sending a mind across space, on
nanofabrication or on synthetic bodies.

## Questions these papers should answer

- [x] How big is a nanoparticle compared with the parts of a neuron? Answered in part: the
  review by Ahmed and others says that nanotechnology works at sizes from a few nanometres
  to a few hundred nanometres, which is the size of biological molecules and of parts of
  cells. No paper stored here says how many particles could attach to one neuron.
- [x] How many bytes does a whole mind take? Answered in part: see the note on the size of
  a mind, after the papers. We hold measured figures for one cubic millimetre of cortex
  and for coarse scans of living brains. We hold no paper that estimates a whole brain.
- [x] How close is today's technology to reading and writing a whole brain at full detail?
  Answered: it is far away. See the papers below.
- [ ] What do scientists think about whether a whole brain can be emulated on a machine?
  Not answered yet. We could not obtain the full text of the two papers that we held on
  this question, so we removed them.
- [x] Is there a real or believable drink that changes how well the brain conducts
  electricity? Answered in part: one study measured a fall in conductivity after alcohol
  in most of the people it tested. It tested no other drink. See the paper below.

## Papers

**Verified ✅** means that we confirmed the paper exists with this title, these authors
and this year, that the link opens it, and that we read the paper in full and checked
every statement in the note against its text.

### [A Bidirectional Brain-Machine Interface Featuring a Neuromorphic Hardware Decoder](https://doi.org/10.3389/fnins.2016.00563)

Boi, Moraitis, De Feo, Diotalevi, Bartolozzi, Indiveri & Vato. *Frontiers in Neuroscience*, 2016. Verified ✅

- **What the paper found:** The authors built an interface that both stimulates and records from the brain of an anaesthetised rat, using 16 electrodes in each direction. A low-power chip made of electronic neurons identified which of four stimulation patterns the brain was responding to. It was right 50 to 70 per cent of the time, where guessing would give 25 per cent. The decoded signal moved a small motor-driven cart, and the cart reached its target region in every run when the stimulation sent to the brain reported where the cart was. The rats were not controlling it by intention.

### [Interfacing with the Brain: How Nanotechnology Can Contribute](https://doi.org/10.1021/acsnano.4c10525)

Ahmed, Alegret, Almeida et al. *ACS Nano*, 2025. Verified ✅

- **What the paper found:** This is a review by a large group of specialists, and its authors call it forward-looking. Nanotechnology works at the size of biological molecules and of parts of cells, so it could connect with neurons far more finely than ordinary electrodes. Tiny electrodes and particles have already recorded from nerve cells or stimulated them, mostly in laboratory cultures and in animals. The authors say that guiding particles to the right place inside a living brain is still largely unsolved. They also say that writing memories or skills into a brain is not yet possible, and that nobody knows how complex memories are coded.
- **See also:** [An atlas of nano-enabled neural interfaces](https://doi.org/10.1038/s41565-019-0487-x). Acarón Ledesma et al. *Nature Nanotechnology*, 2019. Verified ✅ This review surveys devices and materials with extremely small parts that record from neurons or influence them by electrical, light-based, magnetic, sound-based or chemical means. The targets range from parts of a single cell to whole regions of the brain, and many of the designs have been shown only in cultured cells or in animals. The authors say that delivering such devices to the right place remains difficult.

### [Effect of Ethanol on Brain Electrical Tissue Conductivity in Social Drinkers](https://doi.org/10.1002/jmri.29548)

Cao, Ball, Summerell et al. *Journal of Magnetic Resonance Imaging*, 2024. Verified ✅

- **What the paper found:** Researchers scanned the brains of 52 social drinkers before and after two drinks that contained alcohol. In 42 of the 52 people the electrical conductivity of the brain tissue fell, and in nobody did it rise. The fall was not statistically significant for the group as a whole. The size of the change differed between people and between regions of the brain.

### Note: how big is a mind?

This note answers, in part, the question above about how many bytes a whole mind takes. It
combines the sources listed at the end of the note, all of which are verified ✅.

The amount of data in a description of a brain depends on how finely the brain is
recorded. A coarse description of the brain's large pathways is small. A full
reconstruction of every synapse is astronomically large.

- **The coarse scan of a living brain.** The Human Connectome Project scanned the brains
  of about 1,100 healthy young adults and estimated the large-scale connections between
  regions. The scans used to estimate connections divide the brain into blocks about one
  to two millimetres wide, which is far too coarse to see single nerve cells. The
  project's first release covered 68 people and took about two terabytes. One full table
  of how closely the activity at each point of one brain's grey matter follows the
  activity at every other point took 32 gigabytes in the project's compact format. The
  team reports that it had to maintain storage for more than two petabytes, a figure that
  may include follow-up projects. The project's own members warn that connections
  estimated from scans are far from true measures of the brain's physical wiring. At this
  level the data for one person are far smaller than the images of one cubic millimetre of
  tissue, and they are neither a wiring diagram nor a whole mind.
- **The reconstruction of every synapse.** Shapson-Coe and colleagues imaged about one
  cubic millimetre of human cortex finely enough to see individual synapses. The finished
  set of images took about 1.4 petabytes, and the raw images took 1.8 petabytes. The sample
  held about 57,000 cells and about 150 million synapses. It came from one person with
  epilepsy, so it may not represent every brain.
- **The whole brain.** We hold no paper that estimates the data in a whole brain at that
  detail. For the whole brain, the other papers that we hold give only counts of cells and
  connections: Sporns and colleagues cite about 100 billion nerve cells and about a
  million billion connections, and judged a map of every single nerve cell to be out of
  reach in the near future. By our own arithmetic, a human brain is a little over a
  million cubic millimetres, so one cubic millimetre is roughly one millionth of it, and
  the whole brain at that detail would take on the order of a million times 1.4 petabytes.
  That figure is our calculation and is not taken from any paper.

Sources, all verified ✅:

- [A petavoxel fragment of human cerebral cortex reconstructed at nanoscale resolution](https://doi.org/10.1126/science.adk4858). Shapson-Coe et al. *Science*, 2024. This paper gives the measured figures for about one cubic millimetre: 1.4 petabytes of finished images, about 57,000 cells and about 150 million synapses.
- [The Human Connectome Project: A retrospective](https://doi.org/10.1016/j.neuroimage.2021.118543). Elam et al. *NeuroImage*, 2021. The project's own members look back on it. This paper gives the figures of about 1,100 people and more than two petabytes, and the warning about scan-based connections.
- [The WU-Minn Human Connectome Project: An overview](https://doi.org/10.1016/j.neuroimage.2013.05.041). Van Essen et al. *NeuroImage*, 2013. This report from the middle of the project gives the figures for the first release and for one table of how closely activity in different points matches. Its authors expected the finished project to approach one petabyte.
- [The Human Connectome Project: A data acquisition perspective](https://doi.org/10.1016/j.neuroimage.2012.02.018). Van Essen et al. *NeuroImage*, 2012. This paper sets out the project's plan and explains why such scans are far too coarse to show single nerve cells. It cites estimates of 19 billion nerve cells and 150 trillion synapses in the human cortex. It does not say how much data a whole brain would take.
- [The Human Connectome: A Structural Description of the Human Brain](https://doi.org/10.1371/journal.pcbi.0010042). Sporns, Tononi & Kötter. *PLoS Computational Biology*, 2005. This paper proposed the name "human connectome". It is a proposal and contains no new data.
