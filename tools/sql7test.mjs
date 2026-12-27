// v7.sql on PGlite: several rooms, room isolation, media rules, guessing limits.
import { PGlite } from '@electric-sql/pglite'; import { readFileSync } from 'node:fs';
const db = new PGlite(), fails = [], check = (ok, w) => { console.log((ok ? 'ok   ' : 'FAIL ') + w); if (!ok) fails.push(w); };
const id = c => `00000000-0000-4000-8000-00000000000${c}`, A = id('a'), B = id('b'), C = id('c'), D = id('d');
await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin; create schema auth;
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema realtime; create table realtime.messages (id serial primary key, topic text, payload jsonb); alter table realtime.messages enable row level security;
  create function realtime.topic() returns text language sql stable as $$ select current_setting('realtime.topic', true) $$;
  create schema storage; create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id serial primary key, bucket_id text, name text, created_at timestamptz default now()); alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
  grant usage on schema auth, realtime, public, storage to anon, authenticated; grant select, insert, delete on storage.objects to authenticated; grant usage on sequence storage.objects_id_seq to authenticated;
  create publication supabase_realtime; alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant all on functions to anon, authenticated;`);
const f = n => readFileSync(new URL('../supabase/' + n, import.meta.url), 'utf8');
await db.exec(f('schema.sql')); await db.exec(f('v7.sql')); await db.exec(f('v7.sql')); check(true, 'v7.sql runs twice');
async function as(uid, sql, p = []) { await db.exec('reset role'); await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [uid || '']); await db.exec(uid ? 'set role authenticated' : 'set role anon'); try { return (await db.query(sql, p)).rows; } finally { await db.exec('reset role'); } }
const no = async (...a) => { try { await as(...a); return ''; } catch (e) { return e.message; } };
const mk = async (x, y) => { const p = (await as(x, `select * from public.room_create('x')`))[0]; const j = (await as(y, `select public.room_join($1,'y') j`, [p.code]))[0].j; return j; };
const r1 = await mk(A, B), r2 = await mk(A, C); check(r1.b === B && r2.b === C && r1.id !== r2.id, 'A has two rooms');
check((await as(A, 'select id from public.pairs')).length === 2 && (await as(B, 'select id from public.pairs')).length === 1, 'B sees only its own room');
await as(A, `insert into public.messages (pair_id, body) values ($1,'to B'),($2,'to C')`, [r1.id, r2.id]);
check((await as(B, 'select body from public.messages')).map(x => x.body).join() === 'to B' && (await as(C, 'select body from public.messages')).map(x => x.body).join() === 'to C', 'messages stay in their room');
await as(A, `select public.room_pet($1, '{}', '{}', '{"animal":"cat","petName":"M","needs":{"hunger":50},"outfit":{"back":"wings"}}')`, [r1.id]); await as(A, `select public.room_pet($1, '{}', '{}', '{"animal":"fox","needs":{}}')`, [r2.id]);
const pets = Object.fromEntries((await as(A, 'select id, pet from public.pairs')).map(x => [x.id, x.pet])); check(pets[r1.id].animal === 'cat' && pets[r1.id].outfit.back === 'wings' && pets[r2.id].animal === 'fox', 'each room has its own pet');
check(/not_found/.test(await no(B, `select public.room_pet($1, '{"needs":{"hunger":5}}')`, [r2.id])), 'B cannot touch the other room');
await as(B, 'select public.room_leave($1)', [r2.id]); check((await as(C, 'select id from public.pairs')).length === 1, 'B cannot close the other room');
const m = (u, r, k, b) => no(u, `insert into public.messages (pair_id, kind, body) values ($1,$2,$3)`, [r, k, b]);
check(!(await m(A, r1.id, 'voice', `{"p":"${r1.id}/${A}/1.webm","d":3}`)), 'voice row'); check(!!(await m(A, r1.id, 'photo', `{"p":"${r2.id}/${A}/1.jpg"}`)), 'a row cannot point into another room');
const up = (u, n) => no(u, `insert into storage.objects (bucket_id, name) values ('media', $1)`, [n]);
check(!(await up(A, `${r1.id}/${A}/1.jpg`)), 'upload to own room'); check(!!(await up(C, `${r1.id}/${C}/1.jpg`)), 'stranger cannot upload'); check(!!(await up(B, `${r1.id}/${A}/2.jpg`)), 'no upload in the partner’s name');
check((await as(B, 'select name from storage.objects')).length === 1 && (await as(C, 'select name from storage.objects')).length === 0, 'only the partner reads the file');
await db.query(`insert into storage.objects (bucket_id, name) select 'media', $1 || g from generate_series(1,120) g`, [`${r1.id}/${A}/`]); check(!!(await up(A, `${r1.id}/${A}/z.jpg`)), 'daily file limit');
for (let i = 0; i < 9; i++) var lastRow = (await as(A, `select * from public.room_create('x')`))[0]; { const L = await as(A, 'select id, b from public.pairs'); check(L.filter(x => !x.b).length === 5 && L.filter(x => x.b).length === 2 && L.some(x => x.id === lastRow.id), 'nine presses on "make a code": no error, five open codes, both homes stay'); }
{ const X = i => `00000000-0000-4000-8000-0000000001${i}0`, H = id('0'); for (let i = 0; i < 6; i++) await mk(X(i), H); check(/too_many/.test(await no(H, `select public.room_create('x')`)), 'six homes at most'); const p = (await as(X(7), `select * from public.room_create('x')`))[0]; check((await as(H, `select public.room_join($1,'h') j`, [p.code]))[0].j.error === 'too_many', 'also when joining'); }
await as(A, 'select public.room_leave($1)', [r1.id]); check((await as(B, 'select id from public.pairs')).length === 0 && (await as(C, 'select body from public.messages')).length === 1, 'leaving closes one room only');
const join = async (u, c) => (await as(u, `select public.room_join($1,'d') j`, [c]))[0].j, wrong = i => 'ZZZZ' + String(i).padStart(2, '0');
for (let i = 0; i < 12; i++) var last = await join(D, wrong(0)); check(last.error === 'not_found', 'the same wrong code again and again is no guessing'); for (let i = 1; i < 8; i++) await join(D, wrong(i)); check((await join(D, wrong(9))).error === 'rate_limit', 'eight different wrong codes: a pause');
const E = id('e'), F = id('f'), p1 = (await as(E, `select * from public.room_create('x')`))[0], p2 = (await as(E, `select * from public.room_create('x')`))[0], p3 = (await as(F, `select * from public.room_create('x')`))[0]; await join(E, p3.code); check((await join(F, p1.code)).b === F && (await join(C, p2.code)).b === C, 'open invitations survive joining another room');
await db.exec(f('v7.sql')); check((await as(E, 'select id from public.pairs')).length === 3, 'installing again keeps every room');
console.log(fails.length ? fails.length + ' FAILED' : 'ALL PASSED'); process.exit(fails.length ? 1 : 0);
