import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { checkBotId } from "botid/server";
import { getChapter, getChapterSlugs } from "@/lib/chapters";
import { BOARD, type ModeratedComment, type PublicComment, type Status, type Topic } from "./shared";

/**
 * The comment store. Everything runs on the server with the secret key; the
 * browser never talks to the database. If the settings are missing, comments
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
  subscriber_id: string | null;
  notify: boolean;
  edit_hash: string;
  created_at: string;
  edited_at: string | null;
};

let client: SupabaseClient | null = null;
export function db(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key || !process.env.COMMENTS_SECRET) return null;
  client ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

export const json = (data: unknown, status = 200, headers?: HeadersInit) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
export const fail = (message: string, status = 400) => json({ error: message }, status);
export const offline = () => fail("Comments are offline for the moment. The book isn't.", 503);

/** Throws on a database error, so a failed write is never reported as a success. */
export function must<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(`comments db: ${res.error.message}`);
  return res.data;
}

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

/** Stands in for the visitor's address, which is never stored. */
export function senderOf(req: Request): string {
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  return mac("sender", ip).slice(0, 24);
}

/** Opens one comment's moderation page, from the author's email. */
export const moderationToken = (id: string) => mac("moderate", id);

const COOKIE = "overload_author";
const sessionValue = () => mac("session", process.env.COMMENTS_AUTHOR_KEY ?? "");
export async function isAuthor(): Promise<boolean> {
  if (!process.env.COMMENTS_AUTHOR_KEY || !process.env.COMMENTS_SECRET) return false;
  const c = (await cookies()).get(COOKIE)?.value;
  return !!c && same(c, sessionValue());
}
export async function signIn(key: string): Promise<boolean> {
  const real = process.env.COMMENTS_AUTHOR_KEY;
  if (!real || !same(key, real)) return false;
  (await cookies()).set(COOKIE, sessionValue(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
  return true;
}

/** True when this sender is over the limit. Counts the attempt either way. */
export async function tooMany(d: SupabaseClient, sender: string, perTenMinutes: number, perDay: number) {
  const day = new Date(Date.now() - 864e5).toISOString();
  const ten = Date.now() - 6e5;
  must(await d.from("post_log").delete().lt("created_at", day));
  must(await d.from("post_log").insert({ sender }));
  const rows = must(
    await d.from("post_log").select("created_at").eq("sender", sender).order("created_at", { ascending: false }).limit(perDay + 1),
  ) as { created_at: string }[];
  return rows.length > perDay || rows.filter((r) => Date.parse(r.created_at) > ten).length > perTenMinutes;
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

export async function listComments(d: SupabaseClient, page: string): Promise<PublicComment[]> {
  const rows = (must(
    await d.from("comments").select("*").eq("page", page).order("created_at", { ascending: false }).limit(1000),
  ) as Row[]).reverse();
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

export async function getRow(d: SupabaseClient, id: string): Promise<Row | null> {
  return must(await d.from("comments").select("*").eq("id", id).maybeSingle()) as Row | null;
}

/** Readers who asked for credit and whose idea was used, once each, first come first. */
export async function creditedNames(d: SupabaseClient, page?: string): Promise<string[]> {
  let q = d.from("comments").select("name").eq("state", "live").eq("wants_credit", true).eq("is_author", false)
    .in("status", ["accepted", "fixed"]).not("name", "is", null).order("created_at");
  if (page) q = q.eq("page", page);
  const names = new Map<string, string>();
  for (const { name } of must(await q) as { name: string }[]) {
    if (!names.has(name.toLowerCase())) names.set(name.toLowerCase(), name);
  }
  return [...names.values()];
}

/** Deletes a comment's words and every link to its writer; an empty shell keeps replies in place. */
export async function erase(d: SupabaseClient, id: string) {
  must(
    await d.from("comments").update({
      state: "deleted", body: "[deleted]", name: null, quote: null, ad_text: null,
      subscriber_id: null, notify: false, wants_credit: false, held_reason: null,
    }).eq("id", id),
  );
}

/** Text from a reader, without control characters or invisible direction marks. */
export const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").trim().slice(0, max) : "";
