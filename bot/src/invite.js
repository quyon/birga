// Inviting a partner: the ready picture for Telegram's share window, "your partner came", and one single reminder for somebody who is still alone.
import { cut, esc } from './texts.js'; import { dayOf } from './owner.js'; import { fresh } from './channel.js';
export const PETS = ['cat', 'bunny', 'panda', 'puppy', 'bear', 'fox', 'koala', 'chick'], ROOM = /^[0-9a-f-]{36}$/;
const TX = {
  uz: { egg: '🐣 Jonivoringiz hali tuxumda, sizni kutyapti.\n\nQaysi biri chiqishini bilasizmi? Ochib ko‘ring, bir daqiqa ketadi. Yoki do‘stlar guruhida «Kim tort yedi?» o‘ynang 🎂', cap: '🐾 <b>{n}</b> sizni kutyapti!\n\n<b>{p}</b> ismli jonivorni birga boqamiz: men ovqat beraman, siz cho‘miltirasiz 😄', cap0: '🐾 <b>{n}</b> sizni kutyapti!\n\nBitta jonivorni birga boqamiz: men ovqat beraman, siz cho‘miltirasiz 😄', go: '🐾 {p}ni ko‘rish', go0: '🐾 Jonivorni ko‘rish',
    inv: '🐾 <b>{n}</b> sizni <b>{p}</b> ismli jonivorni birga boqishga chaqirdi!\n\nU allaqachon uyda, sizni kutyapti.', open: '🏠 Kirish', came: '🎉 <b>{n}</b> keldi! Endi jonivoringizni ikkalangiz boqasiz.\n\nKiring va unga biror iliq gap yozing.', see: '💗 Uyga kirish',
    alone: '🐾 Jonivoringiz bugun ham sizni kutdi.\n\nU bilan birga o‘ynaydigan sherigingiz hali yo‘q. Kimni xursand qilasiz: do‘stingiznimi, sevganingiznimi?', again: '🐾 Jonivoringiz sizni ham, sherigingizni ham kutyapti.\n\nTaklif yo‘lda qolib ketgan bo‘lishi mumkin. Yana bir marta yuboramizmi?', call: '💌 Sherik chaqirish', home: '🏠 Uyga kirish' },
  ru: { egg: '🐣 Ваш питомец ещё в яйце и ждёт вас.\n\nУгадаете, кто там? Загляните, это одна минута. Или сыграйте с друзьями в группе в «Кто съел торт?» 🎂', cap: '🐾 <b>{n}</b> ждёт вас!\n\nБудем вместе растить питомца по имени <b>{p}</b>: я кормлю, вы купаете 😄', cap0: '🐾 <b>{n}</b> ждёт вас!\n\nБудем вместе растить одного питомца: я кормлю, вы купаете 😄', go: '🐾 Увидеть: {p}', go0: '🐾 Увидеть питомца',
    inv: '🐾 <b>{n}</b> зовёт вас вместе растить питомца по имени <b>{p}</b>!\n\nОн уже дома и ждёт вас.', open: '🏠 Войти', came: '🎉 <b>{n}</b> уже здесь! Теперь питомец у вас общий.\n\nЗаходите и напишите что-нибудь тёплое.', see: '💗 Войти домой',
    alone: '🐾 Питомец ждал вас и сегодня.\n\nУ вас пока нет партнёра для игры. Кого порадуете: друга или любимого человека?', again: '🐾 Питомец ждёт и вас, и вашего партнёра.\n\nВозможно, приглашение затерялось. Отправим ещё раз?', call: '💌 Позвать партнёра', home: '🏠 Войти домой' },
  en: { egg: '🐣 Your pet is still in its egg, waiting for you.\n\nCan you guess who it is? Have a look, it takes a minute. Or play “Who Ate the Cake?” with friends in a group 🎂', cap: '🐾 <b>{n}</b> is waiting for you!\n\nLet’s raise a pet called <b>{p}</b> together: I feed, you do the bath 😄', cap0: '🐾 <b>{n}</b> is waiting for you!\n\nLet’s raise one pet together: I feed, you do the bath 😄', go: '🐾 Meet {p}', go0: '🐾 Meet the pet',
    inv: '🐾 <b>{n}</b> invites you to raise a pet called <b>{p}</b> together!\n\nIt is already home, waiting for you.', open: '🏠 Come in', came: '🎉 <b>{n}</b> is here! The pet is now yours together.\n\nCome in and write something kind.', see: '💗 Come home',
    alone: '🐾 Your pet waited for you today, too.\n\nYou have no partner to play with yet. Who will you make happy: a friend, or someone you love?', again: '🐾 Your pet waits for you and for your partner.\n\nThe invitation may have got lost. Shall we send it once more?', call: '💌 Invite a partner', home: '🏠 Come home' },
};
const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => esc(o[k] ?? ''));
export class Invites {
  constructor(bot, { peek } = {}) { this.bot = bot; this.peek = peek; bot.invites = this; }
  tx(l) { return TX[l] || TX.uz; }
  // the app's server asks: { to, code, name, animal, pet, lang }. Telegram gives a number that the app hands to its share window
  async prepare(b) {
    if (!Number.isInteger(b?.to) || !/^[0-9A-F]{6}$/.test(b.code || '')) return [400, { error: 'bad' }]; const T = this.tx(b.lang), a = PETS.includes(b.animal) ? b.animal : 'cat', o = { n: cut(b.name || 'BIRGA', 24), p: cut(b.pet || '', 16) }, pic = `${this.bot.app}assets/invite/${a}.jpg?v=1`;
    const r = await this.bot.tg.call('savePreparedInlineMessage', { user_id: b.to, allow_user_chats: true, allow_group_chats: true, result: { type: 'photo', id: b.code, photo_url: pic, thumbnail_url: pic, photo_width: 1000, photo_height: 750, caption: fill(o.p ? T.cap : T.cap0, o), parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: (o.p ? T.go : T.go0).replace('{p}', () => o.p), url: `https://t.me/${this.bot.me.username}?start=pair_${b.code}` }]] } } }, 1);
    return [200, r?.id ? { id: r.id } : { none: true }];
  }
  // the friend pressed the button: who invites and to which pet
  async hello(id, code) { const c = await this.peek?.(code).catch(() => null); if (!c?.name) return null; const T = this.tx(this.bot.d.users[id]?.lang); return [fill(c.petName ? T.inv : T.cap0, { n: cut(c.name, 24), p: cut(c.petName || '', 16) }), T.open]; }
  async came(b) { const u = this.bot.d.users[b?.to]; if (!u || u.off || !ROOM.test(b.room || '')) return [200, { sent: false }]; const T = this.tx(u.lang), r = await this.bot.send(b.to, fill(T.came, { n: cut(b.from || '?', 24) }), [[{ text: T.see, web_app: this.bot.web(this.bot.ul(b.to)).web_app }]]); return [200, { sent: !!r?.message_id }]; }
  // once in a lifetime, between 17:00 and 21:00 in Tashkent, on a later day than the first visit: for people who opened the app and are still alone, and for those of the last week who opened nothing at all
  async remind(now = this.bot.now(), gap = 300) {
    const h = new Date(now + 5 * 3600e3).getUTCHours(); if (h < 17 || h >= 21 || !this.bot.steps) return 0; const D = this.bot.d, who = Object.entries(D.users).filter(([, u]) => u.dm && !u.off && u.nt !== 0 && !u.call && !fresh(u, now) && u.t0 && dayOf(u.t0) < dayOf(now) && now - (u.t || 0) > 5 * 3600e3); if (!who.length) return 0;
    const list = (await this.bot.steps().catch(() => null))?.list; if (!list) return 0; /* the server is away: nobody is taken for a stranger to the app */ const S = new Map(list.map(([id, b, moved]) => [id, { b, moved }])); let n = 0;
    for (const [id, u] of who) { const s = S.get(+id), idle = !s && !u.app && !D.acc?.[id] && !u.games && !this.bot.owners.has(+id) && u.src !== '+guruh' && now - u.t0 < 7 * 864e5 && !this.bot.of(+id); if (!idle && (!s || s.moved || s.b & 8)) continue; if (n >= 200) break; u.call = now; this.bot.store.touch(); n++; const T = this.tx(u.lang), off = [{ text: this.bot.turns?.tx(+id).off || '🔕', callback_data: 'nt|0' }]; if (idle) await this.bot.send(+id, T.egg, [...this.bot.ways(this.bot.ul(+id), +id), off]); else await this.bot.send(+id, s.b & 6 ? T.again : T.alone, [[{ text: T.call, web_app: this.bot.web(this.bot.ul(+id), 'call=1').web_app }], ...(this.bot.channel?.button(+id) || []), off]); if (gap) await new Promise(r => setTimeout(r, gap)); }
    return n;
  }
}
