import { redirect } from "next/navigation";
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
  const [found] = await q<{ id: string }>("select id from subscribers where token = $1", [b.t]);
  if (!found) return fail("This link isn't valid any more.", 404);

  if (b.action === "confirm") {
    await q("update subscribers set confirmed_at = now(), unsubscribed_at = null where id = $1", [found.id]);
  } else if (b.action === "stop-all") {
    await q("update subscribers set unsubscribed_at = now() where id = $1", [found.id]);
  } else if (b.action === "stop-thread" && isId(b.c)) {
    await q("update comments set notify = false where subscriber_id = $1 and (id = $2 or parent_id = $2)", [found.id, b.c]);
  } else return fail("Unknown action.");
  return json({ ok: true });
}
