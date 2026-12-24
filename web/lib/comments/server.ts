import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { attachDatabasePool } from "@vercel/functions";
import { Pool, types } from "pg";
import { checkBotId } from "botid/server";
import { getChapter, getChapterSlugs } from "@/lib/chapters";
import { BOARD, CREDITED, type ModeratedComment, type PublicComment, type Status, type Topic } from "./shared";

/**
 * The comment store. Everything runs on the server over one connection
 * string; the browser never talks to the database. If the settings are missing, comments
 * are simply off and the book is unaffected.
 */

export type Row = {
  id: string;
  page: string;
  parent_id: string | null;
  topic: Topic;
  anchor: string | null;
  quote: string | null;
  name: string | null;
  body: string;
  spoiler: boolean;
  is_author: boolean;
  wants_credit: boolean;
  state: "live" | "ad" | "held" | "deleted";
  held_reason: string | null;
  ad_text: string | null;
  status: Status;
  reports: number;
  reader_id: string | null;
  notify: boolean;
  edit_hash: string;
  created_at: string;
  edited_at: string | null;
};

/** Runs one statement. Values go in as $1, $2…, never into the text. Throws if
 *  it fails, so a failed write is never reported as a success. */
export type Db = <T = unknown>(text: string, values?: unknown[]) => Promise<T[]>;

const TIMESTAMPTZ = 1184;
let query: Db | null = null;
export function db(): Db | null {
  // The same strict certificate check as "require" gives today, kept if pg relaxes that word.
  const connectionString = process.env.DATABASE_URL?.replace("sslmode=require", "sslmode=verify-full");
  if (!connectionString || !process.env.COMMENTS_SECRET) return null;
  if (!query) {
    // The first query after a quiet spell waits for Neon to wake up.
    const pool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 5000,
      connectionTimeoutMillis: 15000,
      types: {
        getTypeParser: ((oid: number, format?: "text") =>
          oid === TIMESTAMPTZ ? (v: string) => new Date(v).toISOString() : types.getTypeParser(oid, format)) as typeof types.getTypeParser,
      },
    });
    // An idle connection dropped by the database must not take the site down.
    pool.on("error", (e) => console.error("comments db, idle connection:", e.message));
    attachDatabasePool(pool);
    query = async <T>(text: string, values?: unknown[]) => (await pool.query(text, values)).rows as T[];
  }
  return query;
}

/** Changes some columns of one comment. Column names come from the code, never from a request. */
export async function updateComment(q: Db, id: string, patch: Partial<Row> & { reviewed_at?: string | null }) {
  const cols = Object.keys(patch);
  await q(`update comments set ${cols.map((c, i) => `${c} = $${i + 2}`).join(", ")} where id = $1`, [id, ...Object.values(patch)]);
}

export const json = (data: unknown, status = 200, headers?: HeadersInit) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
export const fail = (message: string, status = 400) => json({ error: message }, status);
export const offline = () => fail("Comments are offline for the moment. The book isn't.", 503);

export const isPage = (p: unknown): p is string =>
  typeof p === "string" && (p === BOARD || getChapterSlugs().includes(p));
export const isId = (s: unknown): s is string =>
  typeof s === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(s);

/** Vercel's bot check. If the check itself breaks, readers can still post. */
export async function isBot(): Promise<boolean> {
  if (!process.env.VERCEL) return false;
  try {
    return (await checkBotId()).isBot;
  } catch (e) {
    console.error("bot check unavailable:", e);
    return false;
  }
}

/** Only words that are really in the chapter may be shown as a quote from it. */
export function quoteIsReal(slug: string, quote: string): boolean {
  const src = getChapter(slug)?.body;
  const letters = (s: string) => s.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
  const q = letters(quote);
  return !!src && !!q && [src, src.replace(/<[^>]*>/g, "")].some((s) => letters(s).includes(q));
}

/* ---- secrets ---- */

const mac = (purpose: string, value: string) =>
  createHmac("sha256", process.env.COMMENTS_SECRET!).update(`${purpose}:${value}`).digest("base64url");
export const sha = (s: string) => createHash("sha256").update(s).digest("hex");
export function same(a: string, b: string): boolean {
  return timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));
}
export const newToken = () => randomBytes(24).toString("base64url");

/** One home or phone has a whole IPv6 /64 to itself, so that counts as one address. */
function network(ip: string): string {
  if (!ip.includes(":")) return ip;
  if (ip.includes(".")) return ip.slice(ip.lastIndexOf(":") + 1); // IPv4 written as IPv6
  const [head, tail] = ip.toLowerCase().split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const all = tail === undefined ? start : [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill("0"), ...end];
  return all.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(":");
}

/** Stands in for the visitor's address, which is never stored. */
export function senderOf(req: Request): string {
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  return mac("sender", network(ip)).slice(0, 24);
}

/** Stands in for an inbox when counting emails to it. Aliases of one inbox count as one. */
export function inboxOf(email: string): string {
  const at = email.lastIndexOf("@");
  const domain = email.slice(at + 1);
  const user = email.slice(0, at).split("+")[0];
  return mac("inbox", `${/^(gmail|googlemail)\.com$/.test(domain) ? user.replaceAll(".", "") : user}@${domain}`).slice(0, 24);
}

/** Opens one comment's moderation page, from the author's email. */
export const moderationToken = (id: string) => mac("moderate", id);

const COOKIE = "overload_author";
const SESSION_SECONDS = 60 * 60 * 24 * 90;
/** "<when it ends>.<signature>", so a copied cookie stops working too. */
const sessionValue = (ends: string) => `${ends}.${mac("session", `${ends}:${process.env.COMMENTS_AUTHOR_KEY}`)}`;
export async function isAuthor(): Promise<boolean> {
  if (!process.env.COMMENTS_AUTHOR_KEY || !process.env.COMMENTS_SECRET) return false;
  const c = (await cookies()).get(COOKIE)?.value;
  const ends = c?.split(".")[0] ?? "";
  return !!c && Number(ends) > Date.now() && same(c, sessionValue(ends));
}
export async function signIn(key: string): Promise<boolean> {
  const real = process.env.COMMENTS_AUTHOR_KEY;
  if (!real || !same(key, real)) return false;
  (await cookies()).set(COOKIE, sessionValue(String(Date.now() + SESSION_SECONDS * 1000)), {
    httpOnly: true,
    sameSite: "lax", // strict would sign the author out on every link opened from webmail
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return true;
}

/** True when this sender is over the limit. Counts the attempt either way. */
export async function tooMany(q: Db, sender: string, perTenMinutes: number, perDay: number) {
  await q("delete from post_log where created_at < now() - interval '1 day'");
  await q("insert into post_log (sender) values ($1)", [sender]);
  const [n] = await q<{ day: number; ten: number }>(
    `select count(*)::int as day, count(*) filter (where created_at > now() - interval '10 minutes')::int as ten
     from post_log where sender = $1`,
    [sender],
  );
  return n.day > perDay || n.ten > perTenMinutes;
}

/* ---- reading ---- */

function toPublic(r: Row, kind: PublicComment["kind"]): PublicComment {
  const plain = kind === "comment";
  return {
    id: r.id,
    parentId: r.parent_id,
    topic: r.topic,
    anchor: r.anchor,
    quote: kind === "gone" ? null : r.quote,
    name: plain ? r.name : null,
    body: plain ? r.body : kind === "ad" ? (r.ad_text ?? "") : "",
    spoiler: plain && r.spoiler,
    isAuthor: plain && r.is_author,
    status: plain ? r.status : "open",
    kind,
    createdAt: r.created_at,
    edited: plain && !!r.edited_at,
  };
}

export async function listComments(q: Db, page: string): Promise<PublicComment[]> {
  const rows = (await q<Row>("select * from comments where page = $1 order by created_at desc limit 1000", [page])).reverse();
  const hasReplies = new Set(rows.filter((r) => r.state === "live" && r.parent_id).map((r) => r.parent_id));
  return rows.flatMap((r) => {
    if (r.state === "live") return [toPublic(r, "comment")];
    if (r.state === "ad") return [toPublic(r, "ad")];
    return hasReplies.has(r.id) ? [toPublic(r, "gone")] : [];
  });
}

export function toModerated(r: Row): ModeratedComment {
  return {
    id: r.id,
    page: r.page,
    parentId: r.parent_id,
    topic: r.topic,
    quote: r.quote,
    name: r.name,
    body: r.body,
    state: r.state as ModeratedComment["state"],
    heldReason: r.held_reason,
    adText: r.ad_text,
    status: r.status,
    reports: r.reports,
    wantsCredit: r.wants_credit,
    isAuthor: r.is_author,
    createdAt: r.created_at,
  };
}

export async function getRow(q: Db, id: string): Promise<Row | null> {
  return (await q<Row>("select * from comments where id = $1", [id]))[0] ?? null;
}

/** Readers who asked for credit and whose idea was used, once each, first come first. */
export async function creditedNames(q: Db, page?: string): Promise<string[]> {
  const rows = await q<{ name: string }>(
    `select name from comments
     where state = 'live' and wants_credit and not is_author and status = any($2)
       and name is not null and ($1::text is null or page = $1)
     order by created_at`,
    [page ?? null, CREDITED],
  );
  const names = new Map<string, string>();
  for (const { name } of rows) {
    if (!names.has(name.toLowerCase())) names.set(name.toLowerCase(), name);
  }
  return [...names.values()];
}

/** Every comment whose writer asked for credit, for the author's own list. */
export async function creditRequests(q: Db): Promise<ModeratedComment[]> {
  const rows = await q<Row>("select * from comments where wants_credit and not is_author and state in ('live', 'held') order by created_at");
  return rows.map(toModerated);
}

/** Deletes a comment's words and every link to its writer; an empty shell keeps replies in place. */
export async function erase(q: Db, id: string) {
  await updateComment(q, id, {
    state: "deleted", body: "[deleted]", name: null, quote: null, ad_text: null,
    reader_id: null, notify: false, wants_credit: false, held_reason: null,
  });
}

/** Text from a reader, without control characters or invisible direction marks. */
export const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").trim().slice(0, max) : "";
