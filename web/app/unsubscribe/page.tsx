import type { Metadata } from "next";
import { SubscriptionButton } from "@/components/comments/subscription";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false }, referrer: "no-referrer" };

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t, c } = await searchParams;
  return (
    <main className="page" id="main">
      <h1>Unsubscribe</h1>
      {c && <SubscriptionButton label="Stop emails about this conversation" done="Done. No more emails about this conversation." body={{ action: "stop-thread", t, c }} />}
      <SubscriptionButton label="Stop all emails from this site" done="Done. You won’t get any more emails from this site." body={{ action: "stop-all", t }} />
    </main>
  );
}
