# Progression tracker

The living status board for the novel — **update this at the end of every working
session** so we can always resume from the right spot. A concise machine-readable
snapshot for `/sync` also lives at [`../docs/architecture/master-state.md`](../docs/architecture/master-state.md);
keep the two in step (this file is the detailed human view).

**Last updated:** 2026-08-20

## Legend

✅ canonical (settled prose) · 🚧 draft (needs alignment) · 📝 outline/notes ·
⬜ to write · 🔲 blank

## Where we are now

Repository set up and the archive `.docx` files converted into a working Markdown
**story bible**: chapters, characters, dictionary, worldbuilding, ideas, style, and
this arc/progression folder. The **first half (chapters 1–5) is canonical**; the
**second half (6–12) is draft** — the right direction but inconsistent with the first
half and partly in outline form. Nothing has been rewritten yet; this pass was about
getting everything into clean, editable Markdown and mapping the story.

## Next up

1. Read the beat sheet ([`01-chapter-beats.md`](01-chapter-beats.md)) and settle the
   **Act III shape** + the `01000011` gap.
2. Resolve the **Kain vs Caine** spelling and the **copy count** (1,000 vs millions).
3. Begin the alignment rewrite at **`01000006: Artificial Friendship`**, using
   [`../style`](../style/README.md).

## Chapter status

| # | Chapter | Status | Next action |
|---|---------|--------|-------------|
| 1 | A Monotonous Life | ✅ | Reference for voice; leave as-is |
| 2 | Meteorite Strike | ✅ | — |
| 3 | Therapy Session | ✅ | — |
| 4 | New And Old | ✅ | — |
| 5 | The Central Intelligence System | ✅ | — |
| 6 | Artificial Friendship | 🚧 | First alignment rewrite target |
| 7 | Splitting Selves | 🚧 | Rewrite to house style |
| 8 | The Arena | 🚧📝 | Prose-out the outline second half |
| 9 | Pop-Ups Enabled | 🚧 | Reconcile the "wife" reveal with ch. 10 |
| 10 | Saving Meg | 🚧📝 | Prose-out; land the emotional beat |
| 11 | — | 🔲 | Decide: missing chapter or mis-number |
| 12 | Therapy Session #2 | 🚧📝 | Heavy notes; needs full drafting |

## Bible status (reference material)

| Area | Status | Notes |
|------|--------|-------|
| `chapters/` | ✅ built | 11 chapters + front matter, split from the .docx |
| `characters/` | ✅ built | 13 character files + index; some empty templates flagged |
| `dictionary/` | ✅ built | Glossary; several terms flagged ❓ needs definition |
| `worldbuilding/` | ✅ built | Solar-system + Earth/Moon/Mars/outer; maps embedded; 14 open items |
| `ideas/` | ✅ built | Systematised brain-dump by theme + open-questions/CHECKS |
| `style/` | ✅ built | Voice, mechanics, worldbuilding, naming, redraft checklist |
| `narrative arc and progression/` | ✅ built | Arc, beats, character arcs, open threads, this tracker |

## Milestones

- [x] **M0 — Repo & conversion.** Connect to GitHub; convert all `.docx` to Markdown;
      build the story bible. *(done 2026-08-20)*
- [ ] **M1 — Lock the arc.** Settle Act III, the `01000011` gap, Kain/Caine, copy count.
- [ ] **M2 — Align the draft half.** Rewrite chapters 6–12 into the house voice,
      consistent with 1–5.
- [ ] **M3 — Fill the gaps.** Complete empty character/glossary/world items as the
      rewrite demands them.
- [ ] **M4 — First full manuscript.** Assemble a clean, consistent full draft.

## How to update this file (each session)

1. Move any chapter/bible items whose status changed.
2. Rewrite **Where we are now** (1–3 sentences) and **Next up** (1–3 bullets).
3. Bump **Last updated**.
4. Mirror the headline into `../docs/architecture/master-state.md` §2/§3 and log new
   tasks in `../TODOS.md` so `/sync` stays accurate.
