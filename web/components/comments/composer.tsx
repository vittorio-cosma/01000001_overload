"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { BOARD, CHAPTER_TOPICS, LIMITS, TOPICS, type PublicComment, type Topic } from "@/lib/comments/shared";
import { call, keepToken, readerSecret, says } from "./api";

const NAME = "overload:name";
const savedName = () => {
  try {
    return localStorage.getItem(NAME) ?? "";
  } catch {
    return "";
  }
};

// What was being written, by what it was about. Leaving the form keeps it until
// the page is reloaded, so closing by mistake loses nothing.
type Draft = { body: string; topic: Topic; spoiler: boolean };
const drafts = new Map<string, Draft>();

export function Composer({
  page,
  author,
  replyTo,
  anchor,
  quote,
  onPosted,
  onCancel,
  onBusy,
}: {
  page: string;
  author: boolean;
  replyTo: PublicComment | null;
  anchor?: string | null;
  quote?: string | null;
  onPosted: (id: string, note: string) => void;
  onCancel: () => void;
  /** While a comment is being sent the form stays open, so it can't be sent twice or fail unseen. */
  onBusy?: (busy: boolean) => void;
}) {
  const about = `${page} ${replyTo?.id ?? anchor ?? ""}`;
  const [draft, setDraft] = useState<Draft>(() => drafts.get(about) ?? { body: "", topic: "other", spoiler: false });
  const { body, topic, spoiler } = draft;
  const [name, setName] = useState(savedName);
  const [email, setEmail] = useState("");
  const [credit, setCredit] = useState(false);
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const write = (change: Partial<Draft>) => {
    if (busy) return;
    const next = { ...draft, ...change };
    setDraft(next);
    drafts.set(about, next);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    onBusy?.(true);
    setError(null);
    try {
      const r = await call<{ id?: string; token?: string; held: boolean; replies?: boolean; asked?: boolean }>("/api/comments", "POST", {
        page, body, topic, name, email, credit: credit && !!name.trim(), spoiler, website,
        reader: readerSecret(!!email.trim()),
        parentId: replyTo?.id, anchor: replyTo ? undefined : anchor, quote: replyTo ? undefined : quote,
      });
      drafts.delete(about);
      if (r.id && r.token) keepToken(r.id, r.token);
      try {
        if (name.trim()) localStorage.setItem(NAME, name.trim());
        else localStorage.removeItem(NAME);
      } catch {}
      onPosted(
        r.id ?? "",
        r.held
          ? "Thanks. Comments with several links wait for the author to look at them first."
          : email
            ? r.replies
              ? "Posted. You’ll get an email when someone replies."
              : r.asked
                ? "Posted. To get replies, press the button in the email we’ve sent you. You only do this once in each browser."
                : "Posted. We couldn’t send a confirmation email to that address, so replies won’t reach you by email this time."
            : "Posted. Thank you.",
      );
    } catch (err) {
      setError(says(err));
      setBusy(false);
      onBusy?.(false);
    }
  };

  return (
    <form className="cmt-form" onSubmit={submit}>
      {/* Beside a chapter, the panel's own header says this. */}
      {page === BOARD && <h3>{replyTo ? `Reply to ${replyTo.name ?? "Anonymous"}` : "New post"}</h3>}
      {!replyTo && quote && <blockquote className="cmt-quote">{quote}</blockquote>}
      <label className="cmt-field">
        <span>Your comment</span>
        <textarea value={body} onChange={(e) => write({ body: e.target.value })} maxLength={LIMITS.body} rows={5} required autoFocus />
      </label>
      {!replyTo && (
        <fieldset className="cmt-topics">
          <legend>It’s about</legend>
          {(page === BOARD ? TOPICS : CHAPTER_TOPICS).map((t) => (
            <label key={t.v}>
              <input type="radio" name="topic" checked={topic === t.v} onChange={() => write({ topic: t.v })} />
              <span>{t.label}</span>
            </label>
          ))}
        </fieldset>
      )}
      {author ? (
        <p className="cmt-small">Posting as the author.</p>
      ) : (
        <>
          <label className="cmt-field">
            <span>Name, if you like</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={LIMITS.name} autoComplete="nickname" placeholder="Anonymous" />
          </label>
          <label className="cmt-field">
            <span>Email, only to tell you about replies. Never shown.</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={LIMITS.email} autoComplete="email" />
          </label>
          <label className="cmt-tick" data-off={!name.trim() || undefined}>
            <input type="checkbox" checked={credit && !!name.trim()} disabled={!name.trim()} onChange={(e) => setCredit(e.target.checked)} />
            <span>Credit me if you use my suggestion{name.trim() ? "" : " (needs a name)"}</span>
          </label>
          <label className="cmt-trap" aria-hidden="true">
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </>
      )}
      {page === BOARD && (
        <label className="cmt-tick">
          <input type="checkbox" checked={spoiler} onChange={(e) => write({ spoiler: e.target.checked })} />
          <span>This gives away something in the story</span>
        </label>
      )}
      {error && <p className="cmt-error" role="alert">{error}</p>}
      <div className="cmt-send">
        <div className="cmt-send-row">
          <button className="cmt-primary" disabled={busy || !body.trim()}>{busy ? "Posting…" : "Post"}</button>
          <button type="button" className="cmt-cancel" disabled={busy} onClick={onCancel}>Cancel</button>
        </div>
        {!author && (
          <p className="cmt-small">
            By posting, you’re happy for the author to use your ideas in the book, free of charge, including in commercial editions.{" "}
            <Link href="/privacy" target="_blank">More</Link>
          </p>
        )}
      </div>
    </form>
  );
}
