"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { bar, pieces } from "@/lib/comments/censor";
import { BOARD, STATUSES, isCredited, statusLabel, topicLabel, type ModeratedComment } from "@/lib/comments/shared";
import { call, says } from "./api";

export function SignIn() {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      className="cmt-form"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          await call("/api/moderate", "POST", { action: "sign-in", key });
          setKey("");
          router.refresh();
        } catch (err) {
          setError(says(err));
        }
      }}
    >
      <label className="cmt-field">
        <span>Author key</span>
        <input type="password" autoComplete="current-password" value={key} onChange={(e) => setKey(e.target.value)} required />
      </label>
      {error && <p className="cmt-error" role="alert">{error}</p>}
      <button className="cmt-primary">Sign in</button>
    </form>
  );
}

function AdPreview({ c, onUse, onCancel }: { c: ModeratedComment; onUse: (hidden: number[]) => void; onCancel: () => void }) {
  const parts = useMemo(() => pieces(c.body, c.name), [c.body, c.name]);
  const [hidden, setHidden] = useState(() => new Set(parts.flatMap((p, i) => (p.kind === "word" && p.hidden ? [i] : []))));
  const flip = (i: number) =>
    setHidden((h) => {
      const next = new Set(h);
      if (!next.delete(i)) next.add(i);
      return next;
    });
  return (
    <div className="mod-ad">
      <p className="cmt-small">This is what readers will see. Tap a word to hide or show it. The sender’s name is never shown, and links, emails and phone numbers stay hidden.</p>
      <p className="mod-words">
        {parts.map((p, i) =>
          p.kind === "space" ? p.text : p.kind === "contact" ? <span key={i}>{bar(p.text)}</span> : (
            <button key={i} type="button" aria-pressed={hidden.has(i)} aria-label={`${p.text}, ${hidden.has(i) ? "hidden" : "shown"}`} onClick={() => flip(i)}>
              {hidden.has(i) ? bar(p.text) : p.text}
            </button>
          ),
        )}
      </p>
      <p className="mod-acts">
        <button type="button" className="cmt-primary" onClick={() => onUse([...hidden])}>Turn into an ad</button>
        <button type="button" className="cmt-text" onClick={onCancel}>Cancel</button>
      </p>
    </div>
  );
}

export function ModerateList({ comments, titles, token, signedIn }: { comments: ModeratedComment[]; titles: Record<string, string>; token?: string; signedIn: boolean }) {
  return (
    <ul className="mod-list">
      {comments.map((c) => <Card key={c.id} c={c} title={c.page === BOARD ? "Discussion board" : (titles[c.page] ?? c.page)} token={token} signedIn={signedIn} />)}
    </ul>
  );
}

/** Who asked for credit, for what, and where it stands. */
export function CreditList({ comments, titles }: { comments: ModeratedComment[]; titles: Record<string, string> }) {
  const groups = [
    { title: "Waiting for your decision", items: comments.filter((c) => c.status === "open" || c.status === "considering") },
    { title: "On the Credits page", items: comments.filter(isCredited) },
    { title: "Not credited", items: comments.filter((c) => c.status !== "open" && c.status !== "considering" && !isCredited(c)) },
  ].filter((g) => g.items.length);
  if (!groups.length) return <p>Nobody has asked for credit yet.</p>;
  return groups.map((g) => (
    <section key={g.title}>
      <h3>{g.title}</h3>
      <ul className="mod-list">
        {g.items.map((c) => (
          <li key={c.id} className="mod-card">
            <p className="cmt-by">
              <b>{c.name}</b>
              <span>{c.page === BOARD ? "Discussion board" : (titles[c.page] ?? c.page)}</span>
              <span className="cmt-tag">{statusLabel(c.status)}</span>
              {c.state === "held" && <span className="cmt-tag">Hidden</span>}
            </p>
            <p className="cmt-body">{c.body.length > 140 ? `${c.body.slice(0, 140).trimEnd()}…` : c.body}</p>
            <Link className="cmt-text" href={`/moderate?id=${c.id}`}>Manage</Link>
          </li>
        ))}
      </ul>
    </section>
  ));
}

function Card({ c, title, token, signedIn }: { c: ModeratedComment; title: string; token?: string; signedIn: boolean }) {
  const router = useRouter();
  const [view, setView] = useState<"ad" | "delete" | "reply" | null>(null);
  const [reply, setReply] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [gone, setGone] = useState(false);

  const act = async (body: Record<string, unknown>, done: string) => {
    try {
      await call("/api/moderate", "POST", { id: c.id, t: token, ...body });
      setNote(done);
      setView(null);
      if (body.action === "delete") setGone(true);
      else router.refresh();
    } catch (e) {
      setNote(says(e));
    }
  };

  if (gone) return <li className="mod-card"><p role="status">Deleted.</p></li>;
  return (
    <li className="mod-card" data-state={c.state}>
      <p className="cmt-by">
        <b>{c.name ?? "Anonymous"}</b>
        <span>{title}</span>
        <span>{topicLabel(c.topic)}</span>
        <span>{new Date(c.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/London" })}</span>
        {c.state === "held" && <span className="cmt-tag">On hold: {c.heldReason === "links" ? "several links" : c.heldReason === "reports" ? `${c.reports} reports` : "by you"}</span>}
        {c.state === "ad" && <span className="cmt-tag">Ad</span>}
        {c.wantsCredit && <span className="cmt-tag">Wants credit</span>}
      </p>
      {c.quote && <blockquote className="cmt-quote">{c.quote}</blockquote>}
      <p className="cmt-body">{c.body}</p>
      {c.state === "ad" && c.adText && <p className="cmt-small">Readers see: {c.adText}</p>}

      {view === "ad" ? (
        <AdPreview c={c} onCancel={() => setView(null)} onUse={(hidden) => act({ action: "ad", hidden, seen: c.body }, "It’s an ad now. Any reply email that hadn’t gone out is cancelled.")} />
      ) : view === "delete" ? (
        <p className="mod-acts">
          <span>Delete this for good?{isCredited(c) && ` The credit it gives ${c.name} goes too.`}</span>
          <button type="button" className="cmt-text" onClick={() => act({ action: "delete" }, "")}>Delete</button>
          <button type="button" className="cmt-text" onClick={() => setView(null)}>Cancel</button>
        </p>
      ) : view === "reply" ? (
        <form
          className="cmt-edit"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await call("/api/comments", "POST", { page: c.page, body: reply, parentId: c.id });
              setReply("");
              setView(null);
              setNote("Reply posted.");
            } catch (err) {
              setNote(says(err));
            }
          }}
        >
          <textarea aria-label="Your reply" rows={4} value={reply} onChange={(e) => setReply(e.target.value)} required autoFocus />
          <button className="cmt-text">Post reply</button>
          <button type="button" className="cmt-text" onClick={() => setView(null)}>Cancel</button>
        </form>
      ) : (
        <>
          <p className="mod-acts">
            {c.state !== "live" && <button type="button" className="cmt-text" onClick={() => act({ action: "keep" }, "It’s live.")}>{c.state === "ad" ? "Not spam, restore it" : "Keep it"}</button>}
            {c.state === "live" && signedIn && <button type="button" className="cmt-text" onClick={() => setView("reply")}>Reply</button>}
            {!c.isAuthor && c.state !== "ad" && <button type="button" className="cmt-text" onClick={() => setView("ad")}>Turn into an ad</button>}
            {c.state === "live" && <button type="button" className="cmt-text" onClick={() => act({ action: "hold" }, "Hidden until you decide.")}>Hide for now</button>}
            <button type="button" className="cmt-text" onClick={() => setView("delete")}>Delete</button>
          </p>
          {c.state === "live" && !c.isAuthor && (
            <div className="board-topics" role="group" aria-label="What you did with it">
              {STATUSES.map((s) => (
                <button key={s.v} type="button" aria-pressed={c.status === s.v} onClick={() => act({ action: "status", status: s.v }, `Marked “${s.label}”.`)}>{s.label}</button>
              ))}
            </div>
          )}
        </>
      )}
      {note && <p className="cmt-small" role="status">{note}</p>}
    </li>
  );
}
