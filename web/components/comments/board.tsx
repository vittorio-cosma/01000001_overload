"use client";
import { useEffect, useRef, useState } from "react";
import { BOARD, TOPICS, type PublicComment, type Topic } from "@/lib/comments/shared";
import { useComments } from "./api";
import { Composer } from "./composer";
import { Threads } from "./threads";

export function Board() {
  const { comments, author, error, reload } = useComments(BOARD);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [writing, setWriting] = useState(false);
  const [replyTo, setReplyTo] = useState<PublicComment | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);

  const ready = !!comments;
  const arrived = useRef<string | null>(null); // the comment already scrolled to
  useEffect(() => {
    if (!ready || writing) return;
    const id = target ?? /^#c-([0-9a-f-]{36})$/i.exec(location.hash)?.[1];
    const el = id && document.getElementById(`c-${id}`);
    if (!id || !el || arrived.current === id) return;
    arrived.current = id;
    el.setAttribute("data-new", "");
    el.scrollIntoView({ block: "center", behavior: "instant" });
  }, [ready, writing, target]);

  const posts = (comments ?? []).filter((c) => !c.parentId && (!topic || c.topic === topic));
  return (
    <div className="board">
      {writing ? (
        <Composer
          page={BOARD}
          author={author}
          replyTo={replyTo}
          onCancel={() => setWriting(false)}
          onPosted={async (id, text) => {
            await reload();
            setTopic(null);
            setNote(text);
            setTarget(id || null);
            setWriting(false);
          }}
        />
      ) : (
        <>
          <div className="board-bar">
            <button type="button" className="cmt-primary" disabled={!ready} onClick={() => { setReplyTo(null); setNote(null); setWriting(true); }}>Start a conversation</button>
            <p className="cmt-small" role="status">{note ?? (ready && error) ?? ""}</p>
          </div>
          <div className="board-topics" role="group" aria-label="Topic">
            <button type="button" aria-pressed={!topic} onClick={() => setTopic(null)}>All</button>
            {TOPICS.map((t) => (
              <button key={t.v} type="button" aria-pressed={topic === t.v} onClick={() => setTopic(t.v)}>{t.label}</button>
            ))}
          </div>
          {!ready ? (
            <p className="cmt-empty">{error ?? "Loading…"}</p>
          ) : posts.length ? (
            <Threads
              comments={comments}
              show={(c) => !topic || c.topic === topic}
              actions={{
                author,
                onReply: (c) => { setReplyTo(c); setNote(null); setWriting(true); window.scrollTo({ top: 0, behavior: "instant" }); },
                onChanged: (text) => { setNote(text ?? null); void reload(); },
              }}
            />
          ) : (
            <p className="cmt-empty">Nothing here yet.</p>
          )}
        </>
      )}
    </div>
  );
}
