"use client";
import { Analytics } from "@vercel/analytics/next";

/** Counts visits, without the private codes that links in our emails carry. */
export function Visits() {
  return (
    <Analytics
      beforeSend={(e) => {
        const url = new URL(e.url);
        for (const k of ["t", "c", "id"]) url.searchParams.delete(k);
        return { ...e, url: url.href };
      }}
    />
  );
}
