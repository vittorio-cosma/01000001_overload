# Technology — BMI, uploading, synths, comms

> Axis 1 of 8 for *01000001 · Overload*. Queries: see **§1** of the
> [consensus.ai search playbook](../consensus-search-playbook.md). Store found papers here.

## What this axis grounds

The novel's **single granted impossibility** — nanodust as a full-fidelity read/write
brain–machine interface ([charter](../../story-charter.md) §1) — and the consequences the
charter insists must be *plausible extrapolation*, not further magic: mind **backup**,
**copying** a running brain onto machines (Caine, Synths, the multitude), **restore** into
a new body, minds uploading at **light-speed** across the system, nanofabrication and
synthetic bodies (§3). The real-science entries already in
[`../../ideas/08-technology-research-sources.md`](../../ideas/08-technology-research-sources.md)
belong to this axis.

## Open questions this axis should answer

- [x] **Nanoparticle vs neuron scale** — size ratio and how many nanoneurons could attach
  to one neuron. *(answered — see Papers)* *(resolves [`ideas/07`](../../ideas/07-open-questions-and-checks.md) "neuron vs nanoneuron size")*
- [x] **Connectome data volume** — how many bytes a whole mind is, to sanity-check "minds
  upload in minutes across the inner system" (§3). *(answered — see the grounding note at
  the end of Papers below)*
- [x] **Bidirectional BMI state of the art** — how close is real read+write to the grant? *(answered — see Papers)*
- [x] **Whole-brain emulation feasibility** — where the scientific consensus actually sits. *(answered — see Papers)*
- [x] **Conductivity-altering beverage** — any real/plausible substance behind Mike's
  lateral-thinking trigger. *(answered — ethanol; see Papers)* *(resolves [`ideas/07`](../../ideas/07-open-questions-and-checks.md) "conductivity-altering drinks"; current placeholder: Coca-Cola)*

## Papers

### [Brain-Machine Interfaces: From Basic Science to Neuroprostheses and Neurorehabilitation](https://doi.org/10.1152/physrev.00027.2016)

**Lebedev & Nicolelis · Physiological Reviews · 2017** — status: verified ✅

- **Grounds:** the one grant — nanodust as a full read/write BMI (charter §1); the backup/copy/restore consequences and "minds hosted on machines."
- **Finding (one line):** comprehensive review of BMIs — decoding motor and sensory signals, neuroprosthetic control, and bidirectional interfaces for neurorehabilitation.
- **Why it matters here:** the field-level anchor for the whole BMI premise; establishes read-out, write-in, and closed-loop control as real, cumulative science.
- **Divergence from canon:** real BMIs are narrow-bandwidth and region-specific; the book grants whole-brain, full-fidelity read/write via nanodust (charter §1–2).

### [A Bidirectional Brain-Machine Interface Featuring a Neuromorphic Hardware Decoder](https://doi.org/10.3389/fnins.2016.00563)

**Boi, Moraitis, De Feo, Diotalevi, Bartolozzi, Indiveri & Vato · Frontiers in Neuroscience · 2016** — status: verified ✅

- **Grounds:** the one grant — nanodust as a full read/write BMI (charter §1); specifically the *bidirectional* (read **and** write) requirement.
- **Finding (one line):** a closed-loop BMI that decodes recorded neural activity and writes back via microstimulation, with the decoder running on low-power neuromorphic hardware — an artificial sensorimotor loop.
- **Why it matters here:** published proof that read **and** write BMIs exist, so the nanodust link extrapolates a demonstrated principle rather than inventing one; the neuromorphic-hardware decoder also rhymes with the world's "minds hosted on machines."
- **Divergence from canon:** a handful of channels in an animal model; the book grants whole-brain, full-fidelity read/write via nanodust — the single licensed impossibility (charter §1–2).

### [Brain–machine interfaces from motor to mood](https://doi.org/10.1038/s41593-019-0488-y)

**Shanechi · Nature Neuroscience · 2019** — status: verified ✅

- **Grounds:** BMI beyond motor control — decoding and modulating *affective / mood* states (charter §1 grant); bridges to [psychology](02-psychology.md) and Mina's therapy (§4).
- **Finding (one line):** reviews extending BMIs from movement to mood — decoding emotional states and closing the loop to modulate them.
- **Why it matters here:** supports a world where the link reaches *inner* states, not just motor output — grounding mind backup, mood/therapy tech, and the Mindframe "tapping the collective thought-stream."
- **Divergence from canon:** affective BMI is early and coarse; the book grants full-fidelity whole-mind read/write (charter §1–2).

### [Interfacing with the Brain: How Nanotechnology Can Contribute](https://doi.org/10.1021/acsnano.4c10525)

**Ahmed, Alegret, Almeida et al. · ACS Nano · 2025** — status: verified ✅

- **Grounds:** the physical premise of nanodust as a BMI (charter §1) — can engineered particles be small enough to interface neuron-by-neuron? *(answers "nanoparticle vs neuron scale")*
- **Finding (one line):** nanotechnology can build neural interfaces by matching the size of biomolecules, bringing the interface down to the brain's own structural scale.
- **Why it matters here:** supports the core conceit that dust-scale devices can couple to individual neurons rather than crude electrodes — the size argument behind "full-fidelity read/write."
- **Divergence from canon:** real nano-interfaces are early and partial; the book grants whole-brain saturation and perfect fidelity (§1–2).
- Also: [An atlas of nano-enabled neural interfaces](https://doi.org/10.1038/s41565-019-0487-x) — Ledesma et al. · *Nature Nanotechnology* · 2019 ✅ — surveys optical/electrical/magnetic/chemical nano-interfaces at sub-cellular resolution, so nanodust extrapolates across a demonstrated design space, not one trick.

### [A Real-Time Non-Implantation Bi-Directional Brain–Computer Interface Solution Without Stimulation Artifacts](https://doi.org/10.1109/tnsre.2023.3311750)

**Sun, Shen, Du et al. · IEEE Transactions on Neural Systems and Rehabilitation Engineering · 2023** — status: verified ✅

- **Grounds:** the *read + write at once* requirement of the grant (charter §1) — closing the loop without the write swamping the readout. *(answers "bidirectional BMI state of the art")*
- **Finding (one line):** a real-time bidirectional BCI that reads and stimulates simultaneously while suppressing stimulation artefacts — a clean two-way channel.
- **Why it matters here:** the modern state of the art for simultaneous read/write; the artefact problem it solves is the exact engineering obstacle nanodust is imagined to have beaten.
- **Divergence from canon:** non-invasive, low-bandwidth, few channels; the grant is whole-brain, high-fidelity, continuous (§1–2).

### [Feasibility of Whole Brain Emulation](https://doi.org/10.1007/978-3-642-31674-6_19)

**Sandberg · Studies in Applied Philosophy, Epistemology and Rational Ethics · 2012** — status: verified ✅

- **Grounds:** mind backup/copy/restore and "minds hosted on machines" (charter §1, §3). *(answers "whole-brain emulation feasibility" — the optimistic pole)*
- **Finding (one line):** argues WBE is feasible in principle — a mind can be copied by replicating its computations without fully understanding them, given enough scanning and compute.
- **Why it matters here:** the canonical scholarly case that uploading is an engineering problem, not magic — the intellectual licence for the book's copy/restore.
- **Divergence from canon:** Sandberg treats it as distant and resource-huge; the book has it routine and fast (§3).
- Also (the sceptic): [Everything and More: The Prospects of Whole Brain Emulation](https://doi.org/10.5840/jphil2022119830) — Mandelbaum · *The Journal of Philosophy* · 2022 ✅ — argues WBE is no more compelling than other speculative routes to immortality. Cite it whenever a character doubts a copy is really *you*; the charter grants exactly what Mandelbaum doubts (§1).

### [Effect of Ethanol on Brain Electrical Tissue Conductivity in Social Drinkers](https://doi.org/10.1002/jmri.29548)

**Cao, Ball, Summerell et al. · Journal of Magnetic Resonance Imaging · 2024** — status: verified ✅

- **Grounds:** Mike's lateral-thinking trigger — a drink that changes neural conductivity (current placeholder: Coca-Cola). *(answers "conductivity-altering beverage")*
- **Finding (one line):** ethanol measurably reduces the brain's electrical tissue conductivity, in a person- and region-dependent way.
- **Why it matters here:** a real, imaged mechanism for "a drink that alters how the brain conducts" — the premise is grounded; the specific beverage is an authorial choice, and the evidence points at **alcohol**, not cola.
- **Divergence from canon:** the measured effect is small and diagnostic, not a cognition-switch; the book uses it as a narrative trigger.
- Also: [Effects of water on cortical excitability in humans](https://doi.org/10.1046/j.0953-816x.2001.01886.x) — Müller, Birbaumer & Preissl · *European Journal of Neuroscience* · 2002 ✅ — even plain water measurably shifts cortical excitability, so an everyday beverage nudging brain state is defensible.

### Grounding note — connectome data volume ("how big is a mind?")

_Answers this axis's open question. Synthesised from the sources below — all verified ✅._

**The finding, in one line:** the size of "a mind" depends entirely on the resolution you
copy it at — a macro-scale wiring map is small; a full nanoscale, synapse-level
reconstruction is astronomically large.

- **Macro scale (living-brain connectome).** The Human Connectome Project mapped the wiring
  of living human brains from MRI. These connectivity maps are comparatively small — the
  whole multi-year, ~1,200-subject HCP release is on the order of terabytes, and a single
  person's structural/functional connectome is far less. This is the "a mind is a modest
  file of wiring" end.
- **Nanoscale (synapse-level reconstruction).** Shapson-Coe et al. reconstructed roughly
  **one cubic millimetre** of human cortex at nanoscale — and it came to **~1.4 petabytes**,
  for about one-millionth of a brain's volume. Nowinski (2026) models and estimates the
  "data bigness" of a *whole-brain* nanoscale connectome at this resolution: the true
  full-fidelity end runs many orders of magnitude beyond that.
- **Why it matters here:** the charter has minds **upload in minutes across the inner
  system** (§3). That is only consistent with transmitting the *functional / macro-scale*
  mind-state (small), not a raw nanoscale volume (petabytes and up). A clean canonical
  reading: an everyday backup/restore is the compressed connectome; a *true* atom-level copy
  would be the slow, matter-bound, expensive artefact — a usable tension for "minds cheap,
  matter dear."
- **Divergence from canon:** none required — the science sets the price list; the charter
  chooses which tier the nanodust trades in. Flag against §3 only if upload speed ever
  becomes a plot point. Also grounds [neuroscience axis 07](07-neuroscience-memory-consciousness.md).

**Sources (verified ✅):**

- [On human whole-brain nanoscale connectome: Modeling and data bigness estimation](https://doi.org/10.1016/j.jocs.2026.103032) — Nowinski · *Journal of Computational Science* · 2026. The direct whole-brain data-volume estimate — the headline source for this question.
- [A petavoxel fragment of human cerebral cortex reconstructed at nanoscale resolution](https://doi.org/10.1126/science.adk4858) — Shapson-Coe et al. · *Science* · 2024. ~1.4 PB for ~1 mm³ — the empirical nanoscale anchor.
- [The Human Connectome Project: A retrospective](https://doi.org/10.1016/j.neuroimage.2021.118543) — Elam et al. · *NeuroImage* · 2021.
- [The WU-Minn Human Connectome Project: An overview](https://doi.org/10.1016/j.neuroimage.2013.05.041) — Van Essen et al. · *NeuroImage* · 2013.
- [The Human Connectome Project: A data acquisition perspective](https://doi.org/10.1016/j.neuroimage.2012.02.018) — Van Essen et al. · *NeuroImage* · 2012.
- [The Human Connectome: A Structural Description of the Human Brain](https://doi.org/10.1371/journal.pcbi.0010042) — Sporns, Tononi & Kötter · *PLoS Computational Biology* · 2005. The paper that coined "the human connectome."

---

_Still to migrate: the four entries in [`ideas/08`](../../ideas/08-technology-research-sources.md)
(artificial womb, downloadable memories, imagination-to-image, e-tattoos) — re-verify and
file link-first as above._

## Related canon

- Charter: §1 (the one grant), §2 (what's out and why), §3 (minds cheap / matter dear).
- Ideas: [`02-tech-mind-and-consciousness`](../../ideas/02-tech-mind-and-consciousness.md),
  [`08-technology-research-sources`](../../ideas/08-technology-research-sources.md).
- Dictionary / worldbuilding: nanodust / Smart Dust, Mindframe, Brainfarms, Synths.
