"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Shows a "Continue reading" link on the cover if the reader has a saved spot. */
export function ContinueReading() {
  const [last, setLast] = useState<{ slug: string; label: string } | null>(null);

  useEffect(() => {
    try {
      const l = JSON.parse(localStorage.getItem("faraday:last") || "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (l && typeof l.slug === "string") setLast(l);
    } catch {}
  }, []);

  if (!last) return null;
  return (
    <Link className="continue" href={`/read/${last.slug}`}>
      Continue reading · <b>{last.label}</b>&nbsp;›
    </Link>
  );
}
