-- BIRGA v8: ready for many people. Run after v7.sql in Supabase → SQL Editor. Safe to run twice. Nothing is deleted.

-- The anti-spam check counts a sender's newest rows on every insert: without this index it reads the whole table each time.
create index if not exists messages_sender on public.messages(sender, created_at);

-- at most 30 rows a minute and 6000 a day per player. The time is always the server's own (a client could send an old date and slip
-- past the count), and one player's rows are counted one after another (parallel requests could slip past it too).
create or replace function public.messages_rate() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('msg:' || new.sender::text, 0));
  new.created_at := clock_timestamp();
  if (select count(*) from public.messages where sender = new.sender and created_at > now() - interval '1 minute') >= 30
    or (select count(*) from (select 1 from public.messages where sender = new.sender and created_at > now() - interval '1 day' limit 6000) x) >= 6000 then
    raise exception 'rate_limit';
  end if;
  return new;
end $$;

-- Files: 120 a day and 60 MB a day per player, and the whole bucket stops at 900 MB: the free plan has 1 GB, and going over it could
-- close the entire project, while a full bucket only stops new photos and videos.
create or replace function public.media_quota() returns boolean language sql stable security definer set search_path = public, storage as $$
  select coalesce(sum((metadata->>'size')::bigint), 0) < 900 * 1048576::bigint
    and count(*) filter (where m) < 120 and coalesce(sum((metadata->>'size')::bigint) filter (where m), 0) < 60 * 1048576::bigint
  from (select metadata, (storage.foldername(name))[2] = auth.uid()::text and created_at > now() - interval '1 day' as m from storage.objects where bucket_id = 'media') x $$;
revoke all on function public.media_quota() from public, anon;
grant execute on function public.media_quota() to authenticated;
