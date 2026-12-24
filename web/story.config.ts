/**
 * story.config.ts — the single edit-point for a fork.
 *
 * To publish your own story: replace the Markdown in `contentDir`, edit the
 * fields below, and deploy. No engine code needs to change.
 */
export const story = {
  title: "01000001 · Overload",
  author: "Vittorio Cosma",
  description:
    "A near-future novel of an overloaded, AI-saturated world.",

  /** Canonical production URL (no trailing slash). Used for metadata, Open
   *  Graph, sitemap, and robots. A fork changes this to its own domain. */
  url: "https://01000001-overload.com",

  /** Where the manuscript Markdown lives, relative to this web app's root. */
  contentDir: "../chapters",

  /** The title page / epigraph file inside contentDir (rendered specially, not a chapter). */
  frontMatterFile: "00-front-matter.md",

  /** Files inside contentDir that are NOT manuscript chapters. */
  ignore: ["README.md", "beat-sheet.md", ".gitkeep"],

  /** Average adult reading speed, for the per-chapter time estimate. */
  wordsPerMinute: 230,

  /** Reader comments. They need the settings listed in .env.example; without
   *  them the comment view says it is offline and the book works as before. */
  comments: {
    /** How long a reply waits before its email goes out: the time you have to
     *  flag it as spam and stop the email. */
    replyEmailDelayMinutes: 90,
    /** After one "new comment" email to you, gather the next ones for this long. */
    authorEmailGapMinutes: 10,
    /** How long a reader can edit a comment. Deleting is always possible. */
    editWindowMinutes: 60,
  },
} as const;

export type Story = typeof story;
