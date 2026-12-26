// The host of the game: lobby, timers, buttons. Rules are in game.js, words in texts.js.
import * as G from './game.js'; import * as AI from './ai.js'; import { B, COMMANDS, POP, T, cut, esc, n } from './texts.js';
export const TIMES = { lobby: 60, more: 30, few: 120, night: 30, day: 90, vote: 30, confirm: 15, quick: 8 };
const TEMPO = { tez: 0.65, oddiy: 1, sekin: 1.5 }, CAP = 150, BAN = 15 * 60e3, COINS = { win: 10, play: 3, hit: 2 };
const day = t => new Date(t + 5 * 3600e3).toISOString().slice(0, 10), week = t => Math.floor((t + 5 * 3600e3 - 4 * 864e5) / (7 * 864e5)); // Tashkent time, weeks start on Monday
const rows = (a, k = 2) => a.reduce((r, x, i) => (i % k ? r[r.length - 1].push(x) : r.push([x]), r), []);

export class Bot {
  constructor(tg, store, { times = TIMES, rnd = Math.random, now = Date.now, app = 'https://quyon.github.io/birga/', pay = null } = {}) { Object.assign(this, { tg, store, app, pay, times, rnd, now, me: { username: '' }, busy: new Set(), admins: new Map(), load: new Map() }); }
  get d() { return this.store.d; }
  note(id) { const L = (this.load.get(id) || []).filter(t => t > this.now() - 60e3); L.push(this.now()); this.load.set(id, L); if (this.load.size > 5000) this.load.clear(); }
  send(id, ...a) { this.note(id); return this.tg.send(id, ...a); }
  edit(id, ...a) { this.note(id); return this.tg.edit(id, ...a); }
  tidy(g, text) { if ((this.load.get(g.chat) || []).filter(x => x > this.now() - 60e3).length < 12) this.edit(g.chat, g.mid, text); } // old buttons may stay when the minute is busy: they answer politely
  chat(id, title) { const c = (this.d.chats[id] ||= { tempo: 'oddiy', next: [], ban: {}, late: {}, top: {} }); if (title) c.title = title; return c; }
  secs(g, k) { return Math.max(1, Math.round(this.times[k] * (['lobby', 'more', 'few', 'quick'].includes(k) ? 1 : TEMPO[this.chat(g.chat).tempo] || 1) * (k === 'day' && g.solo ? 0.5 : 1) * (k === 'day' && g.players.length > 12 ? 1.2 : 1))); }
  set(g, k) { g.since = this.now(); g.until = g.since + this.secs(g, k) * 1000; g.dirty = false; g.edited = g.since; this.store.touch(); }
  link(q) { return `https://t.me/${this.me.username}?${q}`; }
  data(g, ...a) { return [g.id, ...a].join('|'); }
  async start() { // after a restart every running game goes on from where it was
    this.me = (await this.tg.call('getMe', {}, 30)) || this.me; if (this.me.error) throw new Error('BOT_TOKEN: ' + this.me.error);
    await this.tg.call('deleteWebhook', {}); await this.tg.call('setMyCommands', { commands: COMMANDS.map(([command, description]) => ({ command, description })) });
    await this.tg.call('setChatMenuButton', { menu_button: { type: 'web_app', text: 'BIRGA', web_app: { url: this.app } } }); await this.tg.call('setMyDescription', { description: T.about }); await this.tg.call('setMyShortDescription', { short_description: T.short });
    for (const g of Object.values(this.d.games)) { g.until = Math.max(g.until, this.now() + 12000); if (g.phase === 'moving') delete this.d.games[g.chat]; }
    return this.me;
  }
  async admin(chat, user) { const k = chat + ':' + user, c = this.admins.get(k); if (c && c.t > this.now()) return c.v; const m = await this.tg.call('getChatMember', { chat_id: chat, user_id: user }, 1), v = ['creator', 'administrator'].includes(m?.status); this.admins.set(k, { v, t: this.now() + 60000 }); return v; }

  // ---- what comes in ----
  async handle(u) { try { const m = u.message, c = m?.chat?.type === 'private' && /^\/(\w+)/.exec(m.text || '')?.[1]; if (u.pre_checkout_query || m?.successful_payment || (this.pay && m?.chat?.type === 'private' && m.text && (!c || ['terms', 'paysupport'].includes(c)))) return await this.pay?.(u); if (u.message) await this.message(u.message); else if (u.callback_query) await this.press(u.callback_query); else if (u.my_chat_member) await this.member(u.my_chat_member); } catch (e) { console.error('handle', e); } }
  async member(m) { const was = ['left', 'kicked'].includes(m.old_chat_member?.status), is = !['left', 'kicked'].includes(m.new_chat_member?.status); if (m.chat.type === 'private') return; if (was && is) { this.chat(m.chat.id, m.chat.title); this.store.touch(); await this.send(m.chat.id, T.added, [[{ text: B.start, callback_data: '-|open' }, { text: B.rules, callback_data: '-|rules' }]]); } else if (!is) { delete this.d.games[m.chat.id]; this.store.touch(); } }
  async message(m) {
    if (m.migrate_to_chat_id) return this.move(m.chat.id, m.migrate_to_chat_id);
    const x = /^\/([a-z_]+)(?:@(\w+))?/i.exec(m.text || ''); if (!x || !m.from || m.from.is_bot) return; if (x[2] && x[2].toLowerCase() !== this.me.username.toLowerCase()) return;
    const id = m.chat.id, own = m.chat.type === 'private', cmd = x[1].toLowerCase(), g = this.d.games[id], who = m.from, say = (t, kb) => this.send(id, t, kb), c = this.chat(id, m.chat.title);
    const boss = async () => own || g?.by === who.id || await this.admin(id, who.id);
    const web = (text, q = '') => ({ text, web_app: { url: this.app + q } }), pair = /^\/start pair_([0-9a-f]{6})$/i.exec(m.text)?.[1];
    if (own && pair) return say(T.invited, [[web(B.app, '?pair=' + pair.toUpperCase())]]);
    if (cmd === 'birga' || (own && /^\/start birga$/.test(m.text))) return say(T.open, own ? [[web(B.app)]] : [[{ text: B.app, url: this.link('start=birga') }]]);
    if (cmd === 'start' && own) return say(T.hello, [[web(B.app)], [{ text: B.add, url: this.link('startgroup=play') }], [{ text: B.train, callback_data: '-|open' }, { text: B.rules, callback_data: '-|rules' }]]);
    if (cmd === 'start' && !g) return x[2] || /\bplay\b/.test(m.text) ? say(T.added, [[{ text: B.start, callback_data: '-|open' }, { text: B.rules, callback_data: '-|rules' }]]) : null;
    if (cmd === 'qoida' || cmd === 'help' && (own || x[2])) return say(T.rules);
    if (cmd === 'tort') return this.open(m.chat, who);
    if (cmd === 'men') { const u = this.d.users[who.id]; return say(u?.games ? T.men(u) : T.menNone); }
    if (own && ['top', 'keyingi', 'sozla'].includes(cmd)) return say(T.groupOnly);
    if (cmd === 'top') { const L = c.week === week(this.now()) ? Object.values(c.top).sort((a, b) => b.w - a.w || a.g - b.g).slice(0, 10) : []; return say(L.length ? T.top(L) : T.topNone); }
    if (cmd === 'keyingi') return say(this.queue(c, who) ? T.next : T.nextOff);
    if (cmd === 'sozla') { if (!await this.admin(id, who.id)) return say(T.onlyAdmin); return say(T.settings(c), this.setKb(c)); }
    if (['boshla', 'uzaytir', 'toxta', 'chiqaman'].includes(cmd)) {
      if (!g) return say(T.none);
      if (cmd === 'chiqaman') return this.leave(g, who);
      if (!await boss()) return say(T.onlyOpener);
      if (cmd === 'toxta') return this.cancel(g, T.cancelled);
      if (g.phase !== 'lobby') return say(T.running);
      if (cmd === 'uzaytir') return this.more(g);
      if (g.players.length < G.MIN) return this.few(g); return this.begin(g);
    }
  }
  queue(c, who) { const i = c.next.findIndex(p => p.id === who.id); this.store.touch(); if (i >= 0) { c.next.splice(i, 1); return false; } c.next.push({ id: who.id, name: cut(who.first_name || '?', 24) }); return true; }
  async move(a, b) { if (this.d.chats[a]) { this.d.chats[b] = this.d.chats[a]; delete this.d.chats[a]; } const g = this.d.games[a]; if (g) { g.chat = b; g.mid = null; this.d.games[b] = g; delete this.d.games[a]; } this.store.touch(); }

  async press(q) {
    const chat = q.message?.chat; if (!chat) return this.tg.pop(q.id, POP.old); const [gid, k, arg] = (q.data || '').split('|'), who = q.from, pop = (t, big) => this.tg.pop(q.id, t, big);
    if (gid === '-') {
      if (k === 'rules') { pop(); return this.send(chat.id, T.rules); }
      if (k === 'open') { if (this.d.games[chat.id]) return pop(this.d.games[chat.id].phase === 'lobby' ? await this.enter(this.d.games[chat.id], who) : T.running.replace(/^\S+ /, '')); pop(); return this.open(chat, who); }
      if (k === 'next') return pop((this.queue(this.chat(chat.id), who) ? T.next : T.nextOff));
      if (k === 'set') { if (!await this.admin(chat.id, who.id)) return pop(T.onlyAdmin); const c = this.chat(chat.id); if (arg === 'admin') c.admin = !c.admin; else if (TEMPO[arg]) c.tempo = arg; this.store.touch(); pop(POP.saved); return this.edit(chat.id, q.message.message_id, T.settings(c), this.setKb(c)); }
      return pop();
    }
    const g = this.d.games[chat.id]; if (!g || g.id !== gid) return pop(POP.old, true);
    const me = g.players.find(p => p.id === who.id), by = i => g.players[+i];
    if (['join', 'quit', 'go', 'more', 'pets', 'wait'].includes(k)) {
      if (!['lobby', 'few'].includes(g.phase)) return pop(POP.closed);
      if (k === 'join') return pop(await this.enter(g, who));
      if (k === 'quit') { const ok = G.quit(g, who.id); g.dirty = true; this.store.touch(); return pop(ok ? POP.quit : POP.notyet); }
      if (k === 'pets' || k === 'wait' ? !me && g.by !== who.id && !await this.admin(chat.id, who.id) : g.by !== who.id && !await this.admin(chat.id, who.id)) return pop(T.onlyOpener, true);
      if (k === 'more') { pop(); return this.more(g); } if (k === 'wait') { pop(); g.phase = 'lobby'; this.set(g, 'lobby'); return this.paint(g); }
      if (k === 'pets') { if (!g.players.length) return pop(POP.notyet); pop(); AI.fill(g); return this.begin(g); }
      if (g.players.length < G.MIN) return pop(T.toostart, true); pop(); return this.begin(g);
    }
    if (k === 'role') return pop(!me || !me.role || me.left ? POP.norole : me.caught ? POP.caughtRole : POP[me.role](g, me), true);
    if (k === 'hint') { if (!me || me.left) return pop(POP.notin); const h = g.hints.find(h => h.to === me.id); return pop(h ? POP.hint(h.ab.map(i => g.players.find(p => p.id === i))) : g.round < 2 ? POP.hintEarly : POP.nohint, true); }
    if (k === 'skip') { if (g.phase !== 'day') return pop(POP.late); if (!me || me.left || me.caught) return pop(me?.caught ? POP.caught : POP.notin); me.skip = true; g.dirty = true; return pop(POP.skipped); }
    let r = null; if (k === 'n' && by(arg)) r = G.act(g, me, by(arg)); if (k === 'v') r = G.vote(g, me, arg === '-' ? null : by(arg) || null); if (k === 'c') r = G.confirm(g, me, arg === '1'); if (!r) return pop(POP.old);
    if (['dirty', 'washed', 'guard', 'frame', 'guess', 'voted', 'nobody', 'yes', 'no'].includes(r.k)) { g.dirty = true; this.store.touch(); }
    const t = POP[r.k]; return pop(typeof t === 'function' ? t(r.t) : t, ['dirty', 'washed', 'self', 'friend', 'again', 'checked'].includes(r.k));
  }

  // ---- lobby ----
  async open(chat, who) {
    const id = chat.id, own = chat.type === 'private', c = this.chat(id, chat.title), old = this.d.games[id];
    if (old) { if (old.phase === 'lobby' || old.phase === 'few') { await this.enter(old, who); old.mid = null; return this.paint(old); } return this.send(id, T.running); }
    if (c.admin && !own && !await this.admin(id, who.id)) return this.send(id, T.onlyAdmin); if (this.d.games[id]) return;
    const g = G.create(this.now().toString(36).slice(-6) + Math.floor(Math.random() * 1296).toString(36), who.id); g.chat = id; g.opener = cut(who.first_name || '?', 24); g.solo = own; this.d.games[id] = g; this.set(g, 'lobby'); G.join(g, { id: who.id, name: g.opener });
    if (own) { AI.fill(g, 7); return this.begin(g); }
    g.call = c.next.filter(p => p.id !== who.id).slice(0, 25).map(p => `<a href="tg://user?id=${p.id}">${esc(p.name)}</a>`).join(', '); c.next = []; return this.paint(g);
  }
  async enter(g, who) {
    const b = this.chat(g.chat).ban[who.id]; if (b > this.now()) return POP.banned(Math.ceil((b - this.now()) / 60000)); if (!['lobby', 'few'].includes(g.phase)) return POP.closed;
    const r = G.join(g, { id: who.id, name: cut(who.first_name || '?', 24) }); if (r !== 'ok') return POP[r]; if (g.phase === 'few') { g.phase = 'lobby'; this.set(g, 'more'); } g.dirty = true; this.store.touch(); return POP.joined;
  }
  lobbyKb(g) { const b = (text, k, style) => ({ text, callback_data: this.data(g, k), ...(style ? { style } : {}) }); return g.phase === 'few' ? [[b(B.join, 'join', 'success')], [b(B.pets, 'pets', 'primary')], [b(B.wait, 'wait')]] : [[b(B.join, 'join', 'success'), b(B.quit, 'quit')], [b(B.go, 'go', 'primary'), b(B.more, 'more')], ...(g.players.length < G.MIN ? [[b(B.pets, 'pets')]] : [])]; }
  async more(g) { g.until = Math.min(g.until + this.times.more * 1000, this.now() + 300e3); g.dirty = true; g.edited = 0; this.store.touch(); }
  async few(g) { g.phase = 'few'; this.set(g, 'few'); return this.paint(g); }
  async cancel(g, text) { delete this.d.games[g.chat]; this.store.touch(); if (g.mid && ['lobby', 'few'].includes(g.phase)) await this.edit(g.chat, g.mid, text); else { if (g.mid) this.strip(g); await this.send(g.chat, text); } }
  strip(g) { return this.tg.chat(g.chat, 'editMessageReplyMarkup', { chat_id: g.chat, message_id: g.mid, reply_markup: { inline_keyboard: [] } }); }
  async leave(g, who) {
    if (!G.quit(g, who.id)) return; const p = g.players.find(q => q.id === who.id) || { name: who.first_name }; this.store.touch(); if (['lobby', 'few'].includes(g.phase)) { g.dirty = true; return; }
    this.chat(g.chat).ban[who.id] = this.now() + BAN; await this.send(g.chat, T.left(p)); const over = G.verdict(g); if (!this.humans(g)) return this.cancel(g, T.cancelled); if (over) return this.finish(g, over);
  }
  humans(g) { return g.players.filter(p => !p.ai && !p.left).length; }

  // ---- drawing ----
  nameKb(g, k, list, tail = []) { return [...rows(list.map(p => ({ text: (p.ai ? p.ai + ' ' : '') + cut(p.name, 20), callback_data: this.data(g, k, g.players.indexOf(p)) }))), ...tail]; }
  view(g) {
    const s = Math.max(0, Math.round((g.until - g.since) / 1000)), b = (text, ...a) => ({ text, callback_data: this.data(g, ...a) }), A = G.active(g), done = f => A.filter(f).length;
    if (g.phase === 'few') return [T.few(g), this.lobbyKb(g)]; if (g.phase === 'lobby') return [T.lobby(g, Math.max(5, Math.round((g.until - this.now()) / 1000)), g.opener, g.call), this.lobbyKb(g)];
    if (g.phase === 'night') return [(g.round === 1 ? T.begin(g) : '') + T.night(g, done(p => p.act !== undefined), A.length, s), this.nameKb(g, 'n', A, [[b(B.role, 'role')]])];
    if (g.phase === 'day') return [T.day(g, g.saved, s, g.solo), [[b(B.hint, 'hint'), b(B.role, 'role')], [b(B.skip(G.skips(g), G.skipNeed(g)), 'skip')]]];
    if (g.phase === 'vote') return [T.vote(g, done(p => p.vote !== undefined), A.length, s), this.nameKb(g, 'v', G.suspects(g), [[b(B.none, 'v', '-')]])];
    if (g.phase === 'confirm') { const y = G.tally(g); return [T.confirm(g.players.find(p => p.id === g.accused), y.yes, y.no, s), [[b('👍', 'c', '1'), b('👎', 'c', '0')]]]; }
    return ['', []];
  }
  async paint(g, fresh) {
    const [text, kb] = this.view(g); g.dirty = false; g.edited = this.now(); if (g.mid && !fresh) return this.edit(g.chat, g.mid, text, kb);
    const m = await this.send(g.chat, text, kb); if (m?.message_id) { g.mid = m.message_id; this.store.touch(); return; }
    if (m?.to) return this.move(g.chat, m.to); if (m?.code === 403 || /chat not found|not enough rights|kicked|have no rights/i.test(m?.error || '')) { console.error('drop', g.chat, m.error); if (this.d.games[g.chat] === g) delete this.d.games[g.chat]; this.store.touch(); }
  }

  // ---- one phase after another ----
  async begin(g) {
    if (!['lobby', 'few'].includes(g.phase)) return; if (g.mid) this.strip(g); const c = this.chat(g.chat); g.train = g.players.some(p => p.ai); G.deal(g, this.rnd, c.late); c.late = Object.fromEntries(g.players.filter(G.isThief).map(p => [p.id, 1])); return this.toNight(g);
  }
  async toNight(g) { G.night(g); this.set(g, 'night'); AI.nights(g, this.rnd); await this.paint(g, true); }
  async sleepers(g) { const L = g.players.filter(p => p.slept && !p.told); if (!L.length) return; for (const p of L) p.told = true; await this.send(g.chat, T.slept(L)); }
  async toDay(g) {
    const r = G.dawn(g, this.rnd); g.saved = r.saved; this.tidy(g, (g.round === 1 ? T.begin(g) : '') + T.nightEnd(g)); await this.sleepers(g); if (!this.humans(g)) return this.cancel(g, T.cancelled);
    const over = G.verdict(g); if (over) return this.finish(g, over); this.set(g, 'day'); const L = AI.talk(g, this.rnd).map(([p, k, ...q]) => `${n(p)}: ${T.say[k][Math.floor(this.rnd() * T.say[k].length)].replace('{0}', q[0] ? esc(q[0].name) : '').replace('{*}', q.map(x => esc(x.name)).join(' yoki '))}`), h = Math.ceil(L.length / 2);
    const at = this.secs(g, 'day') * 1000; g.lines = [[0.08, L.slice(0, h)], [0.3, L.slice(h)]].filter(x => x[1].length).map(([k, l]) => [g.since + at * k, l]); await this.paint(g, true);
  }
  async toVote(g) { this.tidy(g, T.dayEnd(g)); G.toVote(g); this.set(g, 'vote'); AI.votes(g, this.rnd); await this.paint(g, true); }
  async toConfirm(g) {
    const p = G.count(g), by = id => g.players.find(q => q.id === id), text = T.votes(g, by); this.edit(g.chat, g.mid, text + (p ? '' : T.noone)); await this.sleepers(g); if (!this.humans(g)) return this.cancel(g, T.cancelled);
    const over = G.verdict(g); if (over) return this.finish(g, over); if (!p || p.left) return this.toNight(g); this.set(g, 'confirm'); AI.confirms(g, this.rnd); await this.paint(g, true);
  }
  async judge(g) { const r = G.judge(g); this.edit(g.chat, g.mid, T[r.k](r.p, g)); if (r.over) return this.finish(g, r.over); return this.toNight(g); }
  async finish(g, side) {
    if (g.phase === 'done') return; g.phase = 'done'; if (this.d.games[g.chat] === g) delete this.d.games[g.chat]; const c = this.chat(g.chat), t = this.now(), extra = [], gains = [];
    if (g.train) extra.push(T.train); else {
      const w = week(t); if (c.week !== w) { c.week = w; c.top = {}; } const st = (this.d.stats[g.players.length] ||= { g: 0, m: 0, r: 0 }); st.g++; st.r += g.round; if (side === 'mehmon') st.m++;
      for (const p of g.players) {
        const u = (this.d.users[p.id] ||= { name: p.name, coins: 0, games: 0, wins: 0, sly: 0, best: 0, run: 0 }); u.name = p.name; u.games++; const win = G.won(p, side); const q = (c.top[p.id] ||= { name: p.name, w: 0, g: 0 }); q.name = p.name; q.g++;
        if (win) { u.wins++; q.w++; u.run++; u.best = Math.max(u.best, u.run); if (G.isThief(p)) u.sly++; if (u.run >= 3) extra.push(T.streak(p, u.run)); } else u.run = 0;
        if (p.left) continue; const D = day(t); if (u.day !== D) { u.day = D; u.today = 0; } const k = Math.min(CAP - u.today, (win ? COINS.win : COINS.play) + (p.hits || 0) * COINS.hit); if (k > 0) { u.coins += k; u.today += k; gains.push([p, k]); }
      }
      if (gains.length) extra.unshift(T.gains(gains.sort((a, b) => b[1] - a[1])));
    }
    const bad = g.players.filter(p => g.log.wrong[p.id]); if (bad.length && bad.length < 3) extra.push(...bad.map(T.wrong)); this.store.touch();
    await this.send(g.chat, T.end(g, side, extra.join('\n')), [[{ text: B.again, callback_data: '-|open', style: 'success' }], ...(g.solo ? [[{ text: B.add, url: this.link('startgroup=play') }]] : [[{ text: B.next, callback_data: '-|next' }], [{ text: B.own, url: this.link('start=birga') }]])]);
  }
  setKb(c) { const b = (text, a) => ({ text, callback_data: '-|set|' + a }), on = k => (c.tempo === k ? '✅ ' : ''); return [[b(on('tez') + 'Tez', 'tez'), b(on('oddiy') + 'Oddiy', 'oddiy'), b(on('sekin') + 'Sekin', 'sekin')], [b(c.admin ? 'O‘yinni hamma ochsin' : 'Faqat admin ochsin', 'admin')]]; }

  tick() { return Promise.all(Object.values(this.d.games).map(g => this.step(g))); }
  async step(g) {
    if (this.busy.has(g.id)) return; this.busy.add(g.id);
    try {
      const t = this.now(), end = t >= g.until, calm = t - g.since >= this.times.quick * 1000, gap = ['lobby', 'few'].includes(g.phase) ? 2500 : 4000;
      if (g.phase === 'day' && g.lines?.length && t >= g.lines[0][0]) await this.send(g.chat, g.lines.shift()[1].join('\n'));
      if (g.phase === 'lobby' && (end || g.players.length >= G.MAX)) return await (g.players.length >= G.MIN ? this.begin(g) : g.players.length ? this.few(g) : this.cancel(g, T.stale));
      if (g.phase === 'few' && end) return await this.cancel(g, T.stale);
      if (g.phase === 'night' && (end || (calm && G.nightDone(g)))) return await this.toDay(g);
      if (g.phase === 'day' && (end || (calm && G.skips(g) >= G.skipNeed(g)))) return await this.toVote(g);
      if (g.phase === 'vote' && (end || (calm && G.voteDone(g)))) return await this.toConfirm(g);
      if (g.phase === 'confirm') { const y = G.tally(g); if (end || (calm && y.yes + y.no >= y.all)) return await this.judge(g); }
      if (g.dirty && t - g.edited >= gap && (this.load.get(g.chat) || []).filter(x => x > t - 60e3).length < 8) await this.paint(g); // counters wait when the minute is busy
    } catch (e) { console.error('step', e); } finally { this.busy.delete(g.id); }
  }
}
