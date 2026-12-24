"use client";
import { useState } from "react";
import Link from "next/link";
import { STATUSES, topicLabel, type PublicComment } from "@/lib/comments/shared";
import { story } from "@/story.config";
import { call, says, tokenFor } from "./api";

const when = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
/** The losing bid on a blocked ad: small, and always the same for the same ad. */
const bid = (id: string) => `0.000${(parseInt(id.slice(0, 6), 16) % 9) + 1}`;

export type Actions = {
  author: boolean;
  onReply: (c: PublicComment) => void;
  onChanged: (note?: string) => void;
  onPassage?: (anchor: string) => void;
  /** false when the paragraph a comment points at is no longer in the text */
  passageExists?: (anchor: string) => boolean;
  /** the quote already shown above the list, so comments don't repeat it */
  quoteAbove?: string;
};

function Ad({ c }: { c: PublicComment }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="cmt-ad">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        AD BLOCKED · bid {bid(c.id)} for your attention · lost
      </button>
      {open && <p>{c.body}</p>}
    </div>
  );
}

function Item({ c, a, reply }: { c: PublicComment; a: Actions; reply?: boolean }) {
  const [token] = useState(() => tokenFor(c.id));
  const [shown, setShown] = useState(!c.spoiler);
  const [editing, setEditing] = useState<string | null>(null);
  const [asking, setAsking] = useState<"delete" | "report" | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [editable] = useState(() => !!token && Date.now() - Date.parse(c.createdAt) < story.comments.editWindowMinutes * 6e4);

  const run = async (fn: () => Promise<unknown>, done?: string) => {
    setAsking(null);
    try {
      await fn();
      return done;
    } catch (e) {
      setNote(says(e));
      return null;
    }
  };

  if (c.kind === "ad") return <li id={`c-${c.id}`} data-reply={reply || undefined}><Ad c={c} /></li>;
  if (c.kind === "gone") return <li id={`c-${c.id}`} className="cmt-gone">This comment was removed.</li>;

  return (
    <li id={`c-${c.id}`} className="cmt-item" data-reply={reply || undefined}>
      <p className="cmt-by">
        <b>{c.name ?? "Anonymous"}</b>
        {c.isAuthor && <span className="cmt-tag">Author</span>}
        <span>{when(c.createdAt)}{c.edited ? ", edited" : ""}</span>
        {!reply && c.topic !== "other" && <span>{topicLabel(c.topic)}</span>}
        {c.status !== "open" && <span className="cmt-tag">{STATUSES.find((s) => s.v === c.status)?.label}</span>}
      </p>
      {!reply && c.quote && c.quote !== a.quoteAbove && (
        a.onPassage && c.anchor && a.passageExists?.(c.anchor) ? (
          <button type="button" className="cmt-quote" onClick={() => a.onPassage!(c.anchor!)}>{c.quote}</button>
        ) : (
          <blockquote className="cmt-quote">{c.quote}<small>This passage has changed since.</small></blockquote>
        )
      )}
      {editing !== null ? (
        <form
          className="cmt-edit"
          onSubmit={async (e) => {
            e.preventDefault();
            let held = false;
            const r = await run(async () => {
              held = (await call<{ held: boolean }>(`/api/comments/${c.id}`, "PATCH", { token, body: editing })).held;
            }, "Saved.");
            if (r) {
              setEditing(null);
              a.onChanged(held ? "Saved. Comments with several links wait for the author to look at them first." : r);
            }
          }}
        >
          <textarea aria-label="Edit your comment" value={editing} onChange={(e) => setEditing(e.target.value)} rows={5} required />
          <button className="cmt-text">Save</button>
          <button type="button" className="cmt-text" onClick={() => setEditing(null)}>Cancel</button>
        </form>
      ) : shown ? (
        <p className="cmt-body">{c.body}</p>
      ) : (
        <button type="button" className="cmt-cover" onClick={() => setShown(true)}>Gives away something in the story. Show it</button>
      )}
      {note ? (
        <p className="cmt-small" role="status">{note}</p>
      ) : asking ? (
        <p className="cmt-acts">
          <span>{asking === "delete" ? "Delete this for good?" : "Report as spam or abuse?"}</span>
          <button
            type="button"
            className="cmt-text"
            onClick={async () => {
              if (asking === "delete") {
                const r = await run(() => call(`/api/comments/${c.id}`, "DELETE", { token }), "Deleted.");
                if (r) a.onChanged(r);
              } else {
                const r = await run(() => call(`/api/comments/${c.id}`, "POST", {}), "Reported. Thank you.");
                if (r) setNote(r);
              }
            }}
          >
            {asking === "delete" ? "Delete" : "Report"}
          </button>
          <button type="button" className="cmt-text" onClick={() => setAsking(null)}>Cancel</button>
        </p>
      ) : (
        <p className="cmt-acts">
          <button type="button" className="cmt-text" onClick={() => a.onReply(c)}>Reply</button>
          {editable && <button type="button" className="cmt-text" onClick={() => setEditing(c.body)}>Edit</button>}
          {token && <button type="button" className="cmt-text" onClick={() => setAsking("delete")}>Delete</button>}
          {!token && !c.isAuthor && !a.author && <button type="button" className="cmt-text" onClick={() => setAsking("report")}>Report</button>}
          {a.author && <Link className="cmt-text" href={`/moderate?id=${c.id}`}>Manage</Link>}
        </p>
      )}
    </li>
  );
}

/** Conversations, newest first; replies inside them, oldest first. */
export function Threads({ comments, show, actions }: { comments: PublicComment[]; show?: (c: PublicComment) => boolean; actions: Actions }) {
  const roots = comments.filter((c) => !c.parentId && (!show || show(c))).reverse();
  return (
    <ol className="cmt-list">
      {roots.map((c) => {
        const replies = comments.filter((r) => r.parentId === c.id);
        return (
          <li key={c.id}>
            <ol>
              {/* edited text and status arrive as new props; the key resets what the item remembers */}
              <Item key={c.kind} c={c} a={actions} />
              {replies.map((r) => <Item key={r.id + r.kind} c={r} a={actions} reply />)}
            </ol>
          </li>
        );
      })}
    </ol>
  );
}
