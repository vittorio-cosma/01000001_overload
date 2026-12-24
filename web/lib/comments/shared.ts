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

/** `credits`: the reader's name goes on the Credits page, if they asked for it. */
export const STATUSES = [
  { v: "open", label: "Open", credits: false },
  { v: "considering", label: "Under consideration", credits: false },
  { v: "accepted", label: "Accepted - Working on it", credits: true },
  { v: "fixed", label: "In the book", credits: true },
  { v: "intentional", label: "Intentional", credits: false },
] as const;
export type Status = (typeof STATUSES)[number]["v"];
export const statusLabel = (v: Status) => STATUSES.find((s) => s.v === v)?.label ?? "";
export const CREDITED: readonly Status[] = STATUSES.filter((s) => s.credits).map((s) => s.v);
/** Whether this comment puts its writer on the Credits page now. */
export const isCredited = (c: { state: string; wantsCredit: boolean; status: Status }) => c.state === "live" && c.wantsCredit && CREDITED.includes(c.status);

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
