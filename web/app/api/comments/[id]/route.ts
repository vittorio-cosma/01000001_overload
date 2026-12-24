import { after } from "next/server";
import { countLinks } from "@/lib/comments/censor";
import { drainOutbox } from "@/lib/comments/mail";
import { clean, db, erase, fail, getRow, isBot, isId, json, offline, same, senderOf, sha, tooMany, updateComment } from "@/lib/comments/server";
import { LIMITS } from "@/lib/comments/shared";
import { story } from "@/story.config";

type Ctx = { params: Promise<{ id: string }> };

/** The writer's own comment, proved by the private token their browser keeps. */
async function own(req: Request, ctx: Ctx) {
  const q = db();
  if (!q) return { res: offline() };
  const { id } = await ctx.params;
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const row = isId(id) ? await getRow(q, id) : null;
  if (!row || row.state === "deleted") return { res: fail("That comment has gone.", 404) };
  if (typeof b.token !== "string" || !same(sha(b.token), row.edit_hash)) return { res: fail("Only the person who wrote it can change it.", 403) };
  return { q, row, b };
}

export async function PATCH(req: Request, ctx: Ctx) {
  const o = await own(req, ctx);
  if (o.res) return o.res;
  if (o.row.state !== "live") return fail("This comment can't be edited.", 409);
  if (Date.now() - Date.parse(o.row.created_at) > story.comments.editWindowMinutes * 6e4) return fail("It's too late to edit this, but you can still delete it.", 409);
  const body = clean(o.b.body, LIMITS.body + 1);
  if (!body || body.length > LIMITS.body) return fail("Comments need 1 to 4,000 characters.");
  const held = !o.row.is_author && countLinks(`${o.row.name ?? ""} ${body}`) >= 2;
  // The author kept the old words, not these: readers can report it afresh.
  await o.q("delete from comment_reports r using comments c where c.id = $1 and r.comment_id = c.id and c.reviewed_at is not null", [o.row.id]);
  await o.q("update comments set reports = 0, reviewed_at = null where id = $1 and reviewed_at is not null", [o.row.id]);
  // New words get the full wait again, and the author hears about them, before they are emailed to anyone.
  const waiting = held || o.row.is_author ? [] : await o.q(
    `update outbox set send_after = now() + make_interval(mins => $2)
     where comment_id = $1 and kind = 'reply' and sent_at is null and dropped is null and attempts = 0 returning id`,
    [o.row.id, story.comments.replyEmailDelayMinutes],
  );
  await updateComment(o.q, o.row.id, { body, edited_at: new Date().toISOString(), ...(held && { state: "held", held_reason: "links" }) });
  if (held) {
    await o.q("insert into outbox (kind, comment_id) values ('author', $1)", [o.row.id]);
    after(() => drainOutbox().catch((e) => console.error("outbox:", e)));
  } else if (waiting.length) {
    await o.q(
      `insert into outbox (kind, comment_id, send_after)
       select 'author', $1, greatest(now(), (select max(sent_at) from outbox where kind = 'author') + make_interval(mins => $2))
       where not exists (select 1 from outbox where kind = 'author' and comment_id = $1 and sent_at is null and dropped is null)`,
      [o.row.id, story.comments.authorEmailGapMinutes],
    );
  }
  return json({ ok: true, held });
}

export async function DELETE(req: Request, ctx: Ctx) {
  const o = await own(req, ctx);
  if (o.res) return o.res;
  await erase(o.q, o.row.id);
  return json({ ok: true });
}

/** Report. */
export async function POST(req: Request, ctx: Ctx) {
  const q = db();
  if (!q) return offline();
  if (await isBot()) return fail("That looked automated.", 403);
  const { id } = await ctx.params;
  if (!isId(id)) return fail("That comment has gone.", 404);
  const sender = senderOf(req);
  if (await tooMany(q, `report:${sender}`, 10, 30)) return fail("Thanks, that's plenty of reports for now.", 429);
  if (!(await getRow(q, id))) return fail("That comment has gone.", 404);
  const [{ result }] = await q<{ result: string }>("select report_comment($1, $2) as result", [id, sender]);
  if (result === "held") {
    await q("insert into outbox (kind, comment_id) values ('author', $1)", [id]);
    after(() => drainOutbox().catch((e) => console.error("outbox:", e)));
  }
  return json({ ok: true, held: result === "held" });
}
