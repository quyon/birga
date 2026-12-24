-- BIRGA v7: several private rooms per player, voice/photo/video in the chat, back outfits, diamonds.
-- Run after schema.sql in Supabase → SQL Editor. Safe to run twice. Old clients keep working.

-- ---- rooms: one row of pairs = one private room of two people; a player may be in up to 6 ----
create or replace function public.room_count(u uuid) returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from public.pairs where u in (a, b) $$;
revoke all on function public.room_count(uuid) from public, anon, authenticated;

create or replace function public.room_create(p_name text) returns public.pairs language plpgsql security definer set search_path = public as $$
declare r public.pairs; c text; me uuid := auth.uid();
begin
  if me is null then raise exception 'auth'; end if;
  perform pg_advisory_xact_lock(hashtextextended('rooms:' || me::text, 0));
  delete from public.pairs where a = me and b is null and created_at < now() - interval '30 days';
  if public.room_count(me) >= 6 then raise exception 'too_many'; end if;
  loop
    c := upper(left(gen_random_uuid()::text, 6));
    exit when not exists (select 1 from public.pairs where code = c);
  end loop;
  insert into public.pairs (code, a, a_name) values (c, me, left(coalesce(p_name, ''), 24)) returning * into r;
  return r;
end $$;

-- same guessing limits as join_pair (table join_tries); errors are returned, not raised
create or replace function public.room_join(p_code text, p_name text) returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.pairs; me uuid := auth.uid(); addr text := public.client_ip();
begin
  if me is null then raise exception 'auth'; end if;
  perform pg_advisory_xact_lock(hashtextextended('join:' || me::text, 0));
  perform pg_advisory_xact_lock(hashtextextended('rooms:' || me::text, 0));
  if addr is not null then perform pg_advisory_xact_lock(hashtextextended('join-ip:' || addr, 0)); end if;
  if (select count(*) from public.join_tries where uid = me and at > now() - interval '15 minutes') >= 8
    or (select count(*) from public.join_tries where uid = me and at > now() - interval '1 day') >= 20
    or (addr is not null and (select count(*) from public.join_tries where ip = addr and at > now() - interval '1 hour') >= 40)
  then return jsonb_build_object('error', 'rate_limit'); end if;
  select * into r from public.pairs where code = upper(trim(p_code)) for update;
  if not found or (r.b is not null and me not in (r.a, r.b)) then
    delete from public.join_tries where at < now() - interval '1 day';
    insert into public.join_tries (uid, ip) values (me, addr);
    return jsonb_build_object('error', case when r.id is null then 'not_found' else 'full' end);
  end if;
  if r.a = me then return jsonb_build_object('error', 'own_code'); end if;
  if r.b = me then return to_jsonb(r); end if;
  if public.room_count(me) >= 6 then return jsonb_build_object('error', 'too_many'); end if;
  update public.pairs set b = me, b_name = left(coalesce(p_name, ''), 24) where id = r.id returning * into r;
  return to_jsonb(r);
end $$;

create or replace function public.room_leave(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.pairs where id = p_id and auth.uid() in (a, b);
end $$;

-- pet_fields: outfits may also have something on the back (wings, a cape)
create or replace function public.pet_fields(src jsonb) returns jsonb language plpgsql immutable set search_path = public as $$
declare o jsonb := '{}';
begin
  if src is null or jsonb_typeof(src) <> 'object' then return o; end if;
  if src->>'animal' in ('cat', 'bunny', 'panda', 'puppy', 'bear', 'fox', 'koala', 'chick') then o := o || jsonb_build_object('animal', src->>'animal'); end if;
  if jsonb_typeof(src->'petName') = 'string' and btrim(src->>'petName') <> '' then o := o || jsonb_build_object('petName', left(btrim(src->>'petName'), 16)); end if;
  if jsonb_typeof(src->'outfit') = 'object' then
    o := o || jsonb_build_object('outfit', (select jsonb_object_agg(k2, case when jsonb_typeof(src->'outfit'->k2) = 'string' then to_jsonb(left(src->'outfit'->>k2, 24)) else '"none"'::jsonb end) from unnest(array['hat', 'glasses', 'shirt', 'neck', 'back', 'skin', 'hand']) k2));
  end if;
  if src ? 'sleeping' then o := o || jsonb_build_object('sleeping', case when jsonb_typeof(src->'sleeping') = 'number' and (src->>'sleeping')::float8 > 0 then src->'sleeping' else 'null'::jsonb end); end if;
  if jsonb_typeof(src->'lampOn') = 'boolean' then o := o || jsonb_build_object('lampOn', src->'lampOn'); end if;
  return o;
end $$;

-- the shared pet of one room (pet_apply works on the newest room and stays for old clients)
create or replace function public.room_pet(p_id uuid, p_delta jsonb default '{}', p_set jsonb default '{}', p_init jsonb default null) returns public.pairs language plpgsql security definer set search_path = public as $$
declare r public.pairs; np jsonb; nd jsonb; k text; d float8; v float8;
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  if octet_length(coalesce(p_delta, '{}')::text) + octet_length(coalesce(p_set, '{}')::text) + octet_length(coalesce(p_init, '{}')::text) > 4000 then raise exception 'too_big'; end if;
  select * into r from public.pairs where id = p_id and auth.uid() in (a, b) and b is not null for update;
  if not found then raise exception 'not_found'; end if;
  if r.pet is not null and jsonb_typeof(r.pet->'needs') = 'object' then
    np := r.pet;
    nd := public.pet_decay(r.pet->'needs', extract(epoch from now() - coalesce(r.pet_at, now())) / 3600, coalesce((r.pet->>'sleeping')::float8, 0) > 0, coalesce((r.pet->>'lampOn')::boolean, true));
  else
    if p_init is null then raise exception 'no_pet'; end if;
    np := public.pet_fields(p_init);
    nd := public.pet_decay(p_init->'needs', 0, false, true);
  end if;
  foreach k in array array['hunger', 'happy', 'hygiene', 'energy'] loop
    if jsonb_typeof(p_delta->'needs'->k) = 'number' then
      d := least(100, greatest(-100, (p_delta->'needs'->>k)::float8));
      v := least(100, greatest(0, (nd->>k)::float8 + d));
      nd := nd || jsonb_build_object(k, v);
    end if;
  end loop;
  nd := (select jsonb_object_agg(key, round(value::text::numeric, 2)) from jsonb_each(nd));
  np := np || public.pet_fields(p_set) || jsonb_build_object('needs', nd, 'by', auth.uid(), 'v', coalesce((np->>'v')::int, 0) + 1);
  update public.pairs set pet = np, pet_at = now() where id = r.id returning * into r;
  return r;
end $$;

revoke all on function public.room_create(text) from public, anon;
revoke all on function public.room_join(text, text) from public, anon;
revoke all on function public.room_leave(uuid) from public, anon;
revoke all on function public.room_pet(uuid, jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.room_create(text), public.room_join(text, text), public.room_leave(uuid), public.room_pet(uuid, jsonb, jsonb, jsonb) to authenticated;

-- ---- voice, photo and video messages: the row holds {"p": "<room>/<sender>/<file>", ...} ----
alter table public.messages drop constraint if exists messages_kind_check;
alter table public.messages add constraint messages_kind_check check (kind in ('text', 'sticker', 'love', 'act', 'voice', 'photo', 'video'));
alter table public.messages drop constraint if exists messages_media_check;
alter table public.messages add constraint messages_media_check check (kind not in ('voice', 'photo', 'video') or body like '{"p":"' || pair_id::text || '/' || sender::text || '/%');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 15728640, array['image/jpeg', 'image/webp', 'audio/webm', 'audio/mp4', 'audio/ogg', 'video/mp4', 'video/webm', 'video/quicktime'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.in_room(p_folder text) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.pairs where id::text = p_folder and b is not null and auth.uid() in (a, b)) $$;
-- at most 120 files a day per player, so one person cannot fill the free storage
create or replace function public.media_quota() returns boolean language sql stable security definer set search_path = public, storage as $$
  select count(*) < 120 from storage.objects where bucket_id = 'media' and (storage.foldername(name))[2] = auth.uid()::text and created_at > now() - interval '1 day' $$;
revoke all on function public.in_room(text), public.media_quota() from public, anon;
grant execute on function public.in_room(text), public.media_quota() to authenticated;

drop policy if exists birga_media_read on storage.objects;
create policy birga_media_read on storage.objects for select to authenticated using (bucket_id = 'media' and public.in_room((storage.foldername(name))[1]));
drop policy if exists birga_media_add on storage.objects;
create policy birga_media_add on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.in_room((storage.foldername(name))[1]) and (storage.foldername(name))[2] = (select auth.uid())::text and public.media_quota());
drop policy if exists birga_media_delete on storage.objects;
create policy birga_media_delete on storage.objects for delete to authenticated using (bucket_id = 'media' and public.in_room((storage.foldername(name))[1]));

-- ---- diamonds: bought with Telegram Stars. Only the edge function "pay" (service role) touches these ----
create table if not exists public.wallets (tg_id bigint primary key, gems int not null default 0 check (gems >= 0), items text[] not null default '{}', at timestamptz not null default now());
create table if not exists public.payments (charge_id text primary key, tg_id bigint not null, pack text not null, stars int not null, gems int not null, refunded boolean not null default false, at timestamptz not null default now());
alter table public.wallets enable row level security;
alter table public.payments enable row level security;
revoke all on public.wallets, public.payments from public, anon, authenticated;

-- Telegram may deliver the same payment twice: charge_id makes the second one a no-op
create or replace function public.gems_add(p_charge text, p_tg bigint, p_pack text, p_stars int, p_gems int) returns boolean language plpgsql security definer set search_path = public as $$
begin
  insert into public.payments (charge_id, tg_id, pack, stars, gems) values (p_charge, p_tg, p_pack, p_stars, p_gems) on conflict do nothing;
  if not found then return false; end if;
  insert into public.wallets (tg_id, gems) values (p_tg, p_gems) on conflict (tg_id) do update set gems = public.wallets.gems + p_gems, at = now();
  return true;
end $$;
create or replace function public.gems_buy(p_tg bigint, p_item text, p_price int) returns jsonb language plpgsql security definer set search_path = public as $$
declare w public.wallets;
begin
  if p_price is null or p_price <= 0 then raise exception 'price'; end if;
  insert into public.wallets (tg_id) values (p_tg) on conflict do nothing;
  select * into w from public.wallets where tg_id = p_tg for update;
  if p_item = any (w.items) then return to_jsonb(w); end if;
  if w.gems < p_price then return jsonb_build_object('error', 'no_gems', 'gems', w.gems, 'items', w.items); end if;
  update public.wallets set gems = gems - p_price, items = array_append(items, p_item), at = now() where tg_id = p_tg returning * into w;
  return to_jsonb(w);
end $$;
revoke all on function public.gems_add(text, bigint, text, int, int), public.gems_buy(bigint, text, int) from public, anon, authenticated;
do $$ begin if exists (select 1 from pg_roles where rolname = 'service_role') then
  grant all on public.wallets, public.payments to service_role;
  grant execute on function public.gems_add(text, bigint, text, int, int), public.gems_buy(bigint, text, int) to service_role;
end if; end $$;
