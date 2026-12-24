/** Reader comments: the types and constants the browser and server share. */

export const BOARD = "board";

export const TOPICS = [
  { v: "science", label: "Science" },
  { v: "plot", label: "Plot" },
  { v: "prose", label: "Prose" },
  { v: "world", label: "The world" },
  { v: "other", label: "Anything else" },
] as const;
export type Topic = (typeof TOPICS)[number]["v"];
/** "The world" is for the discussion board; chapters use the other four. */
export const CHAPTER_TOPICS = TOPICS.filter((t) => t.v !== "world");
export const topicLabel = (v: string) => TOPICS.find((t) => t.v === v)?.label ?? "";

export const STATUSES = [
  { v: "open", label: "Open" },
  { v: "accepted", label: "Accepted" },
  { v: "fixed", label: "Fixed" },
  { v: "intentional", label: "Intentional" },
] as const;
export type Status = (typeof STATUSES)[number]["v"];

export const LIMITS = { body: 4000, name: 40, email: 254, quote: 300 } as const;

/** What a reader's browser is allowed to know about a comment. */
export type PublicComment = {
  id: string;
  parentId: string | null;
  topic: Topic;
  anchor: string | null;
  quote: string | null;
  name: string | null;
  body: string;
  spoiler: boolean;
  isAuthor: boolean;
  status: Status;
  /** `ad`: body is the censored text. `gone`: kept only because it has replies. */
  kind: "comment" | "ad" | "gone";
  createdAt: string;
  edited: boolean;
};

/** What the author sees when moderating. */
export type ModeratedComment = {
  id: string;
  page: string;
  parentId: string | null;
  topic: Topic;
  quote: string | null;
  name: string | null;
  body: string;
  state: "live" | "ad" | "held";
  heldReason: string | null;
  adText: string | null;
  status: Status;
  reports: number;
  wantsCredit: boolean;
  isAuthor: boolean;
  createdAt: string;
};
