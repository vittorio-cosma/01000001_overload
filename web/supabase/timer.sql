-- Calls the site every five minutes so emails that have come due go out.
-- Run once on the live project, after the two values are in Vault:
--   select vault.create_secret('https://01000001-overload.com', 'comments_site');
--   select vault.create_secret('<CRON_SECRET>', 'comments_cron_secret');
-- Kept out of migrations so a local database never calls the live site.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule('comments-mail', '*/5 * * * *', $$
  select net.http_get(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'comments_site') || '/api/cron/mail',
    headers := jsonb_build_object('Authorization',
      'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'comments_cron_secret')),
    timeout_milliseconds := 30000)
$$);
