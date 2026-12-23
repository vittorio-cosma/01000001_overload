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
| Font, look and motion of each in-world tag, and every graphic tied to a paragraph (**the full record is [`../style/06`, section 4](../style/06-inworld-markup-and-pseudocode.md#4--how-the-website-shows-each-element)**) | `app/globals.css`, `lib/pseudocode-motion.ts`, `components/pseudocode-motion.tsx`; audit page `/dev/pseudocode-trial` |
| Faraday reader chrome (themes, readability panel, progress, resume) | `components/reader-chrome.tsx` |
| Interference layer (seeded bursts; glyphs ride with the prose; a seeded 1–5 cutouts total (any FIG. plate counted in that five) fan across the gutters — never two of a motif family at once (the pointer-tracking Watcher is the only eye — weighted to headline the collage, but spawned like anything else, never pinned) — each with its own ambient motion (still · a slow bounce off the walls · a rare fast flyer) and its own pointer reaction (dodge, carry, pinball-with-physics and more); the halftone print follows the reader's palette, subtly; broadcast tape at the edges; the count itself breathes within that 1–5 as you scroll — any cutout can slip in or out (the Watcher and plates included), never fewer than one nor more than five — never crossing the prose; Immersive only) | `components/glitch-layer.tsx`, `lib/glitch.ts` |
| Collage sticker library (28 motif families, 156 discrete designs; dev audit sheet at `/dev/glitch-gallery`) | `components/cutout-art.tsx` |
| Semantic layer (per-chapter motif + tape manifests zoned to reading progress) | `lib/semantics.ts`, `components/semantic-art.tsx` |
| Scene plates (generative per-chapter illustrations: one subject + one place fixed by canon, everything else seeded; dev studio at `/dev/scene-gallery`). Authored into the manifest and **wired inline into the reader** (chapter 1 so far): they **interrupt the prose as full-column blocks between paragraphs**, free to bleed past the measure (some layers spill into the outer margins), Immersive only, Faraday strips them. | `lib/scenes/*`, `components/scenes/*`, manifest `lib/scenes/manifest.ts`, placement `lib/scenes/inline.ts` |
| Unfinished-chapter note: a chapter file that ends with the bold "This chapter is still being written" / "..." gets it centred; Immersive distorts it and adds three giant dots, Faraday shows only the words | `lib/chapters.ts`, `components/unfinished-note.tsx`, `app/globals.css` (`.unfinished`) |
| Reader page / cover | `app/read/[slug]/page.tsx`, `app/page.tsx` |
| Ornate opening capital — the **chapter title's first letter only**, always capital, enlarged; in Immersive its size / face / weight / italic / set (kern + optical baseline) and a faint palette-tinted flourish re-roll per visit, while its **colour is always the reader's palette `--accent`** — only the *shade* re-rolls (mixed toward the ink), so the cap is always on-palette (phosphor green, sepia orange, …) yet never flat across visits. Rendered **plain** (normal title face, uncoloured, no flourish) in Faraday. The body prose has **no** drop cap — every chapter page opens the same way. | `lib/initial.ts`, `components/ornate-initial.tsx`, `app/globals.css` (`.tinitial`) |
| Single fork edit-point (title, author, content path) | `story.config.ts` |

**The manuscript prose is canon and is never mutated at runtime.** The in-world
tags are transformed on a _copy_ at render time; the source files in
`../chapters` are only ever read.

**Randomness is seeded, and re-rolled per visit.** Every generated draw — the
interference collage, the scene plates, the opening capital — is a pure function
of a seed through `mulberry32` (`lib/scenes/rng.ts`), so the server render and
the first client paint always agree and there is no hydration mismatch. Fresh
variety enters in exactly one place: a random seed rolled on the client once per
pageload — `rollSeed()` for the collage, a `Math.random()` seed in a mount effect
for the plates and the opening capital — so no two visits dress the page the same
way. A draw keyed to something fixed (a chapter slug) is therefore stable across
reloads **by design**; to make it vary per visit, roll a fresh seed on mount, do
not seed it off a constant. (This is the distinction the opening capital missed
at first: seeded off the slug it never changed on reload; it now seeds off the
slug only for the server baseline, then re-rolls on mount.)

### Faraday Mode

The default reader is a Kindle-like, mobile-first "Focus" reader: dark / light /
sepia, adjustable text size, line spacing, font (incl. a dyslexia-friendly
option) and width — all in one compact panel behind the **Aa** button, persisted
in the reader's own browser. (The animated **Immersive** skin is live on top:
telemetry HUD, AR annotation, a decode boot on every chapter load, and a per-visit seeded interference
collage — glitch bursts, drifting halftone stickers, torn broadcast tape.
Faraday strips all of it.) Faraday carries **zero colour and zero flourish**, so
even the chapter title's ornate opening capital is rendered plain there — its
first letter reads exactly like the rest of the title (normal face, no colour,
no enlargement, no ornament or flourish). Only Immersive dresses and re-rolls
it, and even there its **colour is bound to the reader's palette** (`--accent`,
shade-varied), never an off-palette ink — so the one coloured glyph on the page
always belongs to the palette the reader chose.

**The rule is absolute: Faraday shows nothing but the prose** (author ruling,
standing). Every illustration, plate, collage, overlay and effect — present or
future, sprung or statically placed — renders *nothing* in Faraday: no static
fallback, no "plain version", no placeholder, no reserved space. The text flows
as if the feature does not exist. This is not a per-feature judgement call; a
new visual feature inherits it by default and it is never re-opened at a design
or review gate. The opening capital above is not an exception — it renders
plain rather than disappearing only because it *is* the prose (the title's
first letter cannot be removed). Anything that is not the text itself goes.

**Faraday's notation is typography, not an effect.** With fonts, colour and motion gone,
the text still has to say what each passage is: *[italic brackets]* for a thought,
‹ › around words travelling a network, full capitals for an alert (typed in the chapter,
not added by CSS), an indented side rule for a thought stream or a log. All of it is
set in the reader's own font. The key is in
[`../style/02`](../style/02-prose-mechanics-and-formatting.md#reading-notation-what-the-reader-sees-in-faraday).

## Fork it

Replace `../chapters` with your own Markdown, edit `story.config.ts`, deploy.
No engine code needs to change.

## License

Dual-licensed. The **code in this `web/` directory is MIT** (see
[`LICENSE`](LICENSE)). The **story content** (`../chapters` and the story bible)
is **CC BY-NC 4.0** — see the repository root. The artwork and video in
`public/bots/` and `public/feed/` are covered by neither licence; replace them in a fork. Fork the engine freely; the
author's story is not yours to use commercially.
