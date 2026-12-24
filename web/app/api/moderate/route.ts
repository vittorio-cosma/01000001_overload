import { cookies } from "next/headers";
import { censor } from "@/lib/comments/censor";
import { db, erase, fail, getRow, isAuthor, isId, json, moderationToken, must, offline, same, senderOf, signIn, tooMany } from "@/lib/comments/server";
import { STATUSES } from "@/lib/comments/shared";

/** The author's actions. Allowed by the author's session, or by the link in the email about that comment. */
export async function POST(req: Request) {
  const d = db();
  if (!d) return offline();
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  if (b.action === "sign-in") {
    if (await tooMany(d, `key:${senderOf(req)}`, 5, 20)) return fail("Too many tries. Wait ten minutes.", 429);
    return typeof b.key === "string" && (await signIn(b.key)) ? json({ ok: true }) : fail("That's not the key.", 403);
  }
  if (b.action === "sign-out") {
    (await cookies()).delete("overload_author");
    return json({ ok: true });
  }

  if (!isId(b.id)) return fail("No such comment.", 404);
  const byLink = typeof b.t === "string" && same(b.t, moderationToken(b.id));
  if (!byLink && !(await isAuthor())) return fail("Sign in first.", 403);
  const row = await getRow(d, b.id);
  if (!row || row.state === "deleted") return fail("That comment has gone.", 404);
  const update = async (patch: Record<string, unknown>) => {
    must(await d.from("comments").update(patch).eq("id", row.id));
  };
  const reviewed_at = new Date().toISOString();

  switch (b.action) {
    case "delete":
      await erase(d, row.id);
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
      // Replies that were due while it was on hold go out now.
      must(await d.from("outbox").update({ dropped: null, claimed_at: null, attempts: 0 }).eq("comment_id", row.id).eq("kind", "reply").eq("dropped", "held"));
      break;
    case "status":
      if (!STATUSES.some((s) => s.v === b.status)) return fail("Unknown status.");
      await update({ status: b.status });
      break;
    default:
      return fail("Unknown action.");
  }
  return json({ ok: true });
}
