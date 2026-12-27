// Bringing people over from the old server (Supabase). It is read under each person's own old pass, so everybody brings only their own homes.
// It may run again and again: known rows are skipped, a home already used here keeps its own pet and people.
import { mkdirSync, existsSync, writeFileSync, renameSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { FIRST, KINDS } from './db.js';
const iso = s => { const t = Date.parse(s); return new Date(Number.isFinite(t) ? t : 0).toISOString(); }, ID = /^[0-9a-f-]{36}$/;
export const PATH = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\/[0-9a-z]{4,40}\.(jpg|jpeg|webp|webm|mp4|m4a|ogg|mov)$/;
export class Old {
  constructor(db, { url, key }) { Object.assign(this, { db, url, key }); }
  async get(path, at) { const r = await fetch(this.url + path, { headers: { apikey: this.key, authorization: 'Bearer ' + at }, signal: AbortSignal.timeout(20000) }); if (!r.ok) { const e = new Error('old ' + r.status); e.status = r.status; throw e; } return r; }
  async who(at) { try { return (await (await this.get('/auth/v1/user', at)).json()).id || null; } catch (e) { if ([401, 403].includes(e.status)) return null; throw e; } }
  async bring(uid, at) {
    const db = this.db, L = await (await this.get(`/rest/v1/pairs?select=*&or=(a.eq.${uid},b.eq.${uid})&limit=100`, at)).json(), n = { homes: 0, rows: 0, files: 0, left: 0 };
    for (const p of L) {
      if (!ID.test(p.id) || !p.code || db.one('select 1 x from gone where id = ?', p.id)) continue; const rows = []; let from = db.one('select max(id) m from messages where pair_id = ? and id < ?', p.id, FIRST).m || 0;
      if (p.b) for (;;) { const R = await (await this.get(`/rest/v1/messages?select=*&pair_id=eq.${p.id}&id=gt.${from}&order=id&limit=1000`, at)).json(); rows.push(...R); if (R.length < 1000) break; from = R.at(-1).id; }
      db.tx(() => {
        if (db.one('select 1 x from gone where id = ?', p.id)) return; const h = db.one('select * from pairs where id = ?', p.id);
        if (!h) { if (db.one('select 1 x from pairs where code = ?', p.code)) return; db.run('insert into pairs (id, code, a, b, a_name, b_name, pet, pet_at, created_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?)', p.id, p.code, p.a, p.b, p.a_name, p.b_name, p.pet ? JSON.stringify(p.pet) : null, p.pet_at ? iso(p.pet_at) : null, iso(p.created_at)); n.homes++; }
        else if (!h.live) db.run('update pairs set b = ?, b_name = ?, pet = ?, pet_at = ? where id = ?', p.b, p.b_name, p.pet ? JSON.stringify(p.pet) : null, p.pet_at ? iso(p.pet_at) : null, p.id);
        for (const m of rows) if (Number.isInteger(m.id) && m.id < FIRST && KINDS.includes(m.kind) && (m.sender === p.a || m.sender === p.b)) n.rows += db.run('insert or ignore into messages (id, pair_id, sender, kind, body, created_at) values (?, ?, ?, ?, ?, ?)', m.id, p.id, m.sender, m.kind, m.body, iso(m.created_at)).changes;
      });
      if (p.b) await this.files(p.id, at, n);
    }
    db.run('update users set moved = ? where uid = ?', db.now(), uid); return n;
  }
  async files(id, at, n) { // photos, voice, video and own jigsaw pictures named in the rows
    const db = this.db; for (const m of db.all(`select sender, body, created_at from messages where pair_id = ? and id < ? and (kind in ('voice', 'photo', 'video') or substr(body, 1, 16) = '{"w":"du","k":"n')`, id, FIRST)) {
      let o; try { o = JSON.parse(m.body); } catch { continue; } const path = o.p || o.q; if (typeof path !== 'string' || !PATH.test(path) || !path.startsWith(id + '/') || db.one('select 1 x from files where path = ?', path)) continue;
      try { const b = Buffer.from(await (await this.get('/storage/v1/object/authenticated/media/' + path, at)).arrayBuffer()), f = join(db.dir, 'media', path); mkdirSync(dirname(f), { recursive: true }); if (!existsSync(f)) { writeFileSync(f + '.tmp', b); renameSync(f + '.tmp', f); } db.addFile(path, id, path.split('/')[1], b.length, Date.parse(m.created_at) || db.now()); n.files++; } catch (e) { if (![400, 404].includes(e.status)) n.left++; }
    }
  }
}
