-- Brings tables made from an earlier schema.sql up to date. Safe to run again.
alter table public.comments drop constraint if exists comments_status_check;
alter table public.comments add constraint comments_status_check
  check (status in ('open', 'considering', 'accepted', 'fixed', 'intentional'));
