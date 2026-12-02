import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getChapter, getChapterSlugs } from "@/lib/chapters";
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
  return { title: loaded ? loaded.chapter.title : "Chapter" };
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
