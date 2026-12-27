// A pretend Telegram and a pretend clock, shared by the tests. Every text and button that leaves the bot is checked here.
import { Bot, TIMES } from '../src/bot.js'; import { Wallet } from '../src/wallet.js';
export const T = { now: Date.UTC(2026, 11, 26, 16), seed: 7 }, fails = new Map(); export const ok = (c, w, x) => { if (c || fails.has(w)) return !!c; fails.set(w, x); console.log('FAIL', w, x ?? ''); return false; };
export const rnd = () => { T.seed = (T.seed * 1664525 + 1013904223) >>> 0; return T.seed / 2 ** 32; }, pick = a => a[Math.floor(rnd() * a.length)], done = () => { console.log(fails.size ? fails.size + ' FAILED' : 'ALL PASSED'); process.exit(fails.size ? 1 : 0); };
export const html = s => { const st = []; for (const m of s.matchAll(/<(\/?)([a-z]+)[^>]*>/g)) { if (!m[1]) st.push(m[2]); else if (st.pop() !== m[2]) return false; } return !st.length && !/undefined|NaN|\[object|null|\{text\}|=>/.test(s); };
const BAD = /ban|restrict|mute|setChatPermissions|kick/i;
export class Fake {
  constructor() { Object.assign(this, { msgs: new Map(), id: 1, log: [], rate: new Map(), del: [], url: null, calls: [], blocked: new Set(), status: { status: 'administrator', can_delete_messages: true }, stars: [], pops: [], max: 0, langs: new Map() }); }
  check(id, text, kb) {
    ok(html(text), 'html', text); ok(text.replace(/<[^>]+>/g, '').length < 4096, 'long text', text.length); for (const b of (kb || []).flat()) { ok(b.text && b.text.length <= 64, 'button text', b.text); if (b.callback_data) ok(Buffer.byteLength(b.callback_data) <= 64, 'callback data', b.callback_data); ok(!(b.web_app && id < 0), 'app button in a group'); }
    const l = this.langs.get(id); if (l) { const cyr = /[а-яё]{3}/i.test((text = text.replace(/Наташа\d*|x{9,}…?|men uni bilaman|Men Bekdan \S+|(Aziz|Madina|Sardor|Dilnoza|Laylo|Umid|Tomoshabin|Guruh|Bek)\d*\b/g, '')).replace(/<a [^>]+>[^<]*<\/a>/g, '').replace(/til \/.*$/gim, '')); ok(l === 'ru' ? cyr || !/[a-z]{4}/i.test(text.replace(/<[^>]+>/g, '').replace(/\/\w+|BIRGA|Telegram|Stars|AFK/g, '')) : !cyr, 'languages mixed: ' + l, text); }
    if (id < 0) { const L = (this.rate.get(id) || []).filter(t => t > T.now - 60000); L.push(T.now); this.rate.set(id, L); this.max = Math.max(this.max, L.length); }
  }
  async send(id, text, kb, extra) { this.check(id, text, kb); if (extra) this.calls.push(['extra', { id, ...extra }]); if (this.blocked.has(id)) return { error: 'Forbidden: bot was blocked by the user', code: 403 }; const m = { message_id: this.id++, chat: id, text, kb }; this.msgs.set(id + ':' + m.message_id, m); this.log.push([id, text, T.now, m]); return m; }
  async edit(id, mid, text, kb) { this.check(id, text, kb); const m = this.msgs.get(id + ':' + mid); ok(m || mid === 1, 'edit of a missing message', [id, mid]); if (m) { m.text = text; m.kb = kb; (m.was ||= []).push(text); } return m; }
  async chat(id, method, b) { if (method === 'sendInvoice') { this.calls.push([method, b]); return { message_id: this.id++ }; } if (method === 'sendAnimation') { ok(b.caption.replace(/<[^>]+>/g, '').length <= 1024, 'caption', b.caption.length); ok(b.animation.startsWith('F') || /media\/(night|day|dead|safe|win|lose|hello)\.mp4/.test(b.animation), 'media', b.animation); const m = await this.send(id, b.caption, b.reply_markup?.inline_keyboard); if (m.message_id) m.animation = { file_id: 'F' + b.animation.slice(-12) }; return m; } const m = this.msgs.get(id + ':' + b.message_id); if (m) m.kb = []; }
  async pop(q, text = '', big, url) { ok([...(text || '')].length <= 200, 'popup too long', text); ok(!/undefined|NaN/.test(text || ''), 'popup text', text); this.last = text || ''; this.url = url; this.pops.push(text || ''); }
  async call(m, b) {
    this.calls.push([m, b]); ok(!BAD.test(m), 'never bans or mutes', m); if (m === 'getMe') return { id: 999, username: 'TortBot' }; if (m === 'getChatMember') return b.user_id === 999 ? { ...this.status } : { status: b.user_id % 100 === 1 ? 'creator' : 'member' };
    if (m === 'deleteMessages') { ok(b.message_ids.length <= 100, 'delete size'); if (!this.status.can_delete_messages) return { error: 'Bad Request: not enough rights to delete messages', code: 400 }; this.del.push(...b.message_ids.map(i => b.chat_id + ':' + i)); }
    if (m === 'getChatMemberCount') return 57; if (m === 'getStarTransactions') return { transactions: this.stars.slice(b.offset, b.offset + b.limit) }; if (m === 'refundStarPayment') return this.refund ?? true; if (m === 'createInvoiceLink') return 'https://t.me/$x'; return true;
  }
}
export function world(opt = {}) {
  const store = { d: { games: {}, users: {}, chats: {}, stats: {}, offset: 0 }, touch() {}, flush() { this.saves = (this.saves || 0) + 1; }, fail() {} }, tg = new Fake(), W = { store, tg, mid: 5e5 };
  W.boot = async () => { const load = W.bot?.load; W.wallet = new Wallet(store, { token: '1:t', now: () => T.now, sales: true, call: (m, b) => tg.call(m, b) }); W.bot = new Bot(tg, store, { rnd, now: () => T.now, wallet: W.wallet, owners: [601], ...opt }); if (load) W.bot.load = load; await W.bot.start(); };
  W.restart = async () => { await Promise.all([...Array(20)].map(() => new Promise(r => setImmediate(r)))); store.d = JSON.parse(JSON.stringify(store.d)); await W.boot(); };
  W.chat = c => ({ id: c, type: c > 0 ? 'private' : String(c).startsWith('-100') ? 'supergroup' : 'group', title: 'Guruh <1>' });
  W.msg = async (chat, from, text, x = {}) => { const id = x.message_id || tg.id++; await W.bot.handle({ message: { message_id: id, date: Math.floor(T.now / 1000), chat: W.chat(chat), from, ...(text === undefined ? {} : { text }), ...x } }); return id; };
  W.press = (chat, from, data, m = 1) => W.bot.handle({ callback_query: { id: 'q', from, data, message: { message_id: m, chat: W.chat(chat) } } }); W.has = (t, id) => tg.log.some(l => (id === undefined || l[0] === id) && (t instanceof RegExp ? t.test(l[1]) : l[1].includes(t))); W.gone = (chat, id) => tg.del.includes(chat + ':' + id);
  W.enter = async (chat, g, who) => { await W.press(chat, who, g.id + '|join'); if (tg.url) { ok(tg.url.endsWith('start=join_' + g.id), 'first time: through the private chat', tg.url); await W.msg(who.id, who, '/start join_' + g.id); } };
  W.run = async (s, until) => { for (let i = 0; i < s * 2; i++) { T.now += 500; await W.bot.tick(); if (until?.()) return true; } return false; };
  // a running game with chosen roles: roles = ['boss','healer',…] for user ids chat*100+1…
  W.game = async (chat, roles, set = {}) => { const base = Math.abs(chat) % 1000 * 100, u = roles.map((_, i) => ({ id: base + i + 1, first_name: 'P' + (i + 1), is_bot: false })); Object.assign(W.bot.chat(chat), { anon: set.anon ?? W.bot.chat(chat).anon }); await W.msg(chat, u[0], '/tort'); const g = store.d.games[chat]; for (const p of u) await W.enter(chat, g, p); await set.before?.(g, u); const B = W.bot, R = B.roles; B.roles = x => { delete B.roles; x.players.forEach((p, i) => { p.role = roles[i]; }); return R.call(B, x); }; await B.begin(g); T.now += 1000; B.load.clear(); return { g, u, p: i => g.players[i - 1] }; };
  return W;
}
export { TIMES };
