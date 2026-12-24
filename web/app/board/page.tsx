import type { Metadata } from "next";
import Link from "next/link";
import { Board } from "@/components/comments/board";

export const metadata: Metadata = {
  title: "Discussion",
  description: "Talk about the book: the science, the plot, the prose and the world.",
  alternates: { canonical: "/board" },
};

export default function BoardPage() {
  return (
    <main className="page" id="main">
      <Link className="back" href="/">‹ Cover</Link>
      <h1>Discussion</h1>
      <p>For anything about the book as a whole. To comment on a chapter or a single passage, open the comments in that chapter.</p>
      <Board />
    </main>
  );
}
