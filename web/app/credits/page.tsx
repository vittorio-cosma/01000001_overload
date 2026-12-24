import type { Metadata } from "next";
import Link from "next/link";
import { creditedNames, db } from "@/lib/comments/server";

export const metadata: Metadata = {
  title: "Credits",
  description: "The readers whose suggestions made the book better.",
  alternates: { canonical: "/credits" },
};

export const revalidate = 300;

async function names(): Promise<string[]> {
  const d = db();
  if (!d) return [];
  try {
    return await creditedNames(d);
  } catch (e) {
    // The book must build without the database. Later on, failing here keeps
    // the last good page instead of replacing it with an empty one.
    if (process.env.NEXT_PHASE === "phase-production-build") return [];
    throw e;
  }
}

export default async function CreditsPage() {
  const list = await names();
  return (
    <main className="page" id="main">
      <Link className="back" href="/">‹ Cover</Link>
      <h1>Credits</h1>
      {list.length ? (
        <>
          <p>These readers suggested something that is in the book, or on its way into it. Thank you.</p>
          <ul className="credit-names">{list.map((n) => <li key={n}>{n}</li>)}</ul>
        </>
      ) : (
        <p>No names here yet. Suggest something that ends up in the book, tick “Credit me if you use my suggestion”, and yours will be the first.</p>
      )}
      <p><Link href="/board">Go to the discussion</Link></p>
    </main>
  );
}
