// BIRGA — partner link: pairing by invite code, chat, shared pet, presence.
// Backend: Supabase (Postgres + Row Level Security + Realtime). Anonymous sign-in,
// so nobody needs a password; only the two paired players can read their rows.
// A local transport (BroadcastChannel + localStorage) is used for testing with ?net=local.
import { NET_CONFIG } from './config.js';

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
    let { data: { session } } = await this.sb.auth.getSession();
    if (!session) { const r = await this.sb.auth.signInAnonymously(); if (r.error) throw r.error; session = r.data.session; }
    this.uid = session.user.id; this.sb.realtime.setAuth(session.access_token);
    this.sb.auth.onAuthStateChange((_e, s) => { if (s?.access_token) this.sb.realtime.setAuth(s.access_token); });
    this.ready = true;
    await this.loadPair();
    return true;
  }
  err(e) { const m = e?.message || String(e); return m.match(/not_found|own_code|full|already_paired|rate_limit/)?.[0] || m; }
  async loadPair() {
    const { data, error } = await this.sb.from('pairs').select('*').or(`a.eq.${this.uid},b.eq.${this.uid}`).order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (error) throw error;
    this.setPair(data || null); return this.pair;
  }
  setPair(p) {
    const changed = (p?.id || null) !== (this.pair?.id || null);
    this.pair = p; if (changed) this.subscribe(); this.emit('pair', p);
  }
  async createPair(name) { const { data, error } = await this.sb.rpc('create_pair', { p_name: name }); if (error) throw new Error(this.err(error)); this.setPair(data); return data; }
  async joinPair(code, name) { const { data, error } = await this.sb.rpc('join_pair', { p_code: code, p_name: name }); if (error) throw new Error(this.err(error)); this.setPair(data); this.broadcast('joined', { name }); return data; }
  async leavePair() { this.broadcast('left', {}); const { error } = await this.sb.rpc('leave_pair'); if (error) throw new Error(this.err(error)); this.setPair(null); }
  async history(limit = 80) {
    if (!this.pair) return [];
    const { data, error } = await this.sb.from('messages').select('*').eq('pair_id', this.pair.id).order('id', { ascending: false }).limit(limit);
    if (error) throw error; return (data || []).reverse();
  }
  async send(kind, body) { if (!this.pair?.b) return; const { error } = await this.sb.from('messages').insert({ pair_id: this.pair.id, kind, body: String(body).slice(0, 500) }); if (error) throw new Error(this.err(error)); }
  async putPet(pet) { if (!this.pair) return; const { error } = await this.sb.from('pairs').update({ pet, pet_at: new Date().toISOString() }).eq('id', this.pair.id); if (error) console.warn('pet sync', error.message); }
  broadcast(event, payload) { this.ch?.send({ type: 'broadcast', event, payload: { ...payload, from: this.uid } }); }
  track(status) { this.status = status; if (this.chReady) this.ch.track(status); }
  subscribe() {
    if (this.ch) { this.sb.removeChannel(this.ch); this.ch = null; this.chReady = false; }
    const p = this.pair; if (!p) return;
    const ch = this.sb.channel('pair:' + p.id, { config: { private: true, presence: { key: this.uid }, broadcast: { self: false } } });
    ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `pair_id=eq.${p.id}` }, e => this.emit('message', e.new))
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'pairs', filter: `id=eq.${p.id}` }, e => { const was = this.pair; this.pair = e.new; if (!was?.b && e.new.b) this.emit('pair', e.new); if (e.new.pet && e.new.pet.by !== this.uid) this.emit('pet', e.new.pet); })
      .on('broadcast', { event: 'typing' }, e => this.emit('typing', e.payload))
      .on('broadcast', { event: 'left' }, () => { this.setPair(null); this.emit('left'); })
      .on('broadcast', { event: 'joined' }, () => this.loadPair())
      .on('presence', { event: 'sync' }, () => this.emit('presence', this.partnerPresence()))
      .subscribe(st => { if (st === 'SUBSCRIBED') { this.chReady = true; if (this.status) ch.track(this.status); this.emit('online', true); } if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') this.emit('online', false); });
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
      if (m.t === 'msg' && m.row.pair_id === this.pair?.id) this.emit('message', m.row);
      if (m.t === 'pair') { const p = this.db().pairs.find(x => x.id === this.pair?.id || x.a === this.uid || x.b === this.uid); const had = this.pair?.b; this.pair = p || null; if (!p) this.emit('left'); this.emit('pair', this.pair); void had; }
      if (m.t === 'pet' && m.id === this.pair?.id) this.emit('pet', m.pet);
      if (m.t === 'bc' && m.id === this.pair?.id) this.emit(m.event, m.payload);
      if (m.t === 'track' && m.id === this.pair?.id) { this.partner = m.status; this.emit('presence', m.status); }
    };
    this.ready = true; await this.loadPair(); setInterval(() => this.status && this.track(this.status), 4000); return true;
  }
  async loadPair() { this.pair = this.db().pairs.find(p => p.a === this.uid || p.b === this.uid) || null; this.emit('pair', this.pair); return this.pair; }
  async createPair(name) { const d = this.db(); d.pairs = d.pairs.filter(p => !(p.a === this.uid && !p.b)); const p = { id: String(Date.now()), code: Math.random().toString(16).slice(2, 8).toUpperCase(), a: this.uid, a_name: name, b: null, b_name: null, pet: null, created_at: new Date().toISOString() }; d.pairs.push(p); this.put(d); this.pair = p; this.emit('pair', p); return p; }
  async joinPair(code, name) { const d = this.db(); const p = d.pairs.find(x => x.code === code.trim().toUpperCase()); if (!p) throw new Error('not_found'); if (p.a === this.uid) throw new Error('own_code'); if (p.b && p.b !== this.uid) throw new Error('full'); p.b = this.uid; p.b_name = name; this.put(d); this.pair = p; this.bc.postMessage({ t: 'pair', from: this.uid }); this.emit('pair', p); return p; }
  async leavePair() { const d = this.db(); d.pairs = d.pairs.filter(p => p.id !== this.pair?.id); this.put(d); this.pair = null; this.bc.postMessage({ t: 'pair', from: this.uid }); this.emit('pair', null); }
  async history() { return this.db().msgs.filter(m => m.pair_id === this.pair?.id).slice(-80); }
  async send(kind, body) { if (!this.pair?.b) return; const d = this.db(); const row = { id: Date.now(), pair_id: this.pair.id, sender: this.uid, kind, body: String(body).slice(0, 500), created_at: new Date().toISOString() }; d.msgs.push(row); this.put(d); this.bc.postMessage({ t: 'msg', row, from: this.uid }); this.emit('message', row); }
  async putPet(pet) { const d = this.db(); const p = d.pairs.find(x => x.id === this.pair?.id); if (!p) return; p.pet = pet; this.put(d); this.bc.postMessage({ t: 'pet', id: p.id, pet, from: this.uid }); }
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
