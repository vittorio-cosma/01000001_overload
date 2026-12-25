/**
 * story.config.ts — the single edit-point for a fork.
 *
 * To publish your own story: replace the Markdown in `contentDir`, edit the
 * fields below, and deploy. No engine code needs to change.
 */
export const story = {
  title: "01000001 · Overload",
  author: "Vittorio Cosma",
  /** One line for search results and shared links. */
  description:
    "In a far future where people can access the internet with a thought and upload their minds to become virtually immortal, humanity may have found the best way to govern itself.",

  /** The back-cover text on the homepage, one string per paragraph. */
  blurb: [
    "In a far future where people can access the internet with a thought and upload their minds to become virtually immortal, humanity may have found the best way to govern itself. Every mind in the solar system is linked to the Mindframe, an AI that listens to a hundred billion people at once and turns what most of them believe into law.",
    "Many questions still need an answer. What happens to those who disagree with the majority? Who decides what you may do to your own mind? How long should a prison sentence last, when a life can go on for centuries? And if a mind can be stored and copied, who does it belong to?",
    "Michael Ward isn’t trying to answer any of them. He looks after historical virtual worlds in New York, lives by rules of his own making, and wins coffees from his colleagues by reciting ones and zeros from memory. One winter morning, after a night of dreams about friends he never had, he takes an early train to work.",
    "He won’t be going home tonight. The entire New York police force is looking for him, and he has no idea why.",
  ],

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
    /** After one "new comment" email to you, gather the next ones for this long. */
    authorEmailGapMinutes: 10,
    /** How long a reader can edit a comment. Deleting is always possible. */
    editWindowMinutes: 60,
  },
} as const;

export type Story = typeof story;
