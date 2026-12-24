import type { Metadata } from "next";
import { SubscriptionButton } from "@/components/comments/subscription";

export const metadata: Metadata = { title: "Replies by email", robots: { index: false }, referrer: "no-referrer" };

export default async function ConfirmPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await searchParams;
  return (
    <main className="page" id="main">
      <h1>Replies by email</h1>
      <p>Press the button and you’ll get an email when someone replies to you.</p>
      <SubscriptionButton label="Email me replies" done="That’s set. You’ll hear when someone replies." body={{ action: "confirm", t }} />
    </main>
  );
}
