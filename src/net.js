// BIRGA — partner link: pairing by invite code, chat, shared pet, presence.
// Backend: Supabase (Postgres + Row Level Security + Realtime). Anonymous sign-in,
// so nobody needs a password; only the two paired players can read their rows.
// A local transport (BroadcastChannel + localStorage) is used for testing with ?net=local.
import { NET_CONFIG } from './config.js?v=28';
import { ANIMALS } from './data.js?v=28';

// ---------- shared pet model ----------
// The pair row holds the pet as it was at pet_at; needs then decay at fixed rates, so every client
// can compute the current value. Clients never write the pet directly: they send deltas (+20 hunger)
// and field changes to pet_apply(), which locks the row, decays, adds and saves in one step, so two
// people feeding at the same moment both count. supabase/schema.sql mirrors mergePet() in SQL.
export const NEED_KEYS = ['hunger', 'happy', 'hygiene', 'energy'];
const NEED_FLOOR = { hunger: 12, happy: 15, hygiene: 12, energy: 10 };
const NEED_RATE = { hunger: 6, happy: 4, hygiene: 3.5, energy: 4 }; // points per hour
const NEED_DEFAULT = { hunger: 72, happy: 80, hygiene: 70, energy: 85 };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const r2 = x => Math.round(x * 100) / 100;
export function decayNeeds(n, hours, sleeping, lampOn) {
  const o = {}, h = clamp(hours || 0, 0, 72);
  for (const k of NEED_KEYS) {
    let v = Number(n?.[k]); if (!Number.isFinite(v)) v = NEED_DEFAULT[k]; v = clamp(v, 0, 100);
    if (k === 'energy' && sleeping) v = Math.min(100, v + (lampOn ? 8 : 30) * h);
    else if (v > NEED_FLOOR[k]) v = Math.max(NEED_FLOOR[k], v - NEED_RATE[k] * h);
    o[k] = v;
  }
  return o;
}
// whitelist of fields a player may set on the shared pet
export function petFields(src) {
  const o = {}; if (!src || typeof src !== 'object') return o;
  if (ANIMALS.some(a => a.id === src.animal)) o.animal = src.animal;
  if (typeof src.petName === 'string' && src.petName.trim()) o.petName = src.petName.trim().slice(0, 16);
  if (src.outfit && typeof src.outfit === 'object') { o.outfit = {}; for (const k of ['hat', 'glasses', 'shirt', 'neck', 'back', 'skin', 'hand']) o.outfit[k] = typeof src.outfit[k] === 'string' ? src.outfit[k].slice(0, 24) : 'none'; }
  if ('sleeping' in src) o.sleeping = Number.isFinite(src.sleeping) && src.sleeping > 0 ? src.sleeping : null;
  if (typeof src.lampOn === 'boolean') o.lampOn = src.lampOn;
  return o;
}
export function mergePet(pet, petAt, delta, set, init, uid, nowMs) {
  let p, needs;
  if (pet && pet.needs) { p = { ...pet }; needs = decayNeeds(pet.needs, (nowMs - Date.parse(petAt)) / 3600000, pet.sleeping, pet.lampOn); }
  else { if (!init) throw new Error('no_pet'); p = petFields(init); needs = decayNeeds(init.needs, 0); }
  for (const k of NEED_KEYS) { const d = Number(delta?.needs?.[k]); if (Number.isFinite(d)) needs[k] = clamp(needs[k] + clamp(d, -100, 100), 0, 100); }
  for (const k of NEED_KEYS) needs[k] = r2(needs[k]);
  p = { ...p, ...petFields(set), needs, by: uid, v: (p.v || 0) + 1 };
  return { pet: p, pet_at: new Date(nowMs).toISOString() };
}


// board widgets travel as 'act' rows whose body starts with {"w": the chat leaves them out
export const isWidget = m => m.kind === 'act' && m.body.startsWith('{"w"');
// moves of the games for two are board rows too, but there can be hundreds of them: they are read apart (duel()), so the newest 400 rows
// of the board never lose a mood or a chair to a chess game. The bodies must start exactly like this.
const DUEL = '{"w":"du"', lane = m => (!isWidget(m) ? 'message' : m.body.startsWith(DUEL) ? 'duel' : 'widget');
const ofDuel = o => `${DUEL},"i":"${o.i}"`, openDuel = g => `${DUEL},"k":"new","g":"${g}"`;

class Emitter {
  constructor() { this.l = {}; }
  on(n, f) { (this.l[n] ||= []).push(f); return () => { this.l[n] = this.l[n].filter(x => x !== f); }; }
  emit(n, ...a) { (this.l[n] || []).forEach(f => { try { f(...a); } catch (e) { console.warn(e); } }); }
}

// ---------- the account of a Telegram user ----------
// The bot checks who opened the app and gives a one-hour pass; the pass is kept under that person's id, so two
// Telegram accounts on one phone never meet, and one person sees the same homes on every device.
class Desk {
  constructor(cfg) { this.cfg = cfg; this.id = cfg.tg.id; this.key = 'birga.pass.' + this.id; try { this.a = JSON.parse(localStorage.getItem(this.key)); } catch { this.a = null; } }
  ok(ms) { return !!this.a?.at && this.a.exp - Date.now() > ms; }
  keep(a) { this.a = a; try { localStorage.setItem(this.key, JSON.stringify(a)); } catch { /* storage unavailable */ } this.onpass?.(a); return a; }
  async ask(more = {}, tries = 4) {
    for (let i = 0; ; i++) {
      let r, o; try { r = await fetch(this.cfg.auth + '/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initData: this.cfg.tg.initData, bk: this.a?.bk, ...more }), signal: AbortSignal.timeout?.(12000) }); o = await r.json(); } catch { /* no connection */ }
      if (r?.ok && o) return o.uid ? this.keep(o) : null; if (r?.status === 401) throw new Error('e_reopen'); if (i >= tries - 1) throw new Error('e_net'); await new Promise(f => setTimeout(f, 1000 * 2 ** i));
    }
  }
  async open() { // the account a device made for itself before is handed over once
    const old = this.cfg.mine?.(); if (!old && this.ok(300e3)) return this.a; const a = await this.ask(old ? { adopt: old } : {}); if (old) this.cfg.given?.(); return a;
  }
  token() { if (this.ok(120e3)) return Promise.resolve(this.a.at); if (!this.a && !this.busy) return Promise.resolve(null); return (this.busy ||= this.ask().then(a => a?.at || null).catch(e => { if (this.ok(0)) return this.a.at; throw e; }).finally(() => { this.busy = null; })); }
}

// ---------- Supabase transport ----------
class SupabaseNet extends Emitter {
  constructor(cfg) { super(); this.cfg = cfg; this.pair = null; this.uid = null; this.ready = false; }
  async init() {
    const { createClient } = await import('./vendor/supabase-2.49.4.js'); // our own copy (tools/vendor.md): the chat must not depend on another site
    let session = null;
    if (this.cfg.auth && this.cfg.tg) {
      this.desk = new Desk(this.cfg); const a = await this.desk.open(); this.sb ||= createClient(this.cfg.url, this.cfg.key, { accessToken: () => this.desk.token() }); this.desk.onpass = p => this.sb.realtime.setAuth(p.at); if (a) session = { user: { id: a.uid }, access_token: a.at };
      this.guest = async () => { const g = createClient(this.cfg.url, this.cfg.key, { auth: { persistSession: false, autoRefreshToken: false, storageKey: 'birga.guest' } }), { data, error } = await g.auth.signInAnonymously(); if (error) return { error }; const p = await this.desk.ask({ adopt: data.session.refresh_token }); if (!p) throw new Error('e_net'); return { data: { session: { user: { id: p.uid }, access_token: p.at } } }; };
    } else {
      this.sb = createClient(this.cfg.url, this.cfg.key, { auth: { persistSession: true, storageKey: 'birga.auth', autoRefreshToken: true } });
      session = (await this.sb.auth.getSession()).data.session; this.sb.auth.onAuthStateChange((_e, s) => { if (s?.access_token) this.sb.realtime.setAuth(s.access_token); });
      this.guest = () => this.sb.auth.signInAnonymously();
    }
    if (session) this.useSession(session);
    this.ready = true;
    if (session) await this.loadPair(); else this.setPair(null);
    // live events are lost while the phone is locked or the connection drops: ask again afterwards
    let next = 0, gap = 8000; const again = () => { if (!document.hidden) this.sync(); };
    document.addEventListener('visibilitychange', again); addEventListener('online', again);
    // without the live channel the server is asked now and then, more and more rarely: 8 s … 40 s
    setInterval(() => { const live = this.live(); if (live) gap = 8000; if (document.hidden || !this.pair || (this.pair.b && live) || Date.now() < next) return; next = Date.now() + (live ? 20000 : gap); gap = Math.min(40000, gap * 1.4); again(); }, 4000);
    return true;
  }
  useSession(s) { this.uid = s.user.id; this.sb.realtime.setAuth(s.access_token); }
  // The account is made when the player first pairs up, not when the game opens: Supabase allows 30 new
  // anonymous accounts an hour per address, and many phones share one mobile operator address.
  async signIn() {
    if (this.uid) return;
    const { data, error } = await this.guest();
    if (error) throw new Error(error.status === 429 ? 'rate_limit' : this.err(error));
    this.useSession(data.session);
  }
  err(e) { const m = e?.message || String(e); return m.match(/not_found|own_code|full|already_paired|rate_limit|too_many|e_server/)?.[0] || m; }
  // every room (pair row) of this account; the game shows one of them: `want`
  async loadPair() {
    this.all = await this.rows(); this.emit('rooms', this.all); // the listener may set `want`
    this.verified = true; this.setPair(this.all.find(p => p.id === this.want) || null); return this.pair;
  }
  async rows() {
    const { data, error } = await this.sb.from('pairs').select('*').or(`a.eq.${this.uid},b.eq.${this.uid}`).order('created_at', { ascending: false }).limit(12);
    if (error) throw error; return data || [];
  }
  // new functions work per room; until v7.sql is installed the old ones serve the only room
  async rpc(name, args, old, oldArgs) {
    if (!this.old) { const r = await this.sb.rpc(name, args); if (r.error?.code !== 'PGRST202') return r; this.old = true; }
    return old ? this.sb.rpc(old, oldArgs) : { error: { message: 'e_server' } };
  }
  async unreadIn(id, since) { const { count } = await this.sb.from('messages').select('id', { count: 'exact', head: true }).eq('pair_id', id).neq('sender', this.uid).neq('kind', 'act').gt('created_at', new Date(since || 0).toISOString()); return count || 0; }
  // ---- files: private bucket, <room>/<sender>/<name>; links live one hour ----
  async upload(blob, ext) {
    const path = `${this.pair.id}/${this.uid}/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await this.sb.storage.from('media').upload(path, blob, { contentType: blob.type.split(';')[0], cacheControl: '31536000' });
    if (error) throw new Error(/quota|policy|row-level/i.test(error.message) ? 'media_limit' : /size|large/i.test(error.message) ? 'too_big' : 'media'); return path;
  }
  async mediaUrl(path) {
    const c = (this.links ||= new Map()), h = c.get(path); if (h && h.till > Date.now()) return h.url;
    const { data, error } = await this.sb.storage.from('media').createSignedUrl(path, 3600); if (error) throw new Error('media');
    c.set(path, { url: data.signedUrl, till: Date.now() + 3300000 }); return data.signedUrl;
  }
  async wipeMedia() { // both folders of the room; the rows go with the room itself
    try { for (const u of [this.pair.a, this.pair.b]) for (;;) { const f = `${this.pair.id}/${u}`, { data } = await this.sb.storage.from('media').list(f, { limit: 100 }); if (!data?.length) break; const { error } = await this.sb.storage.from('media').remove(data.map(x => `${f}/${x.name}`)); if (error || data.length < 100) break; } } catch { /* the room is closed anyway */ }
  }
  live() { return !!this.chReady && this.ch?.state === 'joined' && this.sb.realtime.isConnected(); }
  // What this phone already has of the open home: the newest board rows, and the number of the newest row. It is read once; afterwards
  // only later rows are asked for, so a phone with a poor connection does not load the same 400 rows again and again.
  fill() {
    const id = this.pair?.id; if (!id) return Promise.resolve(null); if (this.box?.id === id) return this.box.p; const q = () => this.sb.from('messages').select('*').eq('pair_id', id).order('id', { ascending: false }), box = this.box = { id, w: [], ids: new Set(), last: 0, full: false };
    box.p = (async () => { const n = await q().limit(1), w = await q().eq('kind', 'act').like('body', '{"w"%').not('body', 'like', DUEL + '%').limit(400); if (n.error || w.error) throw n.error || w.error; const had = box.w; box.w = w.data.reverse(); for (const m of box.w) box.ids.add(m.id); box.last = Math.max(box.last, n.data[0]?.id || 0); box.full = true; for (const m of had) if (!box.w.some(x => x.id === m.id)) box.w.push(m); return box; })();
    box.p.catch(() => { if (this.box === box) this.box = null; }); return box.p;
  }
  note(m) { const b = this.box; if (!b || m.pair_id !== b.id || b.ids.has(m.id)) return false; b.ids.add(m.id); b.last = Math.max(b.last, m.id); if (lane(m) === 'widget') { b.w.push(m); if (b.w.length > 420) b.w.splice(0, b.w.length - 400); } return true; }
  async later() { // rows after the newest known one; a little overlap, because rows may be finished in another order than they were numbered
    const b = await this.fill(); if (!b || this.box !== b) return; const fresh = []; for (let i = 0, from = b.last - 200; i < 8; i++) { const { data, error } = await this.sb.from('messages').select('*').eq('pair_id', b.id).gt('id', from).order('id').limit(500); if (error) throw error; if (this.box !== b) return; fresh.push(...data); if (data.length < 500) break; from = data.at(-1).id; }
    if (!b.told) { b.told = true; this.emit('history', await this.history()); this.emit('widgets', b.w.slice()); } const known = b.last, add = fresh.filter(m => !b.ids.has(m.id) && (m.id > known || Date.parse(m.created_at) > Date.now() - 6e5)); for (const m of add) this.note(m); const of = k => add.filter(m => lane(m) === k); if (of('message').length) this.emit('history', of('message')); if (of('widget').length) this.emit('widgets', b.w.slice()); for (const m of of('duel')) this.emit('duel', m);
  }
  // fetch what the live channel may have missed: partner joined or left, pet, messages
  async sync() {
    if (!this.uid || this.syncing) return; this.syncing = true;
    try {
      const had = this.pair;
      if (!had) return; const all = await this.rows(); if (this.pair?.id !== had.id) return; // left meanwhile
      this.all = all; const p = all.find(x => x.id === had.id);
      if (p?.id !== had?.id || p?.b !== had?.b) { this.setPair(p || null); if (had?.b && !p) this.emit('left'); return; }
      if (!p?.b) return;
      this.pair = p; if (p.pet && p.pet.by !== this.uid) this.emit('pet', p.pet, p.pet_at);
      await this.later(); this.emit('synced');
    } catch { /* still offline: the next try will do */ } finally { this.syncing = false; }
  }
  setPair(p) {
    const changed = (p?.id || null) !== (this.pair?.id || null);
    this.pair = p; if (changed) this.box = null; if (changed) this.subscribe(); this.emit('pair', p);
  }
  take(p) { this.want = p?.id || null; this.verified = true; this.all = [...(this.all || []).filter(x => x.id !== p?.id), ...(p ? [p] : [])]; this.setPair(p); return p; }
  async createPair(name) { await this.signIn(); const { data, error } = await this.rpc('room_create', { p_name: name }, 'create_pair', { p_name: name }); if (error) throw new Error(this.err(error)); return this.take(data); }
  async joinPair(code, name) { await this.signIn(); const args = { p_code: code, p_name: name }, { data, error } = await this.rpc('room_join', args, 'join_pair', args); if (error || data?.error) throw new Error(this.err(error || data.error)); const mine = this.pair; if (mine && !mine.b) await this.rpc('room_leave', { p_id: mine.id }).catch(() => {}); this.take(data); this.broadcast('joined', { name }); return data; }
  async leavePair() { const p = this.pair; if (!p) return; if (p.b) await this.wipeMedia(); this.broadcast('left', {}); const { error } = await this.rpc('room_leave', { p_id: p.id }, 'leave_pair'); if (error) throw new Error(this.err(error)); this.all = (this.all || []).filter(x => x.id !== p.id); this.want = null; this.setPair(null); }
  async history(limit = 80) {
    if (!this.pair) return [];
    const { data, error } = await this.sb.from('messages').select('*').eq('pair_id', this.pair.id).not('body', 'like', '{"w"%').order('id', { ascending: false }).limit(limit);
    if (error) throw error; return (data || []).reverse();
  }
  async widgets() { return this.pair?.b ? (await this.fill()).w.slice() : []; }
  // the newest game of one kind: its first row and everything that happened in it
  async duel(g) {
    if (!this.pair?.b) return []; const id = this.pair.id, q = () => this.sb.from('messages').select('*').eq('pair_id', id).eq('kind', 'act'), a = await q().like('body', openDuel(g) + '%').order('id', { ascending: false }).limit(1);
    if (a.error) throw a.error; if (!a.data[0]) return []; const i = JSON.parse(a.data[0].body).i; if (!/^[0-9a-z]+$/.test(i)) return [];
    const b = await q().like('body', ofDuel({ i }) + '%').order('id').limit(1000); if (b.error) throw b.error; return [a.data[0], ...b.data];
  }
  async send(kind, body) { if (!this.pair?.b) return; const { error } = await this.sb.from('messages').insert({ pair_id: this.pair.id, kind, body: String(body).slice(0, 500) }); if (error) throw new Error(this.err(error)); if (!this.live()) this.sync(); }
  async applyPet(delta, set, init) { const { data, error } = await this.rpc('room_pet', { p_id: this.pair?.id, p_delta: delta || {}, p_set: set || {}, p_init: init || null }, 'pet_apply', { p_delta: delta || {}, p_set: set || {}, p_init: init || null }); if (error) throw new Error(this.err(error)); if (this.pair?.id === data?.id) this.pair = data; return data; }
  broadcast(event, payload) { this.ch?.send({ type: 'broadcast', event, payload: { ...payload, from: this.uid } }); }
  track(status) { this.status = status; if (this.chReady) this.ch.track(status); }
  subscribe() {
    if (this.ch) { this.sb.removeChannel(this.ch); this.ch = null; this.chReady = false; }
    const p = this.pair; if (!p) return;
    const ch = this.sb.channel('pair:' + p.id, { config: { private: true, presence: { key: this.uid }, broadcast: { self: false } } });
    ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `pair_id=eq.${p.id}` }, e => { this.note(e.new); this.emit(lane(e.new), e.new); })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'pairs', filter: `id=eq.${p.id}` }, e => { const was = this.pair; this.pair = e.new; if (!was?.b && e.new.b) this.emit('pair', e.new); if (e.new.pet && e.new.pet.by !== this.uid) this.emit('pet', e.new.pet, e.new.pet_at); })
      .on('broadcast', { event: 'typing' }, e => this.emit('typing', e.payload))
      .on('broadcast', { event: 'live' }, e => this.emit('live', e.payload))
      .on('broadcast', { event: 'left' }, () => { this.setPair(null); this.emit('left'); })
      .on('broadcast', { event: 'joined' }, () => this.loadPair())
      .on('presence', { event: 'sync' }, () => this.emit('presence', this.partnerPresence()))
      .subscribe(st => { if (st === 'SUBSCRIBED') { this.chReady = true; if (this.status) ch.track(this.status); this.emit('online', true); this.sync(); } if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') { this.chReady = false; this.emit('online', false); } });
    this.ch = ch;
  }
  partnerPresence() { const s = this.ch?.presenceState() || {}; for (const [k, v] of Object.entries(s)) if (k !== this.uid && v?.length) return v[v.length - 1]; return null; }
}

// ---------- our own server (server/) ----------
// Questions go over plain HTTP; a web socket only tells what is new, so everything still works, a little later, where sockets are blocked.
class HomeNet extends Emitter {
  constructor(cfg) { super(); this.cfg = cfg; this.pair = null; this.uid = null; this.ready = false; this.key = 'birga.home.' + (cfg.tg ? cfg.tg.id : 'guest'); try { this.pass = JSON.parse(localStorage.getItem(this.key)); } catch { this.pass = null; } }
  keep(p) { this.pass = p; this.uid = p.uid; try { localStorage.setItem(this.key, JSON.stringify(p)); } catch { /* storage unavailable */ } return p; }
  async ask(m, o = {}, tries = 3) { // one question; a lost connection is tried again, a refusal is not
    for (let i = 0; ; i++) {
      let r, j; try { r = await fetch(this.cfg.api + '/api', { method: 'POST', body: JSON.stringify({ m, ...(this.pass ? { token: this.pass.token } : {}), ...o }), signal: AbortSignal.timeout?.(m === 'login' ? 25000 : 12000) }); j = await r.json(); } catch { r = null; }
      if (r && r.status < 500 && r.status !== 429 && j) { if (!j.error) return j; if (r.status === 401 && m !== 'login') { await this.login(); if (i < tries - 1) continue; } throw new Error(j.error); }
      if (i >= tries - 1) throw new Error(r?.status === 429 ? 'rate_limit' : 'net'); await new Promise(f => setTimeout(f, 700 * 2 ** i));
    }
  }
  login() { return (this.logging ||= this.enter().finally(() => { this.logging = null; })); }
  async enter() {
    if (this.cfg.tg) { const old = this.cfg.mine?.(); let p; try { p = await this.ask('login', { initData: this.cfg.tg.initData, ...(old ? { adopt: old } : {}) }, 4); } catch (e) { throw new Error(e.message === 'auth' ? 'e_reopen' : 'e_net'); } if (old) this.cfg.given?.(); return this.keep(p); }
    let p = this.pass ? await this.ask('login') : null; if (!p?.uid) { const sb = await this.before(); p = sb ? await this.ask('login', { sb }) : null; if (p?.uid) try { localStorage.setItem('birga.auth.old', localStorage.getItem('birga.auth')); localStorage.removeItem('birga.auth'); } catch { /* ignore */ } } return p?.uid ? this.keep(p) : null;
  }
  async before() { // a browser that played before our own server: its old pass is renewed once and shown there
    let a; try { a = JSON.parse(localStorage.getItem('birga.auth')); } catch { return null; } if (!a?.refresh_token) return null; if (a.expires_at * 1000 > Date.now() + 120e3) return a.access_token;
    const r = await fetch(this.cfg.url + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: this.cfg.key, 'content-type': 'application/json' }, body: JSON.stringify({ refresh_token: a.refresh_token }) }); if (r.status >= 500) throw new Error('e_net'); const n = await r.json(); if (!n.access_token) return null; localStorage.setItem('birga.auth', JSON.stringify(n)); return n.access_token;
  }
  async init() {
    if (!this.uid) await this.login(); this.ready = true; if (this.uid) await this.loadPair(); else this.setPair(null); if (this.set) return true; this.set = true;
    const back = () => { if (document.hidden) return; if (this.pair && !this.live()) { this.wait = 0; this.dial(); } this.sync(); }; document.addEventListener('visibilitychange', back); addEventListener('online', back);
    let next = 0, gap = 8000; // without the live channel the server is asked now and then, more and more rarely: 8 s … 40 s
    setInterval(() => { const live = this.live(); if (live) gap = 8000; if (document.hidden || !this.pair) return; if (!live) this.dial(); if ((this.pair.b && live) || Date.now() < next) return; next = Date.now() + (live ? 20000 : gap); gap = Math.min(40000, gap * 1.4); this.sync(); }, 4000);
    setInterval(() => { const w = this.ws; if (w?.readyState !== 1 || document.hidden) return; if (this.heard < Date.now() - 45000) return w.close(); w.send('{"ping":1}'); }, 20000); return true;
  }
  // ---- the live channel
  live() { return !!this.on && this.ws?.readyState === 1; }
  dial() {
    if (!this.pair || !this.pass || this.ws?.readyState === 0 || this.ws?.readyState === 1 || Date.now() < (this.next || 0)) return; this.wait = Math.min(30000, (this.wait || 500) * 2); this.next = Date.now() + this.wait; let w; try { w = new WebSocket(this.cfg.api.replace(/^http/, 'ws') + '/ws'); } catch { return; } this.ws = w; this.on = false;
    const slow = setTimeout(() => { if (w.readyState === 0) w.close(); }, 12000), say = o => w.readyState === 1 && w.send(JSON.stringify(o)); this.say = say; w.onopen = () => { clearTimeout(slow); this.heard = Date.now(); say({ token: this.pass.token }); this.sub(); };
    w.onclose = () => { clearTimeout(slow); if (this.ws !== w) return; const was = this.on; this.on = this.caught = false; this.partner = null; if (was) { this.emit('online', false); this.emit('presence', null); this.next = 0; setTimeout(() => this.dial(), 400 + Math.random() * 1500); } }; w.onerror = () => {};
    w.onmessage = e => {
      this.heard = Date.now(); let o; try { o = JSON.parse(e.data); } catch { return; } if (o.t === 'auth') return void this.login().catch(() => {});
      if (o.t === 'sub') { if (o.id !== this.pair?.id) return; this.on = true; this.caught = false; this.wait = 0; this.partner = o.s; if (this.status) say({ track: this.status }); this.emit('online', true); this.emit('presence', o.s); return void this.sync(); } if (o.t === 'nosub') return void (o.id === this.pair?.id && this.sync()); if (!this.pair || !this.on) return;
      if (o.t === 'msg' && o.row.pair_id === this.pair.id) { this.note(o.row); this.emit(lane(o.row), o.row); } else if (o.t === 'pres') { this.partner = o.s; this.emit('presence', o.s); } else if (o.t === 'bc') this.emit(o.e, o.p);
      else if (o.t === 'pet') { this.pair = { ...this.pair, pet: o.pet, pet_at: o.pet_at }; if (o.pet?.by !== this.uid) this.emit('pet', o.pet, o.pet_at); } else if (o.t === 'pair' && o.row.id === this.pair.id) { const was = this.pair; this.pair = o.row; if (!was.b && o.row.b) { this.emit('pair', o.row); this.sync(); } } else if (o.t === 'left') { this.setPair(null); this.emit('left'); }
    };
  }
  sub() { this.on = this.caught = false; this.partner = null; if (this.ws?.readyState === 1) this.say({ sub: this.pair?.id || null, status: this.status || null }); else this.dial(); }
  broadcast(bc, p) { if (this.live()) this.say({ bc, p }); }
  track(status) { this.status = status; if (this.live()) this.say({ track: status }); }
  partnerPresence() { return this.live() ? this.partner || null : null; }
  // ---- homes
  err(e) { return e?.message || String(e); }
  rows() { return this.ask('rooms'); }
  async loadPair() { this.all = await this.rows(); this.emit('rooms', this.all); this.verified = true; this.setPair(this.all.find(p => p.id === this.want) || null); return this.pair; }
  setPair(p) { const changed = (p?.id || null) !== (this.pair?.id || null); this.pair = p; if (changed) { this.box = null; this.sub(); } this.emit('pair', p); }
  take(p) { this.want = p?.id || null; this.verified = true; this.all = [...(this.all || []).filter(x => x.id !== p?.id), ...(p ? [p] : [])]; this.setPair(p); return p; }
  async signIn(name) { if (!this.uid) { const p = await this.ask('login', { guest: 1, name }); if (!p?.uid) throw new Error('net'); this.keep(p); } }
  async createPair(name) { await this.signIn(name); return this.take(await this.ask('room_create', { name })); }
  async joinPair(code, name) { await this.signIn(name); const p = await this.ask('room_join', { code, name }), mine = this.pair; if (mine && !mine.b && mine.id !== p.id) await this.ask('room_leave', { room: mine.id }).catch(() => {}); return this.take(p); }
  async leavePair() { const p = this.pair; if (!p) return; await this.ask('room_leave', { room: p.id }); this.all = (this.all || []).filter(x => x.id !== p.id); this.want = null; this.setPair(null); }
  async applyPet(delta, set, init) { const p = await this.ask('room_pet', { room: this.pair?.id, delta: delta || {}, set: set || {}, init: init || null }); if (this.pair?.id === p.id) this.pair = p; return p; }
  async unreadIn(room, since) { return (await this.ask('unread', { room, since: since || 0 }, 1)).n; }
  // ---- rows: the board is read once, then only what is new
  fill() { const id = this.pair?.id; if (!id) return Promise.resolve(null); if (this.box?.id === id) return this.box.p; const box = this.box = { id, w: [], ids: new Set(), last: 0 }; box.p = this.ask('board', { room: id }).then(r => { const had = box.w; box.w = r.rows; for (const m of box.w) box.ids.add(m.id); box.last = Math.max(box.last, r.last); for (const m of had) if (!box.w.some(x => x.id === m.id)) box.w.push(m); return box; }); box.p.catch(() => { if (this.box === box) this.box = null; }); return box.p; }
  note(m) { const b = this.box; if (!b || m.pair_id !== b.id || b.ids.has(m.id)) return; b.ids.add(m.id); if (this.caught && this.live()) b.last = Math.max(b.last, m.id); /* only when nothing before it can be missing */ if (lane(m) === 'widget') { b.w.push(m); if (b.w.length > 420) b.w.splice(0, b.w.length - 400); } }
  async later() {
    const b = await this.fill(); if (!b || this.box !== b) return; if (!b.told) { b.told = true; try { this.emit('history', await this.history()); } catch (e) { b.told = false; throw e; } this.emit('widgets', b.w.slice()); }
    const add = []; const w = this.live() ? this.ws : null; for (let i = 0; i < 8; i++) { const L = await this.ask('later', { room: b.id, after: b.last }); if (this.box !== b) return; add.push(...L.filter(m => !b.ids.has(m.id))); if (L.length) b.last = Math.max(b.last, L.at(-1).id); if (L.length < 500) { if (w && w === this.ws) this.caught = true; break; } }
    for (const m of add) this.note(m); const of = k => add.filter(m => lane(m) === k); if (of('message').length) this.emit('history', of('message')); if (of('widget').length) this.emit('widgets', b.w.slice()); for (const m of of('duel')) this.emit('duel', m);
  }
  async sync() {
    if (!this.uid || this.syncing) return; this.syncing = true; try {
      const had = this.pair; if (!had) return; const all = await this.rows(); if (this.pair?.id !== had.id) return; this.all = all; const p = all.find(x => x.id === had.id); if (!p || p.b !== had.b) { this.setPair(p || null); if (had.b && !p) this.emit('left'); if (!p?.b) return; }
      this.pair = p; if (!p.b) return; if (p.pet && p.pet.by !== this.uid) this.emit('pet', p.pet, p.pet_at); await this.later(); this.emit('synced');
    } catch { /* still offline: the next try will do */ } finally { this.syncing = false; }
  }
  async history() { return this.pair ? this.ask('history', { room: this.pair.id }) : []; }
  async widgets() { return this.pair?.b ? (await this.fill()).w.slice() : []; }
  async duel(g) { return this.pair?.b ? this.ask('duel', { room: this.pair.id, g }) : []; }
  async send(kind, body) { if (!this.pair?.b) return; const row = await this.ask('send', { room: this.pair.id, kind, body: String(body).slice(0, 500), x: Math.random().toString(36).slice(2) }); if (!this.live() && row.pair_id === this.pair?.id && !this.box?.ids.has(row.id)) { this.note(row); this.emit(lane(row), row); } }
  turn(g, k) { return this.ask('turn', { room: this.pair?.id, g, k }, 1); }
  peek(code) { return this.ask('peek', { code }, 2); }
  card(pet) { return this.pair && !this.pair.b ? this.ask('room_card', { room: this.pair.id, pet }, 1).catch(() => {}) : Promise.resolve(); } // our pet on the invitation; the home gets it when the partner comes
  async invite(pet, lang) { return this.cfg.tg && this.pair && !this.pair.b ? (await this.ask('invite', { room: this.pair.id, pet, lang }, 1)).id || null : null; }
  mark(k) { const key = `birga.mark.${this.uid}.${k}`; try { if (!this.uid || localStorage.getItem(key)) return; } catch { return; } this.ask('mark', { k }, 1).then(() => localStorage.setItem(key, '1')).catch(() => {}); } // how far people get: told once
  // ---- files
  async upload(blob, ext) { let r, j; try { r = await fetch(`${this.cfg.api}/up?room=${this.pair.id}&ext=${ext}`, { method: 'POST', headers: { 'x-token': this.pass.token }, body: blob }); j = await r.json(); } catch { throw new Error('net'); } if (!j.path) throw new Error(j.error === 'later' ? 'media' : j.error || 'media'); return j.path; }
  async mediaUrl(path) { const c = (this.links ||= new Map()), h = c.get(path); if (h && h.till > Date.now() + 60000) return h.url; const r = await this.ask('link', { path }), url = this.cfg.api + r.url; c.set(path, { url, till: r.till }); return url; }
}

// ---------- Local transport (two tabs of the same browser; for testing) ----------
class LocalNet extends Emitter {
  constructor() { super(); this.bc = new BroadcastChannel('birga-net'); this.pair = null; this.ready = false; this.others = {}; }
  db() { try { return JSON.parse(localStorage.getItem('birga.net.db')) || { pairs: [], msgs: [] }; } catch { return { pairs: [], msgs: [] }; } }
  put(d) { localStorage.setItem('birga.net.db', JSON.stringify(d)); }
  async init() {
    const q = new URLSearchParams(location.search).get('profile'), keep = q ? { getItem: k => localStorage.getItem(k + '.' + q), setItem: (k, v) => localStorage.setItem(k + '.' + q, v) } : sessionStorage;
    this.uid = keep.getItem('birga.uid') || (crypto.randomUUID?.() || String(Math.random()).slice(2)); keep.setItem('birga.uid', this.uid);
    this.bc.onmessage = ({ data: m }) => {
      if (m.from === this.uid) return;
      if (m.t === 'msg' && m.row.pair_id === this.pair?.id) this.emit(lane(m.row), m.row);
      // the row travels with the message: another tab's localStorage may lag behind the channel
      if (m.t === 'pair' && m.row && m.row.id === this.pair?.id) { this.pair = m.row; this.emit('pair', this.pair); }
      if (m.t === 'pair' && !m.row && m.id === this.pair?.id) { this.pair = null; this.emit('left'); this.emit('pair', null); }
      if (m.t === 'pet' && m.id === this.pair?.id) { this.pair.pet = m.pet; this.pair.pet_at = m.pet_at; this.emit('pet', m.pet, m.pet_at); }
      if (m.t === 'bc' && m.id === this.pair?.id) this.emit(m.event, m.payload);
      if (m.t === 'track' && m.id === this.pair?.id) { this.partner = m.status; this.emit('presence', m.status); }
    };
    this.ready = true; await this.loadPair(); setInterval(() => this.status && this.track(this.status), 4000); return true;
  }
  async loadPair() { this.all = this.db().pairs.filter(p => p.a === this.uid || p.b === this.uid).reverse(); this.emit('rooms', this.all); this.verified = true; this.pair = this.all.find(p => p.id === this.want) || null; this.emit('pair', this.pair); return this.pair; }
  take(p) { this.want = p.id; this.verified = true; this.pair = p; this.all = [...(this.all || []).filter(x => x.id !== p.id), p]; this.emit('pair', p); return p; }
  async createPair(name) { const d = this.db(), p = { id: String(Date.now()), code: (Math.random().toString(16) + '000000').slice(2, 8).toUpperCase(), a: this.uid, a_name: name, b: null, b_name: null, pet: null, pet_at: null, created_at: new Date().toISOString() }; d.pairs.push(p); this.put(d); return this.take(p); }
  async joinPair(code, name) { const d = this.db(), p = d.pairs.find(x => x.code === code.trim().toUpperCase()); if (!p) throw new Error('not_found'); if (p.a === this.uid) throw new Error('own_code'); if (p.b && p.b !== this.uid) throw new Error('full'); p.b = this.uid; p.b_name = name; if (!p.pet && p.card) { const r = mergePet(null, null, {}, {}, { ...p.card, sleeping: null }, p.a, Date.now()); p.pet = r.pet; p.pet_at = r.pet_at; } this.put(d); this.bc.postMessage({ t: 'pair', row: p, from: this.uid }); return this.take(p); }
  async peek(code) { const p = this.db().pairs.find(x => x.code === String(code).trim().toUpperCase()), e = !p ? 'not_found' : p.a === this.uid ? 'own_code' : p.b ? 'full' : ''; if (e) throw new Error(e); return { code: p.code, name: p.a_name, animal: p.card?.animal || 'cat', petName: p.card?.petName || '' }; }
  async card(pet) { const d = this.db(), p = d.pairs.find(x => x.id === this.pair?.id && !x.b); if (p) { p.card = pet; this.put(d); } }
  async invite() { return null; } mark() {}
  async leavePair() { const d = this.db(), id = this.pair?.id; d.pairs = d.pairs.filter(p => p.id !== id); this.put(d); this.pair = null; this.want = null; this.all = (this.all || []).filter(p => p.id !== id); this.bc.postMessage({ t: 'pair', id, from: this.uid }); this.emit('pair', null); }
  async unreadIn(id, since) { return this.db().msgs.filter(m => m.pair_id === id && m.sender !== this.uid && m.kind !== 'act' && Date.parse(m.created_at) > (since || 0)).length; }
  async upload(blob, ext) { const path = `${this.pair.id}/${this.uid}/${Date.now().toString(36)}.${ext}`; await (await caches.open('birga-test-media')).put('/media/' + path, new Response(blob, { headers: { 'content-type': blob.type } })); return path; }
  async mediaUrl(path) { const r = await (await caches.open('birga-test-media')).match('/media/' + path); if (!r) throw new Error('media'); return URL.createObjectURL(await r.blob()); }
  async history() { return this.db().msgs.filter(m => m.pair_id === this.pair?.id && !isWidget(m)).slice(-80); }
  async widgets() { return this.db().msgs.filter(m => m.pair_id === this.pair?.id && lane(m) === 'widget').slice(-400); }
  async duel(g) { const all = this.db().msgs.filter(m => m.pair_id === this.pair?.id && lane(m) === 'duel'), a = all.filter(m => m.body.startsWith(openDuel(g))).pop(); return a ? [a, ...all.filter(m => m.body.startsWith(ofDuel(JSON.parse(a.body))))] : []; }
  async send(kind, body) { if (!this.pair?.b) return; const d = this.db(); const row = { id: Date.now() + Math.random(), pair_id: this.pair.id, sender: this.uid, kind, body: String(body).slice(0, 500), created_at: new Date().toISOString() }; d.msgs.push(row); this.put(d); this.bc.postMessage({ t: 'msg', row, from: this.uid }); this.emit(lane(row), row); }
  async applyPet(delta, set, init) {
    const d = this.db(); const p = d.pairs.find(x => x.id === this.pair?.id && x.b); if (!p) throw new Error('not_found');
    const r = mergePet(p.pet, p.pet_at, delta, set, init, this.uid, Date.now()); p.pet = r.pet; p.pet_at = r.pet_at; this.put(d);
    this.bc.postMessage({ t: 'pet', id: p.id, pet: r.pet, pet_at: r.pet_at, from: this.uid }); this.pair = p; return p;
  }
  broadcast(event, payload) { this.bc.postMessage({ t: 'bc', id: this.pair?.id, event, payload: { ...payload, from: this.uid }, from: this.uid }); }
  track(status) { this.status = status; if (this.pair) this.bc.postMessage({ t: 'track', id: this.pair.id, status, from: this.uid }); }
  partnerPresence() { return this.partner || null; }
}

export function createNet(who = {}) {
  const q = new URLSearchParams(location.search);
  if (q.get('net') === 'local') return new LocalNet();
  if (NET_CONFIG.api) return new HomeNet({ ...NET_CONFIG, ...who });
  if (NET_CONFIG.url && NET_CONFIG.key) return new SupabaseNet({ ...NET_CONFIG, ...who, ...(location.hostname === 'localhost' && q.get('auth') ? { auth: q.get('auth') } : {}) }); // ?auth= only for tests
  return null;
}
