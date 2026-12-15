# The reader engine — `web/`

The website that lets anyone **read** _01000001 · Overload_, **feel** the
overloaded, AI-saturated world it's set in, **resume** where they left off, and
**fork** the whole thing to publish their own story.

Built with Next.js (App Router) + Tailwind v4, deployed on Vercel. Full build
plan: [`../design/website-plan.md`](../design/website-plan.md).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

`npm run dev` and `npm run build` both run `scripts/sync-content.mjs` first,
which copies the manuscript from `../chapters` into `content/chapters`
(gitignored) so the reader reads from a statically-scoped folder inside the app.

## How it's wired

| Piece | Where |
|---|---|
| Chapter discovery (order, title, reading time) | `lib/chapters.ts` |
| In-world markup renderer (`<alert>`, `<net>`, `<strm>`, feed-speech…) | `components/manuscript.tsx` |
| Faraday reader chrome (themes, readability panel, progress, resume) | `components/reader-chrome.tsx` |
| Interference layer (seeded bursts; glyphs ride with the prose; a seeded 1–5 cutouts total (any FIG. plate counted in that five) fan across the gutters — never two of a motif family at once (the pointer-tracking Watcher is the only eye — weighted to headline the collage, but spawned like anything else, never pinned) — each with its own ambient motion (still · a slow bounce off the walls · a rare fast flyer) and its own pointer reaction (dodge, carry, pinball-with-physics and more); the halftone print follows the reader's palette, subtly; broadcast tape at the edges; the count itself breathes within that 1–5 as you scroll — any cutout can slip in or out (the Watcher and plates included), never fewer than one nor more than five — never crossing the prose; Immersive only) | `components/glitch-layer.tsx`, `lib/glitch.ts` |
| Collage sticker library (28 motif families, 156 discrete designs; dev audit sheet at `/dev/glitch-gallery`) | `components/cutout-art.tsx` |
| Semantic layer (per-chapter motif + tape manifests zoned to reading progress) | `lib/semantics.ts`, `components/semantic-art.tsx` |
| Scene plates (generative per-chapter illustrations: one subject + one place fixed by canon, everything else seeded; dev studio at `/dev/scene-gallery`). Authored into the manifest and **wired inline into the reader** (chapter 1 so far): they **interrupt the prose as full-column blocks between paragraphs**, free to bleed past the measure (some layers spill into the outer margins), Immersive only, Faraday strips them. | `lib/scenes/*`, `components/scenes/*`, manifest `lib/scenes/manifest.ts`, placement `lib/scenes/inline.ts` |
| Reader page / cover | `app/read/[slug]/page.tsx`, `app/page.tsx` |
| Single fork edit-point (title, author, content path) | `story.config.ts` |

**The manuscript prose is canon and is never mutated at runtime.** The in-world
tags are transformed on a _copy_ at render time; the source files in
`../chapters` are only ever read.

### Faraday Mode

The default reader is a Kindle-like, mobile-first "Focus" reader: dark / light /
sepia, adjustable text size, line spacing, font (incl. a dyslexia-friendly
option) and width — all in one compact panel behind the **Aa** button, persisted
in the reader's own browser. (The animated **Immersive** skin is live on top:
telemetry HUD, AR annotation, decode boot, and a per-visit seeded interference
collage — glitch bursts, drifting halftone stickers, torn broadcast tape.
Faraday strips all of it.)

## Fork it

Replace `../chapters` with your own Markdown, edit `story.config.ts`, deploy.
No engine code needs to change.

## License

Dual-licensed. The **code in this `web/` directory is MIT** (see
[`LICENSE`](LICENSE)). The **story content** (`../chapters` and the story bible)
is **CC BY-NC 4.0** — see the repository root. Fork the engine freely; the
author's story is not yours to use commercially.
