// One Telegram account = one BIRGA account. The app shows Telegram's signed initData, we check the signature with the bot's
// token and hand out a one-hour pass (access token) for that person's own Supabase account. The long-lived key (refresh token)
// stays here: it changes at every use, so only one keeper may use it, however many devices the person has.
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
export function whoIs(initData, token, now = Date.now(), days = 3) { // https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
  const q = new URLSearchParams(String(initData || '')), hash = q.get('hash') || ''; q.delete('hash'); const text = [...q].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const good = createHmac('sha256', createHmac('sha256', 'WebAppData').update(token).digest()).update(text).digest(), got = Buffer.from(hash, 'hex'); if (got.length !== good.length || !timingSafeEqual(got, good)) return null;
  const at = Number(q.get('auth_date')) * 1000; if (!(at > now - days * 864e5) || at > now + 3e5) return null; try { const id = JSON.parse(q.get('user')).id; return Number.isSafeInteger(id) && id > 0 ? id : null; } catch { return null; }
}
export class Accounts {
  constructor(store, { token, url, key, now = Date.now }) { Object.assign(this, { store, token, url, key, now, lock: new Map(), hits: new Map(), secret: createHash('sha256').update('birga-accounts|' + token).digest() }); }
  get d() { return (this.store.d.acc ||= {}); }
  seal(o) { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', this.secret, iv), b = Buffer.concat([c.update(JSON.stringify(o)), c.final()]); return Buffer.concat([iv, c.getAuthTag(), b]).toString('base64url'); }
  unseal(s) { try { const b = Buffer.from(String(s), 'base64url'), d = createDecipheriv('aes-256-gcm', this.secret, b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()])); } catch { return null; } }
  async refresh(rt) { // null: this key is dead; throws when Supabase cannot be reached
    const r = await fetch(this.url + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: this.key, 'content-type': 'application/json' }, body: JSON.stringify({ refresh_token: rt }), signal: AbortSignal.timeout(9000) }), j = await r.json().catch(() => ({}));
    if (r.ok && j.access_token) return { uid: j.user.id, at: j.access_token, exp: (j.expires_at || this.now() / 1000 + 3600) * 1000, rt: j.refresh_token }; if ([400, 401, 403, 404, 422].includes(r.status)) return null; throw new Error('supabase ' + r.status);
  }
  async homes(s) { const r = await fetch(`${this.url}/rest/v1/pairs?select=id&b=not.is.null`, { headers: { apikey: this.key, authorization: 'Bearer ' + s.at }, signal: AbortSignal.timeout(9000) }); if (!r.ok) throw new Error('rest ' + r.status); return (await r.json()).length; }
  // the other person of a shared home, asked under this person's own pass, so only their own homes can be seen
  async partner(s, room) { const r = await fetch(`${this.url}/rest/v1/pairs?select=a,b&id=eq.${room}`, { headers: { apikey: this.key, authorization: 'Bearer ' + s.at }, signal: AbortSignal.timeout(9000) }); if (!r.ok) throw new Error('rest ' + r.status); const p = (await r.json())[0]; return !p?.b ? null : p.a === s.uid ? p.b : p.b === s.uid ? p.a : null; }
  owner(uid) { const k = Object.keys(this.d).find(k => this.d[k].uid === uid); return k ? +k : 0; }
  keep(id, s) { this.d[id] = { uid: s.uid, k: this.seal({ id, rt: s.rt }), at: s.at, exp: s.exp }; this.store.touch(); /* not at once: thousands of people renew their pass every hour, and if we stop before the write, the app brings the sealed key back (bk) */ return this.d[id]; }
  // The move to our own server (server/): it is shown everybody's one-hour pass once and copies their homes with it. Runs again now and then, for rows that old versions of the app still wrote.
  async move(ask, names = {}, gap = 400) {
    const n = { people: 0, homes: 0, rows: 0, files: 0, left: 0, dead: 0, failed: 0 }; for (const id of Object.keys(this.d).map(Number)) {
      try {
        const [c, s] = await this.locked(id, () => this.open(id, {})); if (c !== 200) { n.failed++; continue; } if (!s.uid) { n.dead++; continue; } // its key no longer works
        const r = await ask({ tg: id, uid: s.uid, at: s.at, name: names[id]?.name, un: names[id]?.un }); if (r?.off) return null; if (!r || r.error) { n.failed++; continue; } n.people++; for (const k of ['homes', 'rows', 'files', 'left']) n[k] += r[k] || 0;
      } catch (e) { n.failed++; } if (gap) await new Promise(r => setTimeout(r, gap));
    } return n;
  }
  locked(id, f) { const p = (this.lock.get(id) || Promise.resolve()).then(f).catch(e => { console.error('session', e.message); return [503, { error: 'later' }]; }); this.lock.set(id, p); p.finally(() => { if (this.lock.get(id) === p) this.lock.delete(id); }); return p; }
  // b = { initData, adopt?: a key the app itself made, bk?: the sealed key it was given last time }
  session(b) {
    const id = whoIs(b?.initData, this.token, this.now()); if (!id) return Promise.resolve([401, { error: 'auth' }]);
    const t = this.now(), h = (this.hits.get(id) || []).filter(x => x > t - 60e3); h.push(t); this.hits.set(id, h); if (this.hits.size > 20000) this.hits.clear(); if (h.length > 30) return Promise.resolve([429, { error: 'rate_limit' }]);
    return this.locked(id, () => this.open(id, b));
  }
  async open(id, b) {
    let a = this.d[id]; const old = b.bk && this.unseal(b.bk), out = a => [200, { uid: a.uid, at: a.at, exp: a.exp, bk: a.k }];
    if (a && a.exp - this.now() < 600e3) { const s = await this.refresh(this.unseal(a.k)?.rt); a = s && this.keep(id, s); }
    if (!a && old?.id === id) { const s = await this.refresh(old.rt); a = s && this.keep(id, s); } // our own file was lost
    if (typeof b.adopt === 'string' && b.adopt.length < 200) { // an account made on a device before: it becomes this person's, unless they already have a shared home
      const s = await this.refresh(b.adopt); if (s && !Object.entries(this.d).some(([k, x]) => +k !== id && x.uid === s.uid)) { if (!a || a.uid === s.uid) a = this.keep(id, s); else if (await this.homes(a) === 0 && await this.homes(s) > 0) a = this.keep(id, s); }
    }
    return a ? out(a) : [200, { none: true }];
  }
}
