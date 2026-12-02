import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { excerpt, getChapter, getChapterSlugs } from "@/lib/chapters";
import { story } from "@/story.config";
import { Manuscript } from "@/components/manuscript";
import { ReaderChrome } from "@/components/reader-chrome";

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

  const { chapter, body, prev, next } = loaded;
  const label = chapter.code ? `${chapter.code} · ch ${chapter.order}` : `ch ${chapter.order}`;

  return (
    <>
      <ReaderChrome slug={slug} label={label} />

      <main className="reader" id="main">
        <p className="kicker">
          Chapter {chapter.order}
          {chapter.code ? ` · ${chapter.code}` : ""}
        </p>
        <h1>{chapter.title}</h1>
        <div className="hr" />
        <article className="prose">
          <Manuscript source={body} />
        </article>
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
    </>
  );
}
