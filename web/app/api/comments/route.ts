import { after } from "next/server";
import { story } from "@/story.config";
import { countLinks } from "@/lib/comments/censor";
import { drainOutbox } from "@/lib/comments/mail";
import { clean, db, fail, getRow, inboxOf, isAuthor, isBot, isId, isPage, json, listComments, newToken, offline, quoteIsReal, senderOf, sha, tooMany, type Db } from "@/lib/comments/server";
import { BOARD, CHAPTER_TOPICS, LIMITS, TOPICS } from "@/lib/comments/shared";

export async function GET(req: Request) {
  const q = db();
  if (!q) return offline();
  const page = new URL(req.url).searchParams.get("page");
  if (!isPage(page)) return fail("No such page.", 404);
  return json({ comments: await listComments(q, page), author: await isAuthor() });
}

const plainName = (s: string) => s.normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();

/** Letters from two alphabets in one word: how a lookalike of someone's name is made. */
const mixesAlphabets = (s: string) =>
  s.split(/\s+/).some((w) => /\p{Script=Latin}/u.test(w) && /[\p{Script=Cyrillic}\p{Script=Greek}]/u.test(w));

/**
 * Tie the address to this browser. Until that is confirmed from the inbox, comments
 * with the address bring it no email except the request to confirm, which is limited
 * per sender, per inbox and overall. `on`: already confirmed. `asked`: a request to
 * confirm is on its way, or went out in the last day.
 */
async function subscribe(q: Db, req: Request, email: string, browser: string): Promise<{ id: string; on: boolean; asked: boolean }> {
  await q("insert into subscribers (email) values ($1) on conflict (email) do nothing", [email]);
  await q("insert into readers (subscriber_id, browser) select id, $2 from subscribers where email = $1 on conflict do nothing", [email, browser]);
  const [r] = await q<{ id: string; may: boolean; recent: boolean; on: boolean }>(
    `select r.id, r.confirmed_at is not null and s.unsubscribed_at is null as "on",
       -- After unsubscribing, only a browser that was confirmed before may ask again.
       (r.confirmed_at is null) = (s.unsubscribed_at is null) as may,
       coalesce(r.asked_at > now() - interval '1 day', false) as recent
     from readers r join subscribers s on s.id = r.subscriber_id where s.email = $1 and r.browser = $2`,
    [email, browser],
  );
  let asked = r.may && r.recent;
  if (
    r.may &&
    !r.recent &&
    !(await tooMany(q, `confirm:${senderOf(req)}`, 3, 3)) &&
    !(await tooMany(q, `confirm:${inboxOf(email)}`, 2, 2)) &&
    !(await tooMany(q, "confirm:all", 20, 80))
  ) {
    await q(
      `with asked as (
         update readers set asked_at = now()
         where id = $1 and (asked_at is null or asked_at < now() - interval '1 day') returning id, subscriber_id)
       insert into outbox (kind, subscriber_id, reader_id) select 'confirm', subscriber_id, id from asked`,
      [r.id],
    );
    asked = true;
  }
  return { id: r.id, on: r.on, asked };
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
  const name = author ? story.author : clean(clean(b.name, 400).replace(/\p{Default_Ignorable_Code_Point}/gu, "").replace(/\s+/g, " "), LIMITS.name) || null;
  if (name && mixesAlphabets(name)) return fail("That name mixes letters from two alphabets. Could you use one?");
  if (!author && name && plainName(name) === plainName(story.author)) return fail("That name is taken by the author. Could you pick another?");
  const email = author ? "" : clean(b.email, LIMITS.email).toLowerCase();
  if (email && !/^[^\s@<>"(),:;\\[\]]+@[^\s@<>"(),:;\\[\]]+\.[^\s@<>"(),:;\\[\]]+$/.test(email)) return fail("That email address doesn't look right.");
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

  // The browser's own secret, kept only as a hash. Without one, each comment is confirmed by itself.
  const browser = typeof b.reader === "string" && /^[\w-]{20,64}$/.test(b.reader) ? sha(b.reader) : null;
  const reader = email ? await subscribe(q, req, email, browser ?? sha(newToken())) : null;
  const held = !author && countLinks(`${name ?? ""} ${body}`) >= 2;
  const token = newToken();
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
    // Everyone in the conversation who asked, except the person writing. Only a confirmed
    // address counts as theirs: typing someone else's must not silence that person.
    const people = await q<{ subscriber_id: string }>(
      `select distinct r.subscriber_id from comments c join readers r on r.id = c.reader_id
       where c.notify and (c.id = $1 or c.parent_id = $1) and r.browser is distinct from $2
         and r.subscriber_id not in (select subscriber_id from readers where confirmed_at is not null and (browser = $2 or id = $3))`,
      [parent, browser, reader?.id ?? null],
    );
    // The author's own replies can't be spam, so they don't wait.
    const wait = author ? 0 : story.comments.replyEmailDelayMinutes * 6e4;
    for (const { subscriber_id: to } of people) queue.push({ kind: "reply", to, at: Date.now() + wait });
  }
  // One statement, so a comment is never saved without its emails, or posted twice by a retry.
  const [row] = await q<{ id: string }>(
    `with c as (
       insert into comments (page, parent_id, topic, anchor, quote, name, body, spoiler, is_author, wants_credit,
         state, held_reason, reader_id, notify, edit_hash)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) returning id),
     m as (
       insert into outbox (kind, subscriber_id, comment_id, send_after)
       select w.kind, w.who, c.id, w.due from c, unnest($16::text[], $17::uuid[], $18::timestamptz[]) as w(kind, who, due))
     select id from c`,
    [page, parent, topic, anchor, quote, name, body, b.spoiler === true, author, wantsCredit,
      held ? "held" : "live", held ? "links" : null, reader?.id ?? null, !!reader, sha(token),
      queue.map((m) => m.kind), queue.map((m) => m.to), queue.map((m) => new Date(m.at).toISOString())],
  );
  after(() => drainOutbox().catch((e) => console.error("outbox:", e)));

  return json({ ok: true, id: row.id, token, held, replies: !!reader?.on, asked: !!reader?.asked });
}
