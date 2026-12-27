// "Your turn": the app asks the bot to tell a partner who is away that a game for two waits. Only for people who already share a home:
// that is checked with Supabase under the asker's own pass, so nobody can write to strangers through the bot.
import { createHmac, timingSafeEqual } from 'node:crypto'; import { cut, esc } from './texts.js';
const TX = {
  uz: { new: '🎲 <b>{n}</b> sizni o‘yinga chaqirdi: <b>{g}</b>', turn: '🎲 <b>{n}</b> yurdi. Navbat sizda: <b>{g}</b>', play: '▶️ O‘ynash', off: '🔕 Bunday xabarlar kerak emas', on: '🔔 Yoqish', muted: '🔕 O‘yin navbati haqida endi yozmayman.', back: '🔔 Navbat kelganda yozib turaman.', chess: 'Shaxmat', sea: 'Dengiz jangi', jig: 'Katta pazl' },
  ru: { new: '🎲 <b>{n}</b> зовёт вас играть: <b>{g}</b>', turn: '🎲 <b>{n}</b> сделал(а) ход. Теперь вы: <b>{g}</b>', play: '▶️ Играть', off: '🔕 Не присылать такое', on: '🔔 Включить', muted: '🔕 Больше не пишу про очередь в играх.', back: '🔔 Буду писать, когда придёт ваш ход.', chess: 'Шахматы', sea: 'Морской бой', jig: 'Большой пазл' },
  en: { new: '🎲 <b>{n}</b> invites you to play: <b>{g}</b>', turn: '🎲 <b>{n}</b> made a move. Your turn: <b>{g}</b>', play: '▶️ Play', off: '🔕 Don’t send these', on: '🔔 Turn on', muted: '🔕 I won’t write about game turns any more.', back: '🔔 I will write when it is your turn.', chess: 'Chess', sea: 'Sea Battle', jig: 'Big Jigsaw' },
};
const REST = 600e3, DAY = 10; // one message in ten minutes about one game, ten a day
// The app's own server (server/) and this bot know each other by a key made from the bot's token; it is never sent to a phone.
const KEY = t => createHmac('sha256', 'birga-inner').update(String(t)).digest('hex'); export const inner = (token, h) => { const a = Buffer.from(KEY(token)), b = Buffer.from(String(h || '')); return a.length === b.length && timingSafeEqual(a, b); }; export const innerKey = KEY;
export class Turns {
  constructor(bot, acc) { Object.assign(this, { bot, acc }); this.last = new Map(); bot.turns = this; }
  tx(id) { return TX[this.bot.d.users[id]?.lang] || TX.uz; }
  async ask(b) { // { initData, room, g, k: 'new' | 'turn' }
    if (!['chess', 'sea', 'jig'].includes(b?.g) || !['new', 'turn'].includes(b.k) || !/^[0-9a-f-]{36}$/.test(b.room || '')) return [400, { error: 'bad' }]; const [c, me] = await this.acc.session({ initData: b.initData }); if (c !== 200) return [c, me]; if (!me.at) return [200, { sent: false }];
    const id = JSON.parse(new URLSearchParams(b.initData).get('user')).id, other = await this.acc.partner(me, b.room), to = other && this.acc.owner(other); if (!to || to === id) return [200, { sent: false }]; return this.tell({ ...b, to, from: this.bot.d.users[id]?.name });
  }
  async tell(b) { // the asker and the home are checked already
    const { to } = b; if (!['chess', 'sea', 'jig'].includes(b?.g) || !['new', 'turn'].includes(b.k) || !/^[0-9a-f-]{36}$/.test(b.room || '')) return [400, { error: 'bad' }]; const u = this.bot.d.users[to], now = this.bot.now(); if (!u || u.nt === 0 || u.off) return [200, { sent: false }]; const key = `${to}|${b.room}|${b.g}`, day = Math.floor(now / 864e5), n = (this.last.get('d' + to + '|' + day) || 0); if (n >= DAY || (this.last.get(key) || 0) > now - (b.k === 'new' ? 60e3 : REST)) return [200, { sent: false }];
    if (this.last.size > 5000) this.last.clear(); this.last.set(key, now); this.last.set('d' + to + '|' + day, n + 1); const T = this.tx(to), name = cut(b.from || '?', 24);
    const r = await this.bot.send(to, T[b.k].replace('{n}', () => esc(name)).replace('{g}', T[b.g]), [[{ text: T.play, web_app: this.bot.web(this.bot.ul(to), `duel=${b.g}&room=${b.room}`).web_app }], [{ text: T.off, callback_data: 'nt|0' }]]); return [200, { sent: !!r?.message_id }];
  }
  async press(id, mid, on) { this.bot.user(id).nt = on ? 1 : 0; this.bot.store.touch(); const T = this.tx(id); return this.bot.edit(id, mid, on ? T.back : T.muted, [[{ text: on ? T.off : T.on, callback_data: 'nt|' + (on ? 0 : 1) }]]); }
}
