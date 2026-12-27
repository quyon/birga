import { createHmac, timingSafeEqual } from 'node:crypto';
const mac = (key, s) => createHmac('sha256', key).update(s).digest(), same = (a, b) => a.length === b.length && timingSafeEqual(a, b);
export function whoIs(initData, token, now = Date.now(), days = 3) { // https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
  if (!token) return null; const q = new URLSearchParams(String(initData || '')), got = Buffer.from(q.get('hash') || '', 'hex'); q.delete('hash'); if (!same(got, mac(mac('WebAppData', token), [...q].map(([k, v]) => `${k}=${v}`).sort().join('\n')))) return null;
  const at = Number(q.get('auth_date')) * 1000; if (!(at > now - days * 864e5) || at > now + 3e5) return null; try { const u = JSON.parse(q.get('user')); return Number.isSafeInteger(u.id) && u.id > 0 ? { id: u.id, name: String(u.first_name || ''), un: String(u.username || '') } : null; } catch { return null; }
}
// a pass: <account>.<until>.<signature>; the key never leaves the volume
export const pass = (secret, uid, until) => { const s = uid + '.' + until.toString(36); return s + '.' + mac(secret, 'pass|' + s).toString('base64url'); };
export function check(secret, t, now = Date.now()) { const m = /^([0-9a-f-]{36})\.([0-9a-z]{6,12})\.([\w-]{43})$/.exec(t || ''); if (!m || !same(Buffer.from(m[3], 'base64url'), mac(secret, `pass|${m[1]}.${m[2]}`))) return null; return parseInt(m[2], 36) > now ? m[1] : null; }
export const sign = (secret, path, e) => mac(secret, `file|${path}|${e}`).toString('base64url').slice(0, 24), signed = (secret, path, e, s) => Number(e) > Date.now() / 1000 && same(Buffer.from(String(s || '')), Buffer.from(sign(secret, path, e)));
export const inner = token => mac('birga-inner', String(token)).toString('hex'); // how the bot and this server know each other
export const innerOk = (token, h) => !!token && same(Buffer.from(String(h || '')), Buffer.from(inner(token)));
