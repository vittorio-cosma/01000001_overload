import { db, json } from "@/lib/comments/server";

/** Scraps of caught spam, already censored, for the Immersive ticker. */
export async function GET() {
  const q = db();
  if (!q) return json({ scraps: [] });
  const rows = await q<{ ad_text: string }>(
    "select ad_text from comments where state = 'ad' and ad_text is not null order by created_at desc limit 6",
  );
  const scraps = rows.map((r) => r.ad_text.replace(/\s+/g, " ").slice(0, 48).trim());
  return json({ scraps }, 200, { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" });
}
