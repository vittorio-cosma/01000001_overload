import Link from "next/link";
import { getChapters, getFrontMatter } from "@/lib/chapters";
import { story } from "@/story.config";
import { Manuscript } from "@/components/manuscript";
import { ContinueReading } from "@/components/continue-reading";
import { TocProgress } from "@/components/toc-progress";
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

  return (
    <main className="landing" id="main">
      <GlitchLayer variant="landing" />
      <p className="mark">A novel</p>
      <h1 data-glitch-text={story.title}>{story.title}</h1>
      <p className="byline">by {story.author}</p>

      {epigraph ? (
        <div className="epigraph prose">
          <Manuscript source={epigraph} />
        </div>
      ) : null}

      {first ? (
        <Link className="begin" href={`/read/${first.slug}`}>
          Begin reading
        </Link>
      ) : null}

      <ContinueReading />

      <nav className="toc" aria-label="Chapters">
        {chapters.map((c) => (
          <Link key={c.slug} href={`/read/${c.slug}`} data-slug={c.slug}>
            <span className="n">{String(c.order).padStart(2, "0")}</span>
            <span className="t">{c.title}</span>
            <span className="meta">{c.minutes} min</span>
          </Link>
        ))}
      </nav>
      <TocProgress />
      <nav className="more" aria-label="More">
        <Link href="/board">Discussion</Link>
        <Link href="/credits">Credits</Link>
        <Link href="/privacy">Comments and privacy</Link>
      </nav>
    </main>
  );
}
