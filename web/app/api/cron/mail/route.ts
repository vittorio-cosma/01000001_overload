import { drainOutbox } from "@/lib/comments/mail";
import { fail, json, same } from "@/lib/comments/server";

/** Sends the emails that have come due. Called on a timer, with CRON_SECRET. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !same(req.headers.get("authorization") ?? "", `Bearer ${secret}`)) return fail("No.", 401);
  return json(await drainOutbox());
}
