"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { call } from "./api";
import { toggleComments, useCommentsOpen } from "./view";

/** Closes each chapter with an invitation to comment. Not shown in Faraday. */
export function ChapterEnd({ slug }: { slug: string }) {
  const open = useCommentsOpen();
  const box = useRef<HTMLElement>(null);
  const [names, setNames] = useState<string[]>([]);

  // Only ask for the names once the reader is nearly here.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      call<{ names: string[] }>(`/api/credits?page=${encodeURIComponent(slug)}`).then((r) => setNames(r.names)).catch(() => {});
    }, { rootMargin: "800px" });
    io.observe(el);
    return () => io.disconnect();
  }, [slug]);

  return (
    <section className="chapter-end" ref={box} aria-label="Comment on this chapter">
      <p>Found a hole in the physics? Or in the plot?</p>
      <button type="button" className="cmt-primary" aria-pressed={open} onClick={(e) => toggleComments(e.currentTarget)}>Point it out</button>
      {/* always takes its line, so the names arriving never moves the page */}
      <p className="by">
        {names.length > 0 && <Link href="/credits">With help from {names.slice(0, 5).join(", ")}{names.length > 5 ? ` and ${names.length - 5} more` : ""}</Link>}
      </p>
    </section>
  );
}
