"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { LIMITS, type PublicComment } from "@/lib/comments/shared";
import { useComments } from "./api";
import { Composer } from "./composer";
import { Threads } from "./threads";
import { closeComments, openComments, useCommentsOpen } from "./view";

type Passage = { anchor: string; quote: string };
const passages = () => [...document.querySelectorAll<HTMLElement>("#main .prose [data-p]")];
const find = (anchor: string) => passages().find((p) => p.dataset.p === anchor);

function wordsOf(p: HTMLElement): string {
  const copy = p.cloneNode(true) as HTMLElement;
  copy.querySelectorAll(".chip").forEach((c) => c.remove()); // the Immersive labels aren't the author's words
  const text = (copy.textContent ?? "").replace(/\s+/g, " ").trim();
  if (text.length <= 160) return text;
  return text.slice(0, 160).replace(/\s+\S*$/, "") + "…";
}

/**
 * Comments beside the text (over it on small screens). The panel is fixed and
 * scrolls inside itself, so nothing in it can move the page.
 */
export function CommentView({ slug }: { slug: string }) {
  const open = useCommentsOpen();
  const { comments, author, error, reload } = useComments(slug, open);
  const [passage, setPassage] = useState<Passage | null>(null);
  const [writing, setWriting] = useState(false);
  const [posting, setPosting] = useState(false);
  const [replyTo, setReplyTo] = useState<PublicComment | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const panel = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const arrived = useRef<string | null>(null); // the target already scrolled to

  // Leaving the chapter puts the reader's own mode back before the next one paints.
  useLayoutEffect(() => () => closeComments({ hold: false }), []);

  // Links in emails: /read/…#c-<id>
  useEffect(() => {
    const read = () => {
      const m = /^#c-([0-9a-f-]{36})$/i.exec(location.hash);
      if (!m) return;
      setTarget(m[1]);
      setPassage(null);
      setWriting(false);
      openComments();
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  useEffect(() => {
    if (!open) return;
    const from = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    return () => from?.focus?.({ preventScroll: true });
  }, [open]);

  const show = useCallback((id: string) => {
    const el = document.getElementById(`c-${id}`);
    const box = body.current;
    if (!el || !box) return false;
    box.scrollTop += el.getBoundingClientRect().top - box.getBoundingClientRect().top - 12;
    el.dataset.new = "";
    return true;
  }, []);
  useEffect(() => {
    if (!open || !target || !comments || writing || arrived.current === target) return;
    if (!show(target)) return;
    arrived.current = target;
    const c = comments.find((x) => x.id === target);
    const root = c?.parentId ? comments.find((x) => x.id === c.parentId) : c;
    if (root?.anchor && location.hash === `#c-${target}`) find(root.anchor)?.scrollIntoView({ block: "center", behavior: "instant" });
  }, [open, target, comments, writing, show]);

  // Paragraphs become pickable, with a count where people have commented.
  useEffect(() => {
    if (!open) return;
    const counts = new Map<string, number>();
    const roots = new Map((comments ?? []).map((c) => [c.id, c]));
    for (const c of comments ?? []) {
      const anchor = (c.parentId ? roots.get(c.parentId) : c)?.anchor;
      if (anchor && c.kind === "comment") counts.set(anchor, (counts.get(anchor) ?? 0) + 1);
    }
    const ps = passages();
    for (const p of ps) {
      const n = counts.get(p.dataset.p!);
      p.tabIndex = 0;
      if (n) p.dataset.count = String(n);
      if (passage?.anchor === p.dataset.p) p.dataset.picked = "";
    }
    return () => ps.forEach((p) => {
      p.removeAttribute("tabindex");
      delete p.dataset.count;
      delete p.dataset.picked;
    });
  }, [open, comments, passage]);

  useEffect(() => {
    if (!open) return;
    const pick = (p: HTMLElement) => {
      if (writing) return; // what is being written stays about what it was about
      const chosen = String(window.getSelection() ?? "").replace(/\s+/g, " ").trim();
      const inside = chosen && window.getSelection()!.anchorNode && p.contains(window.getSelection()!.anchorNode) && p.contains(window.getSelection()!.focusNode);
      setPassage({ anchor: p.dataset.p!, quote: inside ? chosen.slice(0, LIMITS.quote) : wordsOf(p) });
      setReplyTo(null);
      setNote(null);
      if (body.current) body.current.scrollTop = 0;
    };
    const click = (e: MouseEvent) => {
      const p = (e.target as HTMLElement).closest<HTMLElement>("#main .prose [data-p]");
      if (p && !(e.target as HTMLElement).closest("a,button")) pick(p);
    };
    const key = (e: KeyboardEvent) => {
      const p = e.target as HTMLElement;
      if (e.key === "Enter" && p.matches?.("#main .prose [data-p]")) pick(p);
    };
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
    };
  }, [open, writing]);

  const here = useMemo(() => (comments ?? []).filter((c) => !c.parentId && (!passage || c.anchor === passage.anchor)), [comments, passage]);

  // Hidden rather than removed, so closing it never loses something half written.
  return (
    <aside className="cmt" hidden={!open} ref={panel} tabIndex={-1} aria-label="Comments">
      <div className="cmt-head">
        <h2>
          {writing
            ? replyTo ? `Reply to ${replyTo.name ?? "Anonymous"}` : passage ? "Comment on this passage" : "Comment on the chapter"
            : passage ? "This passage" : "Whole chapter"}
        </h2>
        {passage && !writing && <button type="button" className="cmt-text" onClick={() => { setPassage(null); setNote(null); }}>Show whole chapter</button>}
        {/* One step at a time: out of the form first, then out of the comments. */}
        <button
          type="button"
          className="cmt-close"
          disabled={posting}
          aria-label={writing ? "Back to the comments" : "Close comments"}
          onClick={() => (writing ? setWriting(false) : closeComments())}
        >×</button>
      </div>
      {/* The form replaces the list rather than pushing it, and the list stays
          mounted so its scroll position and any open edit survive. */}
      {writing && (
        <div className="cmt-scroll">
          <Composer
            page={slug}
            author={author}
            replyTo={replyTo}
            anchor={passage?.anchor}
            quote={passage?.quote}
            onCancel={() => setWriting(false)}
            onBusy={setPosting}
            onPosted={async (id, text) => {
              await reload();
              setNote(text);
              setTarget(id || null);
              setWriting(false);
              setPosting(false);
              setReplyTo(null);
            }}
          />
        </div>
      )}
      <div className="cmt-scroll" ref={body} hidden={writing}>
        {passage && <blockquote className="cmt-quote">{passage.quote}</blockquote>}
        {comments ? (
          here.length ? (
            <Threads
              comments={comments}
              show={(c) => !passage || c.anchor === passage.anchor}
              actions={{
                author,
                quoteAbove: passage?.quote,
                onReply: (c) => { setReplyTo(c); setWriting(true); },
                onChanged: (text) => { setNote(text ?? null); void reload(); },
                passageExists: (anchor) => !!find(anchor),
                onPassage: (anchor) => find(anchor)?.scrollIntoView({ block: "center", behavior: "smooth" }),
              }}
            />
          ) : (
            <p className="cmt-empty">{passage ? "Nobody has commented on this passage yet." : "Nobody has commented on this chapter yet. Pick a paragraph to comment on it, or write about the chapter as a whole."}</p>
          )
        ) : (
          <p className="cmt-empty">{error ?? "Loading…"}</p>
        )}
      </div>
      {!writing && (
        <div className="cmt-foot">
          <p className="cmt-small" role="status">{note ?? (comments && error) ?? ""}</p>
          <button type="button" className="cmt-primary" disabled={!comments} onClick={() => { setReplyTo(null); setNote(null); setTarget(null); setWriting(true); }}>
            {passage ? "Comment on this passage" : "Comment on the chapter"}
          </button>
        </div>
      )}
    </aside>
  );
}
