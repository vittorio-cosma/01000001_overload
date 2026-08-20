# Narrative arc & progression

The story's blueprint and its living status board — where the plot is going, and where
we are in writing it.

## Files

| File | What it's for |
|------|---------------|
| [00-arc-overview.md](00-arc-overview.md) | The full arc: logline, premise, acts, themes, title |
| [01-chapter-beats.md](01-chapter-beats.md) | Beat sheet — what happens in each existing chapter + continuity flags |
| [02-character-arcs.md](02-character-arcs.md) | Each main character's arc across the chapters |
| [03-open-threads-and-continuity.md](03-open-threads-and-continuity.md) | Unresolved threads, decisions, continuity watch-list |
| [progression.md](progression.md) | **Living tracker** — chapter/bible status, next actions, milestones |

## Resuming work (with `/sync`)

`/sync` is a global skill used across repositories; **it is not modified for this
project**. Instead, this repo provides the files `/sync` reads so it can track *this*
work:

- [`../docs/architecture/master-state.md`](../docs/architecture/master-state.md) — the
  concise snapshot `/sync` scoped-reads (Current State / Priorities / Decisions).
- [`../TODOS.md`](../TODOS.md) — the backlog.

At the **start** of a session, run `/sync` (or just open `progression.md`) to see where
we left off. At the **end**, update [`progression.md`](progression.md) and mirror the
headline into `master-state.md` + `TODOS.md`. Keep all three in step.
