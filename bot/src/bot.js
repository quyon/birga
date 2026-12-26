// The host of the game: lobby, timers, buttons, silence at night. Rules are in game.js, words in texts.js.
import * as G from './game.js'; import { B, COMMANDS, D, POP, T, cut, esc, n } from './texts.js';
export const TIMES = { lobby: 90, more: 30, night: 45, day: 60, vote: 40, confirm: 20, quick: 12 };
const TEMPO = { tez: 0.7, oddiy: 1, sekin: 1.6 }, CAP = 150, BAN = 15 * 60e3, COINS = { win: 10, play: 3 }, MEDIA_V = 2;
const day = t => new Date(t + 5 * 3600e3).toISOString().slice(0, 10), week = t => Math.floor((t + 5 * 3600e3 - 4 * 864e5) / (7 * 864e5)); // Tashkent time, weeks start on Monday
const rows = (a, k = 2) => a.reduce((r, x, i) => (i % k ? r[r.length - 1].push(x) : r.push([x]), r), []), gone = e => /chat not found|not enough rights|kicked|have no rights|bot was blocked|deactivated/i.test(e || '');

export class Bot {
  constructor(tg, store, { times = TIMES, rnd = Math.random, now = Date.now, app = 'https://quyon.github.io/birga/', pay = null } = {}) { Object.assign(this, { tg, store, app, home: app, pay, times, rnd, now, me: { username: '' }, busy: new Set(), admins: new Map(), load: new Map(), trash: new Map() }); }
  get d() { return this.store.d; }
  // ---- sending ----
  count(id) { return (this.load.get(id) || []).filter(t => t > this.now() - 60e3); }
  note(id) { const L = this.count(id); L.push(this.now()); this.load.set(id, L); if (this.load.size > 5000) this.load.clear(); }
  send(id, ...a) { this.note(id); return this.tg.send(id, ...a); }
  edit(id, ...a) { this.note(id); return this.tg.edit(id, ...a); }
  tidy(g, text) { if (this.count(g.chat).length < 10) this.edit(g.chat, g.mid, text); } // old buttons may stay when the minute is busy: they answer politely
  async anim(id, k, caption, kb) { // the picture is sent by link once, then by Telegram's own id
    const M = (this.d.media ||= {}), key = k + MEDIA_V; this.note(id); const r = await this.tg.chat(id, 'sendAnimation', { chat_id: id, animation: M[key] || `${this.app}bot/media/${k}.mp4?v=${MEDIA_V}`, caption, parse_mode: 'HTML', ...(kb ? { reply_markup: { inline_keyboard: kb } } : {}) });
    const f = r?.animation?.file_id || r?.document?.file_id; if (f && M[key] !== f) { M[key] = f; this.store.touch(); } if (r?.message_id || gone(r?.error)) return r; delete M[key]; return this.send(id, caption, kb);
  }
  async dm(p, text, kb) { const r = await this.tg.send(p.id, text, kb); if (r?.code === 403) this.user(p.id).dm = false; return r; }
  link(q) { return `https://t.me/${this.me.username}?${q}`; }
  addLink() { return this.link('startgroup=play&admin=delete_messages'); }
  live(g) { return this.d.games[g.chat] === g; }
  data(g, ...a) { return [g.id, ...a].join('|'); }
  // ---- what is kept ----
  chat(id, title) { const c = (this.d.chats[id] ||= { tempo: 'oddiy', next: [], ban: {}, late: {}, top: {} }); if (title) c.title = title; return c; }
  user(id, name) { const u = (this.d.users[id] ||= { name: '?', coins: 0, games: 0, wins: 0, sly: 0, best: 0, run: 0 }); if (name) u.name = cut(name, 24); return u; }
  secs(g, k) { const c = ['lobby', 'more', 'quick'].includes(k); return Math.max(1, Math.round(this.times[k] * (c ? 1 : TEMPO[this.chat(g.chat).tempo] || 1) * (k === 'day' && g.players.filter(p => !p.dead).length > 8 ? 1.5 : 1))); }
  set(g, k) { g.since = this.now(); g.until = g.since + this.secs(g, k) * 1000; g.dirty = false; g.edited = g.since; this.store.touch(); }
  of(id) { return Object.values(this.d.games).find(g => g.players.some(p => p.id === id && p.dead !== 'left')); }
  async start() { // after a restart every running game goes on from where it was
    this.me = (await this.tg.call('getMe', {}, 30)) || this.me; if (this.me.error) throw new Error('BOT_TOKEN: ' + this.me.error);
    await this.tg.call('deleteWebhook', {}); await this.tg.call('setMyCommands', { commands: COMMANDS.map(([command, description]) => ({ command, description })) });
    await this.latest(); await this.tg.call('setMyDescription', { description: T.about }); await this.tg.call('setMyShortDescription', { short_description: T.short });
    for (const [k, g] of Object.entries(this.d.games)) { if (g.v !== G.V) delete this.d.games[k]; else g.until = Math.max(g.until, this.now() + 12000); } this.store.touch(); return this.me;
  }
  // the version goes into the link, so Telegram never opens a stored old page
  async latest() { let v = ''; try { v = /main\.js\?v=(\d+)/.exec(await (await fetch(this.app + '?t=' + this.now(), { signal: AbortSignal.timeout(8000) })).text())?.[1] || ''; } catch { /* the site is away: keep the old link */ } if (this.ver !== undefined && (!v || v === this.ver)) return; this.ver = v; this.home = this.app + (v ? '?b=' + v : ''); await this.tg.call('setChatMenuButton', { menu_button: { type: 'web_app', text: 'BIRGA', web_app: { url: this.home } } }); }
  async admin(chat, user) { const k = chat + ':' + user, c = this.admins.get(k); if (c && c.t > this.now()) return c.v; const m = await this.tg.call('getChatMember', { chat_id: chat, user_id: user }, 1), v = ['creator', 'administrator'].includes(m?.status); this.admins.set(k, { v, t: this.now() + 60000 }); return v; }
  async rights(id) { const m = await this.tg.call('getChatMember', { chat_id: id, user_id: this.me.id }, 1), c = this.chat(id); if (m?.status) { c.del = m.status === 'creator' || (m.status === 'administrator' && !!m.can_delete_messages); this.store.touch(); } return !!c.del; }

  // ---- what comes in ----
  async handle(u) { try { if (u.pre_checkout_query || u.message?.successful_payment) return await this.pay?.(u); if (u.message) await this.message(u.message, u); else if (u.callback_query) await this.press(u.callback_query); else if (u.my_chat_member) await this.member(u.my_chat_member); } catch (e) { console.error('handle', e); } }
  async member(m) {
    if (m.chat.type === 'private' || m.chat.type === 'channel') return; const id = m.chat.id, was = !['left', 'kicked'].includes(m.old_chat_member?.status), s = m.new_chat_member, is = !['left', 'kicked'].includes(s?.status);
    if (!is) { delete this.d.games[id]; this.store.touch(); return; } const c = this.chat(id, m.chat.title), had = c.del; c.del = s.status === 'administrator' && !!s.can_delete_messages; this.store.touch();
    if (!was) return this.send(id, T.added(c.del), [[{ text: B.start, callback_data: '-|open' }, { text: B.rules, callback_data: '-|rules' }]]); if (c.del && !had) return this.send(id, T.ready, [[{ text: B.start, callback_data: '-|open' }]]);
  }
  quiet(m, g, c) { // only the living talk, and only in the discussion
    if (!c.del || !g || g.phase === 'lobby' || m.sender_chat || m.from?.is_bot || m.new_chat_members || m.left_chat_member || m.pinned_message || m.date * 1000 < g.since - 1500) return;
    if (g.phase === 'day' && !g.players.some(p => p.id === m.from?.id && p.dead)) return; const L = this.trash.get(m.chat.id) || []; L.push(m.message_id); this.trash.set(m.chat.id, L);
  }
  sweep() { for (const [id, L] of this.trash) { this.trash.delete(id); for (let i = 0; i < L.length; i += 100) this.tg.call('deleteMessages', { chat_id: id, message_ids: L.slice(i, i + 100) }, 2); } }
  async message(m, u) {
    if (m.migrate_to_chat_id) return this.move(m.chat.id, m.migrate_to_chat_id); if (!m.from || m.from.is_bot) return;
    const id = m.chat.id, own = m.chat.type === 'private', who = m.from, g = this.d.games[id], say = (t, kb) => this.send(id, t, kb), c = own ? null : this.chat(id, m.chat.title); if (own) { this.user(id, who.first_name).dm = true; this.store.touch(); } else this.quiet(m, g, c);
    const x = /^\/([a-z_]+)(?:@(\w+))?/i.exec(m.text || ''); if (!x) return own ? this.whisper(m, u) : null; if (x[2] && x[2].toLowerCase() !== this.me.username.toLowerCase()) return;
    const cmd = x[1].toLowerCase(), arg = m.text.split(/\s+/)[1] || '', web = (text, q = '') => ({ text, web_app: { url: this.home + (q && this.home.includes('?') ? '&' + q : q && '?' + q) } }), rules = [{ text: B.rules, callback_data: '-|rules' }], add = [{ text: B.add, url: this.addLink() }];
    if (own && cmd === 'start') {
      const pair = /^pair_([0-9a-f]{6})$/i.exec(arg)?.[1]; if (pair) return say(T.invited, [[web(B.app, 'pair=' + pair.toUpperCase())]]); if (arg === 'birga') return say(T.open, [[web(B.app)]]);
      const gid = /^join_(\w+)$/.exec(arg)?.[1]; if (gid) { const q = Object.values(this.d.games).find(q => q.id === gid); if (!q || q.phase !== 'lobby') return say(D.noGame, [add]); const r = this.enter(q, who); return say([POP.joined, POP.already].includes(r) ? D.joined(q) : r, this.back(q)); }
      if (arg === 'g') { const q = this.of(who.id), p = q?.players.find(p => p.id === who.id); if (p?.role && !p.dead) { await say(D[p.role](q, p)); if (q.phase === 'night' && p.act === undefined) await this.ask(q, p); return; } }
      return this.anim(id, 'hello', T.hello, [[web(B.app)], add, rules]);
    }
    if (cmd === 'start') return !g && x[2] && !arg ? say(T.added(await this.rights(id)), [[{ text: B.start, callback_data: '-|open' }], rules]) : null; // with a word after it, Telegram sent it itself while adding the bot
    if (cmd === 'birga') return say(T.open, own ? [[web(B.app)]] : [[{ text: B.app, url: this.link('start=birga') }]]);
    if (cmd === 'qoida' || (cmd === 'help' && (own || x[2]))) return say(T.rules);
    if (cmd === 'men') { const q = this.d.users[who.id]; return say(q?.games ? T.men(q) : T.menNone); }
    if (cmd === 'olmos') return own && this.owners?.has(who.id) ? say(this.gems(m.text)) : null; // the owner's command: silent for everybody else
    if (own && cmd === 'chiqaman') { const q = this.of(who.id); return q ? this.leave(q, who) : say(D.noGame); }
    if (own) return ['tort', 'top', 'keyingi', 'sozla', 'boshla', 'uzaytir', 'toxta'].includes(cmd) ? say(T.groupOnly, [add]) : this.pay && ['terms', 'paysupport'].includes(cmd) ? this.pay(u) : null;
    if (cmd === 'tort') return this.open(m.chat, who);
    if (cmd === 'top') { const L = c.week === week(this.now()) ? Object.values(c.top).sort((a, b) => b.w - a.w || a.g - b.g).slice(0, 10) : []; return say(L.length ? T.top(L) : T.topNone); }
    if (cmd === 'keyingi') return say(this.queue(c, who) ? T.next : T.nextOff);
    if (cmd === 'sozla') { if (!await this.admin(id, who.id)) return say(T.onlyAdmin); await this.rights(id); return say(T.settings(c), this.setKb(c)); }
    if (!['boshla', 'uzaytir', 'toxta', 'chiqaman'].includes(cmd)) return; if (!g) return say(T.none); if (cmd === 'chiqaman') return this.leave(g, who); if (g.by !== who.id && !await this.admin(id, who.id)) return say(T.onlyOpener);
    if (cmd === 'toxta') return this.cancel(g, T.cancelled); if (g.phase !== 'lobby') return say(T.running); if (cmd === 'uzaytir') return this.more(g); return g.players.length < G.MIN ? say(T.toostart) : this.begin(g);
  }
  // free words in the private chat: thieves talk at night, the dead leave a last word, the rest goes to payment support
  async whisper(m, u) {
    const g = this.of(m.from.id), p = g?.players.find(p => p.id === m.from.id), s = (m.text || '').trim();
    if (s && p?.dead === 'killed' && !p.last) { p.last = 1; this.store.touch(); await this.send(g.chat, T.last(p, s)); return this.dm(p, D.lastSent); }
    if (s && g?.phase === 'night' && p && !p.dead && G.isThief(p)) { const f = g.players.filter(q => q !== p && !q.dead && G.isThief(q)); for (const q of f) this.dm(q, D.whisper(p, s)); if (f.length) return; }
    if (this.pay && s && !p) return this.pay(u);
  }
  gems(text) { // "/olmos ID": the balance, "/olmos ID 500": add, "-500": take, "=500": set
    const x = /^\/olmos(?:@\w+)?\s+(\d{1,16})(?:\s+([=+-]?)(\d{1,7}))?\s*$/i.exec(text.trim()); if (!x) return T.gemsHelp; const id = x[1], was = this.wallet.of(id).gems, k = +x[3]; if (x[3] === undefined) return T.gems(id, this.d.users[id]?.name, was);
    const now = Math.max(0, Math.min(9999999, x[2] === '=' ? k : x[2] === '-' ? was - k : was + k)); this.wallet.put(id, w => { w.g = now; }); console.log('olmos o‘zgartirildi'); return T.gems(id, this.d.users[id]?.name, now, was);
  }
  queue(c, who) { const i = c.next.findIndex(p => p.id === who.id); this.store.touch(); if (i >= 0) { c.next.splice(i, 1); return false; } c.next.push({ id: who.id, name: cut(who.first_name || '?', 24) }); return true; }
  async move(a, b) { if (this.d.chats[a]) { this.d.chats[b] = this.d.chats[a]; delete this.d.chats[a]; } const g = this.d.games[a]; if (g) { g.chat = b; g.mid = null; this.d.games[b] = g; delete this.d.games[a]; } this.store.touch(); }

  async press(q) {
    const chat = q.message?.chat; if (!chat) return this.tg.pop(q.id, POP.old); const [gid, k, arg] = (q.data || '').split('|'), who = q.from, own = chat.type === 'private', pop = (t, big, url) => this.tg.pop(q.id, t, big, url), join = g => (this.d.users[who.id]?.dm ? pop(this.enter(g, who)) : pop('', false, this.link('start=join_' + g.id)));
    if (gid === '-') {
      if (k === 'rules') { pop(); return this.send(chat.id, T.rules); } if (own) return pop();
      if (k === 'open') { const g = this.d.games[chat.id]; if (g) return g.phase === 'lobby' ? join(g) : pop(T.running.slice(3)); if (this.d.users[who.id]?.dm) pop(); const o = await this.open(chat, who); if (o && !this.d.users[who.id]?.dm) return join(o); return; }
      if (k === 'next') return pop(this.queue(this.chat(chat.id), who) ? T.next : T.nextOff);
      if (k === 'set') { if (!await this.admin(chat.id, who.id)) return pop(T.onlyAdmin); const c = this.chat(chat.id); if (arg === 'admin') c.admin = !c.admin; else if (TEMPO[arg]) c.tempo = arg; this.store.touch(); pop(POP.saved); return this.edit(chat.id, q.message.message_id, T.settings(c), this.setKb(c)); }
      return pop();
    }
    const g = own ? Object.values(this.d.games).find(g => g.id === gid) : this.d.games[chat.id]; if (!g || g.id !== gid) return pop(POP.old, true); const me = g.players.find(p => p.id === who.id), at = i => g.players[+i];
    if (own) { // the night's choice
      if (k !== 'n') return pop(POP.old); const r = G.act(g, me, arg === '-' ? null : at(arg)), f = D.done[r.k]; if (!f) return pop(POP[r.k] || POP.old, true); pop(); this.store.touch(); await this.tg.edit(chat.id, q.message.message_id, f(r.t), r.k === 'dirty' || r.k === 'washed' ? [] : this.askKb(g, me)); return this.moved(g, me, r);
    }
    if (g.phase === 'lobby') {
      if (k === 'join') return join(g); if (k === 'quit') { const ok = G.quit(g, who.id); g.dirty = true; this.store.touch(); return pop(ok ? POP.quit : POP.notyet); }
      if (k !== 'go' && k !== 'more') return pop(POP.old); if (g.by !== who.id && !await this.admin(chat.id, who.id)) return pop(T.onlyOpener, true); if (k === 'more') { pop(); return this.more(g); } if (g.players.length < G.MIN) return pop(T.toostart, true); pop(); return this.begin(g);
    }
    if (['join', 'quit', 'go', 'more'].includes(k)) return pop(POP.closed);
    if (k === 'role') return pop(!me?.role ? POP.notin : POP.role(me), true);
    if (k === 'skip') { if (g.phase !== 'day') return pop(POP.late); if (!me || me.dead) return pop(me ? POP.dead : POP.notin); me.skip = true; g.dirty = true; this.store.touch(); return pop(POP.skipped); }
    const r = k === 'v' && (arg === '-' || at(arg)) ? G.vote(g, me, arg === '-' ? null : at(arg)) : k === 'c' ? G.confirm(g, me, arg === '1') : null; if (!r) return pop(POP.old); if (['voted', 'nobody', 'yes', 'no'].includes(r.k)) { g.dirty = true; this.store.touch(); }
    const t = POP[r.k]; return pop(typeof t === 'function' ? t(r.t) : t);
  }

  // ---- lobby ----
  async open(chat, who) {
    const id = chat.id, c = this.chat(id, chat.title), old = this.d.games[id]; if (old) { if (old.phase !== 'lobby') { await this.send(id, T.running); return; } old.mid = null; await this.paint(old); return old; }
    if (c.admin && !await this.admin(id, who.id)) { await this.send(id, T.onlyAdmin); return; } if (this.d.games[id]) return this.d.games[id];
    const g = G.create(this.now().toString(36).slice(-6) + Math.floor(Math.random() * 1296).toString(36), who.id); g.chat = id; g.title = cut(chat.title || 'Guruh', 40); this.d.games[id] = g; this.set(g, 'lobby'); if (this.d.users[who.id]?.dm && !this.of(who.id)) G.join(g, { id: who.id, name: cut(who.first_name || '?', 24) });
    g.call = c.next.filter(p => p.id !== who.id).slice(0, 25).map(n).join(', '); c.next = []; await this.paint(g); return g;
  }
  enter(g, who) {
    const b = this.chat(g.chat).ban[who.id]; if (b > this.now()) return POP.banned(Math.ceil((b - this.now()) / 60000)); if (g.phase !== 'lobby') return POP.closed; const o = this.of(who.id); if (o && o !== g) return POP.busy;
    const r = G.join(g, { id: who.id, name: cut(who.first_name || '?', 24) }); if (r !== 'ok') return POP[r]; g.dirty = true; this.store.touch(); return POP.joined;
  }
  back(g) { const s = String(g.chat); return s.startsWith('-100') && g.mid ? [[{ text: B.back, url: `https://t.me/c/${s.slice(4)}/${g.mid}` }]] : undefined; }
  async more(g) { g.until = Math.min(g.until + this.times.more * 1000, this.now() + 300e3); g.dirty = true; g.edited = 0; g.mark = 0; this.store.touch(); }
  async cancel(g, text, kb) { delete this.d.games[g.chat]; this.store.touch(); if (g.mid && g.phase === 'lobby') return this.edit(g.chat, g.mid, text, kb); if (g.mid) this.strip(g); return this.send(g.chat, text, kb); }
  strip(g) { return this.tg.chat(g.chat, 'editMessageReplyMarkup', { chat_id: g.chat, message_id: g.mid, reply_markup: { inline_keyboard: [] } }); }
  async leave(g, who) {
    const p = g.players.find(q => q.id === who.id); if (!G.quit(g, who.id)) return; this.store.touch(); if (g.phase === 'lobby') { g.dirty = true; return; }
    this.chat(g.chat).ban[who.id] = this.now() + BAN; await this.send(g.chat, T.left(p)); const over = G.verdict(g); if (over) return this.finish(g, over);
  }

  // ---- the message with buttons ----
  view(g) {
    const s = Math.max(1, Math.round((g.until - g.since) / 1000)), b = (text, k, a, style) => ({ text, callback_data: this.data(g, k, ...(a === undefined ? [] : [a])), ...(style ? { style } : {}) }), A = g.players.filter(p => !p.dead);
    if (g.phase === 'lobby') return [T.lobby(g, Math.max(5, Math.round((g.until - this.now()) / 5000) * 5), g.call), [[b(B.join, 'join', undefined, 'success'), b(B.quit, 'quit')], [b(B.go, 'go', undefined, 'primary'), b(B.more, 'more')]]];
    if (g.phase === 'day') return [T.talk(g, s), [[b(B.skip(G.skips(g), G.skipNeed(g)), 'skip'), b(B.role, 'role')]]];
    if (g.phase === 'vote') return [T.vote(g, A.filter(p => p.vote !== undefined).length, A.length, s), [...rows(A.map(p => b(cut(p.name, 22), 'v', g.players.indexOf(p)))), [b(B.none, 'v', '-')]]];
    if (g.phase === 'confirm') { const y = G.tally(g); return [T.confirm(g.players.find(p => p.id === g.accused), y.yes, y.no, s), [[b('👍', 'c', '1'), b('👎', 'c', '0')]]]; } return ['', []];
  }
  async paint(g, fresh) {
    if (!this.live(g)) return;
    const [text, kb] = this.view(g); g.dirty = false; g.edited = this.now(); if (g.mid && !fresh) return this.edit(g.chat, g.mid, text, kb);
    const m = await this.send(g.chat, text, kb); if (m?.message_id) { g.mid = m.message_id; this.store.touch(); return; } if (m?.to) return this.move(g.chat, m.to); if (m?.code === 403 || gone(m?.error)) { console.error('drop', g.chat, m.error); if (this.d.games[g.chat] === g) delete this.d.games[g.chat]; this.store.touch(); }
  }
  askKb(g, p) { const no = q => q.dead || (q.id === p.id && (p.role !== 'qoriqchi' || p.selfed)) || (G.isThief(p) && G.isThief(q)) || (p.role === 'qoriqchi' && p.last === q.id); return [...rows(g.players.filter(q => !no(q)).map(q => ({ text: (p.act === q.id ? '✅ ' : '') + cut(q.name, 22), callback_data: this.data(g, 'n', g.players.indexOf(q)) }))), [{ text: B.rest, callback_data: this.data(g, 'n', '-') }]]; }
  async ask(g, p) { const m = await this.dm(p, D.ask[p.role], this.askKb(g, p)); if (m?.message_id) { p.asked = m.message_id; this.store.touch(); } }
  async moved(g, me, r) { // the group sees that somebody went out, never who
    if (g.phase !== 'night') return; if (r.k === 'kill') for (const q of g.players) if (q !== me && !q.dead && G.isThief(q)) this.dm(q, D.mate(me, r.t));
    if (r.k === 'rest' || g.told[me.role]) return; g.told[me.role] = 1; this.store.touch(); if (this.count(g.chat).length < 7) await this.send(g.chat, T.moves[me.role]);
  }

  // ---- one phase after another ----
  async begin(g) {
    if (g.phase !== 'lobby') return; const c = this.chat(g.chat); g.phase = 'deal'; if (g.mid) this.edit(g.chat, g.mid, T.closed(g)); g.t0 = this.now(); G.deal(g, this.rnd, c.late); c.late = Object.fromEntries(g.players.filter(G.isThief).map(p => [p.id, 1])); g.phase = 'deal'; this.set(g, 'night'); const ok = await this.rights(g.chat);
    await this.send(g.chat, T.begin(g) + (ok ? '' : '\n\n' + T.noadmin), [[{ text: B.role, callback_data: this.data(g, 'role') }]]); for (const p of g.players) this.dm(p, D[p.role](g, p)); return this.toNight(g);
  }
  async toNight(g) {
    if (!this.live(g)) return; G.night(g); this.set(g, 'night'); g.mid = null; await this.anim(g.chat, 'night', T.night(g), [[{ text: B.bot, url: this.link('start=g') }]]); await this.send(g.chat, T.sleep(g, this.secs(g, 'night'))); for (const p of G.actors(g)) this.ask(g, p); this.set(g, 'night');
  }
  async toDay(g) {
    const late = G.actors(g).filter(p => p.act === undefined), { seen } = G.dawn(g, this.rnd), at = id => g.players.find(p => p.id === id); this.set(g, 'day'); const v = g.victim && at(g.victim);
    for (const p of late) if (p.asked) this.tg.edit(p.id, p.asked, D.over, []); for (const s of seen) if (!at(s.to).dead) this.dm(at(s.to), D.seen(at(s.at), s.who.map(at))); if (v) this.dm(v, D.killed);
    await this.anim(g.chat, v ? 'dead' : g.saved ? 'safe' : 'day', T.day(g, v, g.slept.map(at))); if (!this.live(g)) return; const over = G.verdict(g); if (over) return this.finish(g, over); this.set(g, 'day'); await this.paint(g, true);
  }
  async toVote(g) { this.tidy(g, T.talked); g.phase = 'vote'; this.set(g, 'vote'); await this.paint(g, true); }
  async toConfirm(g) { const p = G.count(g); this.edit(g.chat, g.mid, T.votes(g) + (p ? '' : T.noone)); if (!p) return this.next(g); this.set(g, 'confirm'); await this.paint(g, true); }
  async judge(g) { const r = G.judge(g); this.edit(g.chat, g.mid, T[r.k](r.p)); return this.next(g); }
  next(g) { const over = G.verdict(g); return over ? this.finish(g, over) : this.toNight(g); }
  async finish(g, side) {
    if (g.phase === 'done' || !this.live(g)) return; g.phase = 'done'; delete this.d.games[g.chat]; const c = this.chat(g.chat), t = this.now(), W = new Set(g.players.filter(p => G.won(p, side)).map(p => p.id)), extra = [T.coins(COINS.win, COINS.play)], w = week(t), D0 = day(t);
    if (c.week !== w) { c.week = w; c.top = {}; } const st = (this.d.stats[g.players.length] ||= { g: 0, m: 0, r: 0 }); st.g++; st.r += g.round; if (side === 'mehmon') st.m++;
    for (const p of g.players) {
      const u = this.user(p.id, p.name), q = (c.top[p.id] ||= { name: p.name, w: 0, g: 0 }), win = W.has(p.id); u.games++; q.name = p.name; q.g++; if (win) { u.wins++; q.w++; u.run++; u.best = Math.max(u.best, u.run); if (G.isThief(p)) u.sly++; if (u.run >= 3) extra.push(T.streak(p, u.run)); } else u.run = 0;
      if (p.dead === 'left' || p.dead === 'slept') continue; if (u.day !== D0) { u.day = D0; u.today = 0; } const k = Math.min(CAP - u.today, win ? COINS.win : COINS.play); if (k > 0) { u.coins += k; u.today += k; }
    }
    this.store.touch(); await this.anim(g.chat, side === 'mehmon' ? 'win' : 'lose', T.win(side)); await this.send(g.chat, T.end(g, side, W, extra.join('\n'), t - g.t0), [[{ text: B.again, callback_data: '-|open', style: 'success' }], [{ text: B.next, callback_data: '-|next' }], [{ text: B.own, url: this.link('start=birga') }]]);
  }
  setKb(c) { const b = (text, a) => ({ text, callback_data: '-|set|' + a }), on = k => (c.tempo === k ? '✅ ' : ''); return [[b(on('tez') + 'Tez', 'tez'), b(on('oddiy') + 'Oddiy', 'oddiy'), b(on('sekin') + 'Sekin', 'sekin')], [b(c.admin ? 'O‘yinni hamma ochsin' : 'Faqat admin ochsin', 'admin')]]; }

  tick() { this.sweep(); return Promise.all(Object.values(this.d.games).map(g => this.step(g))); }
  async step(g) {
    if (this.busy.has(g.id)) return; this.busy.add(g.id);
    try {
      const t = this.now(), end = t >= g.until, calm = t - g.since >= this.times.quick * 1000;
      if (g.phase === 'lobby') { if (end || g.players.length >= G.MAX) return await (g.players.length >= G.MIN ? this.begin(g) : this.cancel(g, T.few(g.players.length), [[{ text: B.start, callback_data: '-|open' }]])); const m = Math.floor((g.until - t) / 20000); if (g.mark !== m) { if (g.mark !== undefined) g.dirty = true; g.mark = m; } }
      if (g.phase === 'deal' && end) return await this.toNight(g); // a restart fell between two messages
      if (g.phase === 'night' && (end || (calm && G.nightDone(g)))) return await this.toDay(g);
      if (g.phase === 'day' && (end || (calm && G.skips(g) >= G.skipNeed(g)))) return await this.toVote(g);
      if (g.phase === 'vote' && (end || (calm && G.voteDone(g)))) return await this.toConfirm(g);
      if (g.phase === 'confirm') { const y = G.tally(g); if (end || y.yes + y.no >= y.all) return await this.judge(g); }
      if (g.dirty && t - g.edited >= (g.phase === 'lobby' ? 2500 : 4000) && this.count(g.chat).length < 6) await this.paint(g); // counters wait when the minute is busy
    } catch (e) { console.error('step', e); } finally { this.busy.delete(g.id); }
  }
}
