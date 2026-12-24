-- Reader comments: the whole database, for a new empty Postgres.
--   npm run db:setup          (local)
--   npm run db:setup -- live  (Neon)
--
-- Only the site's server connects. The browser never does.

create table public.subscribers (
  id               uuid primary key default gen_random_uuid(),
  email            text not null unique check (email = lower(email) and char_length(email) <= 254),
  -- private: unsubscribes the address
  token            uuid not null unique default gen_random_uuid(),
  unsubscribed_at  timestamptz,
  created_at       timestamptz not null default now()
);

-- An address used from one browser. Each browser is confirmed from the inbox
-- before its comments bring any email, so nobody can post as someone else's address.
create table public.readers (
  id             uuid primary key default gen_random_uuid(),
  subscriber_id  uuid not null references public.subscribers (id) on delete cascade,
  browser        text not null,
  -- private: confirms this browser
  token          uuid not null unique default gen_random_uuid(),
  asked_at       timestamptz,
  confirmed_at   timestamptz,
  unique (subscriber_id, browser)
);
create index readers_browser_idx on public.readers (browser);

create table public.comments (
  id             uuid primary key default gen_random_uuid(),
  -- a chapter slug, or 'board'
  page           text not null check (char_length(page) <= 80),
  parent_id      uuid references public.comments (id) on delete cascade,
  topic          text not null default 'other' check (topic in ('science', 'plot', 'prose', 'world', 'other')),
  -- the paragraph a comment points at, and its words when it was posted
  anchor         text check (char_length(anchor) <= 40),
  quote          text check (char_length(quote) <= 400),
  name           text check (char_length(name) between 1 and 40),
  body           text not null check (char_length(body) between 1 and 4000),
  spoiler        boolean not null default false,
  is_author      boolean not null default false,
  wants_credit   boolean not null default false,
  -- who can see it: live | ad (shown only as ad_text) | held (waiting for the author) | deleted
  state          text not null default 'live' check (state in ('live', 'ad', 'held', 'deleted')),
  held_reason    text,
  ad_text        text check (char_length(ad_text) <= 4000),
  -- what the author did with it
  status         text not null default 'open' check (status in ('open', 'considering', 'accepted', 'fixed', 'intentional')),
  reports        integer not null default 0,
  -- reports stop counting once the author has looked and kept the comment
  reviewed_at    timestamptz,
  reader_id      uuid references public.readers (id) on delete set null,
  notify         boolean not null default false,
  edit_hash      text not null,
  created_at     timestamptz not null default now(),
  edited_at      timestamptz
);
create index comments_page_idx on public.comments (page, created_at);
create index comments_parent_idx on public.comments (parent_id);
create index comments_reader_idx on public.comments (reader_id);
create index comments_state_idx on public.comments (state, created_at desc);

create table public.comment_reports (
  comment_id  uuid not null references public.comments (id) on delete cascade,
  reporter    text not null,
  created_at  timestamptz not null default now(),
  primary key (comment_id, reporter)
);

-- Emails wait here until send_after, then are checked again before they go.
create table public.outbox (
  id             uuid primary key default gen_random_uuid(),
  kind           text not null check (kind in ('confirm', 'reply', 'author')),
  -- null for 'author', whose address comes from the environment
  subscriber_id  uuid references public.subscribers (id) on delete cascade,
  -- only for 'confirm'
  reader_id      uuid references public.readers (id) on delete cascade,
  comment_id     uuid references public.comments (id) on delete cascade,
  send_after     timestamptz not null default now(),
  claimed_at     timestamptz,
  sent_at        timestamptz,
  dropped        text,
  attempts       integer not null default 0,
  created_at     timestamptz not null default now()
);
create index outbox_due_idx on public.outbox (send_after) where sent_at is null and dropped is null;

-- Rate limiting: a keyed hash of the address, never the address, kept for a day.
create table public.post_log (
  id          bigint generated always as identity primary key,
  sender      text not null,
  created_at  timestamptz not null default now()
);
create index post_log_idx on public.post_log (sender, created_at);

-- One report per reader; the third puts the comment on hold until reviewed.
create function public.report_comment(p_comment uuid, p_reporter text)
returns text language plpgsql set search_path = '' as $$
declare r public.comments;
begin
  insert into public.comment_reports (comment_id, reporter) values (p_comment, p_reporter)
    on conflict do nothing;
  if not found then return 'repeat'; end if;
  update public.comments set reports = reports + 1
    where id = p_comment and state = 'live' and not is_author returning * into r;
  if r.id is null then return 'ignored'; end if;
  if r.reports >= 3 and r.reviewed_at is null then
    update public.comments set state = 'held', held_reason = 'reports' where id = p_comment;
    return 'held';
  end if;
  return 'counted';
end $$;

-- Claim due emails so two overlapping runs never send the same one twice.
-- A reply waits until the address was confirmed from a browser that wrote in that conversation.
create function public.claim_outbox(p_limit integer)
returns setof public.outbox language sql set search_path = '' as $$
  update public.outbox o set claimed_at = now(), attempts = o.attempts + 1
  where o.id in (
    select w.id from public.outbox w
    where w.sent_at is null and w.dropped is null and w.send_after <= now() and w.attempts < 9
      and (w.claimed_at is null or w.claimed_at < now() - interval '10 minutes' * 2 ^ w.attempts)
      and (w.kind <> 'reply' or exists (
        select 1 from public.comments reply
          join public.comments mine on coalesce(mine.parent_id, mine.id) = coalesce(reply.parent_id, reply.id)
          join public.readers r on r.id = mine.reader_id
          join public.subscribers s on s.id = r.subscriber_id
        where reply.id = w.comment_id and s.id = w.subscriber_id
          and mine.notify and r.confirmed_at is not null and s.unsubscribed_at is null))
    order by w.send_after limit p_limit for update skip locked)
  returning o.*;
$$;
