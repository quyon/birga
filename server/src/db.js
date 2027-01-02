// All data in one SQLite file on the volume. Every method runs to its end without waiting, so nothing can be half done or done twice at once.
import { DatabaseSync } from 'node:sqlite'; import { randomBytes, randomUUID } from 'node:crypto'; import { mkdirSync, readdirSync, rmSync, statfsSync } from 'node:fs'; import { join } from 'node:path'; import { merge } from './pet.js';
export const KINDS = ['text', 'sticker', 'love', 'act', 'voice', 'photo', 'video'], FIRST = 10_000_000; // rows brought from the old server keep their numbers, which are smaller
export const LIMIT = { rooms: 6, open: 5, minute: 30, day: 6000, files: 120, bytes: 60 * 1048576, file: 15 * 1048576, free: 40 * 1048576 };
export const STEP = { pet: 1, share: 2, code: 4, with: 8, back: 16, old: 32, known: 64 }; // chose a pet, sent the invitation, has a code, the partner came, came back on another day, had the time to come back, the pet step was already being counted
const dayOf = t => Math.floor((t + 5 * 3600e3) / 864e5); // days of Tashkent, as in the bot
const iso = t => new Date(t).toISOString(), bad = m => { const e = new Error(m); e.plain = true; return e; }, str = (v, n) => String(v ?? '').trim().slice(0, n);
export const COUPLES = Date.parse('2100-01-01T00:00:00Z'); // off: the Uzbek page no longer says that we know who the partner is (Bunyod's edit, 2 January 2027)
export class Db {
  constructor(dir, now = Date.now) {
    this.dir = dir; this.now = now; mkdirSync(dir, { recursive: true }); mkdirSync(join(dir, 'media'), { recursive: true }); const d = this.d = new DatabaseSync(join(dir, 'birga.db')); this.st = new Map();
    d.exec(`pragma journal_mode = wal; pragma synchronous = normal; pragma busy_timeout = 4000;
      create table if not exists users (uid text primary key, tg integer unique, name text, un text, created text not null, seen integer, moved integer);
      create table if not exists pairs (id text primary key, code text unique not null, a text not null, b text, a_name text, b_name text, pet text, pet_at text, created_at text not null, live integer not null default 0);
      create index if not exists pairs_a on pairs(a); create index if not exists pairs_b on pairs(b);
      create table if not exists messages (id integer primary key autoincrement, pair_id text not null, sender text not null, kind text not null, body text not null, created_at text not null);
      create index if not exists messages_pair on messages(pair_id, id); create index if not exists messages_sender on messages(sender, created_at);
      create table if not exists tries (uid text, ip text, code text, at integer not null); create index if not exists tries_uid on tries(uid, at); create index if not exists tries_ip on tries(ip, at);
      create table if not exists files (path text primary key, pair_id text not null, sender text not null, size integer not null, at integer not null); create index if not exists files_pair on files(pair_id); create index if not exists files_sender on files(sender, at);
      create table if not exists gone (id text primary key, at integer); create table if not exists visits (uid text, day integer, primary key (uid, day)) without rowid; create table if not exists marks (uid text, k text, at integer, primary key (uid, k)) without rowid; create table if not exists meta (k text primary key, v text);`);
    if (!this.all('pragma table_info(pairs)').some(c => c.name === 'card')) d.exec('alter table pairs add column card text'); // the inviter's pet, shown on the invitation and given to the home when the partner comes
    if (!this.one('select 1 x from sqlite_sequence where name = ?', 'messages')) d.exec(`insert into sqlite_sequence (name, seq) values ('messages', ${FIRST})`);
    this.run('insert or ignore into meta values (?, ?)', 'steps', String(this.now()));
    this.secret = this.one('select v from meta where k = ?', 'secret')?.v; if (!this.secret) { this.secret = randomBytes(32).toString('hex'); this.run('insert into meta values (?, ?)', 'secret', this.secret); }
  }
  s(q) { let x = this.st.get(q); if (!x) this.st.set(q, x = this.d.prepare(q)); return x; }
  one(q, ...a) { return this.s(q).get(...a); } all(q, ...a) { return this.s(q).all(...a); } run(q, ...a) { return this.s(q).run(...a); }
  tx(f) { if (this.in) return f(); this.d.exec('begin immediate'); this.in = true; try { const r = f(); this.d.exec('commit'); return r; } catch (e) { this.d.exec('rollback'); throw e; } finally { this.in = false; } }
  close() { this.d.close(); }
  // ---- people ----
  user(uid) { return this.one('select * from users where uid = ?', uid); } byTg(tg) { return this.one('select * from users where tg = ?', tg); }
  addUser({ uid = randomUUID(), tg = null, name = '', un = '' } = {}) { this.run('insert into users (uid, tg, name, un, created, seen) values (?, ?, ?, ?, ?, ?)', uid, tg, str(name, 64), str(un, 40), iso(this.now()), this.now()); return this.user(uid); }
  seen(uid, name, un) { this.run('update users set seen = ?, name = coalesce(nullif(?, \'\'), name), un = ? where uid = ?', this.now(), str(name, 64), str(un, 40), uid); }
  // ---- how far people get: only counts of steps for the owner, never what is in a home ----
  visit(uid) { this.run('insert or ignore into visits values (?, ?)', uid, dayOf(this.now())); }
  mark(uid, k) { if (!['pet', 'share'].includes(k)) throw bad('bad'); this.run('insert or ignore into marks values (?, ?, ?)', uid, k, this.now()); return { ok: true }; }
  steps() { // [Telegram id, sum of STEP, 1 when the account came from the old server]
    const today = dayOf(this.now()), since = +this.one('select v from meta where k = ?', 'steps').v, ever = new Map(); for (const [k, q] of [['pet', "select uid from marks where k = 'pet'"], ['share', "select uid from marks where k = 'share'"], ['code', 'select a uid from pairs'], ['with', 'select a uid from pairs where b is not null union select b from pairs where b is not null'], ['back', 'select uid from visits group by uid having count(*) > 1']]) for (const { uid } of this.all(q)) ever.set(uid, (ever.get(uid) || 0) | STEP[k]);
    return this.all('select uid, tg, created, seen, moved from users where tg is not null').map(u => { const d = dayOf(Date.parse(u.created)); let b = ever.get(u.uid) || 0; if (dayOf(u.seen || 0) > d) b |= STEP.back; if (d < today) b |= STEP.old; if (Date.parse(u.created) >= since) b |= STEP.known; if (b & STEP.with) b |= STEP.code; if (b & (STEP.code | STEP.share)) b |= STEP.pet | STEP.code; return [u.tg, b, u.moved ? 1 : 0]; });
  }
  // who shares a home with whom, for the owner's list: only people, never what is in the home. Homes opened before the privacy page said so (2 January 2027) are left out
  couples(since = COUPLES) { return this.all('select x.tg a, y.tg b, x.name an, y.name bn, p.created_at t from pairs p join users x on x.uid = p.a join users y on y.uid = p.b where p.b is not null and p.created_at >= ? order by p.created_at desc limit 1000', iso(since)).map(r => [r.a, r.b, r.an || '', r.bn || '', Date.parse(r.t)]); }
  // ---- homes ----
  pair(r) { if (!r) return null; const { live, card, ...p } = r; void live; void card; return { ...p, pet: r.pet ? JSON.parse(r.pet) : null }; }
  room(uid, id) { return typeof id === 'string' ? this.one('select * from pairs where id = ? and (a = ? or b = ?)', id, uid, uid) : undefined; }
  must(uid, id, two) { const p = this.room(uid, id); if (!p || (two && !p.b)) throw bad('not_found'); return p; }
  rooms(uid) { return this.all('select * from pairs where a = ? or b = ? order by created_at desc limit 12', uid, uid).map(p => this.pair(p)); }
  count(uid) { return this.one('select count(*) n from pairs where (a = ? or b = ?) and b is not null', uid, uid).n; }
  create(uid, name) {
    return this.tx(() => {
      if (this.count(uid) >= LIMIT.rooms) throw bad('too_many'); for (const x of this.all('select id from pairs where a = ? and b is null order by created_at desc, id limit -1 offset ?', uid, LIMIT.open - 1)) this.run('delete from pairs where id = ?', x.id);
      let code; do code = randomBytes(3).toString('hex').toUpperCase(); while (this.one('select 1 x from pairs where code = ?', code)); const id = randomUUID(); this.run('insert into pairs (id, code, a, a_name, created_at, live) values (?, ?, ?, ?, ?, 1)', id, code, uid, str(name, 24), iso(this.now())); return this.pair(this.room(uid, id));
    });
  }
  // what an invitation shows before it is accepted: the name and the pet. Wrong codes count as guessing, as in join()
  peek(uid, code, ip) {
    const t = this.now(), n = (q, ...a) => this.one(`select count(distinct code) n from tries where ${q}`, ...a).n; code = str(code, 12).toUpperCase(); if ((uid && n('uid = ? and at > ?', uid, t - 9e5) >= 8) || (ip && n('ip = ? and at > ?', ip, t - 36e5) >= 60)) throw bad('rate_limit');
    const p = this.one('select * from pairs where code = ?', code); if (!p) { this.run('insert into tries values (?, ?, ?, ?)', uid || null, ip || null, code, t); return { error: 'not_found' }; } if (uid && p.a === uid) return { error: 'own_code' }; if (p.b) return { error: p.b === uid ? 'in' : 'full' };
    const c = p.card ? JSON.parse(p.card) : {}; return { code, name: p.a_name, animal: c.animal || 'cat', petName: c.petName || '' };
  }
  card(uid, id, pet) { const p = this.must(uid, id); if (p.a !== uid || p.b) throw bad('not_found'); const s = JSON.stringify(merge(null, iso(this.now()), {}, {}, pet, uid, this.now()).pet); if (s.length > 4000) throw bad('too_big'); this.run('update pairs set card = ? where id = ?', s, id); return { ...this.pair(this.room(uid, id)), card: JSON.parse(s) }; }
  join(uid, code, name, ip) { // only DIFFERENT wrong codes count as guessing
    return this.tx(() => {
      const t = this.now(), n = (q, ...a) => this.one(`select count(distinct code) n from tries where ${q}`, ...a).n; code = str(code, 12).toUpperCase();
      if (n('uid = ? and at > ?', uid, t - 9e5) >= 8 || n('uid = ? and at > ?', uid, t - 864e5) >= 20 || (ip && n('ip = ? and at > ?', ip, t - 36e5) >= 60)) throw bad('rate_limit');
      const p = this.one('select * from pairs where code = ?', code); if (!p || (p.b && uid !== p.a && uid !== p.b)) { this.run('delete from tries where at < ?', t - 864e5); this.run('insert into tries values (?, ?, ?, ?)', uid, ip || null, code, t); return { error: p ? 'full' : 'not_found' }; }
      if (p.a === uid) throw bad('own_code'); if (p.b === uid) return this.pair(p); if (this.count(uid) >= LIMIT.rooms) throw bad('too_many'); if (this.count(p.a) >= LIMIT.rooms) throw bad('full');
      this.run('update pairs set b = ?, b_name = ?, live = 1 where id = ?', uid, str(name, 24), p.id); if (!p.pet && p.card) { const c = JSON.parse(p.card), r = merge(null, iso(t), {}, {}, { ...c, sleeping: null }, p.a, t); this.run('update pairs set pet = ?, pet_at = ? where id = ?', JSON.stringify(r.pet), r.pet_at, p.id); } return this.pair(this.room(uid, p.id));
    });
  }
  leave(uid, id) { return this.tx(() => { const p = this.room(uid, id); if (!p) return null; this.run('delete from messages where pair_id = ?', id); this.run('delete from files where pair_id = ?', id); this.run('delete from pairs where id = ?', id); this.run('insert or ignore into gone values (?, ?)', id, this.now()); return p; }); }
  wipe(id) { if (/^[0-9a-f-]{36}$/.test(id)) rmSync(join(this.dir, 'media', id), { recursive: true, force: true }); }
  pet(uid, id, delta, set, init) { return this.tx(() => { const p = this.must(uid, id, true), r = merge(p.pet ? JSON.parse(p.pet) : null, p.pet_at || iso(this.now()), delta, set, init, uid, this.now()), s = JSON.stringify(r.pet); if (s.length > 4000) throw bad('too_big'); this.run('update pairs set pet = ?, pet_at = ?, live = 1 where id = ?', s, r.pet_at, id); return this.pair(this.room(uid, id)); }); }
  // ---- rows: the chat, the board, the games ----
  send(uid, id, kind, body) {
    return this.tx(() => {
      this.must(uid, id, true); if (!KINDS.includes(kind) || typeof body !== 'string' || !body || [...body].length > 500) throw bad('bad'); if (['voice', 'photo', 'video'].includes(kind) && !body.startsWith(`{"p":"${id}/${uid}/`)) throw bad('bad');
      const t = this.now(), n = (ms, k) => this.one('select count(*) n from (select 1 from messages where sender = ? and created_at > ? limit ?)', uid, iso(t - ms), k).n; if (n(6e4, LIMIT.minute) >= LIMIT.minute || n(864e5, LIMIT.day) >= LIMIT.day) throw bad('rate_limit');
      const r = this.run('insert into messages (pair_id, sender, kind, body, created_at) values (?, ?, ?, ?, ?)', id, uid, kind, body, iso(t)); return this.one('select * from messages where id = ?', r.lastInsertRowid);
    });
  }
  history(uid, id) { this.must(uid, id); return this.all(`select * from messages where pair_id = ? and not (kind = 'act' and substr(body, 1, 4) = '{"w"') order by id desc limit 80`, id).reverse(); }
  board(uid, id) { this.must(uid, id); return { last: this.one('select max(id) m from messages where pair_id = ?', id).m || 0, rows: this.all(`select * from messages where pair_id = ? and kind = 'act' and substr(body, 1, 4) = '{"w"' and substr(body, 1, 9) <> '{"w":"du"' order by id desc limit 400`, id).reverse() }; }
  later(uid, id, after) { this.must(uid, id); return this.all('select * from messages where pair_id = ? and id > ? order by id limit 500', id, Number(after) || 0); }
  duel(uid, id, g) {
    this.must(uid, id); if (!/^[a-z]{2,8}$/.test(g)) throw bad('bad'); const k = `{"w":"du","k":"new","g":"${g}"`, q = 'select * from messages where pair_id = ? and kind = \'act\' and substr(body, 1, ?) = ?', a = this.one(q + ' order by id desc limit 1', id, k.length, k); if (!a) return []; let i; try { i = JSON.parse(a.body).i; } catch { return []; } if (typeof i !== 'string' || !/^[0-9a-z]+$/.test(i)) return [];
    const p = `{"w":"du","i":"${i}"`; return [a, ...this.all(q + ' order by id limit 1000', id, p.length, p)];
  }
  unread(uid, id, since) { this.must(uid, id); return this.one(`select count(*) n from messages where pair_id = ? and sender <> ? and kind <> 'act' and created_at > ?`, id, uid, iso(Number(since) || 0)).n; }
  // ---- files ----
  mayUpload(uid, id) { this.must(uid, id, true); const r = this.one('select count(*) n, coalesce(sum(size), 0) s from files where sender = ? and at > ?', uid, this.now() - 864e5); if (r.n >= LIMIT.files || r.s >= LIMIT.bytes) throw bad('media_limit'); const f = statfsSync(this.dir); if (f.bavail * f.bsize < LIMIT.free) throw bad('media_limit'); }
  addFile(path, id, uid, size, at = this.now()) { this.run('insert or ignore into files values (?, ?, ?, ?, ?)', path, id, uid, size, at); }
  stats() { return { users: this.one('select count(*) n from users').n, homes: this.one('select count(*) n from pairs where b is not null').n, rows: this.one('select count(*) n from messages').n, files: this.one('select count(*) n from files').n, bytes: this.one('select coalesce(sum(size), 0) n from files').n }; }
  // a copy of the whole file once a day; the five newest are kept
  backup(keep = 5) { const dir = join(this.dir, 'backup'); mkdirSync(dir, { recursive: true }); const f = join(dir, iso(this.now()).slice(0, 10) + '.db'); rmSync(f, { force: true }); this.d.exec(`vacuum into '${f.replaceAll("'", "''")}'`); const L = readdirSync(dir).filter(x => x.endsWith('.db')).sort(); for (const x of L.slice(0, -keep)) rmSync(join(dir, x), { force: true }); return f; }
}
