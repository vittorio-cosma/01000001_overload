import { after } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { story } from "@/story.config";
import { countLinks } from "@/lib/comments/censor";
import { drainOutbox } from "@/lib/comments/mail";
import { clean, db, fail, getRow, isAuthor, isBot, isId, isPage, json, listComments, must, newToken, offline, quoteIsReal, senderOf, sha, tooMany } from "@/lib/comments/server";
import { BOARD, CHAPTER_TOPICS, LIMITS, TOPICS } from "@/lib/comments/shared";

export async function GET(req: Request) {
  const d = db();
  if (!d) return offline();
  const page = new URL(req.url).searchParams.get("page");
  if (!isPage(page)) return fail("No such page.", 404);
  return json({ comments: await listComments(d, page), author: await isAuthor() });
}

const plainName = (s: string) => s.normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();

/** Remember the address, and ask it to confirm (at most once a day) before any other email. */
async function subscribe(d: SupabaseClient, email: string): Promise<string> {
  must(await d.from("subscribers").upsert({ email }, { onConflict: "email", ignoreDuplicates: true }));
  const s = must(await d.from("subscribers").select("*").eq("email", email).single()) as {
    id: string; confirmed_at: string | null; unsubscribed_at: string | null; confirm_sent_at: string | null;
  };
  const recent = s.confirm_sent_at && Date.parse(s.confirm_sent_at) > Date.now() - 864e5;
  if (!s.confirmed_at && !s.unsubscribed_at && !recent) {
    must(await d.from("subscribers").update({ confirm_sent_at: new Date().toISOString() }).eq("id", s.id));
    must(await d.from("outbox").insert({ kind: "confirm", subscriber_id: s.id }));
  }
  return s.id;
}

export async function POST(req: Request) {
  const d = db();
  if (!d) return offline();
  if (await isBot()) return fail("That looked automated, so it wasn't posted.", 403);

  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return fail("Nothing arrived.");
  // A field people can't see. Only a script fills it in.
  if (b.website) return json({ ok: true, held: true });

  const author = await isAuthor();
  const page = b.page;
  if (!isPage(page)) return fail("No such page.", 404);
  if (typeof b.body === "string" && b.body.trim().length > LIMITS.body) return fail(`That's over ${LIMITS.body} characters. Could you split it?`);
  const body = clean(b.body, LIMITS.body);
  if (!body) return fail("Write something first.");
  const allowed: readonly { v: string }[] = page === BOARD ? TOPICS : CHAPTER_TOPICS;
  const topic = allowed.some((t) => t.v === b.topic) ? (b.topic as string) : "other";
  const name = author ? story.author : clean(b.name, LIMITS.name).replace(/\s+/g, " ") || null;
  if (!author && name && plainName(name) === plainName(story.author)) return fail("That name is taken by the author. Could you pick another?");
  const email = author ? "" : clean(b.email, LIMITS.email).toLowerCase();
  if (email && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email)) return fail("That email address doesn't look right.");
  const wantsCredit = !author && b.credit === true;
  if (wantsCredit && !name) return fail("Add a name so you can be credited.");

  let parent: string | null = null;
  if (b.parentId) {
    const p = isId(b.parentId) ? await getRow(d, b.parentId) : null;
    if (!p || p.page !== page || p.state === "deleted" || p.state === "held") return fail("The comment you're replying to has gone.", 409);
    parent = p.parent_id ?? p.id; // conversations are one level deep
  }
  const anchor = !parent && page !== BOARD && typeof b.anchor === "string" && /^[0-9a-f]{12}(-\d{1,3})?$/.test(b.anchor) ? b.anchor : null;
  const said = anchor ? clean(b.quote, LIMITS.quote) : "";
  const quote = said && quoteIsReal(page, said) ? said : null;

  if (!author && (await tooMany(d, senderOf(req), 6, 40))) return fail("That's a lot of comments in a short time. Try again in ten minutes.", 429);

  const subscriber = email ? await subscribe(d, email) : null;
  const held = !author && countLinks(`${name ?? ""} ${body}`) >= 2;
  const token = newToken();
  const row = must(
    await d.from("comments").insert({
      page, parent_id: parent, topic, anchor, quote, name, body,
      spoiler: b.spoiler === true, is_author: author, wants_credit: wantsCredit,
      state: held ? "held" : "live", held_reason: held ? "links" : null,
      subscriber_id: subscriber, notify: !!subscriber, edit_hash: sha(token),
    }).select("id").single(),
  ) as { id: string };

  const queue: Record<string, unknown>[] = [];
  if (!author) {
    // Straight away for the first, then gathered up so a burst is one email.
    const last = must(
      await d.from("outbox").select("sent_at").eq("kind", "author").not("sent_at", "is", null).order("sent_at", { ascending: false }).limit(1),
    ) as { sent_at: string }[];
    const next = last[0] ? Date.parse(last[0].sent_at) + story.comments.authorEmailGapMinutes * 6e4 : 0;
    queue.push({ kind: "author", comment_id: row.id, send_after: new Date(Math.max(Date.now(), next)).toISOString() });
  }
  if (parent) {
    const people = must(
      await d.from("comments").select("subscriber_id").eq("notify", true).not("subscriber_id", "is", null).or(`id.eq.${parent},parent_id.eq.${parent}`),
    ) as { subscriber_id: string }[];
    // The author's own replies can't be spam, so they don't wait.
    const wait = author ? 0 : story.comments.replyEmailDelayMinutes * 6e4;
    for (const id of new Set(people.map((p) => p.subscriber_id))) {
      if (id !== subscriber) queue.push({ kind: "reply", subscriber_id: id, comment_id: row.id, send_after: new Date(Date.now() + wait).toISOString() });
    }
  }
  for (const q of queue) must(await d.from("outbox").insert(q));
  after(() => drainOutbox().catch((e) => console.error("outbox:", e)));

  return json({ ok: true, id: row.id, token, held });
}
