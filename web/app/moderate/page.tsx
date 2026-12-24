import type { Metadata } from "next";
import Link from "next/link";
import { CreditList, ModerateList, SignIn } from "@/components/comments/moderate";
import { getChapters } from "@/lib/chapters";
import { commentPath } from "@/lib/comments/mail";
import { creditRequests, db, getRow, isAuthor, isId, moderationToken, same, toModerated, type Row } from "@/lib/comments/server";

export const metadata: Metadata = { title: "Moderate", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function ModeratePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id, t } = await searchParams;
  const q = db();
  const signedIn = await isAuthor();
  const byLink = !!q && isId(id) && typeof t === "string" && same(t, moderationToken(id));
  const titles = Object.fromEntries(getChapters().map((c) => [c.slug, c.title]));

  let content;
  if (!q) content = <p>Comments aren’t set up here yet.</p>;
  else if (!signedIn && !byLink) content = <SignIn />;
  else if (isId(id)) {
    const row = await getRow(q, id);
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
    const rows = await q<Row>("select * from comments where state <> 'deleted' order by created_at desc limit 200");
    const credits = await creditRequests(q);
    const all = rows.map(toModerated);
    const held = all.filter((c) => c.state === "held");
    const rest = all.filter((c) => c.state !== "held");
    content = (
      <>
        <h2>Waiting for you</h2>
        {held.length ? <ModerateList comments={held} titles={titles} signedIn={signedIn} /> : <p>Nothing.</p>}
        <h2>Credits</h2>
        <CreditList comments={credits} titles={titles} />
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
