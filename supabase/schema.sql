-- BIRGA partner link: pairs (two players + shared pet) and their private chat.
-- Run once in Supabase → SQL Editor. Requires Authentication → "Allow anonymous sign-ins" ON.

create table if not exists public.pairs (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  a uuid not null,
  b uuid,
  a_name text,
  b_name text,
  pet jsonb,
  pet_at timestamptz default now(),
  created_at timestamptz not null default now()
);
create index if not exists pairs_a on public.pairs(a);
create index if not exists pairs_b on public.pairs(b);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  pair_id uuid not null references public.pairs(id) on delete cascade,
  sender uuid not null default auth.uid(),
  kind text not null default 'text' check (kind in ('text', 'sticker', 'love', 'act')),
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists messages_pair on public.messages(pair_id, id);

alter table public.pairs enable row level security;
alter table public.messages enable row level security;

drop policy if exists pairs_select on public.pairs;
create policy pairs_select on public.pairs for select to authenticated using ((select auth.uid()) in (a, b));
drop policy if exists pairs_update on public.pairs;
revoke all on public.pairs from anon, authenticated;
grant select on public.pairs to authenticated;
-- Read only: pairs change only through the functions below. Names are set when pairing, so nobody can
-- rename their partner; the pet goes through pet_apply(), so two players never overwrite each other.

drop policy if exists messages_select on public.messages;
create policy messages_select on public.messages for select to authenticated
  using (exists (select 1 from public.pairs p where p.id = pair_id and (select auth.uid()) in (p.a, p.b)));
drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages for insert to authenticated
  with check (sender = (select auth.uid()) and exists (select 1 from public.pairs p where p.id = pair_id and p.b is not null and (select auth.uid()) in (p.a, p.b)));
revoke all on public.messages from anon, authenticated;
grant select, insert on public.messages to authenticated;

-- anti-spam: at most 30 messages a minute per player
create or replace function public.messages_rate() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.messages where sender = new.sender and created_at > now() - interval '1 minute') >= 30 then
    raise exception 'rate_limit';
  end if;
  return new;
end $$;
drop trigger if exists messages_rate on public.messages;
create trigger messages_rate before insert on public.messages for each row execute function public.messages_rate();

-- pairing
create or replace function public.create_pair(p_name text) returns public.pairs language plpgsql security definer set search_path = public as $$
declare r public.pairs; c text;
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  delete from public.pairs where a = auth.uid() and b is null;
  if exists (select 1 from public.pairs where auth.uid() in (a, b)) then raise exception 'already_paired'; end if;
  loop
    c := upper(left(gen_random_uuid()::text, 6)); -- cryptographically random, unlike random()
    exit when not exists (select 1 from public.pairs where code = c);
  end loop;
  insert into public.pairs (code, a, a_name) values (c, auth.uid(), left(coalesce(p_name, ''), 24)) returning * into r;
  return r;
end $$;

-- Wrong invite codes are counted here, so the 6-character codes cannot be guessed by trying them all.
-- Nobody can read the table through the API; rows older than a day are deleted.
create table if not exists public.join_tries (
  id bigint generated always as identity primary key,
  uid uuid not null,
  ip text,
  at timestamptz not null default now()
);
create index if not exists join_tries_uid on public.join_tries(uid, at);
create index if not exists join_tries_ip on public.join_tries(ip, at);
create index if not exists join_tries_at on public.join_tries(at);
alter table public.join_tries enable row level security;
revoke all on public.join_tries from public, anon, authenticated;

-- Caller's address. A client can put anything at the start of x-forwarded-for, the proxy appends the
-- real address at the end, so only the last entry is used. IPv6 is cut to its /64 (one household).
create or replace function public.client_ip() returns text language plpgsql stable set search_path = public as $$
declare h json; a inet;
begin
  h := nullif(current_setting('request.headers', true), '')::json;
  a := btrim(coalesce(nullif(h->>'cf-connecting-ip', ''), (regexp_match(h->>'x-forwarded-for', '([^,]+)$'))[1]))::inet;
  return case when family(a) = 6 then network(set_masklen(a, 64))::text else host(a) end;
exception when others then return null;
end $$;
revoke all on function public.client_ip() from public, anon, authenticated;

-- Returns the pair as json, or {"error": "..."}. Errors are returned, not raised: raising would roll
-- back the transaction together with the row that counts the failed try.
drop function if exists public.join_pair(text, text);
create function public.join_pair(p_code text, p_name text) returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.pairs; me uuid := auth.uid(); addr text := public.client_ip();
begin
  if me is null then raise exception 'auth'; end if;
  -- one try at a time per player and per address, so parallel requests cannot slip past the count
  perform pg_advisory_xact_lock(hashtextextended('join:' || me::text, 0));
  if addr is not null then perform pg_advisory_xact_lock(hashtextextended('join-ip:' || addr, 0)); end if;
  -- the address limit is higher: mobile operators put many people behind one address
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
  if exists (select 1 from public.pairs where id <> r.id and b is not null and me in (a, b)) then return jsonb_build_object('error', 'already_paired'); end if;
  delete from public.pairs where a = me and b is null;
  update public.pairs set b = me, b_name = left(coalesce(p_name, ''), 24) where id = r.id returning * into r;
  return to_jsonb(r);
end $$;

create or replace function public.leave_pair() returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.pairs where auth.uid() in (a, b);
end $$;

-- shared pet --------------------------------------------------------------------------------
-- pairs.pet = the pet as it was at pairs.pet_at. Needs decay at fixed rates (same numbers as
-- decayNeeds() in src/net.js), so clients compute the live value themselves. Clients send deltas
-- ({"needs":{"hunger":20}}) and field changes; this function locks the row, decays, adds, saves.
create or replace function public.pet_fields(src jsonb) returns jsonb language plpgsql immutable set search_path = public as $$
declare o jsonb := '{}'; k text;
begin
  if src is null or jsonb_typeof(src) <> 'object' then return o; end if;
  if src->>'animal' in ('cat', 'bunny', 'panda', 'puppy', 'bear', 'fox', 'koala', 'chick') then o := o || jsonb_build_object('animal', src->>'animal'); end if;
  if jsonb_typeof(src->'petName') = 'string' and btrim(src->>'petName') <> '' then o := o || jsonb_build_object('petName', left(btrim(src->>'petName'), 16)); end if;
  if jsonb_typeof(src->'outfit') = 'object' then
    o := o || jsonb_build_object('outfit', (select jsonb_object_agg(k2, case when jsonb_typeof(src->'outfit'->k2) = 'string' then to_jsonb(left(src->'outfit'->>k2, 24)) else '"none"'::jsonb end) from unnest(array['hat', 'glasses', 'shirt', 'neck']) k2));
  end if;
  if src ? 'sleeping' then o := o || jsonb_build_object('sleeping', case when jsonb_typeof(src->'sleeping') = 'number' and (src->>'sleeping')::float8 > 0 then src->'sleeping' else 'null'::jsonb end); end if;
  if jsonb_typeof(src->'lampOn') = 'boolean' then o := o || jsonb_build_object('lampOn', src->'lampOn'); end if;
  return o;
end $$;

create or replace function public.pet_decay(n jsonb, hours float8, sleeping boolean, lamp boolean) returns jsonb language plpgsql immutable set search_path = public as $$
declare o jsonb := '{}'; k text; v float8; h float8 := least(72, greatest(0, coalesce(hours, 0)));
  floors jsonb := '{"hunger":12,"happy":15,"hygiene":12,"energy":10}'; rates jsonb := '{"hunger":6,"happy":4,"hygiene":3.5,"energy":4}'; defs jsonb := '{"hunger":72,"happy":80,"hygiene":70,"energy":85}';
begin
  foreach k in array array['hunger', 'happy', 'hygiene', 'energy'] loop
    v := case when jsonb_typeof(n->k) = 'number' then (n->>k)::float8 else (defs->>k)::float8 end;
    v := least(100, greatest(0, v));
    if k = 'energy' and sleeping then v := least(100, v + (case when lamp then 8 else 30 end) * h);
    elsif v > (floors->>k)::float8 then v := greatest((floors->>k)::float8, v - (rates->>k)::float8 * h);
    end if;
    o := o || jsonb_build_object(k, v);
  end loop;
  return o;
end $$;

create or replace function public.pet_apply(p_delta jsonb default '{}', p_set jsonb default '{}', p_init jsonb default null) returns public.pairs language plpgsql security definer set search_path = public as $$
declare r public.pairs; np jsonb; nd jsonb; k text; d float8; v float8;
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  if octet_length(coalesce(p_delta, '{}')::text) + octet_length(coalesce(p_set, '{}')::text) + octet_length(coalesce(p_init, '{}')::text) > 4000 then raise exception 'too_big'; end if;
  select * into r from public.pairs where auth.uid() in (a, b) and b is not null order by created_at desc limit 1 for update;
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

revoke all on function public.pet_apply(jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.pet_apply(jsonb, jsonb, jsonb) to authenticated;

revoke all on function public.create_pair(text) from public, anon;
revoke all on function public.join_pair(text, text) from public, anon;
revoke all on function public.leave_pair() from public, anon;
grant execute on function public.create_pair(text) to authenticated;
grant execute on function public.join_pair(text, text) to authenticated;
grant execute on function public.leave_pair() to authenticated;

-- realtime: database changes + private channel "pair:<id>" for presence/typing
do $$ begin
  begin alter publication supabase_realtime add table public.pairs; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.messages; exception when duplicate_object then null; end;
end $$;

drop policy if exists birga_pair_read on realtime.messages;
create policy birga_pair_read on realtime.messages for select to authenticated
  using (exists (select 1 from public.pairs p where 'pair:' || p.id::text = (select realtime.topic()) and (select auth.uid()) in (p.a, p.b)));
drop policy if exists birga_pair_write on realtime.messages;
create policy birga_pair_write on realtime.messages for insert to authenticated
  with check (exists (select 1 from public.pairs p where 'pair:' || p.id::text = (select realtime.topic()) and (select auth.uid()) in (p.a, p.b)));
