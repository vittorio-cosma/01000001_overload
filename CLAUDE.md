# 01000001 Overload — project instructions

This repo is the manuscript + story bible for the novel *01000001 · Overload*. It is
**published online**: production deploys from `main` to **https://01000001-overload.com**
via Vercel (project `01000001_overload`, team `matters2`). The control plane is
`story-charter.md`, `master-state.md`, `TODOS.md` — see [`README.md`](README.md).

## Workflow — everything ships through a PR

**No direct commits to `main`.** Every change — prose, bible, or control-plane docs —
goes through a pull request. This **overrides** the global rule that lets pure `.md`
commits land on `main`: in this repo there is no such exception.

1. **Branch at the start of the session.** Run `git branch --show-current`; if it is
   `main`, branch immediately — `git checkout -b <type>/<slug>` (e.g. `prose/ch6-herrera`,
   `docs/glossary-stubs`). One branch per session; never reuse another session's branch.
2. Do all the work on that branch and commit there.
3. **Open a PR to `main`.** Vercel builds a **preview deployment** for the PR — use its
   URL to see the change online before it ships.
4. **Merge to `main` → production deploy** to https://01000001-overload.com. Merge only
   once the preview looks right.
5. `/update-state` commits its doc edits onto the session branch so they ride in the PR.

## Vercel notes

- Project `01000001_overload` (team `matters2`) is connected to this GitHub repo and
  deploys from `main`; the domain `01000001-overload.com` is attached and verified.
- The Vercel **MCP connection cannot see this project** — its token is scoped to the
  `brain-matters2*` projects only, so `list_projects` / `get_project` return empty / 404
  for it. That is a scope limitation, **not** a sign the project is missing. Check deploys
  in the Vercel dashboard, or re-scope the MCP connection to include this project.
