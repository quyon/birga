// BIRGA's own server: accounts, homes, chat, the live channel and files. One process, one SQLite file, no other service.
// POST /api {m, token, …} answers everything; /ws only tells what is new, so the app goes on (more slowly) where web sockets are blocked.
import { createServer } from 'node:http'; import { createReadStream, createWriteStream, mkdirSync, renameSync, rmSync, statSync } from 'node:fs'; import { join, dirname } from 'node:path'; import { pipeline } from 'node:stream/promises'; import { Transform } from 'node:stream'; import { randomBytes } from 'node:crypto'; import { WebSocketServer } from 'ws';
import { Db, LIMIT } from './db.js'; import { check, inner, innerOk, pass, sign, signed, whoIs } from './auth.js'; import { Old, PATH } from './old.js';
const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', webm: 'video/webm', mp4: 'video/mp4', m4a: 'audio/mp4', ogg: 'audio/ogg', mov: 'video/quicktime' }, CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, x-token', 'access-control-max-age': '86400' }, DAY = 864e5;
export function start({ dir, token, port = 0, bot = '', old = null, oldUntil = Infinity, log = console }) {
  const db = new Db(dir), S = db.secret, from = old && new Old(db, old), rooms = new Map(), nonces = new Map(), hits = new Map(), opening = new Map(); let bytesOut = 0;
  // so many calls in a minute for one key; the table is emptied every minute
  const many = (k, n) => { const c = (hits.get(k) || 0) + 1; hits.set(k, c); return c > n; }, plain = m => { const e = new Error(m); e.plain = true; return e; };
  const grant = (u, days = 30) => { const until = Date.now() + days * DAY; db.visit(u.uid); return { uid: u.uid, token: pass(S, u.uid, until), exp: until }; };
  const tellBot = (path, o) => { if (bot && token) return fetch(bot + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-inner': inner(token) }, body: JSON.stringify(o), signal: AbortSignal.timeout(9000) }).then(r => r.json()).catch(e => { log.error('bot', path, e.message); return null; }); };
  // ---- the live channel ----
  const everyone = id => rooms.get(id) || new Set(), put = (c, o) => { if (c.readyState === 1 && c.bufferedAmount < 1e6) c.send(JSON.stringify(o)); }, push = (id, o, but) => { for (const c of everyone(id)) if (c !== but) put(c, o); };
  const status = (id, uid) => { let s = null; for (const c of everyone(id)) if (c.uid === uid && c.status) s = c.status; return s; };
  const presence = (id, uid) => { const s = status(id, uid); for (const c of everyone(id)) if (c.uid !== uid) put(c, { t: 'pres', s }); };
  const unsub = c => { const id = c.room; if (!id) return; c.room = null; const L = rooms.get(id); L?.delete(c); if (L && !L.size) rooms.delete(id); presence(id, c.uid); };
  // ---- signing in ----
  async function oldAccount(b) { // the account this Telegram user had on the old server; throws when it cannot be asked: a new empty one must not take its place
    const r = await fetch(bot + '/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initData: b.initData, adopt: b.adopt, bk: b.bk }), signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error('bot ' + r.status); const o = await r.json(); return o.uid && o.at ? o : null;
  }
  const again = new Map(); const bring = (uid, at) => { again.set(uid, Date.now()); return from.bring(uid, at).then(n => { if (n.homes || n.rows || n.files || n.left) log.log('brought', JSON.stringify(n)); return n; }); };
  async function login(b, ip) {
    const moving = from && Date.now() < oldUntil;
    if (b.initData) {
      const w = whoIs(b.initData, token); if (w) {
        const run = async () => {
          let u = db.byTg(w.id); const stale = u && moving && Date.now() - (again.get(u.uid) || 0) > 120e3;
          if (!u) { const o = moving && bot ? await oldAccount(b) : null; u = db.byTg(w.id); if (!u) { const known = o && db.user(o.uid); if (known && known.tg === null) { db.run('update users set tg = ? where uid = ?', w.id, o.uid); u = db.user(o.uid); } else u = db.addUser({ ...(o && !known ? { uid: o.uid } : {}), tg: w.id, name: w.name, un: w.un }); } if (o && o.uid === u.uid) await bring(u.uid, o.at); }
          else if (stale && bot) { again.set(u.uid, Date.now()); const job = oldAccount(b).then(o => o && o.uid === u.uid && bring(u.uid, o.at)); if (u.moved) job.catch(e => log.error('bring', e.message)); else await job; }
          db.seen(u.uid, w.name, w.un); tellBot('/in/seen', { id: w.id, first_name: w.name, username: w.un }); return grant(u);
        };
        const p = (opening.get(w.id) || Promise.resolve()).catch(() => {}).then(run); opening.set(w.id, p); return p.finally(() => { if (opening.get(w.id) === p) opening.delete(w.id); });
      }
      const uid = check(S, b.token); if (uid && db.user(uid)) return grant(db.user(uid)); throw plain('auth');
    }
    const uid = check(S, b.token); if (uid && db.user(uid)) { db.run('update users set seen = ? where uid = ?', Date.now(), uid); return grant(db.user(uid), 400); }
    if (typeof b.sb === 'string' && moving) { const id = b.sb.length < 5000 && await from.who(b.sb); if (id) { const u = db.user(id) || db.addUser({ uid: id }); if (u.tg !== null) throw plain('auth'); await bring(id, b.sb); return grant(u, 400); } }
    if (b.guest) { if (many('g' + ip, 20)) throw plain('rate_limit'); return grant(db.addUser({ name: b.name }), 400); } // outside Telegram: an account of this browser
    return { none: true };
  }
  // ---- questions and answers ----
  const API = {
    mark: (u, b) => db.mark(u, b.k), rooms: u => db.rooms(u), room_create: (u, b) => db.create(u, b.name), room_pet: (u, b) => { const p = db.pet(u, b.room, b.delta, b.set, b.init); push(p.id, { t: 'pet', pet: p.pet, pet_at: p.pet_at }); return p; },
    room_card: (u, b) => { db.card(u, b.room, b.pet); return { ok: true }; },
    invite: async (u, b) => { const p = db.card(u, b.room, b.pet), me = db.user(u); return (me.tg && await tellBot('/in/invite', { to: me.tg, code: p.code, name: p.a_name || me.name, animal: p.card.animal, pet: p.card.petName, lang: b.lang })) || { none: true }; }, // a ready message with a picture for Telegram's own share window
    room_join: (u, b, ip) => { const had = db.one('select b from pairs where code = ?', String(b.code || '').trim().toUpperCase())?.b, p = db.join(u, b.code, b.name, ip); if (p.error) return p; if (!had) { push(p.id, { t: 'pair', row: p }); const to = db.user(p.a)?.tg; if (to && !status(p.id, p.a)) tellBot('/in/turn', { k: 'came', to, from: p.b_name || db.user(u)?.name || '', room: p.id }); } return p; },
    room_leave: (u, b) => { const p = db.leave(u, b.room); if (p) { db.wipe(p.id); for (const c of [...everyone(p.id)]) { if (c.uid !== u) put(c, { t: 'left' }); rooms.get(p.id)?.delete(c); c.room = null; } rooms.delete(p.id); } return { ok: true }; },
    send: (u, b) => { const k = typeof b.x === 'string' && b.x.length < 40 ? u + b.x : null, was = k && nonces.get(k); if (was) return was; const row = db.send(u, b.room, b.kind, b.body); if (k) { nonces.set(k, row); if (nonces.size > 5000) nonces.delete(nonces.keys().next().value); } push(b.room, { t: 'msg', row }); return row; }, // x: the same message sent twice by a poor connection is kept once
    history: (u, b) => db.history(u, b.room), board: (u, b) => db.board(u, b.room), later: (u, b) => db.later(u, b.room, b.after), duel: (u, b) => db.duel(u, b.room, b.g), unread: (u, b) => ({ n: db.unread(u, b.room, b.since) }),
    link: (u, b) => { if (!PATH.test(b.path || '')) throw plain('bad'); db.must(u, b.path.split('/')[0]); const e = Math.floor(Date.now() / 1000) + 7200; return { url: `/f/${b.path}?e=${e}&s=${sign(S, b.path, e)}`, till: e * 1000 }; },
    turn: async (u, b) => { // "your turn" in Telegram: only to the person of this home, and only while they are away
      if (!['chess', 'sea', 'jig'].includes(b.g) || !['new', 'turn'].includes(b.k)) throw plain('bad'); const p = db.must(u, b.room, true), o = p.a === u ? p.b : p.a, to = db.user(o)?.tg; if (!to || status(p.id, o)) return { sent: false }; const me = db.user(u); return await tellBot('/in/turn', { from: me?.name || (p.a === u ? p.a_name : p.b_name) || '', to, room: p.id, g: b.g, k: b.k }) || { sent: false };
    },
  };
  const body = async (q, max) => { let n = 0; const L = []; for await (const c of q) { n += c.length; if (n > max) throw plain('too_big'); L.push(c); } return Buffer.concat(L).toString(); };
  async function upload(q, u, url, ip) {
    void ip; const id = url.searchParams.get('room'), ext = url.searchParams.get('ext'); if (!Object.hasOwn(MIME, ext || '')) throw plain('media'); db.mayUpload(u, id); if (Number(q.headers['content-length']) > LIMIT.file) throw plain('too_big');
    const path = `${id}/${u}/${Date.now().toString(36)}${randomBytes(5).toString('hex')}.${ext}`, f = join(dir, 'media', path), tmp = f + '.tmp'; mkdirSync(dirname(f), { recursive: true }); let n = 0;
    try { await pipeline(q, new Transform({ transform(c, _, cb) { n += c.length; cb(n > LIMIT.file ? plain('too_big') : null, c); } }), createWriteStream(tmp)); if (!n) throw plain('media'); db.must(u, id, true); renameSync(tmp, f); db.addFile(path, id, u, n); return { path }; } catch (e) { rmSync(tmp, { force: true }); throw e; }
  }
  function file(q, s, url) { // pictures, voice and video; phones ask for a video piece by piece (Range)
    const path = decodeURIComponent(url.pathname.slice(3)), no = c => { s.writeHead(c, CORS); s.end(); }; if (!PATH.test(path) || !signed(S, path, url.searchParams.get('e'), url.searchParams.get('s'))) return no(403); const f = join(dir, 'media', path); let st; try { st = statSync(f); } catch { return no(404); }
    const h = { ...CORS, 'content-type': MIME[path.split('.').pop()], 'x-content-type-options': 'nosniff', 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=31536000, immutable', 'cross-origin-resource-policy': 'cross-origin', 'content-security-policy': "default-src 'none'" }, m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ''); let a = 0, z = st.size - 1, code = 200;
    if (m && (m[1] || m[2])) { if (m[1]) { a = +m[1]; if (m[2]) z = Math.min(z, +m[2]); } else a = Math.max(0, st.size - m[2]); if (a > z) { s.writeHead(416, { ...CORS, 'content-range': `bytes */${st.size}` }); return s.end(); } code = 206; h['content-range'] = `bytes ${a}-${z}/${st.size}`; }
    h['content-length'] = z - a + 1; s.writeHead(code, h); if (q.method === 'HEAD') return s.end(); bytesOut += z - a + 1; pipeline(createReadStream(f, { start: a, end: z }), s).catch(() => {}); // the phone went away
  }
  const ipOf = q => String(q.headers['x-real-ip'] || String(q.headers['x-forwarded-for'] || '').split(',').pop() || q.socket.remoteAddress || '').trim().slice(0, 60);
  const http = createServer({ requestTimeout: 300000, headersTimeout: 15000, keepAliveTimeout: 65000 }, async (q, s) => {
    const end = (c, o) => { if (s.headersSent) return; s.writeHead(c, { ...CORS, 'content-type': 'application/json', 'cache-control': 'no-store' }); s.end(JSON.stringify(o)); };
    try {
      if (q.method === 'OPTIONS') return end(204, {}); const url = new URL(q.url, 'http://x'), ip = ipOf(q); if (url.pathname.startsWith('/f/') && ['GET', 'HEAD'].includes(q.method)) return file(q, s, url);
      if (q.method !== 'POST') return end(200, { ok: true, online: wss.clients.size }); if (many('i' + ip, 12000)) return end(429, { error: 'rate_limit' });
      if (url.pathname === '/in/old') { if (!innerOk(token, q.headers['x-inner'])) return end(403, { error: 'auth' }); const b = JSON.parse(await body(q, 12000)); if (!from) return end(200, { off: true }); if (await from.who(b.at) !== b.uid) return end(200, { error: 'who' }); let u = db.byTg(b.tg); if (!u) { const k = db.user(b.uid); if (k && k.tg === null) { db.run('update users set tg = ? where uid = ?', b.tg, b.uid); u = db.user(b.uid); } else if (!k) u = db.addUser({ uid: b.uid, tg: b.tg, name: b.name, un: b.un }); } if (u?.uid !== b.uid) return end(200, { error: 'other' }); return end(200, await bring(b.uid, b.at)); }
      if (url.pathname === '/in/peek') return innerOk(token, q.headers['x-inner']) ? end(200, db.peek(null, JSON.parse(await body(q, 2000)).code, null)) : end(403, { error: 'auth' });
      if (url.pathname === '/in/steps') return innerOk(token, q.headers['x-inner']) ? end(200, { list: db.steps() }) : end(403, { error: 'auth' });
      if (url.pathname === '/in/couples') return innerOk(token, q.headers['x-inner']) ? end(200, { list: db.couples() }) : end(403, { error: 'auth' });
      if (url.pathname === '/in/stats') return innerOk(token, q.headers['x-inner']) ? end(200, { ...db.stats(), online: new Set([...wss.clients].map(c => c.uid).filter(Boolean)).size }) : end(403, { error: 'auth' });
      if (url.pathname === '/up') { const u = check(S, q.headers['x-token']); if (!u || !db.user(u)) return end(401, { error: 'auth' }); if (many('f' + u, 40)) return end(429, { error: 'rate_limit' }); return end(200, await upload(q, u, url, ip)); }
      if (url.pathname !== '/api') return end(404, { error: 'bad' }); const b = JSON.parse(await body(q, 40000)); if (!b || typeof b !== 'object') return end(400, { error: 'bad' });
      if (b.m === 'login') return end(200, await login(b, ip)); if (b.m === 'peek') { const u = check(S, b.token); return end(200, db.peek(u && db.user(u) ? u : null, b.code, ip)); } const f = Object.hasOwn(API, b.m) ? API[b.m] : null; if (!f) return end(400, { error: 'bad' }); const u = check(S, b.token); if (!u || !db.user(u)) return end(401, { error: 'auth' }); if (many('u' + u, 600)) return end(429, { error: 'rate_limit' }); const r = await f(u, b, ip); return end(200, r);
    } catch (e) { if (e.plain) return end(e.message === 'auth' ? 401 : 200, { error: e.message }); if (e instanceof SyntaxError) return end(400, { error: 'bad' }); if (e.code !== 'ECONNRESET' && e.code !== 'ERR_STREAM_PREMATURE_CLOSE') log.error('api', e.message); end(503, { error: 'later' }); }
  });
  const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 16384, perMessageDeflate: false });
  wss.on('connection', c => {
    c.alive = true; c.n = 0; const late = setTimeout(() => c.uid || c.terminate(), 10000); c.on('pong', () => { c.alive = true; }); c.on('error', () => {}); c.on('close', () => { clearTimeout(late); unsub(c); });
    c.on('message', m => {
      c.alive = true; let o; try { o = JSON.parse(m); } catch { return; } if (!o || typeof o !== 'object') return; if (o.ping) return put(c, { t: 'pong' }); if (++c.n > 400) return; // in ten seconds
      if (o.token) { const u = check(S, o.token); if (!u || !db.user(u)) { put(c, { t: 'auth' }); return c.close(); } if (c.uid && c.uid !== u) return c.close(); c.uid = u; return put(c, { t: 'hello' }); } if (!c.uid) return;
      if ('sub' in o) { unsub(c); if (o.status && typeof o.status === 'object') c.status = o.status; const p = o.sub && db.room(c.uid, o.sub); if (!p) return put(c, { t: 'nosub', id: o.sub }); c.room = p.id; if (!rooms.has(p.id)) rooms.set(p.id, new Set()); rooms.get(p.id).add(c); put(c, { t: 'sub', id: p.id, s: p.b ? status(p.id, p.a === c.uid ? p.b : p.a) : null }); return presence(p.id, c.uid); }
      if (o.track && typeof o.track === 'object') { c.status = o.track; return c.room && presence(c.room, c.uid); }
      if (typeof o.bc === 'string' && c.room && /^[a-z]{1,12}$/.test(o.bc)) for (const x of everyone(c.room)) if (x.uid !== c.uid) put(x, { t: 'bc', e: o.bc, p: { ...(o.p && typeof o.p === 'object' ? o.p : {}), from: c.uid } });
    });
  });
  const T = [setInterval(() => { for (const c of wss.clients) { if (!c.alive) c.terminate(); else { c.alive = false; c.ping(); } } }, 25000), setInterval(() => { for (const c of wss.clients) c.n = 0; }, 10000), setInterval(() => hits.clear(), 60000), setInterval(() => { try { db.backup(); log.log('backup ok', JSON.stringify(db.stats())); } catch (e) { log.error('backup', e.message); } }, DAY)];
  const stop = () => new Promise(r => { T.forEach(clearInterval); for (const c of wss.clients) c.close(1012); setTimeout(() => { for (const c of wss.clients) c.terminate(); http.close(() => { db.close(); r(); }); http.closeAllConnections(); }, 150); });
  return new Promise(r => http.listen(port, () => r({ db, http, wss, rooms, stop, port: http.address().port, sent: () => bytesOut, url: 'http://localhost:' + http.address().port })));
}
