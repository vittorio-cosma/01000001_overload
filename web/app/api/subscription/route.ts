import { redirect } from "next/navigation";
import { db, fail, isId, json, must, offline } from "@/lib/comments/server";

/** Where a mail app's own unsubscribe link lands if it is opened as a page. */
export function GET(req: Request) {
  redirect(`/unsubscribe${new URL(req.url).search}`);
}

export async function POST(req: Request) {
  const d = db();
  if (!d) return offline();
  const isJson = req.headers.get("content-type")?.includes("application/json");
  // A mail app's one-click unsubscribe posts a form to the address with ?t=.
  const b = isJson
    ? ((await req.json().catch(() => ({}))) as Record<string, unknown>)
    : { action: "stop-all", t: new URL(req.url).searchParams.get("t") };
  if (!isId(b.t)) return fail("This link isn't complete.");
  const now = new Date().toISOString();
  const found = must(await d.from("subscribers").select("id").eq("token", b.t).maybeSingle()) as { id: string } | null;
  if (!found) return fail("This link isn't valid any more.", 404);

  if (b.action === "confirm") {
    must(await d.from("subscribers").update({ confirmed_at: now, unsubscribed_at: null }).eq("id", found.id));
  } else if (b.action === "stop-all") {
    must(await d.from("subscribers").update({ unsubscribed_at: now }).eq("id", found.id));
  } else if (b.action === "stop-thread" && isId(b.c)) {
    must(await d.from("comments").update({ notify: false }).eq("subscriber_id", found.id).or(`id.eq.${b.c},parent_id.eq.${b.c}`));
  } else return fail("Unknown action.");
  return json({ ok: true });
}
