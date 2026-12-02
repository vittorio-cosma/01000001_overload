import { ogCard, ogSize, ogContentType } from "@/lib/og";
import { getChapter, getChapterSlugs } from "@/lib/chapters";

export const alt = "Chapter";
export const size = ogSize;
export const contentType = ogContentType;

// Pre-render one card per chapter at build time (matches the page's params).
export function generateStaticParams() {
  return getChapterSlugs().map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const loaded = getChapter(slug);
  const chapter = loaded?.chapter;
  const kicker = chapter ? `Chapter ${chapter.order}` : "Chapter";
  const title = chapter?.title ?? "Chapter";
  return ogCard({ kicker, title });
}
