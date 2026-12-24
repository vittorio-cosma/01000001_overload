import { cookies } from "next/headers";
import { after } from "next/server";
import { censor } from "@/lib/comments/censor";
import { drainOutbox } from "@/lib/comments/mail";
import { db, erase, fail, getRow, isAuthor, isId, json, moderationToken, offline, same, senderOf, signIn, tooMany, updateComment, type Row } from "@/lib/comments/server";
import { STATUSES } from "@/lib/comments/shared";

/** The author's actions. Allowed by the author's session, or by the link in the email about that comment. */
export async function POST(req: Request) {
  const q = db();
  if (!q) return offline();
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  if (b.action === "sign-in") {
    if (await tooMany(q, `key:${senderOf(req)}`, 5, 20)) return fail("Too many tries. Wait ten minutes.", 429);
    return typeof b.key === "string" && (await signIn(b.key)) ? json({ ok: true }) : fail("That's not the key.", 403);
  }
  if (b.action === "sign-out") {
    (await cookies()).delete("overload_author");
    return json({ ok: true });
  }

  if (!isId(b.id)) return fail("No such comment.", 404);
  const byLink = typeof b.t === "string" && same(b.t, moderationToken(b.id));
  if (!byLink && !(await isAuthor())) return fail("Sign in first.", 403);
  const row = await getRow(q, b.id);
  if (!row || row.state === "deleted") return fail("That comment has gone.", 404);
  const update = (patch: Parameters<typeof updateComment>[2]) => updateComment(q, row.id, patch);
  const reviewed_at = new Date().toISOString();

  switch (b.action) {
    case "delete":
      await erase(q, row.id);
      break;
    case "ad": {
      // The choices are word positions, so they only fit the text that was previewed.
      if (b.seen !== row.body) return fail("The comment was edited while you were looking. Reload and check it again.", 409);
      const hidden = Array.isArray(b.hidden) ? b.hidden.filter((n): n is number => Number.isInteger(n)) : undefined;
      await update({ state: "ad", ad_text: censor(row.body, row.name, hidden), held_reason: null, wants_credit: false, status: "open", reviewed_at });
      break;
    }
    case "hold":
      await update({ state: "held", held_reason: "author" });
      break;
    case "keep":
      await update({ state: "live", ad_text: null, held_reason: null, reviewed_at });
      // Replies that were due while it was on hold or an ad go out now.
      await q("update outbox set dropped = null, claimed_at = null, attempts = 0, send_after = greatest(send_after, now()) where comment_id = $1 and kind = 'reply' and dropped in ('held', 'removed')", [row.id]);
      after(() => drainOutbox().catch((e) => console.error("outbox:", e)));
      break;
    case "status":
      if (!STATUSES.some((s) => s.v === b.status)) return fail("Unknown status.");
      await update({ status: b.status as Row["status"] });
      break;
    default:
      return fail("Unknown action.");
  }
  return json({ ok: true });
}
