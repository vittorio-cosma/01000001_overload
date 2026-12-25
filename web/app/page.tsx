import { Fragment } from "react";
import Link from "next/link";
import { getChapters, getFrontMatter } from "@/lib/chapters";
import { story } from "@/story.config";
import { Manuscript } from "@/components/manuscript";
import { ContinueReading } from "@/components/continue-reading";
import { TocProgress } from "@/components/toc-progress";
import { ReadingView } from "@/components/reading-view";
import { GlitchLayer } from "@/components/glitch-layer";

function epigraphOf(front: string | null): string | null {
  if (!front) return null;
  // Drop the title heading, the byline, and the rule — keep the epigraph.
  const body = front
    .replace(/^#.*$/m, "")
    .replace(/^\*by .*$/m, "")
    .replace(/^---\s*$/m, "")
    .trim();
  return body || null;
}

export default function Home() {
  const chapters = getChapters();
  const epigraph = epigraphOf(getFrontMatter());
  const first = chapters[0];
  // "01000001 · Overload" sets on two lines: the number small, the name large.
  const titleLines = story.title.split(" · ");

  return (
    <main className="landing" id="main">
      <GlitchLayer variant="landing" />
      <div className="cover" data-column>
        <p className="mark">A novel</p>
        <h1>
          {titleLines.map((line, i) => (
            <Fragment key={line}>
              {i > 0 ? " " : null}
              <span className={i < titleLines.length - 1 ? "line over" : "line"} data-glitch-text={line}>
                {line}
              </span>
            </Fragment>
          ))}
        </h1>
        <p className="byline">by {story.author}</p>

        {epigraph ? (
          <div className="epigraph prose">
            <Manuscript source={epigraph} />
          </div>
        ) : null}

        <div className="blurb prose">
          {story.blurb.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>

      <ReadingView />

      <div className="menu">
        <nav className="toc more" aria-label="More">
          <Link href="/board">Discussion</Link>
          <Link href="/credits">Credits</Link>
          <Link href="/privacy">Comments and privacy</Link>
        </nav>
        <div className="start">
          {first ? (
            <Link className="begin" href={`/read/${first.slug}`}>
              Begin reading
            </Link>
          ) : null}
          <ContinueReading />
        </div>
        <nav className="toc" aria-label="Chapters">
          {chapters.map((c) => (
            <Link key={c.slug} href={`/read/${c.slug}`} data-slug={c.slug}>
              <span className="n">{String(c.order).padStart(2, "0")}</span>
              <span className="t">{c.title}</span>
              <span className="meta">{c.minutes} min</span>
            </Link>
          ))}
        </nav>
      </div>
      <TocProgress />
    </main>
  );
}
