import type { Metadata } from "next";
import Link from "next/link";
import { story } from "@/story.config";

export const metadata: Metadata = {
  title: "Comments and privacy",
  description: "What happens to the comments you post, and to your details.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="page" id="main">
      <Link className="back" href="/">‹ Cover</Link>
      <h1>Comments and privacy</h1>

      <h2>Your comments and the book</h2>
      <p><b>Thank you for helping to make this book better.</b></p>
      <p>When you post, you allow the author, {story.author}, to show your comment on this site and to use it, and any idea or correction in it, in the book and anything based on it. This is free of charge, worldwide and permanent. It covers commercial editions, and the publishers, translators and others the author works with.</p>
      <p>If you ask to be credited and your suggestion is accepted, your name goes on the <Link href="/credits">Credits page</Link> and may appear in the book.</p>
      <p>You can ask for your comment to be deleted at any time. Ideas already used will stay in the book, and all rights in the book remain with the author.</p>

      <h2>What is kept</h2>
      <ul>
        <li><b>Your comment and the name you give.</b> Both are public, and a reply is also emailed to people in that conversation who asked to hear about replies. You can leave the name empty.</li>
        <li><b>Your email address, if you give one.</b> It is used only to tell you about replies. It is never shown, sold or used for a newsletter, and you get no replies until you press the button in the first email.</li>
        <li><b>A scrambled code made from your internet address.</b> It is used to stop floods of spam and repeat reports. The one for posting is deleted after about a day; the one for a report stays with the reported comment. The address itself is not stored.</li>
        <li><b>In your own browser:</b> your name, your reading settings, and private codes that let you edit or delete what you posted and show that your email address is confirmed.</li>
      </ul>
      <p>Spam may be shown as a blacked-out advert, without the sender’s name or contact details.</p>

      <h2>Who handles it</h2>
      <p>Neon stores the comments, Resend sends the emails, and Vercel runs the site, checks for bots and counts visits.</p>

      <h2>Stopping and deleting</h2>
      <p>Every email has a button to unsubscribe. To delete a comment, use Delete under it in the browser you posted from. If you can’t, or want your email address removed, write on the <Link href="/board">discussion board</Link> which comment is yours, without posting your address.</p>
      <p>Backup copies are kept for about eight weeks, so something you delete can stay in a private backup until then. A reply that has already been emailed can’t be taken back from someone’s inbox.</p>
    </main>
  );
}
