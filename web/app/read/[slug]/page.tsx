import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { excerpt, getChapter, getChapters, getChapterSlugs, UNFINISHED_NOTE } from "@/lib/chapters";
import { story } from "@/story.config";
import { Manuscript } from "@/components/manuscript";
import { UnfinishedNote } from "@/components/unfinished-note";
import { ReaderChrome } from "@/components/reader-chrome";
import { GlitchLayer } from "@/components/glitch-layer";
import { PseudocodeMotion } from "@/components/pseudocode-motion";
import { OrnateInitial } from "@/components/ornate-initial";
import { inlinePlatesFor } from "@/lib/scenes/inline";
import { floatingPlatesFor } from "@/lib/scenes/floating";
import { feedRevealsFor } from "@/lib/scenes/reveals";
import { strikesFor } from "@/lib/scenes/strikes";
import { botPlateFor } from "@/lib/scenes/bots";
import { ChapterEnd } from "@/components/comments/chapter-end";
import { CommentView } from "@/components/comments/comment-view";
import { BotReveal } from "@/components/scenes/bot/bot-reveal";

export function generateStaticParams() {
  return getChapterSlugs().map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const loaded = getChapter(slug);
  if (!loaded) return { title: "Chapter" };
  const { chapter, body } = loaded;
  const description = excerpt(body);
  const url = `/read/${slug}`;
  return {
    title: chapter.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: `${chapter.title} · ${story.title}`,
      description,
      url,
    },
    twitter: {
      card: "summary_large_image",
      title: `${chapter.title} · ${story.title}`,
      description,
    },
  };
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loaded = getChapter(slug);
  if (!loaded) notFound();

  const { chapter, body, unfinished, prev, next } = loaded;
  const botPlate = botPlateFor(slug);
  // Plain, serialisable nav data for the client chrome (Contents sheet + dock).
  const chapters = getChapters().map((c) => ({
    slug: c.slug,
    order: c.order,
    title: c.title,
    code: c.code,
  }));

  return (
    <>
      <ReaderChrome
        slug={slug}
        chapters={chapters}
        prev={prev ? { slug: prev.slug, title: prev.title } : null}
        next={next ? { slug: next.slug, title: next.title } : null}
      />
      <GlitchLayer slug={slug} />

      <main className="reader" id="main">
        <p className="kicker">
          Chapter {chapter.order}
          {chapter.code ? ` · ${chapter.code}` : ""}
        </p>
        <h1 data-glitch-text={chapter.title}>
          <OrnateInitial char={chapter.title.charAt(0)} seedKey={slug} />{chapter.title.slice(1)}
        </h1>
        <div className="hr" />
        <article className="prose">
          <Manuscript
            source={body}
            annotate
            plates={inlinePlatesFor(slug)}
            floats={floatingPlatesFor(slug)}
            reveals={feedRevealsFor(slug)}
            strikes={strikesFor(slug)}
            slug={slug}
          />
          {unfinished && <UnfinishedNote lines={UNFINISHED_NOTE} />}
          {botPlate && (
            <BotReveal slug={slug} revealKey={botPlate.revealKey} bot={botPlate.bot} />
          )}
        </article>
        <PseudocodeMotion slug={slug} />
      </main>

      <nav className="pager" aria-label="Chapters">
        {prev ? (
          <Link href={`/read/${prev.slug}`}>‹ {prev.title}</Link>
        ) : (
          <Link href="/">‹ Cover</Link>
        )}
        {next ? (
          <Link href={`/read/${next.slug}`}>{next.title} ›</Link>
        ) : (
          <span className="end">The end ·</span>
        )}
      </nav>
      <ChapterEnd slug={slug} />
      <CommentView slug={slug} />
    </>
  );
}
