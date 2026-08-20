# Literary SF & consciousness — the hard problems this book faces

Craft for the specific challenges of *01000001 Overload*: **present tense**, an **ensemble
close-third** that is really *one* fractured man, rendering a **copied and erased self**,
**diegetic system text** on the page, and carrying **ideas without lecturing**. Grounded
in the novelists closest to this material and pointed at our manuscript.

House rules this supports: [`../style/01-voice-pov-and-tense.md`](../style/01-voice-pov-and-tense.md)
(present tense, close third) and [`../style/02-prose-mechanics-and-formatting.md`](../style/02-prose-mechanics-and-formatting.md)
(thoughts in `[brackets]`, system content in `<angle-tags>`).

---

## 1. Present tense — why it is the *right* choice here

Present tense is contested. Philip Pullman calls it "an abdication of narrative
responsibility" — "if every sound you emit is a scream, a scream has no expressive
value" — objecting that it strips the narrator of retrospection, foreshadowing, and the
suspense of knowing more than the character. William Gass and others name two structural
costs: **temporal equality** (a headache gets the same narrative weight as an earthquake)
and **no retrospective complexity** (characters can't be evoked through reflection on past
selves).

Those objections are exactly why present tense fits *this* novel:

- Our protagonist **cannot access his own prior selves** — his memory has been selectively
  erased. The reader *must not* know more than he does. Present tense enforces that parity.
- The inability to foreshadow is a **thematic feature, not a bug**: the future is as
  foreclosed to us as his past.
- Manage the temporal-equality problem by **varying psychic distance** (§2), not by
  switching tense. Reserve past tense for true flashback only (per the house rule).

**Model:** Hilary Mantel, *Wolf Hall* — third-person close present tense, Cromwell often
just "he", forcing the reader into his own cognitive uncertainty and neutralising
hindsight. Everyone knows how Cromwell ends; present tense removes the "narrator who knows
how it turns out". That existential parity is our target. (Updike's *Rabbit, Run* shows
present tense kept rich through lush interiority.)

---

## 2. Close third across an ensemble that is one person

John Gardner's **psychic distance** (*The Art of Fiction*, 1983) is the core tool — a
sliding scale from the far ("It was winter of 1853; a large man stepped from a doorway")
to the near ("Snow. Under your collar, freezing, plugging up your miserable soul"). Strong
fiction *controls* the slide: mid-distance to open, close for intensity, back for
transitions. This also fixes present tense's flatness — you vary weight by varying
distance, moment to moment.

For a book of many versions of one mind, psychic distance is also how you **differentiate
copies**. Each version holds the reader at a distinctive distance and register:

- One copy at close range — profanity, raw sensation, syntax breaking down.
- A more intact copy at medium range — named emotions, ordered interior logic.
- The **texture of the prose marks identity**, not just the content of the scene.

**Concrete rule for our copies:** give each its own **sentence-level rhythm**, not merely
a different topic. One thinks in conditionals; one in staccato declaratives; one in lists.
And because the Mindframe is *networked*, at moments of proximity one copy's syntax can
**bleed into another's** — the prose becomes a symptom of the connection.

**Models:** Ann Leckie, *Ancillary Justice* (one consciousness, many bodies; the "I" is
epistemically multiple, and reduction from thousands to one is felt as structural loss).
David Mitchell, *Cloud Atlas* (one soul across six radically different prose registers;
continuity is carried by **motif and echo**, never explained).

---

## 3. Rendering a copied, erased self

The literary **double** is old and load-bearing. Dostoevsky's *The Double* (1846):
the doppelgänger **externalises what is internally unbearable** — Golyadkin's own
inadequacy walks in wearing his face. For us the logic inverts: our man cannot *access*
what was removed, so the copies, when glimpsed, are **accusatory reflections** of what he
should be and isn't. (Saramago's *The Double* keeps the motif external/ontological rather
than psychological — know which axis you're on in any scene; sliding between them
unawares is the classic failure mode of consciousness fiction.)

The masters, and the exact move to steal from each:

- **Kazuo Ishiguro, *Never Let Me Go*** — the richest single model. The characters' true
  situation is never stated in the first half; Kathy narrates the horror in a mundane,
  nostalgic, schoolchild register. The reader's dramatic irony runs *ahead* of what the
  narrator will let herself say. **The gap between what the narrator knows and what she can
  bear to say is the emotional engine.** For us: *a copy who does not know what he has lost
  will narrate with unexplained lacunae* — things he reaches for and can't find, habits with
  no origin, feelings with no matching memory.
- **Ishiguro, *Klara and the Sun*** — interiority built from **constrained perception**
  (Klara sees in grids and light-boxes); emotion arrives by implication, not statement.
- **Greg Egan, *Permutation City* / *Diaspora*** — puts the reader *inside* a Copy's POV
  and lets our default first-person empathy carry the philosophy. Take the ontological
  nerve; find the **sensory analogue** he often skips — what does it *cost in the body* to
  be compiled, to run slow to save processing?
- **Philip K. Dick, *A Scanner Darkly*** — **delayed, incremental revelation of
  unreliability**: we live inside the split, we don't observe it. Dick grounds the surreal
  in exhausting mundane detail first, then tears the fabric. **Establish thorough normality
  before the fracture** — the more ordinary the world feels, the more vertiginous the loss
  of self.
- **Ted Chiang, "Story of Your Life"** — foreshadowing encoded in **grammar** (memories in
  future tense) so the structural revelation is planted in the reader's body before the
  mind catches up; "logical breadcrumbs" make revelations feel inevitable.

---

## 4. Diegetic text — system messages, feeds, markup on the page

William Gibson's *Neuromancer* does **not** typeset the interface — it *describes* the
digital as a concrete, alien sensory image ("the sky above the port was the colour of
television, tuned to a dead channel"). **He invents an analogue for the digital, not a
transcription of it.**

Typographic experiments (Danielewski's *House of Leaves*, Hall's *The Raw Shark Texts*)
prove diegetic text *can* be integrated formally — but the risk of gimmick is high. The
strict criterion:

> Diegetic interface text earns its place **only when the form of the interface reveals
> something prose description cannot.**

**Practical rule** before inserting any `<tag>`, read-out, or system message: *what does
the format itself communicate that prose can't?* If the answer is only "this looks like a
screen," cut it and narrate it. If the answer is "the terse, administrative deletion log
makes the erasure of a self feel bureaucratic and therefore more horrifying," keep it.

**For us:** this is why the house split matters — `[brackets]` for interior thought,
`<angle-tags>` for transmitted/system content (see
[`../style/06-inworld-markup-and-pseudocode.md`](../style/06-inworld-markup-and-pseudocode.md)).
Keep each system voice's **register internally consistent** (if a unit speaks clipped
imperatives in chapter 2, it does so throughout unless a change is plot-motivated).

---

## 5. The novel of ideas — concept that lands as feeling, not lecture

The failure mode is the expository lecture (often an AI explaining the world). The masters
avoid it structurally:

- **Le Guin, *The Dispossessed*** — "invisible exposition": ideology is *dramatised through
  its sources in a life*, not recited; the alternating-timeline structure mirrors Shevek's
  own theory. **Form is argument.** For us, the shape of the telling — copies proliferating,
  memories surfacing out of order — should itself carry the theme; don't *explain* the
  Mindframe, dramatise what it does to people.
- **Chiang** — introduces novelties **separately**, establishing each on its own terms
  before converging them, so there's never one big info-dump and the synthesis feels
  earned. Introduce the Mindframe society as lived normality; introduce the gaps as
  psychological texture; **never fully explain the mechanism until the reader has already
  felt its consequences.**
- **Ishiguro** — the most radical: *never* explains the premise directly; the reader's
  **dawning comprehension is itself the emotional event.**

---

## 6. Ambiguity, restraint, trust

Dramatic irony here is **structural** — the reader knows or suspects more than the narrator
admits, and the widening gap creates the unease. It works only if the reader's prior
knowledge is seeded **precisely enough to read the narrator's avoidance *as* avoidance**.

Withholding must be **characterologically motivated**, never arbitrary. Kathy H. can't face
what she knows — that inability *is* her characterisation. Our protagonist genuinely lacks
his origin, so he can't withhold it — but he **can notice the wrong things, reach for
absent memories, be baffled by his own responses** to situations he can't remember. That is
our engine of restraint.

---

## 7. Prose that carries the concept — the one technique under all the others

**Every abstract SF concept needs a physical, sensory correlate before it can carry
feeling.** State-into-feeling is impossible; you arrive at feeling through sensation,
consequence, and recognition.

- *A copied self* → he picks up a habit he can't remember acquiring; reaches for a skill —
  a language, a route home, a piano — that's there before he knows it should be.
- *A networked mind* → he thinks a thought and can't tell if it began in him or arrived
  from outside, like a song heard too often to remember first hearing.
- *Memory erasure* → not explained amnesia but **wrong emotional proportions**: grief for
  people he's never met, nostalgia for rooms he's never entered.

---

## Reading list mapped to *our* problems

| Our problem | Study | The specific lesson |
|-------------|-------|---------------------|
| Present-tense immediacy, and justifying it | *Wolf Hall* (Mantel); *Rabbit, Run* (Updike) | Present tense as structural argument for the character's epistemic limits; keeping it rich via interiority |
| When present tense fatigues | Pullman's objection; Gass (1987) | The expressive-range and temporal-equality critiques — know what you're managing |
| Close third / psychic-distance control | *The Art of Fiction* (Gardner); *Never Let Me Go* (Ishiguro) | The five-level slide; prose texture to distinguish versions of one self |
| One mind / many bodies or copies | *Ancillary Justice* (Leckie); *A Scanner Darkly* (Dick) | Distributed consciousness felt as loss; incremental fracture from inside |
| Rendering a copied / erased self | *Never Let Me Go* (Ishiguro); *Permutation City* (Egan); *The Double* (Dostoevsky) | Dramatic irony of withheld self-knowledge; Copy POV via reader empathy; the double as externalised interior |
| Braided / ensemble identity | *Cloud Atlas* (Mitchell); *Ancillary Justice* (Leckie) | Sentence-level voice differentiation; motif and echo as continuity |
| Ideas without lecturing | *The Dispossessed* (Le Guin); "Story of Your Life" (Chiang); *Never Let Me Go* (Ishiguro) | Form as argument; multiply-then-converge; comprehension as the emotional event |
| Diegetic interface text | *Neuromancer* (Gibson); *House of Leaves* (Danielewski) | Sensory analogue over transcription; format must reveal content or be cut |
| Abstract concept → sensation | *The Lifecycle of Software Objects*, *Klara and the Sun* (Chiang, Ishiguro); *Diaspora* (Egan) | Caretaking as concreteness; constrained perception; phenomenological specificity |
| Ambiguity / restraint / dramatic irony | *Never Let Me Go*, *Klara and the Sun* (Ishiguro); "Story of Your Life" (Chiang) | Narrator-admission gap; naïve voice as irony engine; grammatical foreshadowing |

---

### Sources
Hilary Mantel, *Wolf Hall* (2009). John Updike, *Rabbit, Run* (1960). Philip Pullman,
public statements on present tense (2010, 2012); William Gass (1987) and Peter Selgin on
present-tense craft. John Gardner, *The Art of Fiction* (1983). Ann Leckie, *Ancillary
Justice* (2013). David Mitchell, *Cloud Atlas* (2004). Fyodor Dostoevsky, *The Double*
(1846); José Saramago, *The Double* (2002). Kazuo Ishiguro, *Never Let Me Go* (2005),
*Klara and the Sun* (2021). Greg Egan, *Permutation City* (1994), *Diaspora* (1997).
Philip K. Dick, *A Scanner Darkly* (1977). Ted Chiang, "Story of Your Life" (1998), *The
Lifecycle of Software Objects* (2010). Ursula K. Le Guin, *The Dispossessed* (1974).
William Gibson, *Neuromancer* (1984). Mark Z. Danielewski, *House of Leaves* (2000);
Steven Hall, *The Raw Shark Texts* (2007).
