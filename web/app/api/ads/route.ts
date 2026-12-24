import { db, json, must } from "@/lib/comments/server";

/** Scraps of caught spam, already censored, for the Immersive ticker. */
export async function GET() {
  const d = db();
  if (!d) return json({ scraps: [] });
  const rows = must(
    await d.from("comments").select("ad_text").eq("state", "ad").not("ad_text", "is", null).order("created_at", { ascending: false }).limit(6),
  ) as { ad_text: string }[];
  const scraps = rows.map((r) => r.ad_text.replace(/\s+/g, " ").slice(0, 48).trim());
  return json({ scraps }, 200, { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" });
}
