import { after } from "next/server";
import { story } from "@/story.config";
import { countLinks } from "@/lib/comments/censor";
import { drainOutbox } from "@/lib/comments/mail";
import { clean, db, fail, getRow, isAuthor, isBot, isId, isPage, json, listComments, newToken, offline, quoteIsReal, senderOf, sha, tooMany, type Db } from "@/lib/comments/server";
import { BOARD, CHAPTER_TOPICS, LIMITS, TOPICS } from "@/lib/comments/shared";

export async function GET(req: Request) {
  const q = db();
  if (!q) return offline();
  const page = new URL(req.url).searchParams.get("page");
  if (!isPage(page)) return fail("No such page.", 404);
  return json({ comments: await listComments(q, page), author: await isAuthor() });
}

const plainName = (s: string) => s.normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();

/** Remember the address, and ask it to confirm (at most once a day) before any other email. */
async function subscribe(q: Db, email: string): Promise<string> {
  await q("insert into subscribers (email) values ($1) on conflict (email) do nothing", [email]);
  const [s] = await q<{ id: string }>("select id from subscribers where email = $1", [email]);
  await q(
    `with asked as (
       update subscribers set confirm_sent_at = now()
       where id = $1 and confirmed_at is null and unsubscribed_at is null
         and (confirm_sent_at is null or confirm_sent_at < now() - interval '1 day')
       returning id)
     insert into outbox (kind, subscriber_id) select 'confirm', id from asked`,
    [s.id],
  );
  return s.id;
}

export async function POST(req: Request) {
  const q = db();
  if (!q) return offline();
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
    const p = isId(b.parentId) ? await getRow(q, b.parentId) : null;
    if (!p || p.page !== page || p.state === "deleted" || p.state === "held") return fail("The comment you're replying to has gone.", 409);
    parent = p.parent_id ?? p.id; // conversations are one level deep
  }
  const anchor = !parent && page !== BOARD && typeof b.anchor === "string" && /^[0-9a-f]{12}(-\d{1,3})?$/.test(b.anchor) ? b.anchor : null;
  const said = anchor ? clean(b.quote, LIMITS.quote) : "";
  const quote = said && quoteIsReal(page, said) ? said : null;

  if (!author && (await tooMany(q, senderOf(req), 6, 40))) return fail("That's a lot of comments in a short time. Try again in ten minutes.", 429);

  const subscriber = email ? await subscribe(q, email) : null;
  const held = !author && countLinks(`${name ?? ""} ${body}`) >= 2;
  const token = newToken();
  const [row] = await q<{ id: string }>(
    `insert into comments (page, parent_id, topic, anchor, quote, name, body, spoiler, is_author, wants_credit,
       state, held_reason, subscriber_id, notify, edit_hash)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) returning id`,
    [page, parent, topic, anchor, quote, name, body, b.spoiler === true, author, wantsCredit,
      held ? "held" : "live", held ? "links" : null, subscriber, !!subscriber, sha(token)],
  );

  const queue: { kind: "author" | "reply"; to: string | null; at: number }[] = [];
  if (!author) {
    // Straight away for the first, then gathered up so a burst is one email.
    const last = await q<{ sent_at: string }>(
      "select sent_at from outbox where kind = 'author' and sent_at is not null order by sent_at desc limit 1",
    );
    const next = last[0] ? Date.parse(last[0].sent_at) + story.comments.authorEmailGapMinutes * 6e4 : 0;
    queue.push({ kind: "author", to: null, at: Math.max(Date.now(), next) });
  }
  if (parent) {
    const people = await q<{ subscriber_id: string }>(
      "select distinct subscriber_id from comments where notify and subscriber_id is not null and (id = $1 or parent_id = $1)",
      [parent],
    );
    // The author's own replies can't be spam, so they don't wait.
    const wait = author ? 0 : story.comments.replyEmailDelayMinutes * 6e4;
    for (const { subscriber_id: to } of people) {
      if (to !== subscriber) queue.push({ kind: "reply", to, at: Date.now() + wait });
    }
  }
  for (const m of queue) {
    await q("insert into outbox (kind, subscriber_id, comment_id, send_after) values ($1, $2, $3, $4)", [m.kind, m.to, row.id, new Date(m.at).toISOString()]);
  }
  after(() => drainOutbox().catch((e) => console.error("outbox:", e)));

  return json({ ok: true, id: row.id, token, held });
}
