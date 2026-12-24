import type { Metadata } from "next";
import Link from "next/link";
import { ModerateList, SignIn } from "@/components/comments/moderate";
import { getChapters } from "@/lib/chapters";
import { commentPath } from "@/lib/comments/mail";
import { db, getRow, isAuthor, isId, moderationToken, must, same, toModerated, type Row } from "@/lib/comments/server";

export const metadata: Metadata = { title: "Moderate", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function ModeratePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id, t } = await searchParams;
  const d = db();
  const signedIn = await isAuthor();
  const byLink = !!d && isId(id) && typeof t === "string" && same(t, moderationToken(id));
  const titles = Object.fromEntries(getChapters().map((c) => [c.slug, c.title]));

  let content;
  if (!d) content = <p>Comments aren’t set up here yet.</p>;
  else if (!signedIn && !byLink) content = <SignIn />;
  else if (isId(id)) {
    const row = await getRow(d, id);
    content = !row || row.state === "deleted" ? <p>That comment has gone.</p> : (
      <>
        <ModerateList comments={[toModerated(row)]} titles={titles} token={byLink ? (t as string) : undefined} signedIn={signedIn} />
        <p>
          {row.state === "live" && <Link href={commentPath(row)}>See it on the page</Link>}{" "}
          {signedIn && <Link href="/moderate">All comments</Link>}
        </p>
        {!signedIn && (
          <>
            <h2>Reply as yourself</h2>
            <p>Sign in on this device to reply with your Author badge. You only need to do it once every three months.</p>
            <SignIn />
          </>
        )}
      </>
    );
  } else {
    const rows = must(await d.from("comments").select("*").neq("state", "deleted").order("created_at", { ascending: false }).limit(200)) as Row[];
    const all = rows.map(toModerated);
    const held = all.filter((c) => c.state === "held");
    const rest = all.filter((c) => c.state !== "held");
    content = (
      <>
        <h2>Waiting for you</h2>
        {held.length ? <ModerateList comments={held} titles={titles} signedIn={signedIn} /> : <p>Nothing.</p>}
        <h2>Everything else</h2>
        {rest.length ? <ModerateList comments={rest} titles={titles} signedIn={signedIn} /> : <p>No comments yet.</p>}
      </>
    );
  }
  return (
    <main className="page" id="main">
      <Link className="back" href="/">‹ Cover</Link>
      <h1>Moderate</h1>
      {content}
    </main>
  );
}
