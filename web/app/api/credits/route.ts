import { creditedNames, db, fail, isPage, json } from "@/lib/comments/server";

export async function GET(req: Request) {
  const d = db();
  if (!d) return json({ names: [] });
  const page = new URL(req.url).searchParams.get("page");
  if (!isPage(page)) return fail("No such page.", 404);
  return json({ names: await creditedNames(d, page) }, 200, { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" });
}
