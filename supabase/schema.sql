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
create policy pairs_update on public.pairs for update to authenticated using ((select auth.uid()) in (a, b)) with check ((select auth.uid()) in (a, b));
revoke all on public.pairs from anon, authenticated;
grant select on public.pairs to authenticated;
grant update (pet, pet_at, a_name, b_name) on public.pairs to authenticated;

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
    c := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    exit when not exists (select 1 from public.pairs where code = c);
  end loop;
  insert into public.pairs (code, a, a_name) values (c, auth.uid(), left(coalesce(p_name, ''), 24)) returning * into r;
  return r;
end $$;

create or replace function public.join_pair(p_code text, p_name text) returns public.pairs language plpgsql security definer set search_path = public as $$
declare r public.pairs;
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  select * into r from public.pairs where code = upper(trim(p_code)) for update;
  if not found then raise exception 'not_found'; end if;
  if r.a = auth.uid() then raise exception 'own_code'; end if;
  if r.b is not null and r.b <> auth.uid() then raise exception 'full'; end if;
  delete from public.pairs where a = auth.uid() and b is null;
  if exists (select 1 from public.pairs where id <> r.id and auth.uid() in (a, b)) then raise exception 'already_paired'; end if;
  update public.pairs set b = auth.uid(), b_name = left(coalesce(p_name, ''), 24) where id = r.id returning * into r;
  return r;
end $$;

create or replace function public.leave_pair() returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.pairs where auth.uid() in (a, b);
end $$;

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
