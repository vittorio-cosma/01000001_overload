import { redirect } from "next/navigation";
import { after } from "next/server";
import { drainOutbox } from "@/lib/comments/mail";
import { db, fail, isId, json, offline } from "@/lib/comments/server";

/** Where a mail app's own unsubscribe link lands if it is opened as a page. */
export function GET(req: Request) {
  redirect(`/unsubscribe${new URL(req.url).search}`);
}

export async function POST(req: Request) {
  const q = db();
  if (!q) return offline();
  const isJson = req.headers.get("content-type")?.includes("application/json");
  // A mail app's one-click unsubscribe posts a form to the address with ?t=.
  const b = isJson
    ? ((await req.json().catch(() => ({}))) as Record<string, unknown>)
    : { action: "stop-all", t: new URL(req.url).searchParams.get("t") };
  if (!isId(b.t)) return fail("This link isn't complete.");
  const gone = () => fail("This link isn't valid any more.", 404);

  if (b.action === "confirm") {
    const [r] = await q<{ subscriber_id: string }>("update readers set confirmed_at = now(), asked_at = null where token = $1 returning subscriber_id", [b.t]);
    if (!r) return gone();
    await q("update subscribers set unsubscribed_at = null where id = $1", [r.subscriber_id]);
    // Replies that came in before this go out now.
    after(() => drainOutbox().catch((e) => console.error("outbox:", e)));
    return json({ ok: true });
  }

  const [found] = await q<{ id: string }>("select id from subscribers where token = $1", [b.t]);
  if (!found) return gone();
  const thread = b.action === "stop-thread" && isId(b.c) ? b.c : null;
  if (b.action !== "stop-all" && !thread) return fail("Unknown action.");
  // Leaving also cancels what is waiting, so joining again later never brings it back.
  await q(
    `update outbox set dropped = 'left the conversation'
     where subscriber_id = $1 and kind = 'reply' and sent_at is null and (dropped is null or dropped in ('held', 'removed'))
       and ($2::uuid is null or comment_id in (select id from comments where id = $2 or parent_id = $2))`,
    [found.id, thread],
  );
  await q(
    `update comments set notify = false
     where reader_id in (select id from readers where subscriber_id = $1) and ($2::uuid is null or id = $2 or parent_id = $2)`,
    [found.id, thread],
  );
  if (!thread) await q("update subscribers set unsubscribed_at = now() where id = $1", [found.id]);
  return json({ ok: true });
}
