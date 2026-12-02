"use client";

import { useEffect } from "react";

/**
 * Progressive enhancement for the table of contents. The TOC is rendered on the
 * server (crawlable, works with JS off); on the client we read the per-chapter
 * scroll positions saved by the reader and annotate each row — a thin progress
 * underline for chapters in progress, a ✓ for finished ones. Pure DOM, no
 * re-render of the server markup.
 */
export function TocProgress() {
  useEffect(() => {
    let map: Record<string, number> = {};
    try {
      map = JSON.parse(localStorage.getItem("faraday:pos") || "{}");
    } catch {}
    document.querySelectorAll<HTMLAnchorElement>(".toc a[data-slug]").forEach((a) => {
      const r = Number(map[a.dataset.slug ?? ""]);
      if (!(r > 0.02)) return;
      if (r >= 0.985) {
        a.dataset.read = "done";
        a.style.setProperty("--read", "100%");
      } else {
        a.dataset.read = "reading";
        a.style.setProperty("--read", Math.round(r * 100) + "%");
      }
    });
  }, []);
  return null;
}
