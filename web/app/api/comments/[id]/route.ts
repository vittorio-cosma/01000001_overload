import { after } from "next/server";
import { countLinks } from "@/lib/comments/censor";
import { drainOutbox } from "@/lib/comments/mail";
import { clean, db, erase, fail, getRow, isBot, isId, json, must, offline, same, senderOf, sha, tooMany } from "@/lib/comments/server";
import { LIMITS } from "@/lib/comments/shared";
import { story } from "@/story.config";

type Ctx = { params: Promise<{ id: string }> };

/** The writer's own comment, proved by the private token their browser keeps. */
async function own(req: Request, ctx: Ctx) {
  const d = db();
  if (!d) return { res: offline() };
  const { id } = await ctx.params;
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const row = isId(id) ? await getRow(d, id) : null;
  if (!row || row.state === "deleted") return { res: fail("That comment has gone.", 404) };
  if (typeof b.token !== "string" || !same(sha(b.token), row.edit_hash)) return { res: fail("Only the person who wrote it can change it.", 403) };
  return { d, row, b };
}

export async function PATCH(req: Request, ctx: Ctx) {
  const o = await own(req, ctx);
  if (o.res) return o.res;
  if (o.row.state !== "live") return fail("This comment can't be edited.", 409);
  if (Date.now() - Date.parse(o.row.created_at) > story.comments.editWindowMinutes * 6e4) return fail("It's too late to edit this, but you can still delete it.", 409);
  const body = clean(o.b.body, LIMITS.body + 1);
  if (!body || body.length > LIMITS.body) return fail("Comments need 1 to 4,000 characters.");
  const held = !o.row.is_author && countLinks(`${o.row.name ?? ""} ${body}`) >= 2;
  must(await o.d.from("comments").update({ body, edited_at: new Date().toISOString(), ...(held && { state: "held", held_reason: "links" }) }).eq("id", o.row.id));
  if (held) must(await o.d.from("outbox").insert({ kind: "author", comment_id: o.row.id }));
  return json({ ok: true, held });
}

export async function DELETE(req: Request, ctx: Ctx) {
  const o = await own(req, ctx);
  if (o.res) return o.res;
  await erase(o.d, o.row.id);
  return json({ ok: true });
}

/** Report. */
export async function POST(req: Request, ctx: Ctx) {
  const d = db();
  if (!d) return offline();
  if (await isBot()) return fail("That looked automated.", 403);
  const { id } = await ctx.params;
  if (!isId(id)) return fail("That comment has gone.", 404);
  const sender = senderOf(req);
  if (await tooMany(d, `report:${sender}`, 10, 30)) return fail("Thanks, that's plenty of reports for now.", 429);
  if (!(await getRow(d, id))) return fail("That comment has gone.", 404);
  const result = must(await d.rpc("report_comment", { p_comment: id, p_reporter: sender })) as string;
  if (result === "held") {
    must(await d.from("outbox").insert({ kind: "author", comment_id: id }));
    after(() => drainOutbox().catch((e) => console.error("outbox:", e)));
  }
  return json({ ok: true, held: result === "held" });
}
