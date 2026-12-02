import fs from "node:fs";
import path from "node:path";
import { story } from "@/story.config";

/**
 * Chapter discovery over the raw manuscript Markdown.
 *
 * The prose is CANON. Nothing here mutates the source files — we only read
 * them, strip the leading H1 for the page chrome, and compute metadata.
 */

export type Chapter = {
  /** URL slug = filename without `.md` (keeps the 0100000X motif). */
  slug: string;
  file: string;
  /** The in-world code before the title, e.g. "01000001". */
  code: string | null;
  title: string;
  /** 1-based reading order among chapters (front matter excluded). */
  order: number;
  wordCount: number;
  minutes: number;
};

// Statically-scoped folder inside the app, populated by scripts/sync-content.mjs
// from story.contentDir before every build/dev. Keeping the literal subfolder
// here (not a `..` path) keeps file tracing scoped to the app.
const CONTENT_DIR = path.join(process.cwd(), "content", "chapters");

function parseHeading(raw: string): { code: string | null; title: string } {
  const m = raw.match(/^#\s+(.+)$/m);
  if (!m) return { code: null, title: "Untitled" };
  const h1 = m[1].trim();
  // "01000001: A Monotonous Life"  ->  code "01000001", title "A Monotonous Life"
  const colon = h1.indexOf(":");
  if (colon !== -1) {
    return { code: h1.slice(0, colon).trim(), title: h1.slice(colon + 1).trim() };
  }
  return { code: null, title: h1 };
}

function countWords(raw: string): number {
  return raw.split(/\s+/).filter(Boolean).length;
}

function listChapterFiles(): string[] {
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith(".md"))
    .filter((f) => f !== story.frontMatterFile)
    .filter((f) => !(story.ignore as readonly string[]).includes(f))
    .sort();
}

export function getChapters(): Chapter[] {
  return listChapterFiles().map((file, i) => {
    const raw = fs.readFileSync(path.join(CONTENT_DIR, file), "utf8");
    const { code, title } = parseHeading(raw);
    const wordCount = countWords(raw);
    return {
      slug: file.replace(/\.md$/, ""),
      file,
      code,
      title,
      order: i + 1,
      wordCount,
      minutes: Math.max(1, Math.round(wordCount / story.wordsPerMinute)),
    };
  });
}

export function getChapterSlugs(): string[] {
  return listChapterFiles().map((f) => f.replace(/\.md$/, ""));
}

export type LoadedChapter = {
  chapter: Chapter;
  /** Raw Markdown body with the leading H1 removed. */
  body: string;
  prev: Chapter | null;
  next: Chapter | null;
};

export function getChapter(slug: string): LoadedChapter | null {
  const chapters = getChapters();
  const idx = chapters.findIndex((c) => c.slug === slug);
  if (idx === -1) return null;
  const chapter = chapters[idx];
  const raw = fs.readFileSync(path.join(CONTENT_DIR, chapter.file), "utf8");
  // Drop the leading H1 — the title is rendered in the reader chrome.
  const body = raw.replace(/^﻿?#\s+.+\r?\n/, "");
  return {
    chapter,
    body,
    prev: chapters[idx - 1] ?? null,
    next: chapters[idx + 1] ?? null,
  };
}

/** Raw Markdown of the title page / epigraph, or null if absent. */
export function getFrontMatter(): string | null {
  const p = path.join(CONTENT_DIR, story.frontMatterFile);
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p, "utf8");
}
