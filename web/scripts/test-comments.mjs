// End-to-end check of the comment API against the dev server and its database.
// Refuses to touch the live one.
//   npm run dev -- -p 3210
//   npm run test:comments
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { parseEnv } from "node:util";
import pg from "pg";

const site = process.env.COMMENTS_SITE_URL ?? "http://localhost:3210";
const host = (u) => new URL(u).hostname.replace("-pooler", "");
const live = parseEnv(readFileSync(".env.local", "utf8")).DATABASE_URL;
if (!["localhost", "127.0.0.1"].includes(host(site)) || (live && host(process.env.DATABASE_URL) === host(live)))
  throw new Error("Not against the live site or database: this test writes and deletes comments.");
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL.replace("sslmode=require", "sslmode=verify-full"), max: 2 });
const q = async (text, ...values) => (await pool.query(text, values)).rows;
const page = "01000001-a-monotonous-life";
const run = Date.now().toString(36);
const ids = [];
// New sender addresses each run, or the daily limits of earlier runs still count.
const net = `10.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
let ip = 0, bad = 0, cookie = "";
const ok = (name, pass, info = "") => { if (!pass) bad++; console.log(`${pass ? "ok  " : "FAIL"} ${name}${pass ? "" : ` ${JSON.stringify(info)}`}`); };
const call = async (method, path, body, headers = {}) => {
  const r = await fetch(site + path, { method, headers: { "content-type": "application/json", "x-forwarded-for": `${net}.${++ip}`, ...headers }, body: body && JSON.stringify(body) });
  const text = await r.text();
  let data; try { data = JSON.parse(text); } catch { data = text.slice(0, 200); }
  return { s: r.status, d: data, r };
};
const post = async (b, h) => { const r = await call("POST", "/api/comments", { page, topic: "science", ...b }, h); if (r.d.id) ids.push(r.d.id); return r; };
const list = async (p = page) => (await call("GET", `/api/comments?page=${p}`)).d.comments;
const find = async (id, p) => (await list(p)).find((c) => c.id === id);
const mail = () => (existsSync(".outbox") ? readdirSync(".outbox").map((f) => readFileSync(`.outbox/${f}`, "utf8")) : []);
const to = (addr) => mail().filter((m) => m.startsWith(`<!-- To: ${addr} `));
const cron = async () => {
  const r = await call("GET", "/api/cron/mail", null, { authorization: `Bearer ${process.env.CRON_SECRET}` });
  // A post's own background send may have picked the email up first: let it finish.
  await wait(async () => !(await q("select 1 from outbox where claimed_at > now() - interval '5 seconds' and sent_at is null and dropped is null")).length);
  return r;
};
const due = (...ids) => q("update outbox set send_after = now() - interval '1 second' where comment_id = any($1::uuid[])", ids);
const sub = async (email) => (await q("select * from subscribers where email = $1", email))[0];
const reader = async (email) => (await q("select r.*, s.token as stop from readers r join subscribers s on s.id = r.subscriber_id where s.email = $1 order by r.confirmed_at nulls last", email));
const mod = (b) => call("POST", "/api/moderate", b, { cookie });
const wait = async (f) => { for (let i = 0; i < 40; i++) { if (await f()) return true; await new Promise((r) => setTimeout(r, 100)); } return false; };

try {
  // The server must be on the same database as this script, or its posts could land anywhere.
  const [probe] = await q("insert into comments (page, body, edit_hash) values ($1, 'probe', '-') returning id", page);
  ids.push(probe.id);
  if (!(await find(probe.id))) throw new Error("The dev server is using a different database. Nothing was posted.");

  // The site-wide limit on requests to confirm counts every run: start it afresh.
  await q("delete from post_log where sender = 'confirm:all'");

  // posting
  const ana = `ana-${run}@example.test`, tom = `tom-${run}@example.test`, eve = `eve-${run}@example.test`;
  const anasBrowser = `ana-browser-${run}-0123456789`;
  const a = await post({ body: "Would the ice survive re-entry?", name: "Ana", email: ana, credit: true, reader: anasBrowser });
  ok("post goes live at once", a.s === 200 && !a.d.held && (await find(a.d.id))?.name === "Ana", a);
  const raw = JSON.stringify(await list());
  ok("no email, token or internals in the public list", !raw.includes(ana) && !/hash|subscriber|sender|reports|held/i.test(raw));
  ok("empty, over-long, unknown page, bad email refused", (await post({ body: " " })).s === 400 && (await post({ body: "x".repeat(4001) })).s === 400 && (await post({ body: "x", page: "nope" })).s === 404 && (await post({ body: "x", email: "nope" })).s === 400);
  ok("author's name can't be borrowed", (await post({ body: "x", name: "Vittorio  Cosma" })).s === 400 && (await post({ body: "x", name: "Vitt\u2060orio Cosma" })).s === 400 && (await post({ body: "x", name: "Vitt\u043erio Cosma" })).s === 400);
  ok("made-up quotes are dropped", (await find((await post({ body: "q", anchor: "0123456789ab", quote: "zxqv not in the book" })).d.id))?.quote === null);
  ok("hidden field stops scripts", !(await post({ body: "x", website: "y" })).d.id);

  // confirmation and replies
  ok("confirmation email written", await wait(() => to(ana).length === 1), to(ana).length);
  const token = /\/confirm\?t=([0-9a-f-]+)/.exec(to(ana)[0])?.[1];
  ok("opening the link changes nothing by itself", (await fetch(`${site}/confirm?t=${token}`)).status === 200 && !(await reader(ana))[0].confirmed_at);
  const early = await post({ body: "EARLYBIRD", parentId: a.d.id });
  await due(early.d.id); await cron();
  ok("a reply waits until the address is confirmed", to(ana).length === 1);
  ok("confirming works", (await call("POST", "/api/subscription", { action: "confirm", t: token })).s === 200);
  ok("then it goes out at once", (await wait(() => to(ana).length === 2)) && to(ana).some((x) => x.includes("EARLYBIRD")));
  const stop = (await reader(ana))[0].stop;
  ok("confirming and unsubscribing use different codes", stop !== token && (await call("POST", "/api/subscription", { action: "stop-all", t: token })).s === 404);
  const again = await post({ body: "me again", parentId: a.d.id, reader: anasBrowser });
  ok("no email about your own reply, even without typing the address", !(await q("select 1 from outbox where comment_id = $1 and kind = 'reply'", again.d.id)).length);
  const known = await post({ body: "same browser", email: ana, reader: anasBrowser });
  ok("a confirmed browser isn't asked again", known.d.replies === true && to(ana).length === 2);

  // someone else types Ana's address
  const fake = await post({ body: "NOTANA", email: ana, reader: `eve-browser-${run}-0123456789` });
  const bait = await post({ body: "BAIT", parentId: fake.d.id });
  await due(bait.d.id); await cron();
  ok("another browser using your address sends you no replies", fake.d.replies === false && !to(ana).some((x) => x.includes("BAIT") || x.includes("NOTANA")));
  const quiet = await post({ body: "still heard", parentId: a.d.id, email: ana, reader: `eve-browser-${run}-0123456789` });
  ok("typing your address in a reply doesn't stop that reply reaching you", (await q("select 1 from outbox where comment_id = $1 and kind = 'reply'", quiet.d.id)).length === 1);
  await call("DELETE", `/api/comments/${quiet.d.id}`, { token: quiet.d.token });
  ok("it can only make the site ask you once", to(ana).filter((x) => x.includes("Yes, email me replies")).length === 2);
  for (let i = 0; i < 4; i++) await post({ body: `flood ${i}`, email: eve.replace("@", `+${i}@`) });
  await cron();
  ok("one inbox gets two requests a day at most, aliases included", mail().filter((x) => x.startsWith(`<!-- To: eve-${run}`)).length === 2);
  const r1 = await post({ body: "FIRSTREPLY yes, see https://evil.example/x", parentId: a.d.id, name: "Tom_K", email: tom });
  ok("reply email goes out at once", await wait(() => to(ana).some((x) => x.includes("FIRSTREPLY"))));
  const m = to(ana).find((x) => x.includes("FIRSTREPLY"));
  const at = (w) => m?.indexOf(w) ?? -1;
  ok("it shows your comment, then the reply", at("Your comment &gt;&gt;") > 0 && at("Would the ice") > at("Your comment &gt;&gt;") && at("Reply &gt;&gt;") > at("Would the ice") && at("FIRSTREPLY") > at("Reply &gt;&gt;") && m.includes("Continue the conversation"), m);
  ok("links in an emailed reply can't be clicked", !!m && !m.includes("evil.example") && !m.includes("https://evil"));
  // Replies pile up while an address is unconfirmed.
  const confirmed = (email, on) => q("update readers set confirmed_at = case when $2 then now() end where id = (select r.id from readers r join subscribers s on s.id = r.subscriber_id where s.email = $1 and r.browser = encode(sha256(convert_to($3, 'utf8')), 'hex'))", email, on, email === ana ? anasBrowser : bosBrowser);
  await confirmed(ana, false);
  await post({ body: "SECONDREPLY", parentId: a.d.id });
  await post({ body: "COVERED", parentId: a.d.id, spoiler: true });
  await cron();
  await confirmed(ana, true);
  await cron();
  const m2 = to(ana).find((x) => x.includes("SECONDREPLY"));
  ok("several replies share one email, spoilers stay covered", !!m2 && m2.includes("2 new replies") && m2.split("Reply &gt;&gt;").length === 3 && m2.includes("has spoilers") && !m2.includes("COVERED"), m2);
  ok("both unsubscribe buttons and one-click header", !!m && m.includes("Unsubscribe from this conversation") && m.includes("Unsubscribe from everything") && m.includes("List-Unsubscribe=One-Click"));
  await confirmed(ana, false);
  const r2 = await post({ body: "buy pills", parentId: a.d.id });
  ok("wrong key can't sign in", (await call("POST", "/api/moderate", { action: "sign-in", key: "nope" })).s === 403);
  ok("moderation needs the author", (await call("POST", "/api/moderate", { action: "delete", id: r2.d.id })).s === 403);
  const s = await call("POST", "/api/moderate", { action: "sign-in", key: process.env.COMMENTS_AUTHOR_KEY });
  cookie = s.r.headers.get("set-cookie")?.split(";")[0] ?? "";
  ok("author signs in", s.s === 200 && !!cookie);
  const n = to(ana).length;
  const pending = async (id) => (await q("select 1 from outbox o join subscribers s on s.id = o.subscriber_id where o.comment_id = $1 and s.email = $2 and o.sent_at is null and o.dropped is null", id, ana)).length === 1;
  const queued = await pending(r2.d.id);
  await mod({ action: "delete", id: r2.d.id }); await confirmed(ana, true); await cron();
  ok("a reply deleted while its email waits never emails anyone", queued && to(ana).length === n);
  await confirmed(ana, false);
  const r3 = await post({ body: "another", parentId: r1.d.id });
  ok("reply to a reply joins the same conversation", (await find(r3.d.id))?.parentId === a.d.id);
  const queued3 = await pending(r3.d.id);
  await call("POST", "/api/subscription", { action: "stop-thread", t: stop, c: a.d.id }); await confirmed(ana, true);
  const [r3mail] = await q("select o.dropped from outbox o join subscribers s on s.id = o.subscriber_id where o.comment_id = $1 and s.email = $2", r3.d.id, ana);
  await cron();
  ok("unsubscribe from one conversation, waiting emails included", queued3 && r3mail.dropped === "left the conversation" && to(ana).length === n);
  const f = await fetch(`${site}/api/subscription?t=${stop}`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "List-Unsubscribe=One-Click" });
  ok("one-click unsubscribe from everything", f.status === 200 && !!(await sub(ana)).unsubscribed_at);
  const asks = () => to(ana).filter((x) => x.includes("Yes, email me replies")).length;
  const had = asks();
  const stranger = await post({ body: "stranger", email: ana, reader: `new-browser-${run}-0123456789` }); await cron();
  ok("after unsubscribing, a stranger can't make the site write to you, and no email is promised", asks() === had && stranger.d.asked === false && fake.d.asked === true);
  ok("cron needs its secret", (await call("GET", "/api/cron/mail")).s === 401);

  // a reply edited while its email waits; a reply kept long after it was held
  const bo = `bo-${run}@example.test`;
  const bosBrowser = `bo-browser-${run}-0123456789`;
  const b1 = await post({ body: "Bo asks", email: bo, reader: bosBrowser });
  const b0 = await post({ body: "Bo adds", email: bo, reader: bosBrowser, parentId: b1.d.id });
  ok("no email about your own reply before confirming either", b0.s === 200 && !(await q("select 1 from outbox where comment_id = $1 and kind = 'reply'", b0.d.id)).length);
  await wait(() => to(bo).length === 1);
  await call("POST", "/api/subscription", { action: "confirm", t: /\/confirm\?t=([0-9a-f-]+)/.exec(to(bo)[0])?.[1] });
  const sentThenEdited = await post({ body: "innocent", parentId: b1.d.id });
  await wait(() => to(bo).some((x) => x.includes("innocent")));
  await q("update outbox set sent_at = now() where comment_id = $1 and kind = 'author' and sent_at is null", sentThenEdited.d.id);
  await call("PATCH", `/api/comments/${sentThenEdited.d.id}`, { token: sentThenEdited.d.token, body: "not so innocent" });
  ok("editing a reply already emailed tells the author", (await q("select 1 from outbox where comment_id = $1 and kind = 'author' and sent_at is null", sentThenEdited.d.id)).length === 1);
  await confirmed(bo, false);
  const b2 = await post({ body: "harmless", parentId: b1.d.id });
  await q("update outbox set sent_at = now() where comment_id = $1 and kind = 'author' and sent_at is null", b2.d.id);
  await call("PATCH", `/api/comments/${b2.d.id}`, { token: b2.d.token, body: "CHANGEDWORDS" });
  ok("editing a reply whose email is waiting tells the author", (await q("select 1 from outbox where comment_id = $1 and kind = 'author' and sent_at is null", b2.d.id)).length === 1);
  await mod({ action: "hold", id: b2.d.id }); await confirmed(bo, true); await cron();
  await q("update outbox set send_after = now() - interval '8 days' where comment_id = $1 and kind = 'reply'", b2.d.id);
  await mod({ action: "keep", id: b2.d.id });
  ok("a reply kept after more than a week goes out at once", (await wait(() => to(bo).some((x) => x.includes("CHANGEDWORDS")))) && to(bo).some((x) => x.includes("CHANGEDWORDS")));
  ok("two addresses in one are refused", (await post({ body: "x", email: `x,${bo}` })).s === 400);

  // editing and deleting your own
  const e = await post({ body: "tpyo" });
  ok("only the writer can edit", (await call("PATCH", `/api/comments/${e.d.id}`, { token: "x", body: "no" })).s === 403);
  await call("PATCH", `/api/comments/${e.d.id}`, { token: e.d.token, body: "typo" });
  ok("writer edits", (await find(e.d.id))?.body === "typo" && (await find(e.d.id)).edited);
  await q("update comments set created_at = now() - interval '61 minutes' where id = $1", e.d.id);
  ok("no edits after an hour", (await call("PATCH", `/api/comments/${e.d.id}`, { token: e.d.token, body: "late" })).s === 409);
  await call("DELETE", `/api/comments/${e.d.id}`, { token: e.d.token });
  ok("writer deletes, and the words are gone from the database", !(await find(e.d.id)) && (await q("select body from comments where id = $1", e.d.id))[0].body === "[deleted]");

  // spam
  const glued = await post({ body: "https://a.example/x,https://b.example/@me" });
  ok("links run together still count", glued.d.held === true);
  const spam = await post({ body: "Hello! Call Marcus Reed on +44 7700 900123 or mail win@casino.example. See https://a.example/x and www.b.example now", name: "Marcus" });
  ok("several links wait for the author", spam.d.held && !(await find(spam.d.id)));
  ok("ad needs the text that was previewed", (await mod({ action: "ad", id: spam.d.id, seen: "other" })).s === 409);
  const [row] = await q("select * from comments where id = $1", spam.d.id);
  await mod({ action: "ad", id: spam.d.id, seen: row.body, hidden: [] });
  const ad = await find(spam.d.id), adRaw = JSON.stringify(ad) + JSON.stringify((await call("GET", "/api/ads")).d);
  ok("ad is live with every contact detail blacked out, even if unticked", ad?.kind === "ad" && ad.name === null && !/900123|casino|a\.example|b\.example/.test(adRaw), ad);
  const rep = await post({ body: "fine really" });
  for (let i = 0; i < 2; i++) await call("POST", `/api/comments/${rep.d.id}`);
  ok("two reports leave it up", !!(await find(rep.d.id)));
  const same = { "x-forwarded-for": `${net}.254` };
  await call("POST", `/api/comments/${rep.d.id}`, null, same); 
  ok("third report hides it", !(await find(rep.d.id)));
  await mod({ action: "keep", id: rep.d.id });
  ok("author can bring it back", !!(await find(rep.d.id)));
  await call("POST", `/api/comments/${rep.d.id}`, null, same); await call("POST", `/api/comments/${rep.d.id}`, null, { "x-forwarded-for": `${net}.253` });
  ok("a kept comment isn't hidden again by the next report", !!(await find(rep.d.id)));
  await call("PATCH", `/api/comments/${rep.d.id}`, { token: rep.d.token, body: "changed after you kept it" });
  for (let i = 0; i < 3; i++) await call("POST", `/api/comments/${rep.d.id}`);
  ok("but it can be reported afresh once edited", !(await find(rep.d.id)));
  const [name, signed] = cookie.split("="), stale = `${name}=1${signed.slice(signed.indexOf("."))}`;
  ok("an old or altered author cookie doesn't work", (await call("POST", "/api/moderate", { action: "keep", id: rep.d.id }, { cookie: stale })).s === 403);

  // credit, author replies, board, limits
  let look = 0;
  const credited = async (name) => (await call("GET", `/api/credits?page=${page}&x=${run}${++look}`)).d.names?.includes(name);
  const mark = async (id, status) => (await mod({ action: "status", id, status })).s;
  const kit = `Kit ${run}`, idea = await post({ body: "Use a tether.", name: kit, credit: true, parentId: a.d.id });
  ok("under consideration shows on the comment, without credit", (await mark(idea.d.id, "considering")) === 200 && (await find(idea.d.id))?.status === "considering" && !(await credited(kit)));
  ok("accepted reader is credited, for a reply too", (await mark(idea.d.id, "accepted")) === 200 && (await credited(kit)));
  ok("so is one whose idea is in the book", (await mark(idea.d.id, "fixed")) === 200 && (await credited(kit)));
  ok("not one told it's intentional", (await mark(idea.d.id, "intentional")) === 200 && !(await credited(kit)));
  ok("unknown status refused", (await mark(idea.d.id, "nope")) === 400);
  // the comment sits under "Credits" only for the author, and its credit follows it
  await mark(idea.d.id, "accepted");
  const creditList = async (headers) => (await (await fetch(`${site}/moderate`, { headers })).text()).split("On the Credits page")[1]?.split("Everything else")[0] ?? "";
  ok("credit list is for the author only", (await creditList({ cookie })).includes(kit) && !(await creditList({})).includes(kit));
  await mod({ action: "hold", id: idea.d.id });
  ok("hiding a comment pauses its credit", !(await credited(kit)));
  await mod({ action: "keep", id: idea.d.id });
  ok("keeping it brings the credit back", await credited(kit));
  await mod({ action: "delete", id: idea.d.id });
  ok("deleting it removes the credit", !(await credited(kit)));
  ok("author's reply is marked", (await find((await post({ body: "Good catch.", parentId: a.d.id }, { cookie })).d.id))?.isAuthor);
  const bd = await post({ page: "board", topic: "world", body: "Who built it?", spoiler: true });
  ok("board post with spoiler", (await find(bd.d.id, "board"))?.spoiler && (await find(bd.d.id, "board")).topic === "world");
  let last; for (let i = 0; i < 7; i++) last = await post({ body: `flood ${i}` }, { "x-forwarded-for": `10.7.7.${run}` });
  ok("flood is stopped", last.s === 429, last);
} finally {
  if (ids.length) await q("delete from comments where id = any($1::uuid[])", ids);
  await q("delete from subscribers where email like $1", `%-${run}%@example.test`);
  await pool.end();
}
console.log(bad ? `\n${bad} failed` : "\nall passed");
process.exit(bad ? 1 : 0);
