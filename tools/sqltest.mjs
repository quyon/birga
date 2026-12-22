// Runs supabase/schema.sql in PGlite (Postgres compiled to WASM) with small stand-ins for Supabase's
// auth.uid(), roles and realtime schema, then checks pairing, the shared pet and Row Level Security.
// cd tools && npm i @electric-sql/pglite && node sqltest.mjs
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { decayNeeds, mergePet } from '../src/net.js';

const db = new PGlite();
const fails = [];
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) fails.push(what); };
const A = '00000000-0000-4000-8000-00000000000a', B = '00000000-0000-4000-8000-00000000000b', C = '00000000-0000-4000-8000-00000000000c';

await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema realtime;
  create table realtime.messages (id serial primary key, topic text not null, payload jsonb);
  alter table realtime.messages enable row level security;
  create function realtime.topic() returns text language sql stable as $$ select current_setting('realtime.topic', true) $$;
  grant usage on schema auth, realtime, public to anon, authenticated;
  grant select, insert on realtime.messages to authenticated;
  grant usage on sequence realtime.messages_id_seq to authenticated;
  create publication supabase_realtime;
`);
await db.exec(readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8'));
await db.exec(readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8')); // must be safe to run twice
check(true, 'schema.sql runs (twice)');

// run SQL as a signed-in player (uid) or as an anonymous visitor (null)
async function as(uid, sql, params = []) {
  await db.exec('reset role');
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [uid || '']);
  await db.exec(uid ? 'set role authenticated' : 'set role anon');
  try { return await db.query(sql, params); } finally { await db.exec('reset role'); }
}
const fails_ = async (uid, sql, params) => { try { await as(uid, sql, params); return null; } catch (e) { return e.message; } };

// pairing
const pa = (await as(A, `select * from public.create_pair('Bunyod')`)).rows[0];
check(/^[0-9A-F]{6}$/.test(pa.code), 'A created pair with code ' + pa.code);
check((await fails_(B, `select * from public.join_pair('ZZZZZZ', 'Malika')`))?.includes('not_found'), 'unknown code -> not_found');
check((await fails_(A, `select * from public.join_pair($1, 'x')`, [pa.code]))?.includes('own_code'), 'own code -> own_code');
const pb = (await as(B, `select * from public.join_pair($1, 'Malika')`, [pa.code.toLowerCase()])).rows[0];
check(pb.b === B && pb.b_name === 'Malika', 'B joined (code is case-insensitive)');
check((await fails_(C, `select * from public.join_pair($1, 'Eve')`, [pa.code]))?.includes('full'), 'third player -> full');
check((await fails_(A, `select * from public.create_pair('again')`))?.includes('already_paired'), 'A cannot open a second pair');
check((await fails_(null, `select * from public.create_pair('anon')`)) !== null, 'anonymous visitor cannot call create_pair');

// messages
await as(A, `insert into public.messages (pair_id, kind, body) values ($1, 'text', 'Salom')`, [pa.id]);
await as(B, `insert into public.messages (pair_id, kind, body) values ($1, 'love', 'hug')`, [pa.id]);
check((await as(B, `select * from public.messages where pair_id = $1`, [pa.id])).rows.length === 2, 'B reads both messages');
check((await fails_(A, `insert into public.messages (pair_id, sender, kind, body) values ($1, $2, 'text', 'fake')`, [pa.id, B])) !== null, 'A cannot send as B');
check((await fails_(A, `insert into public.messages (pair_id, kind, body) values ($1, 'html', 'x')`, [pa.id])) !== null, 'unknown message kind rejected');
check((await fails_(A, `update public.messages set body = 'changed'`)) !== null, 'messages cannot be edited');

// RLS: a third player sees nothing of the pair
const cp = (await as(C, `select * from public.create_pair('Eve')`)).rows[0];
check((await as(C, `select * from public.pairs`)).rows.every(r => r.id === cp.id), 'C sees only her own pair');
check((await as(C, `select * from public.messages`)).rows.length === 0, 'C reads no messages of A+B');
check((await as(C, `select * from public.pairs where id = $1`, [pa.id])).rows.length === 0, 'C cannot read A+B pet row');
check((await fails_(C, `insert into public.messages (pair_id, kind, body) values ($1, 'text', 'hi')`, [pa.id])) !== null, 'C cannot post into A+B chat');
await as(C, `update public.pairs set a_name = 'hacked' where id = $1`, [pa.id]).catch(() => {});
check((await as(A, `select a_name from public.pairs where id = $1`, [pa.id])).rows[0].a_name === 'Bunyod', 'C cannot rename A+B');
check((await fails_(null, `select * from public.pairs`)) !== null || (await as(null, `select * from public.pairs`)).rows.length === 0, 'anon reads no pairs');
// realtime channel "pair:<id>"
await db.query(`insert into realtime.messages (topic, payload) values ($1, '{}')`, ['pair:' + pa.id]);
const rt = async uid => { await db.exec('reset role'); await db.query(`select set_config('realtime.topic', $1, false)`, ['pair:' + pa.id]); return (await as(uid, `select * from realtime.messages where topic = $1`, ['pair:' + pa.id])).rows.length; };
check(await rt(A) === 1 && await rt(C) === 0, 'realtime channel readable by A, not by C');
check((await fails_(C, `insert into realtime.messages (topic, payload) values ($1, '{}')`, ['pair:' + pa.id])) !== null, 'C cannot broadcast into the A+B channel');

// shared pet
check((await fails_(A, `update public.pairs set pet = '{"needs":{}}' where id = $1`, [pa.id])) !== null, 'pet cannot be overwritten directly');
check((await fails_(A, `select * from public.pet_apply('{"needs":{"hunger":5}}', '{}', null)`))?.includes('no_pet'), 'delta before the pet exists -> no_pet');
const init = { animal: 'fox', petName: 'Tulki', outfit: { hat: 'crown', neck: 'scarf' }, sleeping: null, lampOn: true, needs: { hunger: 50, happy: 60, hygiene: 40, energy: 70 }, evil: '<script>' };
let row = (await as(A, `select * from public.pet_apply('{}', '{}', $1)`, [init])).rows[0];
check(row.pet.animal === 'fox' && row.pet.needs.hunger === 50 && row.pet.by === A && row.pet.v === 1 && !('evil' in row.pet), 'A started the pet; unknown fields dropped');
row = (await as(B, `select * from public.pet_apply('{}', '{}', $1)`, [{ ...init, animal: 'cat' }])).rows[0];
check(row.pet.animal === 'fox' && row.pet.v === 2, 'a second init does not replace the pet');
// both feed "at once": deltas add up
await as(A, `select * from public.pet_apply('{"needs":{"hunger":20}}', '{}', null)`);
row = (await as(B, `select * from public.pet_apply('{"needs":{"hunger":15,"happy":5}}', '{}', null)`)).rows[0];
check(Math.abs(row.pet.needs.hunger - 85) < 0.1 && Math.abs(row.pet.needs.happy - 65) < 0.1, 'A +20 and B +15 hunger both counted: ' + row.pet.needs.hunger);
row = (await as(B, `select * from public.pet_apply('{"needs":{"hunger":500}}', '{"petName":"  Lisa  ","animal":"dragon","sleeping":123,"lampOn":false}', null)`)).rows[0];
check(row.pet.needs.hunger === 100 && row.pet.petName === 'Lisa' && row.pet.animal === 'fox' && row.pet.sleeping === 123 && row.pet.lampOn === false, 'clamped to 100, name trimmed, bad animal ignored, sleep set');
check((await fails_(C, `select * from public.pet_apply('{"needs":{"hunger":-50}}', '{}', null)`))?.includes('not_found'), 'C (unpaired) cannot touch any pet');
check((await fails_(A, `select * from public.pet_apply($1, '{}', null)`, [{ needs: { pad: 'x'.repeat(5000) } }]))?.includes('too_big'), 'oversized payload rejected');

// decay: SQL and JS agree
const cases = [[{ hunger: 80, happy: 50, hygiene: 30, energy: 60 }, 2.5, false, true], [{ hunger: 10, happy: 90, hygiene: 13, energy: 20 }, 10, true, false], [{ hunger: 99, happy: 16, hygiene: 70, energy: 95 }, 100, true, true]];
let same = true;
for (const [n, h, sl, lamp] of cases) {
  const sql = (await db.query(`select public.pet_decay($1, $2, $3, $4) as d`, [n, h, sl, lamp])).rows[0].d, js = decayNeeds(n, h, sl, lamp);
  for (const k in js) if (Math.abs(js[k] - sql[k]) > 1e-6) { same = false; console.log('  differ', k, js[k], sql[k]); }
}
check(same, 'pet_decay (SQL) matches decayNeeds (JS)');
const m1 = mergePet(null, null, { needs: { hunger: 10 } }, { petName: 'X' }, init, A, Date.now());
check(m1.pet.needs.hunger === 60 && m1.pet.petName === 'X' && m1.pet.v === 1 && !('evil' in m1.pet), 'mergePet (JS, LocalNet) behaves like pet_apply');

// leaving deletes the pair and all its messages
await as(B, `select public.leave_pair()`);
const left = await db.query(`select (select count(*) from public.pairs where id = $1)::int p, (select count(*) from public.messages where pair_id = $1)::int m`, [pa.id]);
check(left.rows[0].p === 0 && left.rows[0].m === 0, 'leave_pair removed the pair and its messages');

console.log(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
process.exit(fails.length ? 1 : 0);
