// BIRGA — partner link: pairing by invite code, chat, shared pet, presence.
// Backend: Supabase (Postgres + Row Level Security + Realtime). Anonymous sign-in,
// so nobody needs a password; only the two paired players can read their rows.
// A local transport (BroadcastChannel + localStorage) is used for testing with ?net=local.
import { NET_CONFIG } from './config.js?v=4';
import { ANIMALS } from './data.js?v=4';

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
  if (src.outfit && typeof src.outfit === 'object') { o.outfit = {}; for (const k of ['hat', 'glasses', 'shirt', 'neck']) o.outfit[k] = typeof src.outfit[k] === 'string' ? src.outfit[k].slice(0, 24) : 'none'; }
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

class Emitter {
  constructor() { this.l = {}; }
  on(n, f) { (this.l[n] ||= []).push(f); return () => { this.l[n] = this.l[n].filter(x => x !== f); }; }
  emit(n, ...a) { (this.l[n] || []).forEach(f => { try { f(...a); } catch (e) { console.warn(e); } }); }
}

// ---------- Supabase transport ----------
class SupabaseNet extends Emitter {
  constructor(cfg) { super(); this.cfg = cfg; this.pair = null; this.uid = null; this.ready = false; }
  async init() {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
    this.sb = createClient(this.cfg.url, this.cfg.key, { auth: { persistSession: true, storageKey: 'birga.auth', autoRefreshToken: true } });
    const { data: { session } } = await this.sb.auth.getSession();
    if (session) this.useSession(session);
    this.sb.auth.onAuthStateChange((_e, s) => { if (s?.access_token) this.sb.realtime.setAuth(s.access_token); });
    this.ready = true;
    if (session) await this.loadPair(); else this.setPair(null);
    // live events are lost while the phone is locked or the connection drops: ask again afterwards
    const again = () => { if (!document.hidden) this.sync(); };
    document.addEventListener('visibilitychange', again); addEventListener('online', again);
    setInterval(() => { if (this.pair && (!this.pair.b || !this.live())) again(); }, 8000);
    return true;
  }
  useSession(s) { this.uid = s.user.id; this.sb.realtime.setAuth(s.access_token); }
  // The account is made when the player first pairs up, not when the game opens: Supabase allows 30 new
  // anonymous accounts an hour per address, and many phones share one mobile operator address.
  async signIn() {
    if (this.uid) return;
    const { data, error } = await this.sb.auth.signInAnonymously();
    if (error) throw new Error(error.status === 429 ? 'rate_limit' : this.err(error));
    this.useSession(data.session);
  }
  err(e) { const m = e?.message || String(e); return m.match(/not_found|own_code|full|already_paired|rate_limit/)?.[0] || m; }
  async loadPair() {
    const { data, error } = await this.sb.from('pairs').select('*').or(`a.eq.${this.uid},b.eq.${this.uid}`).order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (error) throw error;
    this.setPair(data || null); return this.pair;
  }
  live() { return !!this.chReady && this.ch?.state === 'joined' && this.sb.realtime.isConnected(); }
  // fetch what the live channel may have missed: partner joined or left, pet, messages
  async sync() {
    if (!this.uid || this.syncing) return; this.syncing = true;
    try {
      const had = this.pair;
      const { data: p, error } = await this.sb.from('pairs').select('*').or(`a.eq.${this.uid},b.eq.${this.uid}`).order('created_at', { ascending: false }).limit(1).maybeSingle();
      if (error || this.pair?.id !== had?.id) return; // offline, or paired/left meanwhile
      if (p?.id !== had?.id || p?.b !== had?.b) { this.setPair(p || null); if (had?.b && !p) this.emit('left'); return; }
      if (!p?.b) return;
      this.pair = p; if (p.pet && p.pet.by !== this.uid) this.emit('pet', p.pet, p.pet_at);
      this.emit('history', await this.history()); this.emit('widgets', await this.widgets());
    } catch { /* still offline: the next try will do */ } finally { this.syncing = false; }
  }
  setPair(p) {
    const changed = (p?.id || null) !== (this.pair?.id || null);
    this.pair = p; if (changed) this.subscribe(); this.emit('pair', p);
  }
  async createPair(name) { await this.signIn(); const { data, error } = await this.sb.rpc('create_pair', { p_name: name }); if (error) throw new Error(this.err(error)); this.setPair(data); return data; }
  async joinPair(code, name) { await this.signIn(); const { data, error } = await this.sb.rpc('join_pair', { p_code: code, p_name: name }); if (error || data?.error) throw new Error(this.err(error || data.error)); this.setPair(data); this.broadcast('joined', { name }); return data; }
  async leavePair() { this.broadcast('left', {}); const { error } = await this.sb.rpc('leave_pair'); if (error) throw new Error(this.err(error)); this.setPair(null); }
  async history(limit = 80) {
    if (!this.pair) return [];
    const { data, error } = await this.sb.from('messages').select('*').eq('pair_id', this.pair.id).not('body', 'like', '{"w"%').order('id', { ascending: false }).limit(limit);
    if (error) throw error; return (data || []).reverse();
  }
  async widgets(limit = 400) {
    if (!this.pair?.b) return [];
    const { data, error } = await this.sb.from('messages').select('*').eq('pair_id', this.pair.id).eq('kind', 'act').like('body', '{"w"%').order('id', { ascending: false }).limit(limit);
    if (error) throw error; return (data || []).reverse();
  }
  async send(kind, body) { if (!this.pair?.b) return; const { error } = await this.sb.from('messages').insert({ pair_id: this.pair.id, kind, body: String(body).slice(0, 500) }); if (error) throw new Error(this.err(error)); if (!this.live()) this.sync(); }
  async applyPet(delta, set, init) { const { data, error } = await this.sb.rpc('pet_apply', { p_delta: delta || {}, p_set: set || {}, p_init: init || null }); if (error) throw new Error(this.err(error)); if (this.pair?.id === data?.id) this.pair = data; return data; }
  broadcast(event, payload) { this.ch?.send({ type: 'broadcast', event, payload: { ...payload, from: this.uid } }); }
  track(status) { this.status = status; if (this.chReady) this.ch.track(status); }
  subscribe() {
    if (this.ch) { this.sb.removeChannel(this.ch); this.ch = null; this.chReady = false; }
    const p = this.pair; if (!p) return;
    const ch = this.sb.channel('pair:' + p.id, { config: { private: true, presence: { key: this.uid }, broadcast: { self: false } } });
    ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `pair_id=eq.${p.id}` }, e => this.emit(isWidget(e.new) ? 'widget' : 'message', e.new))
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'pairs', filter: `id=eq.${p.id}` }, e => { const was = this.pair; this.pair = e.new; if (!was?.b && e.new.b) this.emit('pair', e.new); if (e.new.pet && e.new.pet.by !== this.uid) this.emit('pet', e.new.pet, e.new.pet_at); })
      .on('broadcast', { event: 'typing' }, e => this.emit('typing', e.payload))
      .on('broadcast', { event: 'left' }, () => { this.setPair(null); this.emit('left'); })
      .on('broadcast', { event: 'joined' }, () => this.loadPair())
      .on('presence', { event: 'sync' }, () => this.emit('presence', this.partnerPresence()))
      .subscribe(st => { if (st === 'SUBSCRIBED') { this.chReady = true; if (this.status) ch.track(this.status); this.emit('online', true); this.sync(); } if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') { this.chReady = false; this.emit('online', false); } });
    this.ch = ch;
  }
  partnerPresence() { const s = this.ch?.presenceState() || {}; for (const [k, v] of Object.entries(s)) if (k !== this.uid && v?.length) return v[v.length - 1]; return null; }
}

// ---------- Local transport (two tabs of the same browser; for testing) ----------
class LocalNet extends Emitter {
  constructor() { super(); this.bc = new BroadcastChannel('birga-net'); this.pair = null; this.ready = false; this.others = {}; }
  db() { try { return JSON.parse(localStorage.getItem('birga.net.db')) || { pairs: [], msgs: [] }; } catch { return { pairs: [], msgs: [] }; } }
  put(d) { localStorage.setItem('birga.net.db', JSON.stringify(d)); }
  async init() {
    this.uid = sessionStorage.getItem('birga.uid') || (crypto.randomUUID?.() || String(Math.random()).slice(2)); sessionStorage.setItem('birga.uid', this.uid);
    this.bc.onmessage = ({ data: m }) => {
      if (m.from === this.uid) return;
      if (m.t === 'msg' && m.row.pair_id === this.pair?.id) this.emit(isWidget(m.row) ? 'widget' : 'message', m.row);
      // the row travels with the message: another tab's localStorage may lag behind the channel
      if (m.t === 'pair' && m.row && (m.row.a === this.uid || m.row.b === this.uid)) { this.pair = m.row; this.emit('pair', this.pair); }
      if (m.t === 'pair' && !m.row && m.id === this.pair?.id) { this.pair = null; this.emit('left'); this.emit('pair', null); }
      if (m.t === 'pet' && m.id === this.pair?.id) { this.pair.pet = m.pet; this.pair.pet_at = m.pet_at; this.emit('pet', m.pet, m.pet_at); }
      if (m.t === 'bc' && m.id === this.pair?.id) this.emit(m.event, m.payload);
      if (m.t === 'track' && m.id === this.pair?.id) { this.partner = m.status; this.emit('presence', m.status); }
    };
    this.ready = true; await this.loadPair(); setInterval(() => this.status && this.track(this.status), 4000); return true;
  }
  async loadPair() { this.pair = this.db().pairs.find(p => p.a === this.uid || p.b === this.uid) || null; this.emit('pair', this.pair); return this.pair; }
  async createPair(name) { const d = this.db(); d.pairs = d.pairs.filter(p => !(p.a === this.uid && !p.b)); const p = { id: String(Date.now()), code: Math.random().toString(16).slice(2, 8).toUpperCase(), a: this.uid, a_name: name, b: null, b_name: null, pet: null, pet_at: null, created_at: new Date().toISOString() }; d.pairs.push(p); this.put(d); this.pair = p; this.emit('pair', p); return p; }
  async joinPair(code, name) { const d = this.db(); const p = d.pairs.find(x => x.code === code.trim().toUpperCase()); if (!p) throw new Error('not_found'); if (p.a === this.uid) throw new Error('own_code'); if (p.b && p.b !== this.uid) throw new Error('full'); p.b = this.uid; p.b_name = name; this.put(d); this.pair = p; this.bc.postMessage({ t: 'pair', row: p, from: this.uid }); this.emit('pair', p); return p; }
  async leavePair() { const d = this.db(), id = this.pair?.id; d.pairs = d.pairs.filter(p => p.id !== id); this.put(d); this.pair = null; this.bc.postMessage({ t: 'pair', id, from: this.uid }); this.emit('pair', null); }
  async history() { return this.db().msgs.filter(m => m.pair_id === this.pair?.id && !isWidget(m)).slice(-80); }
  async widgets() { return this.db().msgs.filter(m => m.pair_id === this.pair?.id && isWidget(m)).slice(-400); }
  async send(kind, body) { if (!this.pair?.b) return; const d = this.db(); const row = { id: Date.now() + Math.random(), pair_id: this.pair.id, sender: this.uid, kind, body: String(body).slice(0, 500), created_at: new Date().toISOString() }; d.msgs.push(row); this.put(d); this.bc.postMessage({ t: 'msg', row, from: this.uid }); this.emit(isWidget(row) ? 'widget' : 'message', row); }
  async applyPet(delta, set, init) {
    const d = this.db(); const p = d.pairs.find(x => x.id === this.pair?.id && x.b); if (!p) throw new Error('not_found');
    const r = mergePet(p.pet, p.pet_at, delta, set, init, this.uid, Date.now()); p.pet = r.pet; p.pet_at = r.pet_at; this.put(d);
    this.bc.postMessage({ t: 'pet', id: p.id, pet: r.pet, pet_at: r.pet_at, from: this.uid }); this.pair = p; return p;
  }
  broadcast(event, payload) { this.bc.postMessage({ t: 'bc', id: this.pair?.id, event, payload: { ...payload, from: this.uid }, from: this.uid }); }
  track(status) { this.status = status; if (this.pair) this.bc.postMessage({ t: 'track', id: this.pair.id, status, from: this.uid }); }
  partnerPresence() { return this.partner || null; }
}

export function createNet() {
  const q = new URLSearchParams(location.search);
  if (q.get('net') === 'local') return new LocalNet();
  if (NET_CONFIG.url && NET_CONFIG.key) return new SupabaseNet(NET_CONFIG);
  return null;
}
