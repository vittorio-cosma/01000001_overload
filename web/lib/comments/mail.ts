import "server-only";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Resend } from "resend";
import { story } from "@/story.config";
import { unlink } from "./censor";
import { db, moderationToken, type Row } from "./server";

/**
 * The email queue. Reply emails go as soon as the reply is posted. What can't go
 * yet waits in `outbox` (a reply on hold, an address not confirmed, a failed send)
 * and is checked again just before it goes, so a deleted comment or an unsubscribe
 * in the meantime stops it. Reply emails quote both comments, with
 * links made unclickable and spoilers left on the site.
 *
 * On a development machine without a Resend key, emails are written to
 * web/.outbox/ as HTML files instead of being sent.
 */

type Outbox = { id: string; kind: "confirm" | "reply" | "author"; subscriber_id: string | null; comment_id: string | null; reader_id: string | null; attempts: number };
type Subscriber = { id: string; email: string; token: string; unsubscribed_at: string | null };
type Reader = { id: string; token: string; confirmed_at: string | null };
type Mail = { to: string; subject: string; lines: string[]; quotes?: { label: string; text: string }[]; button: { label: string; url: string }; unsubscribe?: { token: string; thread?: string } };

// A preview's emails link back to that preview, never to the live site.
const preview = () => {
  const host = process.env.VERCEL_ENV === "preview" && (process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL);
  return host ? `https://${host}` : undefined;
};
const site = () => (process.env.COMMENTS_SITE_URL || preview() || story.url).replace(/\/$/, "");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const excerpt = (s: string) => unlink(s.length > 1000 ? `${s.slice(0, 1000).trimEnd()}…` : s);

export const commentPath = (r: Pick<Row, "id" | "page">) =>
  r.page === "board" ? `/board#c-${r.id}` : `/read/${r.page}#c-${r.id}`;

function render(m: Mail) {
  const base = site();
  const q = m.unsubscribe && `${base}/unsubscribe?t=${m.unsubscribe.token}`;
  const stop = q
    ? [
        ...(m.unsubscribe!.thread ? [{ label: "Unsubscribe from this conversation", url: `${q}&c=${m.unsubscribe!.thread}` }] : []),
        { label: "Unsubscribe from everything", url: q },
      ]
    : [];
  const btn = (b: { label: string; url: string }, solid: boolean) =>
    `<a href="${esc(b.url)}" style="display:inline-block;margin:0 8px 8px 0;padding:${solid ? "13px 22px" : "9px 14px"};border-radius:9px;text-decoration:none;font:${solid ? "600 15px" : "400 12px"} system-ui,sans-serif;${solid ? "background:#1f6f8f;color:#ffffff" : "border:1px solid #ddd4c3;color:#6b6557"}">${esc(b.label)}</a>`;
  const html = `<!doctype html><html lang="en"><body style="margin:0;background:#f4f0e8;color:#211d18"><div style="max-width:520px;margin:0 auto;padding:36px 24px">
<p style="font:400 13px system-ui,sans-serif;color:#6b6557;margin:0 0 24px">${esc(story.title)}</p>
${m.lines.map((l) => `<p style="font:400 17px/1.6 Georgia,serif;margin:0 0 16px;white-space:pre-line">${esc(l)}</p>`).join("\n")}
${(m.quotes ?? []).map((x) => `<p style="font:600 13px system-ui,sans-serif;color:#6b6557;margin:24px 0 6px">${esc(x.label)} &gt;&gt;</p>
<p style="font:400 17px/1.6 Georgia,serif;margin:0 0 16px;white-space:pre-line;overflow-wrap:anywhere">${esc(x.text)}</p>`).join("\n")}
<p style="margin:26px 0 34px">${btn(m.button, true)}</p>
${stop.length ? `<div style="border-top:1px solid #ddd4c3;padding-top:18px">${stop.map((b) => btn(b, false)).join("")}</div>` : ""}
</div></body></html>`;
  const text = [...m.lines, ...(m.quotes ?? []).map((x) => `${x.label} >>\n${x.text}`), `${m.button.label}: ${m.button.url}`, ...stop.map((b) => `${b.label}: ${b.url}`)].join("\n\n");
  const headers = m.unsubscribe && {
    "List-Unsubscribe": `<${base}/api/subscription?t=${m.unsubscribe.token}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
  return { html, text, headers };
}

async function send(m: Mail, ids: string[]): Promise<void> {
  const { html, text, headers } = render(m);
  // The same email for the same rows is only ever sent once, even if it is retried after a crash.
  const key = `outbox/${createHash("sha256").update([...ids].sort().join() + html).digest("hex")}`;
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY is not set");
    const dir = path.join(process.cwd(), ".outbox");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, `${Date.now()}-${key.replace(/\W+/g, "-")}.html`), `<!-- To: ${m.to} · Subject: ${m.subject} · ${JSON.stringify(headers ?? {})} -->\n${html}`);
    return;
  }
  const from = process.env.COMMENTS_FROM;
  if (!from) throw new Error("COMMENTS_FROM is not set");
  const { error } = await new Resend(apiKey).emails.send({ from, to: m.to, subject: m.subject, html, text, headers }, { idempotencyKey: key });
  if (error) throw new Error(`resend: ${error.message}`);
}

/** Send everything that is due. Safe to run at any time, and more than once. */
export async function drainOutbox(): Promise<{ sent: number; dropped: number; failed: number }> {
  const out = { sent: 0, dropped: 0, failed: 0 };
  const q = db();
  if (!q) return out;
  // Replies wait a week for their reader to confirm the address (claim_outbox skips them until then).
  await q("update outbox set dropped = 'never confirmed' where kind = 'reply' and sent_at is null and dropped is null and attempts = 0 and send_after < now() - interval '7 days'");
  const due = await q<Outbox>("select * from claim_outbox(50)");
  if (!due.length) return out;

  const drop = async (row: Outbox, why: string) => {
    out.dropped++;
    await q("update outbox set dropped = $2 where id = $1", [row.id, why]);
  };
  const deliver = async (ids: string[], mail: Mail) => {
    try {
      await send(mail, ids);
    } catch (e) {
      out.failed++; // still claimed: tried again after 20 minutes, then 40, and so on for about three days
      console.error("comment email failed:", e instanceof Error ? e.message : e);
      return;
    }
    await q("update outbox set sent_at = now() where id = any($1::uuid[])", [ids]);
    out.sent++;
  };

  const commentIds = due.flatMap((r) => r.comment_id ?? []);
  const subIds = due.flatMap((r) => r.subscriber_id ?? []);
  const comments = new Map((await q<Row>("select * from comments where id = any($1::uuid[])", [commentIds])).map((r) => [r.id, r]));
  const readerIds = due.flatMap((r) => r.reader_id ?? []);
  const readers = new Map((await q<Reader>("select * from readers where id = any($1::uuid[])", [readerIds])).map((r) => [r.id, r]));
  const subs = new Map((await q<Subscriber>("select * from subscribers where id = any($1::uuid[])", [subIds])).map((s) => [s.id, s]));

  // To the author: everything new in one email.
  const author = due.filter((r) => r.kind === "author");
  const fresh = author.flatMap((r) => {
    const c = comments.get(r.comment_id ?? "");
    return c && c.state !== "deleted" ? [{ r, c }] : [];
  });
  for (const r of author) if (!fresh.some((f) => f.r.id === r.id)) await drop(r, "deleted");
  for (const n of new Set(fresh.map((f) => f.r.attempts))) {
    const batch = fresh.filter((f) => f.r.attempts === n);
    const to = process.env.COMMENTS_AUTHOR_EMAIL;
    if (!to && process.env.NODE_ENV === "production") {
      out.failed++;
      console.error("comment email failed: COMMENTS_AUTHOR_EMAIL is not set");
    } else {
      const one = batch.length === 1 ? batch[0].c : null;
      const lines = batch.slice(0, 20).map(({ c }) => {
        const why = c.state === "held" ? (c.held_reason === "links" ? " [on hold: several links]" : " [on hold: reported by readers]") : "";
        return `${unlink(c.name ?? "Anonymous")}, ${c.page === "board" ? "discussion board" : c.page}${why}:\n${unlink(c.body.slice(0, 600))}`;
      });
      await deliver(batch.map((f) => f.r.id), {
        to: to ?? "author@example.test",
        subject: one ? `New comment from ${unlink(one.name ?? "Anonymous")}` : `${batch.length} new comments`,
        lines,
        button: one
          ? { label: "Reply, mark or remove", url: `${site()}/moderate?id=${one.id}&t=${moderationToken(one.id)}` }
          : { label: "See them all", url: `${site()}/moderate` },
      });
    }
  }

  for (const r of due.filter((x) => x.kind === "confirm")) {
    const s = subs.get(r.subscriber_id ?? "");
    const reader = readers.get(r.reader_id ?? "");
    if (!s || !reader || !reader.confirmed_at !== !s.unsubscribed_at) {
      await drop(r, "not needed");
      continue;
    }
    await deliver([r.id], {
      to: s.email,
      subject: "Do you want to know when someone replies?",
      lines: [
        `Someone, hopefully you, left a comment on ${story.title} and asked for replies to be sent to this address.`,
        "If it was you, press the button. If it wasn't, ignore this and you won't hear from the site again.",
      ],
      button: { label: "Yes, email me replies", url: `${site()}/confirm?t=${reader.token}` },
      unsubscribe: { token: s.token },
    });
  }

  // To readers: one email per person per conversation, however many replies.
  const groups = new Map<string, { ids: string[]; s: Subscriber; replies: Row[]; root: string }>();
  for (const r of due.filter((x) => x.kind === "reply")) {
    const s = subs.get(r.subscriber_id ?? "");
    const c = comments.get(r.comment_id ?? "");
    if (!s) {
      await drop(r, "not subscribed");
      continue;
    }
    if (!c || c.state !== "live") {
      await drop(r, c?.state === "held" ? "held" : "removed");
      continue;
    }
    const root = c.parent_id ?? c.id;
    // A retry keeps to itself, so it is the same email as the first time.
    const k = `${s.id}/${root}/${r.attempts}`;
    const g = groups.get(k);
    if (g) {
      g.ids.push(r.id);
      g.replies.push(c);
    } else groups.set(k, { ids: [r.id], s, replies: [c], root });
  }
  for (const { ids, s, replies, root } of groups.values()) {
    replies.sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
    const first = replies[0];
    // What they last wrote before the first of these replies.
    const [own] = await q<Row>(
      `select c.* from comments c join readers r on r.id = c.reader_id
       where r.subscriber_id = $1 and r.confirmed_at is not null and c.state = 'live' and (c.id = $2 or c.parent_id = $2)
         and c.created_at < (select created_at from comments where id = $3) order by c.created_at desc limit 1`,
      [s.id, root, first.id],
    );
    await deliver(ids, {
      to: s.email,
      subject: ids.length === 1 ? "Someone replied to you" : `${ids.length} new replies for you`,
      lines: [`There is ${ids.length === 1 ? "a new reply" : "more"} in a conversation you joined on ${story.title}.`],
      quotes: [
        ...(own ? [{ label: "Your comment", text: excerpt(own.body) }] : []),
        ...replies.slice(0, 20).map((c) => ({
          label: "Reply",
          text: c.spoiler ? "This reply has spoilers, so it stays covered until you open it on the site." : excerpt(c.body),
        })),
      ],
      button: { label: "Continue the conversation", url: site() + commentPath(first) },
      unsubscribe: { token: s.token, thread: root },
    });
  }
  return out;
}
