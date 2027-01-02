// The host of the game: permissions, lobby, timers, buttons, silence. Rules are in game.js, words in lang/, money in wallet.js.
import * as G from './game.js'; import { LANG, cut, esc, n, tr } from './texts.js'; import { GOODS, REWARD } from './catalog.js'; import { good, langKb, rulesPage, shopPage, shopPress } from './shop.js'; import { OWNER, STAT, dayOf, owner, stat } from './owner.js';
export const TIMES = { lobby: 120, more: 30, night: 45, dawn: 15, day: 60, vote: 40, confirm: 20, revenge: 20, quick: 12, hold: 120 };
const TEMPO = { tez: 0.7, oddiy: 1, sekin: 1.6 }, PLAIN = ['lobby', 'more', 'quick', 'hold', 'dawn'], BAN = 15 * 60e3, MEDIA_V = 2;
const week = t => Math.floor((t + 5 * 3600e3 - 4 * 864e5) / (7 * 864e5)); // Tashkent time, weeks start on Monday
const rows = (a, k = 2) => a.reduce((r, x, i) => (i % k ? r[r.length - 1].push(x) : r.push([x]), r), []), gone = e => /chat not found|not enough rights to send|have no rights to send|kicked|CHAT_WRITE_FORBIDDEN|bot was blocked|deactivated/i.test(e || '');
const SERVICE = /^(new_chat_|left_chat_|delete_chat_photo|(super)?group_chat_created|channel_chat|message_auto_delete|migrate_|pinned_message|forum_topic|general_forum|video_chat_|proximity_|boost_added|chat_background|giveaway|write_access|users_shared|chat_shared|connected_website|successful_payment|refunded_payment|paid_message_price|direct_message_price|checklist_tasks|gift|unique_gift|suggested_post|chat_owner)/;
// "play", "qanaqa o'yin bor", "как играть": the bot answers by itself; anything about trouble or money goes to a person
const GAME = /(^|[^a-zа-яё])(play|game|start|o['`‘’ʻʼ]?y(i|u)n|uyin|uyna|o['`‘’ʻʼ]?yna|игр|поигра|boshla|начать|ўйин|ўйна|уйин|уйна|ойин|ойна)/i, TROUBLE = /ishlama|ochilma|kirma|xato|muammo|pul|to['`‘’ʻʼ]?lov|stars|olmos|yo['`‘’ʻʼ]?qol|qayt|не работ|не откр|ошиб|пробл|деньг|оплат|алмаз|пропал|верн|bug|error|problem|pay|money|diamond|refund|doesn|not work|can['’]?t/i, ASK = /^\S+$|^(play|game|start)\b|qanaqa|qanday|qaysi|nima|бор|қандай|қанақа|кандай|нима|qayer|bor|как|какие|какая|что|где|how|what|which|where|istay|moqchi|xohla|хочу|want|давай|kel|kerak|ber(ing)?\b/i;
export const wantsPlay = s => s.length <= 60 && GAME.test(s) && !TROUBLE.test(s) && ASK.test(s);
const KEYS = new Map(Object.values(LANG).flatMap(({ B }) => [[B.play, 'play'], [B.shop, 'shop'], [B.rules, 'rules'], [B.men, 'men'], [B.lang, 'til'], [B.help, 'support']]).concat([[STAT, 'stat']])); // the buttons under the field write their own words, in any language
const service = m => Object.keys(m).some(k => SERVICE.test(k));

export class Bot {
  constructor(tg, store, { times = TIMES, rnd = Math.random, now = Date.now, app = 'https://quyon.github.io/birga/', wallet, owners = [] } = {}) { Object.assign(this, { tg, store, app, home: app, times, rnd, now, wallet, owners: new Set(owners), me: { username: '' }, busy: new Set(), admins: new Map(), load: new Map(), trash: new Map(), hint: new Map() }); }
  get d() { return this.store.d; }
  // ---- sending ----
  count(id) { return (this.load.get(id) || []).filter(t => t > this.now() - 60e3); }
  note(id) { const L = this.count(id); L.push(this.now()); this.load.set(id, L); if (this.load.size > 5000) this.load.clear(); }
  send(id, ...a) { this.note(id); return this.tg.send(id, ...a); }
  edit(id, ...a) { this.note(id); return this.tg.edit(id, ...a); }
  async anim(id, k, caption, kb) { // the picture is sent by link once, then by Telegram's own id
    const M = (this.d.media ||= {}), key = k + MEDIA_V; this.note(id); const r = await this.tg.chat(id, 'sendAnimation', { chat_id: id, animation: M[key] || `${this.app}bot/media/${k}.mp4?v=${MEDIA_V}`, caption, parse_mode: 'HTML', ...(kb ? { reply_markup: { inline_keyboard: kb } } : {}) });
    const f = r?.animation?.file_id || r?.document?.file_id; if (f && M[key] !== f) { M[key] = f; this.store.touch(); } if (r?.message_id || gone(r?.error)) return r; delete M[key]; return this.send(id, caption, kb);
  }
  async dm(p, f, kb) { const L = this.ul(p.id), r = await this.tg.send(p.id, f(L), typeof kb === 'function' ? kb(L) : kb); if (r?.code === 403) this.user(p.id).dm = false; return r; }
  link(q) { return `https://t.me/${this.me.username}?${q}`; }
  addLink() { return this.link('startgroup=play&admin=delete_messages'); }
  live(g) { return this.d.games[g.chat] === g; }
  // ---- what is kept ----
  chat(id, title) { const c = (this.d.chats[id] ||= { tempo: 'oddiy', next: [], ban: {}, late: {}, top: {} }); if (title) c.title = title; return c; }
  user(id, name, code) { const u = (this.d.users[id] ||= { name: '?', coins: 0, games: 0, wins: 0, sly: 0, best: 0, run: 0 }); if (name) u.name = cut(name, 24); if (code && !u.lang) u.lang = /^ru/.test(code) ? 'ru' : 'uz'; return u; }
  // who used the bot or the app, and when: only for the owner's counts. d.days: active and new people of each day, 60 days
  seen(w, app) {
    if (!w?.id || w.is_bot) return; const t = this.now(), D = dayOf(t), fresh = !this.d.users[w.id], u = this.user(w.id, w.first_name), L = (this.d.days ||= {}); this.d.since ||= t; const d = (L[D] ||= { a: 0, n: 0 }); if (fresh) { u.t0 = t; d.n++; } if (u.day !== D) { u.day = D; d.a++; }
    u.t = t; if (app) u.app = t; u.un = w.username || ''; delete u.off; for (const k of Object.keys(L)) if (+k < D - 60) delete L[k]; this.store.touch();
  }
  ul(id) { return tr(this.d.users[id]?.lang); } // a person's language in the private chat
  cl(id) { return tr(this.d.chats[id]?.lang); } // the group's language in the group
  secs(g, k) { return Math.max(1, Math.round(this.times[k] * (PLAIN.includes(k) ? 1 : TEMPO[this.chat(g.chat).tempo] || 1))); }
  set(g, k) { g.since = this.now(); g.until = g.since + this.secs(g, k) * 1000; if (g.hold) g.hold.left = this.secs(g, k) * 1000; g.dirty = false; g.edited = g.since; this.store.touch(); }
  of(id) { return Object.values(this.d.games).find(g => g.players.some(p => p.id === id && p.dead !== 'left')); }
  async start() { // after a restart every running game goes on from where it was
    this.me = (await this.tg.call('getMe', {}, 30)) || this.me; if (this.me.error) throw new Error('BOT_TOKEN: ' + this.me.error); await this.tg.call('deleteWebhook', {});
    const own = ['play', 'birga', 'shop', 'rules', 'men', 'til', 'chiqaman', 'support', 'terms', 'privacy', 'paysupport'], grp = ['tort', 'boshla', 'uzaytir', 'toxta', 'chiqaman', 'keyingi', 'top', 'men', 'qoida', 'sozla', 'birga'];
    for (const [l, code] of [['uz'], ['ru', 'ru']]) { const L = tr(l), x = code ? { language_code: code } : {}; for (const [type, list] of [['all_private_chats', own], ['all_group_chats', grp]]) await this.tg.call('setMyCommands', { commands: list.map(k => ({ command: k, description: L.CMD[k] })), scope: { type }, ...x }); await this.tg.call('setMyDescription', { description: L.about, ...x }); await this.tg.call('setMyShortDescription', { short_description: L.short, ...x }); }
    if (!this.d.since) { this.d.since = this.now(); for (const [id, a] of Object.entries(this.d.acc || {})) { const u = this.user(+id); u.t ||= a.exp - 3600e3; u.app ||= u.t; } } // people from before the counting: their app pass tells about when they were here
    await this.latest(); for (const [id, u] of Object.entries(this.d.users)) if (u.pin) { this.tg.call('unpinChatMessage', { chat_id: +id, message_id: u.pin.m }, 1); delete u.pin; } // a day-old idea: the app's button is in its old place again
    for (const [k, g] of Object.entries(this.d.games)) { if (g.v !== G.V) { delete this.d.games[k]; this.send(+k, this.cl(k).updated); } else { g.until = Math.max(g.until, this.now() + 12000); if (g.hold) g.hold.until = Math.max(g.hold.until, this.now() + 30000); g.void = 1; } } this.store.touch(); return this.me;
  }
  // the version goes into the link, so Telegram never opens a stored old page
  async latest() { let v = ''; try { v = /main\.js\?v=(\d+)/.exec(await (await fetch(this.app + '?t=' + this.now(), { signal: AbortSignal.timeout(8000) })).text())?.[1] || ''; } catch { /* the site is away: keep the old link */ } if (this.ver !== undefined && (!v || v === this.ver)) return; this.ver = v; this.home = this.app + (v ? '?b=' + v : ''); await this.tg.call('setChatMenuButton', { menu_button: { type: 'web_app', text: 'BIRGA', web_app: { url: this.home } } }); }
  // the row of buttons under the message field: always there, sent again after /start or a change of language
  async keys(id, force) { const u = this.user(id), L = this.ul(id), own = this.owners.has(id), mark = 'p' + L.lang + (own ? '+' : ''); if (!force && u.kb === mark) return; const b = L.B, m = await this.tg.send(id, L.keys, null, { reply_markup: { keyboard: [[b.play], [b.shop, b.rules, b.men], [b.lang, b.help], ...(own ? [[STAT]] : [])].map(r => r.map(text => ({ text }))), resize_keyboard: true, is_persistent: true } }); if (m?.message_id) { u.kb = mark; this.store.touch(); } }
  async admin(chat, user, fresh) { const k = chat + ':' + user, c = this.admins.get(k); if (!fresh && c && c.t > this.now()) return c.v; const m = await this.tg.call('getChatMember', { chat_id: chat, user_id: user }, 1), v = ['creator', 'administrator'].includes(m?.status); this.admins.set(k, { v, t: this.now() + 60000 }); if (this.admins.size > 20000) this.admins.clear(); return v; }
  // an ordinary group needs an admin, a supergroup an admin who may delete messages; nothing else is ever asked for
  may(id, m) { return m.status === 'creator' || (m.status === 'administrator' && (!String(id).startsWith('-100') || !!m.can_delete_messages)); }
  async rights(id) { const m = await this.tg.call('getChatMember', { chat_id: id, user_id: this.me.id }, 2), c = this.chat(id); if (m?.status) { c.del = this.may(id, m); this.store.touch(); } return !!c.del; }

  // ---- what comes in ----
  async handle(u) {
    if (u.message?.successful_payment) return this.money(u.message); // first and at once: a payment is saved before anything else is awaited
    const q = u.message; if (u.callback_query) this.seen(u.callback_query.from); else if (q && !q.sender_chat && (q.chat.type === 'private' || /^\/\w+(@|\s|$)/.test(q.text || '') && (!/^\/\w+@/.test(q.text) || q.text.toLowerCase().includes('@' + this.me.username.toLowerCase())))) this.seen(q.from); // in a group only our commands and buttons, never the talk
    try { if (u.pre_checkout_query) await this.pre(u.pre_checkout_query); else if (u.message) await this.message(u.message); else if (u.edited_message) this.edited(u.edited_message); else if (u.callback_query) await this.press(u.callback_query); else if (u.my_chat_member) await this.member(u.my_chat_member); } catch (e) { console.error('handle', e); }
  }
  async member(m) {
    if (m.chat.type === 'private') { const u = this.d.users[m.chat.id]; if (u) { if (m.new_chat_member?.status === 'kicked') { u.off = 1; u.dm = false; } else delete u.off; this.store.touch(); } return; } if (m.chat.type === 'channel') return; const id = m.chat.id, L = this.cl(id), was = !['left', 'kicked'].includes(m.old_chat_member?.status), s = m.new_chat_member, g = this.d.games[id];
    if (['left', 'kicked'].includes(s?.status)) { if (g) this.remove(g); this.chat(id).out = 1; return this.store.touch(); } const c = this.chat(id, m.chat.title), had = c.del; delete c.out; c.del = this.may(id, s); this.store.touch();
    if (g && g.phase !== 'lobby') return c.del ? this.resume(g) : this.pause(g); if (!was) return this.needCard(id, L.added(c.del), c.del); if (!c.del || had) return;
    if (c.ask) { const k = c.ask; c.ask = null; return this.edit(id, k, L.ready, this.startKb(L)); } return this.send(id, L.ready, this.startKb(L));
  }
  startKb(L) { return [[{ text: L.B.start, callback_data: '-|open' }], [{ text: L.B.rules, url: this.link('start=rules') }]]; }
  async needCard(id, text, ok) { const L = this.cl(id), c = this.chat(id), r = await this.send(id, text || L.need, ok ? this.startKb(L) : [[{ text: L.B.check, callback_data: '-|chk' }], [{ text: L.B.rules, url: this.link('start=rules') }]]); if (!ok && r?.message_id) { c.ask = r.message_id; this.store.touch(); } }

  // ---- silence ----
  // Which open stretch was this message written in? Telegram numbers the messages of a chat in order, so the bot's own "open" and "closed" cards
  // are exact borders; until a card has its number, the clock decides, in favour of the writer. false: written while the chat was closed.
  stretch(g, m) {
    const id = m.message_id, t = m.date * 1000; if (g.m0 ? id < g.m0 : t + 999 < g.t0) return { k: 'before' };
    for (const w of g.win || []) if ((w.a ? id > w.a : t + 999 >= w.s) && (w.b ? id < w.b : !w.e || t <= w.e)) return w; return null;
  }
  quiet(m, g, c) { if (m.is_automatic_forward) { c.th = [...(c.th || []), m.message_id].slice(-60); this.store.touch(); } if (m.reply_to_message?.is_automatic_forward || (m.message_thread_id && c.th?.includes(m.message_thread_id))) return; // comments under the posts of a linked channel are not the game's talk
    // the whole chat, whoever writes and whatever it is; only the bot's own cards, service lines and posts of a linked channel stay
    if (!g || g.phase === 'lobby' || g.hold || !c.del || !m.date || m.from?.id === this.me.id || m.is_automatic_forward || service(m)) return; const w = this.stretch(g, m);
    if (w && !(w.k === 'talk' && !m.sender_chat && g.players.some(p => p.id === m.from?.id && p.dead))) return; // in the discussion everybody writes, except those who are out
    const L = this.trash.get(m.chat.id) || []; L.push(m.message_id); this.trash.set(m.chat.id, L); this.sweeper ||= setTimeout(() => { this.sweeper = null; this.sweep(); }, 120);
  }
  sweep() { for (const [id, L] of this.trash) { this.trash.delete(id); for (let i = 0; i < L.length; i += 100) this.tg.call('deleteMessages', { chat_id: id, message_ids: L.slice(i, i + 100) }, 3).then(r => (r?.error && /right|admin|can't be deleted/i.test(r.error) ? this.recheck(id) : null)).catch(e => console.error('sweep', e.message)); } }
  async recheck(id) { const g = this.d.games[id]; if (g && !g.hold && !await this.rights(id) && this.live(g)) await this.pause(g); }
  edited(m) { if (m.chat.type !== 'private') this.quiet(m, this.d.games[m.chat.id], this.chat(m.chat.id)); }
  async pause(g) { // the right to delete is gone: nobody is blamed, the clock stops
    if (g.hold || g.phase === 'lobby' || g.phase === 'done') return; const t = this.now(); g.hold = { left: Math.max(8000, g.until - t), until: t + this.secs(g, 'hold') * 1000 }; g.void = 1; (g.win ||= []).push({ k: 'pause', s: t }); this.store.touch(); const L = this.cl(g.chat); await this.send(g.chat, L.paused, [[{ text: L.B.check, callback_data: '-|chk' }]]);
  }
  async resume(g) {
    if (!g.hold) return; const w = g.win.findLast(w => w.k === 'pause'), t = this.now(); w.e = t; g.since = t; g.until = t + g.hold.left; g.hold = null; g.void = 1; this.store.touch(); const m = await this.send(g.chat, this.cl(g.chat).resumed); if (m?.message_id) w.b = m.message_id;
    if (['vote', 'confirm'].includes(g.phase)) { this.strip(g); await this.paint(g, true); }
  }

  // ---- messages ----
  async message(m) {
    if (m.migrate_to_chat_id) return this.move(m.chat.id, m.migrate_to_chat_id); const id = m.chat.id, own = m.chat.type === 'private', g = this.d.games[id], c = own ? null : this.chat(id, m.chat.title);
    if (!own) this.quiet(m, g, c); const anon = !own && m.sender_chat?.id === id; if (!m.from || (m.from.is_bot && !anon) || (m.sender_chat && !anon)) return; const who = m.from, text = m.text || ''; // anon: an admin writing in the group's name
    if (own) { if (m.refunded_payment) { const r = this.wallet.returned(m.refunded_payment.telegram_payment_charge_id); return r && this.tellBack(r); } this.user(id, who.first_name, who.language_code || 'uz').dm = true; this.store.touch(); }
    const L = own ? this.ul(id) : this.cl(id), say = (t, kb) => this.send(id, t, kb), x = /^\/([a-z_]+)(?:@(\w+))?/i.exec(text); if (!x) { const key = own && KEYS.get(text.trim()); return key ? this.inPrivate(m, L, key, '', say) : own ? this.whisper(m) : null; } if (x[2] && x[2].toLowerCase() !== this.me.username.toLowerCase()) return;
    const cmd = x[1].toLowerCase(), arg = text.split(/\s+/)[1] || '', called = own || !!x[2]; return own ? this.inPrivate(m, L, cmd, arg, say) : this.inGroup(m, g, c, L, cmd, arg, say, anon, called);
  }
  web(L, q = '') { return { text: L.B.app, web_app: { url: this.home + (q && this.home.includes('?') ? '&' + q : q && '?' + q) } }; }
  // the two ways to play; the second one opens the three steps
  ways(L, id) { return [[{ ...this.web(L), text: L.B.two }], [{ text: L.B.grp, callback_data: 'pl|g' }], ...(id && this.channel?.button(id) || [])]; }
  async inPrivate(m, L, cmd, arg, say) {
    const who = m.from, id = who.id, add = [{ text: L.B.add, url: this.addLink() }]; if (OWNER.includes(cmd)) { if (!this.owners.has(id)) return; await this.keys(id); const t = await owner(this, cmd, text(m), id); return Array.isArray(t) ? say(...t) : say(t); }
    if (cmd === 'start') {
      const from = /^k_([a-z0-9_]{2,24})$/i.exec(arg)?.[1]?.toLowerCase() || (/^pair_/i.test(arg) ? '+pair' : arg === 'sovga' ? 'birgaworld' : /^(join_|g$|birga$|rules$)/.test(arg) ? '+guruh' : ''), w = this.d.users[id]; if (from && w && w.src === undefined && this.now() - (w.t0 || 0) < 120e3) w.src = from; // where a new person came from, kept once
      const pair = /^pair_([0-9a-f]{6})$/i.exec(arg)?.[1]; if (pair) { const code = pair.toUpperCase(), h = await this.invites?.hello(id, code), w = this.web(L, 'pair=' + code); return say(h ? h[0] : L.invited, [[h ? { ...w, text: h[1] } : w]]); } if (arg === 'birga') return say(L.open, [[this.web(L)]]); if (arg === 'rules') return this.rules(id); if (arg === 'sovga' && this.channel) return this.channel.offer(id); if (arg === 'shop') return this.shop(id);
      const gid = /^join_(\w+)$/.exec(arg)?.[1]; if (gid) { const q = Object.values(this.d.games).find(q => q.id === gid); if (!q || q.phase !== 'lobby') return say(L.noGame, [add]); const r = await this.enter(q, who, L); return r.k === 'joined' ? null : r.k === 'already' ? this.card(q, id) : say(r.text, this.back(q, L)); }
      if (arg === 'g') { const q = this.of(id), p = q?.players.find(p => p.id === id); if (p?.role && !p.dead) { if (q.phase === 'night' && q.can.includes(id) && p.act === undefined) return this.ask(q, p); return this.role(q, p); } }
      await this.keys(id, true); return this.anim(id, 'hello', L.hello + (this.channel?.line(id) || ''), this.ways(L, id));
    }
    await this.keys(id); if (cmd === 'play') return say(L.who, this.ways(L, id)); if (cmd === 'birga') return say(L.open, [[this.web(L)]]); if (['qoida', 'rules', 'help'].includes(cmd)) return this.rules(id); if (['shop', 'dokon'].includes(cmd)) return this.shop(id); if (cmd === 'til') return say(L.pickLang, langKb); if (cmd === 'terms') return say(L.terms); if (cmd === 'privacy') return say(L.privacy[0], [[{ text: L.privacy[1], url: this.app + 'privacy.html?l=' + (this.user(id).lang || 'uz') }]]);
    if (cmd === 'support' || cmd === 'paysupport') { this.user(id).help = 1; this.store.touch(); return say(L.support); } if (cmd === 'men') { const u = this.d.users[id], b = this.wallet.of(id).gems; return say(u?.games ? L.men(u, b) : L.menNone, [[{ text: L.B.shop, callback_data: 'sn|home' }]]); }
    if (cmd === 'chiqaman') { const q = this.of(id); return q ? this.leave(q, who) : say(L.noGame); } if (['tort', 'top', 'keyingi', 'sozla', 'boshla', 'uzaytir', 'toxta'].includes(cmd)) return say(L.groupOnly, [add]);
  }
  async inGroup(m, g, c, L, cmd, arg, say, anon, called) {
    const id = m.chat.id, who = m.from, boss = async fresh => anon || await this.admin(id, who.id, fresh); if (cmd === 'stop' && called) cmd = 'toxta';
    if (g && !['lobby', 'day'].includes(g.phase) && !['toxta', 'chiqaman'].includes(cmd)) return; // nothing disturbs the closed phases
    if (cmd === 'start') return !g && called && !arg ? this.needCard(id, L.added(await this.rights(id)), c.del) : null; // with a word after it, Telegram sent it itself while adding the bot
    if (cmd === 'birga') return say(L.open, [[{ text: L.B.app, url: this.link('start=birga') }]]); if (cmd === 'qoida' || (called && ['rules', 'help'].includes(cmd))) return say(L.rulesgo, [[{ text: L.B.rules, url: this.link('start=rules') }]]); if (called && cmd === 'shop') return say(L.B.shop, [[{ text: L.B.shop, url: this.link('start=shop') }]]);
    if (cmd === 'men') { const u = this.d.users[who.id]; return say(u?.games ? L.men(u) : L.menNone); } if (cmd === 'tort') return this.open(m.chat, anon ? { ...who, id: 0 } : who, anon);
    if (cmd === 'top') { const T = c.week === week(this.now()) ? Object.values(c.top).sort((a, b) => b.w - a.w || a.g - b.g).slice(0, 10) : []; return say(T.length ? L.top(T) : L.topNone); }
    if (cmd === 'keyingi') return anon ? null : say(this.queue(c, who) ? L.next : L.nextOff); if (cmd === 'sozla') { if (!await boss(true)) return say(L.onlyAdmin); await this.rights(id); return say(L.settings(c), this.setKb(c, L)); }
    if (!['boshla', 'uzaytir', 'toxta', 'chiqaman'].includes(cmd)) return; if (!g) return say(L.none); if (cmd === 'chiqaman') return this.leave(g, who); if (g.by !== who.id && !await boss()) return g.phase === 'lobby' || g.phase === 'day' ? say(L.onlyOpener) : null;
    if (cmd === 'toxta') return this.cancel(g, L.cancelled); if (g.phase !== 'lobby') return say(L.running); if (cmd === 'uzaytir') return this.more(g); return g.players.length < G.MIN ? say(L.toostart) : this.begin(g);
  }
  rules(id, page, arg, mid) { const q = this.of(id), [t, kb] = rulesPage(this.ul(id), page, arg, q?.players.length >= G.MIN ? q.players.length : 8); return mid ? this.edit(id, mid, t, kb) : this.send(id, t, kb); }
  shop(id, page) { const [t, kb] = shopPage(this.ul(id), this.wallet, id, page, '', this.home); return this.send(id, t, !page || page === 'home' ? [...(this.channel?.button(id) || []), ...kb] : kb); }
  // free words in the private chat: a question to support, thieves at night, last words of the poisoned
  async whisper(m) {
    const id = m.from.id, u = this.user(id), g = this.of(id), p = g?.players.find(p => p.id === id), s = (m.text || '').trim(); if (!s) return;
    const guide = () => this.keys(id).then(() => this.send(id, this.ul(id).who, this.ways(this.ul(id), id))); if (!p && wantsPlay(s)) return guide(); // asked for help, but only wants to play: the next words still go to support
    if (u.help) { u.help = 0; this.store.touch(); for (const o of this.owners) this.tg.send(o, `💬 <b>${esc(u.name)}</b> · <code>${id}</code>\n\n${esc(cut(s, 3000))}\n\nJavob: <code>/javob ${id} matn</code>`); return this.dm(m.from, L => L.asked); }
    if (p?.dead === 'killed' && !p.last) { const ok = p.out === g.round && ['dawn', 'day'].includes(g.phase) && !g.hold; p.last = 1; this.store.touch(); if (ok) await this.send(g.chat, this.cl(g.chat).last(p, s)); return this.dm(p, L => (ok ? L.lastSent : L.lastLate)); }
    if (g?.phase === 'night' && p && !p.dead && G.isThief(p)) for (const q of g.players) if (q !== p && !q.dead && G.isThief(q)) this.dm(q, L => L.whisper(p, s));
    if (!p && !this.owners.has(id) && (this.hint.get(id) || 0) < this.now() - 60e3) { if (this.hint.size > 5000) this.hint.clear(); this.hint.set(id, this.now()); return guide(); } // never leave somebody without an answer
  }
  queue(c, who) { const i = c.next.findIndex(p => p.id === who.id); this.store.touch(); if (i >= 0) { c.next.splice(i, 1); return false; } c.next.push({ id: who.id, name: cut(who.first_name || '?', 24) }); return true; }
  async move(a, b) { // an ordinary group became a supergroup: messages are numbered anew, so the borders go by the clock
    if (this.d.chats[a]) { this.d.chats[b] = this.d.chats[a]; delete this.d.chats[a]; } const g = this.d.games[a]; if (g) { g.chat = b; g.mid = null; g.m0 = null; for (const w of g.win || []) w.a = w.b = null; g.dirty = true; this.d.games[b] = g; delete this.d.games[a]; } this.store.touch(); if (g && g.phase !== 'lobby' && !await this.rights(b)) await this.pause(g);
  }

  // ---- money ----
  async pre(q) { const why = this.wallet.check(q); return this.tg.call('answerPreCheckoutQuery', { pre_checkout_query_id: q.id, ok: !why, ...(why ? { error_message: this.ul(q.from.id).PRE[why] } : {}) }, 2); }
  money(m) { const r = this.wallet.paid(m.from.id, m.successful_payment); return this.tellPaid(m.from.id, r); }
  async tellPaid(id, r) { if (r.k === 'returned') return this.tellBack(r); if (r.k === 'dup') return; if (r.k === 'review') for (const o of this.owners) this.tg.send(o, `⚠️ To‘lovni tekshiring: <code>${id}</code>, ${esc(r.why)}. /tolov`); return this.dm({ id }, L => (r.k === 'paid' ? L.paid(r.gems, r.have, r.stars, r.id) : L.review(esc(r.id))), L => [[{ text: L.B.shop, callback_data: 'sn|home' }]]); }
  tellBack(r) { if (r.short) for (const o of this.owners) this.tg.send(o, `⚠️ To‘lov qaytdi, lekin <code>${r.u}</code> ${r.short} 💎 ni sarflab bo‘lgan. /tolov`); return this.dm({ id: r.u }, L => L.refunded(r.gems, r.stars, r.have)); }
  async catchUp() { for (const [id, r] of await this.wallet.catchUp()) await this.tellPaid(id, r); }

  // ---- buttons ----
  async press(q) {
    const chat = q.message?.chat; if (!chat) return this.tg.pop(q.id, tr().P.old); const a = (q.data || '').split('|'), who = q.from, own = chat.type === 'private', L = own ? this.ul(who.id) : this.cl(chat.id), P = L.P, pop = (t, big, url) => this.tg.pop(q.id, t, big, url), mid = q.message.message_id;
    if (own) return this.pressOwn(q, a, L, pop, mid); const id = chat.id, c = this.chat(id, chat.title), [gid, k, x, y] = a, join = async g => { if (!this.d.users[who.id]?.dm) return pop('', false, this.link('start=join_' + g.id)); const r = await this.enter(g, who, L); return r.k === 'nodm' ? pop('', false, this.link('start=join_' + g.id)) : pop(r.text); };
    if (gid === '-') {
      const g = this.d.games[id]; if (k === 'rules') return pop('', false, this.link('start=rules'));
      if (k === 'open') { if (g) return g.phase === 'lobby' ? join(g) : pop(L.running.slice(3)); const dm = this.d.users[who.id]?.dm; if (dm) pop(); const o = await this.open(chat, who); return dm ? null : o ? join(o) : pop(); }
      if (k === 'chk') { const ok = await this.rights(id); if (!ok) return pop(P.stillno, true); pop(P.rightsok); if (g?.hold) return this.resume(g); if (g && g.phase !== 'lobby') return; c.ask = null; return this.edit(id, mid, L.ready, this.startKb(L)); }
      if (k === 'next') return pop(this.queue(c, who) ? L.next : L.nextOff);
      if (k === 'set') { // the server asks Telegram about the presser every time
        if (!await this.admin(id, who.id, true)) return pop(P.onlyadmin, true); const run = g && g.phase !== 'lobby'; if (x === 'admin') c.admin = !c.admin; else if (x === 'anon') c.anon = !c.anon; else if (TEMPO[x]) c.tempo = x; else if (['uz', 'ru', 'en'].includes(x)) c.lang = x; if (g && !run) g.dirty = true;
        this.store.touch(); const N = this.cl(id); pop(x === 'anon' && run ? N.P.nextgame : N.P.saved, x === 'anon' && run); return this.edit(id, mid, N.settings(c), this.setKb(c, N));
      } return pop();
    }
    const g = this.d.games[id]; if (!g || g.id !== gid) return pop(P.old, true); const me = g.players.find(p => p.id === who.id), at = i => g.players[+i];
    if (g.phase === 'lobby') {
      if (k === 'join') return join(g); if (k === 'quit') { const ok = G.quit(g, who.id); if (ok) this.wallet.free(who.id, g.id); g.dirty = true; this.store.touch(); return pop(ok ? P.quit : P.notyet); }
      if (k !== 'go' && k !== 'more') return pop(P.old); if (g.by !== who.id && !await this.admin(id, who.id)) return pop(L.onlyOpener, true); if (k === 'more') { pop(); return this.more(g); } if (g.players.length < G.MIN) return pop(L.toostart, true); pop(); return this.begin(g);
    }
    if (['join', 'quit', 'go', 'more'].includes(k)) return pop(P.closed); if (k === 'role') return pop(!me?.role ? P.notin : `${L.role(me.role)}\n${L.R[me.role][1]}`, true); if (g.hold) return pop(P.paused, true);
    if (k === 'skip') { if (g.phase !== 'day') return pop(P.late); if (!me || me.dead) return pop(me ? P.dead : P.notin); me.skip = true; g.dirty = true; this.store.touch(); return pop(P.skipped); }
    const r = k === 'v' && (y === '-' || at(y)) ? G.vote(g, me, y === '-' ? null : at(y), +x) : k === 'c' ? G.confirm(g, me, y === '1', +x) : null; if (!r) return pop(P.old); if (['voted', 'nobody', 'yes', 'no'].includes(r.k)) { g.dirty = true; this.store.touch(); } const t = P[r.k]; return pop(typeof t === 'function' ? t(r.t) : t);
  }
  async pressOwn(q, a, L, pop, mid) {
    const id = q.from.id, P = L.P, [k, x, y, z] = a; this.user(id, q.from.first_name).dm = true;
    if (k === 'mn') { pop(); return this.rules(id, x, y); } if (k === 'm') { pop(); return this.rules(id, x, y, mid); } if (k === 'sn') { pop(); return this.shop(id, x); }
    if (k === 'o') { if (!this.owners.has(id)) return pop(P.old, true); pop(); return this.edit(id, mid, ...await stat(this, x, y)); }
    if (k === 'pl') { pop(); return this.send(id, L.how, [[{ text: L.B.add, url: this.addLink() }], [{ text: L.B.rules, callback_data: 'mn|home' }]]); }
    if (k === 'ch') return this.channel?.press(id, mid, x, pop); if (k === 'nt') { pop(); return this.turns?.press(id, mid, x === '1'); }
    if (k === 'l') { pop(); if (!x) return this.send(id, L.pickLang, langKb); this.user(id).lang = ['uz', 'ru', 'en'].includes(x) ? x : 'uz'; this.store.touch(); await this.edit(id, mid, this.ul(id).langSet); return this.keys(id, true); }
    if (k === 's') { const r = shopPress(L, this.wallet, id, a, this.home); if (r.pop) return pop(r.pop, true); pop(); if (r.invoice) return this.tg.chat(id, 'sendInvoice', r.invoice); await this.edit(id, mid, ...r.page); const g = x === 'ok' && this.of(id); return g?.phase === 'lobby' ? this.card(g, id) : null; }
    const g = Object.values(this.d.games).find(g => g.id === k), me = g?.players.find(p => p.id === id); if (!g || !me) return pop(P.old, true);
    if (x === 'it') { if (g.phase !== 'lobby') return pop(P.frozen, true); const r = this.wallet.pick(id, g.id, GOODS[y] ? y : null); pop(P[r], r !== 'picked'); return this.card(g, id, mid); } if (g.hold) return pop(P.paused, true);
    const to = z === '-' ? null : z === 'go' ? 'go' : g.players[+z]; if (x === 'w') { const r = G.revenge(g, me, to, +y); if (!r.t && r.k !== 'pass') return pop(P[r.k] || P.old, true); pop(); this.store.touch(); return this.edit(id, mid, L.sulkdone); }
    if (x !== 'n') return pop(P.old); const r = G.act(g, me, to, +y); if (!['set', 'half', 'rest'].includes(r.k)) return pop(P[r.k] || P.old, true); pop(); this.store.touch(); await this.tg.edit(id, mid, this.askText(g, me, L), this.askKb(g, me, L));
    if (G.isThief(me)) for (const f of g.players) if (f !== me && !f.dead && f.asked && G.isThief(f)) { const N = this.ul(f.id); this.tg.edit(f.id, f.asked, this.askText(g, f, N), this.askKb(g, f, N)); } // accomplices see it in their own card, not as one more message
  }

  // ---- lobby ----
  async open(chat, who, anon) {
    const id = chat.id, L = this.cl(id), c = this.chat(id, chat.title), old = this.d.games[id]; if (old) { if (old.phase !== 'lobby') { await this.send(id, L.running); return; } this.strip(old); old.mid = null; await this.paint(old); return old; }
    if (c.admin && !anon && !await this.admin(id, who.id)) { await this.send(id, L.onlyAdmin); return; } if (!await this.rights(id)) { await this.needCard(id); return; } if (this.d.games[id]) return this.d.games[id];
    const g = G.create(this.now().toString(36).slice(-6) + Math.floor(Math.random() * 1296).toString(36), who.id); g.chat = id; g.title = cut(chat.title || '…', 40); this.d.games[id] = g; this.set(g, 'lobby'); g.call = c.next.filter(p => p.id !== who.id).slice(0, 25).map(n).join(', '); c.next = [];
    if (who.id && this.d.users[who.id]?.dm && !this.of(who.id)) await this.enter(g, who, L); if (!this.live(g)) return; await this.paint(g); return g;
  }
  async enter(g, who, L) { // the private chat is tried at once: nobody should start a game without getting a role
    const P = L.P, b = this.chat(g.chat).ban[who.id], no = (k, text = P[k]) => ({ k, text }); if (b > this.now()) return no('banned', P.banned(Math.ceil((b - this.now()) / 60000))); if (g.phase !== 'lobby') return no('closed'); const o = this.of(who.id); if (o && o !== g) return no('busy');
    const r = G.join(g, { id: who.id, name: cut(who.first_name || '?', 24) }); if (r !== 'joined') return no(r); g.j = this.now(); g.dirty = true; this.store.touch(); const m = await this.card(g, who.id); if (m?.code === 403) { if (g.phase === 'lobby') G.quit(g, who.id); return no('nodm'); } return no('joined');
  }
  card(g, id, mid) { // "you are in", with one protective item to take along
    const L = this.ul(id), bag = this.wallet.bag(id), r = this.wallet.held(id), mine = r?.g === g.id ? r.k : null, have = Object.keys(GOODS).filter(k => bag[k].have > 0), t = L.joined(g) + (have.length ? '\n\n' + L.pickitem : ''), cb = k => [g.id, 'it', k].join('|');
    const kb = [...have.map(k => [{ text: `${mine === k ? '✅ ' : ''}${good(L, k)} × ${bag[k].have}`, callback_data: cb(k) }]), ...(have.length ? [[{ text: (mine ? '' : '✅ ') + L.B.noitem, callback_data: cb('-') }]] : []), [{ text: L.B.shop, callback_data: 'sn|goods' }], ...(this.back(g, L) || [])]; return mid ? this.edit(id, mid, t, kb) : this.send(id, t, kb);
  }
  back(g, L) { const s = String(g.chat); return s.startsWith('-100') && g.mid ? [[{ text: L.B.back, url: `https://t.me/c/${s.slice(4)}/${g.mid}` }]] : undefined; }
  async more(g) { g.until = Math.min(g.until + this.times.more * 1000, this.now() + 300e3); g.dirty = true; g.edited = 0; g.mark = 0; this.store.touch(); }
  remove(g) { if (!this.live(g)) return; g.phase = 'done'; delete this.d.games[g.chat]; this.wallet.drop(g); } // no winner, items go back
  async cancel(g, text, kb) { const lobby = g.phase === 'lobby'; if (!this.live(g)) return; this.remove(g); if (g.mid && lobby) return this.edit(g.chat, g.mid, text, kb); if (g.mid) this.strip(g); return this.send(g.chat, text, kb); }
  strip(g) { return g.mid ? this.tg.chat(g.chat, 'editMessageReplyMarkup', { chat_id: g.chat, message_id: g.mid, reply_markup: { inline_keyboard: [] } }) : null; }
  async leave(g, who) {
    const p = g.players.find(q => q.id === who.id); if (!G.quit(g, who.id)) return; if (g.phase === 'lobby') { this.wallet.free(who.id, g.id); g.dirty = true; this.store.touch(); return; }
    this.store.touch(); this.chat(g.chat).ban[who.id] = this.now() + BAN; await this.send(g.chat, this.cl(g.chat).left(p)); if (!this.live(g) || g.hold) return; const over = G.verdict(g); if (over) return this.finish(g, over);
  }

  // ---- the message with buttons ----
  view(g) {
    const L = this.cl(g.chat), s = Math.max(1, Math.round((g.until - g.since) / 1000)), b = (text, ...a) => ({ text, callback_data: [g.id, ...a].join('|') }), A = G.alive(g), R = g.round;
    if (g.phase === 'lobby') return [L.lobby(g, Math.max(5, Math.round((g.until - this.now()) / 5000) * 5), g.call, this.chat(g.chat).anon, !this.chat(g.chat).g), [[{ ...b(L.B.join, 'join'), style: 'success' }, b(L.B.quit, 'quit')], [{ ...b(L.B.go, 'go'), style: 'primary' }, b(L.B.more, 'more')], [{ text: L.B.rules, url: this.link('start=rules') }]]];
    if (g.phase === 'day') return [L.talk(g, g.players.map((p, i) => (p.dead ? '' : `${i + 1}. ${n(p)}`)).filter(Boolean).join('\n'), s), [[b(L.B.skip(G.skips(g), G.skipNeed(g)), 'skip'), b(L.B.myrole, 'role')]]];
    if (g.phase === 'vote') { const V = A.filter(p => p.vote !== undefined), who = g.anon ? '' : V.map(p => `${esc(p.name)} → ${p.vote ? esc(g.players.find(q => q.id === p.vote).name) : L.abstained}`).join('\n'); return [L.vote(s, V.length, A.length, g.anon, who), [...rows(A.map(p => b(cut(p.name, 22), 'v', R, g.players.indexOf(p)))), [b(L.B.none, 'v', R, '-')]]]; }
    if (g.phase === 'confirm') { const y = G.tally(g); return [L.confirm(g.players.find(p => p.id === g.accused), y.yes, y.no, s), [[b(L.B.yes, 'c', R, '1'), b(L.B.no, 'c', R, '0')]]]; } return ['', []];
  }
  async paint(g, fresh) {
    if (!this.live(g)) return; const [text, kb] = this.view(g); if (!text) return; g.dirty = false; g.edited = this.now(); if (g.mid && !fresh) return this.edit(g.chat, g.mid, text, kb);
    const m = await this.send(g.chat, text, kb); if (m?.message_id) { g.mid = m.message_id; this.store.touch(); return m.message_id; } g.mid = null; if (m?.to) return this.move(g.chat, m.to); if (m?.code === 403 || gone(m?.error)) { console.error('drop', g.chat, m.error); this.remove(g); }
  }
  names(g, p, L) { return p.act === 'go' ? L.gathering : (p.act === 'pair' ? p.pair : p.act ? [p.act] : []).map(id => n(G.by(g, id))).join(', '); }
  askText(g, p, L) { const M = G.isThief(p) ? g.players.filter(q => q !== p && !q.dead && G.isThief(q) && q.act) : []; return L.ask[p.role] + (M.length ? '\n\n' + M.map(q => L.mate(q, G.by(g, q.act))).join('\n') : '') + (p.act === undefined ? (p.pair?.length === 1 ? L.half : '') : p.act === 0 ? L.rested : L.chose(this.names(g, p, L))); }
  askKb(g, p, L) { const on = q => p.act === q.id || p.pair?.includes(q.id), b = (text, z) => ({ text, callback_data: [g.id, 'n', g.round, z].join('|') }); return [...(p.role === 'squirrel' ? [[b((p.act === 'go' ? '✅ ' : '') + L.B.gather, 'go')]] : rows(G.targets(g, p).map(q => b((on(q) ? '✅ ' : '') + cut(q.name, 22), g.players.indexOf(q))))), [b((p.act === 0 ? '✅ ' : '') + L.B.rest, '-')]]; }
  async ask(g, p) { const R = g.round, L = this.ul(p.id), m = await this.dm(p, () => this.askText(g, p, L), this.askKb(g, p, L)); if (g.round !== R) return; if (m?.message_id) p.asked = m.message_id; else p.void = 1; this.store.touch(); }
  role(g, p) { const L = this.ul(p.id), f = G.isThief(p) ? g.players.filter(q => q !== p && !q.dead && G.isThief(q)) : []; return this.dm(p, () => L.you(p, p.item && good(L, p.item)).replace('{text}', L.R[p.role][1]) + (f.length ? L.mates(f.map(n).join(', ')) : ''), [[{ text: L.B.roles, callback_data: `mn|role|${p.role}` }, { text: L.B.comp, callback_data: `mn|comp|${g.players.length}` }]]); }

  // ---- one phase after another ----
  async begin(g) {
    if (g.phase !== 'lobby' || this.busy.has('b' + g.id)) return; this.busy.add('b' + g.id); let ok; try { ok = await this.rights(g.chat); } finally { this.busy.delete('b' + g.id); } if (g.phase !== 'lobby' || !this.live(g)) return; const L = this.cl(g.chat), c = this.chat(g.chat);
    if (!ok) { if (g.wait && this.now() >= g.until) return this.cancel(g, L.need, [[{ text: L.B.check, callback_data: '-|chk' }]]); g.until = Math.max(g.until, this.now() + this.times.hold * 1000); this.store.touch(); if (g.wait) return; g.wait = 1; return this.needCard(g.chat); }
    g.phase = 'deal'; g.t0 = this.now(); g.win = []; g.anon = !!c.anon; for (const p of g.players) { const r = this.wallet.held(p.id); if (r?.g === g.id) p.item = r.k; } G.deal(g, this.rnd, c.late); c.late = Object.fromEntries(g.players.filter(G.isThief).map(p => [p.id, 1])); this.set(g, 'dawn');
    if (g.mid) this.edit(g.chat, g.mid, L.closed(g.players.length)); g.mid = null; const m = await this.send(g.chat, L.begin(g.players.length, g.anon), [[{ text: L.B.myrole, callback_data: g.id + '|role' }]]); if (m?.message_id) g.m0 = m.message_id; else if (gone(m?.error)) return this.remove(g); return this.roles(g);
  }
  async roles(g) { if (!this.live(g) || g.dealt) return; g.dealt = 1; for (const p of g.players) this.role(g, p); return this.toNight(g); }
  async toNight(g) {
    if (!this.live(g)) return; const up = G.night(g, this.rnd), L = this.cl(g.chat), T = g.players.filter(p => !p.dead && G.isThief(p)); this.set(g, 'night'); this.strip(g); g.mid = null; for (const p of up) { this.dm(p, N => `${N.rise(p.role)}\n\n${N.R[p.role][1]}`); if (p.role === 'boss') for (const q of T) if (q !== p) this.dm(q, N => N.newboss(p)); }
    const r = await this.anim(g.chat, 'night', L.night(g, G.alive(g).length, this.secs(g, 'night')), [[{ text: L.B.bot, url: this.link('start=g') }]]); if (!this.live(g)) return; if (gone(r?.error)) { console.error('drop', g.chat, r.error); return this.remove(g); }
    for (const id of g.can) { const p = G.by(g, id); if (!p.dead) this.ask(g, p); } this.set(g, 'night');
  }
  async toDay(g) {
    const asked = g.can.map(id => G.by(g, id)).filter(p => p.asked).map(p => [p, p.act !== undefined && p.act !== 0]), R = g.round, { dead, news } = G.dawn(g, this.rnd), at = id => G.by(g, id); this.set(g, 'dawn');
    for (const [p, did] of asked) this.tg.edit(p.id, p.asked, this.ul(p.id).nightover + (did ? `\n✅ ${this.names(g, p, this.ul(p.id))}` : ''), []);
    for (const x of news) this.dm(at(x.to), L => L.news[x.k]({ ...x, t: x.t && at(x.t), t2: x.t2 && at(x.t2), who: x.who?.map(at), what: x.did && L.DID[x.did.role] + (x.did.to.length ? ': ' + x.did.to.map(i => n(at(i))).join(', ') : '') })); for (const p of dead) this.dm(p, L => L.killed);
    await this.anim(g.chat, dead.length ? 'dead' : g.saved ? 'safe' : 'day', this.cl(g.chat).dawn(g, dead)); if (this.live(g) && g.phase === 'dawn' && g.round === R) return this.toTalk(g);
  }
  async toTalk(g) { const over = G.verdict(g); if (over) return this.finish(g, over); const w = { k: 'talk', s: this.now() }; g.win = [...g.win.slice(-5), w]; g.phase = 'day'; this.set(g, 'day'); w.a = await this.paint(g, true) || null; }
  async toVote(g) { const w = g.win.findLast(w => w.k === 'talk'); w.e = this.now(); g.phase = 'vote'; this.strip(g); this.set(g, 'vote'); w.b = await this.paint(g, true) || null; if (!w.b) g.void = 1; }
  async toConfirm(g) {
    const r = G.count(g), L = this.cl(g.chat), nm = id => esc(G.by(g, id).name), who = r.who.map(([a, b]) => `${nm(a)} → ${b ? nm(b) : L.abstained}`).join('\n'); if (g.mid) this.edit(g.chat, g.mid, L.counted(r.list.map(([id, k]) => `<b>${nm(id)}</b>: ${k}`).join('\n'), r.none, !!r.top, who)); g.mid = null; if (!r.top) return this.endRound(g); this.set(g, 'confirm'); await this.paint(g, true);
  }
  async judge(g) {
    const r = G.judge(g), L = this.cl(g.chat); if (g.mid) this.edit(g.chat, g.mid, L[r.k](r.p, r.yes, r.no)); g.mid = null; this.store.touch(); if (g.phase !== 'revenge') return this.endRound(g); this.set(g, 'revenge'); const p = r.p, s = this.secs(g, 'revenge'), b = (text, z) => ({ text, callback_data: [g.id, 'w', g.round, z].join('|') });
    const [m] = await Promise.all([this.send(g.chat, L.sulk(p, s)), this.dm(p, N => N.sulkask, N => [...rows(G.alive(g).map(q => b(cut(q.name, 22), g.players.indexOf(q)))), [b(N.B.pass, '-')]])]); g.mid = m?.message_id || null; this.store.touch();
  }
  async sulked(g) { const p = G.by(g, g.sore), L = this.cl(g.chat); if (g.took === undefined) G.revenge(g, p, null); const t = g.took && G.by(g, g.took), text = t ? L.took(p, t) : L.passed(p); if (g.mid) this.edit(g.chat, g.mid, text); else this.send(g.chat, text); g.mid = null; return this.endRound(g); }
  async endRound(g) { // votes and revenge first, then those asleep, all at once, then one look at who has won
    const L = this.cl(g.chat), { out, warned } = G.sleepers(g); g.phase = 'close'; this.set(g, 'dawn'); for (const p of warned) this.dm(p, N => N.warn); if (out.length) await this.send(g.chat, out.map(L.afk).join('\n\n')); if (!this.live(g)) return; const over = G.verdict(g); return over ? this.finish(g, over) : this.toNight(g);
  }
  async finish(g, side) {
    if (g.phase === 'done' || !this.live(g)) return; g.phase = 'done'; const c = this.chat(g.chat), L = this.cl(g.chat), t = this.now(), W = new Set(g.players.filter(p => G.won(p, side)).map(p => p.id)), extra = [g.players.length >= REWARD.from ? L.prize : L.noprize], w = week(t); delete this.d.games[g.chat]; // the end, the pay and the statistics are saved in one write
    if (c.week !== w) { c.week = w; c.top = {}; } c.g = (c.g || 0) + 1; c.t = t; const st = (this.d.stats[g.players.length] ||= { g: 0, m: 0, r: 0 }); st.g++; st.r += g.round; if (side === 'guest') st.m++; else st[side] = (st[side] || 0) + 1;
    for (const p of g.players) { const u = this.user(p.id, p.name), q = (c.top[p.id] ||= { name: p.name, w: 0, g: 0 }), win = W.has(p.id); u.games++; q.name = p.name; q.g++; if (win) { u.wins++; q.w++; u.run++; u.best = Math.max(u.best, u.run); if (G.team(p) === 'thief') u.sly++; if (u.run >= 3) extra.push(L.streak(p, u.run)); } else u.run = 0; }
    const paid = this.wallet.settle(g, W); this.strip(g); for (const [id, o] of paid) this.dm({ id }, N => [o.gems === undefined ? '' : N.victory(o.gems), o.used ? N.spent(good(N, o.used), o.left) : ''].filter(Boolean).join('\n\n'), N => [[{ text: N.B.shop, callback_data: 'sn|home' }]]); this.channel?.after(g.players.map(p => p.id));
    const list = f => g.players.filter(f).map(p => `${n(p)} – ${esc(L.role(p.role))}`).join('\n'); await this.anim(g.chat, side === 'guest' ? 'win' : 'lose', L.win(side));
    await this.send(g.chat, L.end(list(p => W.has(p.id)), list(p => !W.has(p.id)), t - g.t0, extra.join('\n')), [[{ text: L.B.again, callback_data: '-|open', style: 'success' }], [{ text: L.B.next, callback_data: '-|next' }], [{ text: L.B.own, url: this.link('start=birga') }]]);
  }
  setKb(c, L) { const b = (text, a) => ({ text, callback_data: '-|set|' + a }), on = (k, v) => (k === v ? '✅ ' : ''); return [[b(L.B.anon(c.anon), 'anon')], ['tez', 'oddiy', 'sekin'].map(k => b(on(c.tempo, k) + L.B[k], k)), [b(L.B.onlyadmin(c.admin), 'admin')], [['uz', '🇺🇿'], ['ru', '🇷🇺'], ['en', '🇬🇧']].map(([k, f]) => b(on(c.lang || 'uz', k) + f, k))]; }

  tick() { this.sweep(); return Promise.all(Object.values(this.d.games).map(g => this.step(g))); }
  async step(g) {
    if (this.busy.has(g.id)) return; this.busy.add(g.id);
    try {
      const t = this.now(); if (g.hold) return t >= g.hold.until ? await this.cancel(g, this.cl(g.chat).lost) : undefined; const end = t >= g.until, calm = t - g.since >= this.times.quick * 1000, L = this.cl(g.chat);
      if (g.phase === 'lobby') {
        const few = g.players.length < G.MIN, cap = (g.born ??= g.since) + this.times.lobby * 2500; if (end && few && g.players.length && t < cap - 5000) { g.until = Math.min(cap, t + this.times.lobby * 750); g.mark = undefined; this.store.touch(); this.strip(g); return await this.paint(g, true); } // a new game nobody knows yet: the list stays open up to five minutes and comes down to the end of the chat again
        if (!g.one && g.players.length === G.MIN - 1 && t - (g.j || 0) > 8000 && g.until - t > 12000) { g.one = 1; this.store.touch(); await this.send(g.chat, L.one, [[{ text: L.B.join, callback_data: g.id + '|join', style: 'success' }]]); }
        if (end || (g.players.length >= G.MAX && !g.wait)) return await (g.players.length >= G.MIN ? this.begin(g) : this.cancel(g, L.few(g.players.length), [[{ text: L.B.start, callback_data: '-|open' }]])); const m = Math.floor((g.until - t) / 20000); if (g.mark !== m) { if (g.mark !== undefined) g.dirty = true; g.mark = m; } }
      // these three only wait here when a restart fell between two messages
      if (g.phase === 'deal' && end) return await (g.dealt ? this.toNight(g) : this.roles(g)); if (g.phase === 'dawn' && end) return await this.toTalk(g); if (g.phase === 'close' && end) { const over = G.verdict(g); return await (over ? this.finish(g, over) : this.toNight(g)); }
      if (g.phase === 'night' && (end || (calm && G.nightDone(g)))) return await this.toDay(g);
      if (g.phase === 'day' && (end || (calm && G.skips(g) >= G.skipNeed(g)))) return await this.toVote(g);
      if (g.phase === 'vote' && (end || (calm && G.voteDone(g)))) return await this.toConfirm(g);
      if (g.phase === 'confirm' && (end || G.tally(g).done)) return await this.judge(g);
      if (g.phase === 'revenge' && (end || g.took !== undefined)) return await this.sulked(g);
      if (g.dirty && t - g.edited >= (g.phase === 'lobby' ? 2500 : 4000) && this.count(g.chat).length < 7) await this.paint(g); // counters wait when the minute is busy
    } catch (e) { console.error('step', e); } finally { this.busy.delete(g.id); }
  }
}
const text = m => (m.text || '').trim();
