// The BIRGA channel: a gift once in a lifetime for following it, and one announcement about it that only the owner can send.
import { esc } from './texts.js';
export const CHANNEL = 'BirgaWorld', GIFT = 50; const KEY = 'kanal1', IN = ['creator', 'administrator', 'member'], IDLE = 20 * 3600e3;
const TX = {
  uz: { ask: '🎁 <b>{g} olmos sovg‘a!</b>\n\nBIRGA’ning Telegram kanali ochildi. Yangiliklar birinchi bo‘lib o‘sha yerda chiqadi.\n\n1. Kanalga obuna bo‘ling\n2. Shu yerga qaytib, «Sovg‘ani olish» ni bosing\n\nJonivoringizga toj yoki shlyapa olishga yetadi 👑', line: '🎁 Kanalimizga obuna bo‘lsangiz, <b>{g} olmos</b> sovg‘a.', go: '📣 Kanalga o‘tish', get: '🎁 Sovg‘ani olish', shop: '🎁 {g} olmos sovg‘a', first: 'Avval kanalga obuna bo‘ling, keyin shu tugmani yana bosing.', later: 'Hozir tekshirib bo‘lmadi. Birozdan keyin yana bosing.', had: 'Bu sovg‘ani olgansiz. Rahmat!', done: '🎉 <b>{g} olmos sizniki!</b>\n\nBalans: {b} 💎\n\nJonivoringizga biror chiroyli narsa tanlang.' },
  ru: { ask: '🎁 <b>{g} алмазов в подарок!</b>\n\nУ BIRGA появился канал в Telegram. Новости первыми выходят там.\n\n1. Подпишитесь на канал\n2. Вернитесь сюда и нажмите «Забрать подарок»\n\nХватит на корону или шляпу для питомца 👑', line: '🎁 За подписку на наш канал дарим <b>{g} алмазов</b>.', go: '📣 Открыть канал', get: '🎁 Забрать подарок', shop: '🎁 {g} алмазов в подарок', first: 'Сначала подпишитесь на канал, потом нажмите эту кнопку ещё раз.', later: 'Сейчас проверить не вышло. Нажмите чуть позже.', had: 'Вы уже забрали этот подарок. Спасибо!', done: '🎉 <b>{g} алмазов ваши!</b>\n\nБаланс: {b} 💎\n\nВыберите питомцу что-нибудь красивое.' },
  en: { ask: '🎁 <b>{g} diamonds for you!</b>\n\nBIRGA now has a Telegram channel. News comes out there first.\n\n1. Join the channel\n2. Come back here and press “Get the gift”\n\nEnough for a crown or a hat for your pet 👑', line: '🎁 Join our channel and get <b>{g} diamonds</b>.', go: '📣 Open the channel', get: '🎁 Get the gift', shop: '🎁 {g} diamonds as a gift', first: 'Join the channel first, then press this button again.', later: 'Could not check just now. Press again a little later.', had: 'You already have this gift. Thank you!', done: '🎉 <b>{g} diamonds are yours!</b>\n\nBalance: {b} 💎\n\nPick something pretty for your pet.' },
};
// the channel's own words: one channel, mostly read in Uzbek
const ABOUT = 'Ikki kishi bitta jonivorni birga boqadi 🐾 Do‘stlar guruhida esa «Kim tort yedi?» o‘yini 🎂 BIRGA yangiliklari birinchi bo‘lib shu yerda.\n\nO‘ynash: @BirgaPlaybot';
const HELLO = '🐾 <b>Birga jamiyatiga xush kelibsiz!</b>\n\nBu yerda hech kim yolg‘iz o‘ynamaydi. BIRGA’da ikki kishi bitta jonivorni birga boqadi: biri ovqat beradi, biri cho‘miltiradi, keyin birga uxlatadi.\n\nDo‘stlar guruhida esa hamma bitta savolga javob qidiradi: <b>kim tort yedi?</b> 🎂\n\n📣 Yangi liboslar, yangi o‘yinlar va yangiliklar birinchi bo‘lib shu kanalda chiqadi.\n\n🎁 Obunachilarga <b>' + GIFT + ' olmos</b> sovg‘a. Pastdagi tugmani bosing, jonivoringizga toj tanlang 👑\n\nBirga jamiyatini birga quramiz 💛';
// the first post with comments: it goes out by itself when Bunyod connects a group to the channel (his word of 2 January 2027, 18:39)
const TALK = '💬 <b>Jonivoringizning ismi nima?</b>\n\nIzohda yozing, tanishamiz! Rasmini ham tashlang 📸\n\nYana bitta savol: <b>BIRGA’da sizga nima yoqdi, nima yetishmayapti?</b> Ochiq yozavering, izohlarni o‘qiymiz va shunga qarab ishlaymiz.\n\nHali jonivoringiz yo‘qmi? Tuxum sizni kutyapti 🥚 @BirgaPlaybot';
const fill = (s, b) => s.replace('{g}', GIFT).replace('{b}', b);
export class Channel {
  constructor(bot) { this.bot = bot; bot.channel = this; if (bot.wallet) { bot.wallet.gift = id => (bot.d.users[id]?.ch ? 0 : GIFT); bot.wallet.claim = id => this.claim(id); } }
  tx(id) { return TX[this.bot.d.users[id]?.lang] || TX.uz; }
  card(id, off) { const T = this.tx(id); return [fill(T.ask), [[{ text: T.go, url: 'https://t.me/' + CHANNEL }], [{ text: T.get, callback_data: 'ch|get' }], ...(off ? [[{ text: this.bot.turns?.tx(id).off || '🔕', callback_data: 'nt|0' }]] : [])]]; }
  button(id) { return this.bot.d.users[id]?.ch ? [] : [[{ text: fill(this.tx(id).shop), callback_data: 'ch|show' }]]; }
  line(id) { return this.bot.d.users[id]?.ch ? '' : '\n\n' + fill(this.tx(id).line); }
  // after a game: once in a lifetime, only for somebody who has never heard of the gift
  after(ids) { for (const id of ids) { const u = this.bot.d.users[id]; if (!u || u.ch || u.el || u.og || !u.dm || u.off || u.nt === 0 || this.bot.owners.has(id)) continue; u.og = this.bot.now(); this.bot.store.touch(); this.bot.send(id, ...this.card(id, true)); } }
  async offer(id) { return this.bot.d.users[id]?.ch ? this.bot.send(id, this.tx(id).had) : this.bot.send(id, ...this.card(id)); }
  async press(id, mid, what, pop) {
    const B = this.bot, T = this.tx(id), u = B.user(id); if (what === 'send') return this.sendAll(id, mid, pop); if (what === 'post') return this.publish(id, mid, pop); if (what === 'no') { pop(); return B.owners.has(id) ? B.edit(id, mid, 'Mayli, hech narsa yuborilmadi.') : null; }
    if (u.ch) return pop(T.had, true); if (what === 'show') { pop(); return this.offer(id); }
    const k = await this.claim(id); if (k !== 'done') return pop(T[k], true); pop();
    return B.edit(id, mid, fill(T.done, B.wallet.of(id).gems), [[{ text: B.ul(id).B.shop, callback_data: 'sn|home' }], [B.web(B.ul(id))]]);
  }
  // asked by the button in the bot and by the app: 'done', 'had', 'first' (not following yet) or 'later' (could not check)
  async claim(id) {
    const B = this.bot, u = B.user(id); if (u.ch) return 'had'; const m = await B.tg.call('getChatMember', { chat_id: '@' + CHANNEL, user_id: id }, 1); if (!m?.status) return /user not found|participant/i.test(m?.error || '') ? 'first' : 'later'; if (!IN.includes(m.status) && !(m.status === 'restricted' && m.is_member)) return 'first';
    if (u.ch) return 'had'; u.ch = B.now(); B.wallet.move(id, GIFT, 'gift', 'ch:' + CHANNEL); B.wallet.save(); return 'done'; // marked and paid in one write, whatever is pressed twice
  }
  // ---- /kanal: the picture, the words about it and the first post ----
  hello() { const B = this.bot; return { photo: B.app + 'assets/channel/salom.jpg?v=1', caption: HELLO, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: `🎁 ${GIFT} olmosni olish`, url: B.link('start=sovga') }], [{ text: '🐾 Jonivor boqish', url: B.link('start=k_birgaworld') }], [{ text: '🎂 Guruhda o‘ynash', url: B.addLink() }]] } }; }
  async setup(id) {
    if (this.bot.d.kanal) return ['Birinchi post kanalga chiqib bo‘lgan.']; const m = await this.me(); if (m?.status !== 'administrator') return [this.need()]; const r = await this.bot.tg.chat(id, 'sendPhoto', { chat_id: id, ...this.hello() }); if (!r?.message_id) return ['Rasm ochilmadi. Bir daqiqadan keyin yana <code>/kanal</code> yozing.'];
    return [`👆 Kanalga birinchi bo‘lib shu post chiqadi va tepaga mahkamlanadi.\n\nKanalning rasmi va tavsifi bo‘sh bo‘lsa, ularni ham qo‘yaman.\n\n<i>${ABOUT}</i>`, [[{ text: '✅ Kanalga chiqarish', callback_data: 'ch|post' }], [{ text: '✖️ Kerak emas', callback_data: 'ch|no' }]]];
  }
  async publish(id, mid, pop) {
    const B = this.bot, D = B.d; if (!B.owners.has(id)) return pop(B.ul(id).P.old, true); if (D.kanal || this.on) return pop('Bu post chiqib bo‘lgan.', true); this.on = true; pop();
    try { const e = await this.post(); return e ? B.edit(id, mid, `Post chiqmadi: ${esc(e)}\n\nKanal → Administratorlar → bot: «Xabar yozish» ruxsatini yoqing, keyin yana <code>/kanal</code> yozing.`) : B.edit(id, mid, `${(await this.dress()).join('\n')}\n\nEndi hammaga aytish uchun: <code>/elon</code>`, [[{ text: '📣 Kanalni ko‘rish', url: 'https://t.me/' + CHANNEL }]]); } finally { this.on = false; }
  }
  async post() { const B = this.bot, r = await B.tg.call('sendPhoto', { chat_id: '@' + CHANNEL, ...this.hello() }, 1); if (!r?.message_id) return r?.error || 'aloqa uzildi'; B.d.kanal = r.message_id; B.store.flush(); return ''; }
  async dress() { // the pin, the picture and the description, each only when it is not there yet
    const B = this.bot, D = B.d, chat_id = '@' + CHANNEL, out = ['✅ Post kanalda']; if (!D.kpin) D.kpin = await B.tg.call('pinChatMessage', { chat_id, message_id: D.kanal, disable_notification: true }, 1) === true ? 1 : 0; out.push(D.kpin ? '✅ Tepaga mahkamlandi' : '⚠️ Mahkamlanmadi: postni bosib turib, o‘zingiz «Mahkamlash» ni tanlang'); const c = await B.tg.call('getChat', { chat_id }, 1);
    if (c?.photo) out.push('✅ Rasmi bor'); else { const b = await fetch(B.app + 'assets/channel/avatar.jpg?v=1', { signal: AbortSignal.timeout(15000) }).then(x => (x.ok ? x.arrayBuffer() : null)).catch(() => null), p = b && await B.tg.file('setChatPhoto', { chat_id }, 'photo', b); out.push(p === true ? '✅ Rasm qo‘yildi' : '⚠️ Rasm qo‘yilmadi: botga «Kanal ma’lumotini o‘zgartirish» ruxsatini bering'); }
    if (c?.description) out.push('✅ Tavsifi bor'); else { const a = await B.tg.call('setChatDescription', { chat_id, description: ABOUT }, 1); out.push(a === true ? '✅ Tavsif yozildi' : '⚠️ Tavsif yozilmadi: shu ruxsat kerak'); } B.store.touch(); return out;
  }
  // Bunyod asked (2 January 2027, 18:17) to do both steps for him: as soon as the bot is an admin of the channel, the post goes out, the gift is checked on him, then the announcement goes to everybody. Once, by day, and only until the 5th.
  async auto() {
    const B = this.bot, D = B.d, now = B.now(), h = new Date(now + 5 * 3600e3).getUTCHours(), own = [...B.owners][0]; if (D.kauto || this.on || !own || now > Date.parse('2027-01-05T00:00:00Z') || h < 9 || h >= 22) return 'rest'; const m = await this.me(); if (m?.status !== 'administrator') return 'kanal: bot hali admin emas'; if (!D.kanal && !m.can_post_messages) return 'kanal: yozish ruxsati yo‘q'; this.on = true;
    try {
      if (!D.kanal) { const e = await this.post(); if (e) return 'kanal: post chiqmadi, ' + e; } const out = await this.dress(), k = await B.tg.call('getChatMember', { chat_id: '@' + CHANNEL, user_id: own }, 1); if (!IN.includes(k?.status)) return 'kanal: obunani tekshirib bo‘lmadi, e’lon kutadi: ' + (k?.error || k?.status); // the gift would not work: nobody is called
      D.kauto = now; B.store.flush(); const [ok, bad] = await this.spread(); await B.send(own, `📣 <b>Kanal tayyor</b>\n${out.join('\n')}\n\n✅ E’lon yuborildi: <b>${ok}</b> kishi${bad ? `\nYetib bormadi: ${bad}` : ''}`, [[{ text: '📣 Kanalni ko‘rish', url: 'https://t.me/' + CHANNEL }]]); return `kanal tayyor: ${out.map(x => x.slice(0, 1) === '✅' ? '+' : '-').join('')}, e’lon ${ok}, yetmadi ${bad}`;
    } finally { this.on = false; }
  }
  async talk() {
    const B = this.bot, D = B.d, h = new Date(B.now() + 5 * 3600e3).getUTCHours(), own = [...B.owners][0]; if (D.ktalk || !D.kanal || this.on || h < 9 || h >= 23) return 'rest'; const c = await B.tg.call('getChat', { chat_id: '@' + CHANNEL }, 1), to = c?.linked_chat_id; if (!to) return 'izohlar: guruh hali ulanmagan'; this.on = true;
    try {
      const r = await B.tg.call('sendPhoto', { chat_id: '@' + CHANNEL, photo: B.app + 'assets/channel/ism.jpg?v=1', caption: TALK, parse_mode: 'HTML' }, 1); if (!r?.message_id) return 'izohlar: post chiqmadi, ' + (r?.error || 'aloqa'); D.ktalk = r.message_id; B.store.flush(); const m = await B.tg.call('getChatMember', { chat_id: to, user_id: B.me.id }, 1), here = m?.status === 'administrator' || m?.status === 'creator';
      if (own) await B.send(own, `💬 <b>Izohli post kanalga chiqdi</b>\n\n${here ? '✅ Bot guruhda admin, u yerda /tort ham ishlaydi.' : `⚠️ Bot izohlar guruhida admin emas. @${esc(B.me.username)} ni o‘sha guruhga admin qiling, shunda u yerda «Kim tort yedi?» ham o‘ynaladi.`}`, [[{ text: '📣 Postni ko‘rish', url: `https://t.me/${CHANNEL}/${r.message_id}` }]]); return 'izohlar: post chiqdi' + (here ? '' : ', bot guruhda admin emas');
    } finally { this.on = false; }
  }
  me() { return this.bot.tg.call('getChatMember', { chat_id: '@' + CHANNEL, user_id: this.bot.me.id }, 1); }
  need() { return `⚠️ Bot @${CHANNEL} kanalida admin emas, shuning uchun hech narsa qila olmaydi.\n\nKanal → Administratorlar → @${esc(this.bot.me.username)} ni qo‘shing, keyin buyruqni yana yozing.`; }
  // ---- /elon ----
  who() { return Object.entries(this.bot.d.users).filter(([id, u]) => +id > 0 && u.dm && !u.off && u.nt !== 0 && !u.ch && u.el !== KEY && !this.bot.owners.has(+id)).map(([id]) => +id); }
  async preview(id) {
    const n = this.who().length; if ((await this.me())?.status !== 'administrator') return [this.need()]; if (!n) return ['E’lon hammaga yuborib bo‘lingan.'];
    await this.bot.send(id, ...this.card(id, true)); return [`👆 Odamlarga shu xabar boradi, har kimga o‘z tilida.\n\nOladi: <b>${n}</b> kishi. Botni to‘xtatgan yoki xabarlarni o‘chirganlarga bormaydi. Yuborilgandan keyin qaytarib bo‘lmaydi.${this.bot.d.kanal ? '' : '\n\n⚠️ Kanal hali bo‘sh. Avval <code>/kanal</code> bilan birinchi postni chiqaring.'}`, [[{ text: `✅ ${n} kishiga yuborish`, callback_data: 'ch|send' }], [{ text: '✖️ Kerak emas', callback_data: 'ch|no' }]]];
  }
  async sendAll(id, mid, pop, gap = this.gap ?? 120) {
    const B = this.bot; if (!B.owners.has(id)) return pop(B.ul(id).P.old, true); if (this.on) return pop('Yuborilyapti, kuting.', true); this.on = true; pop(); let ok = 0, bad = 0;
    try { await B.edit(id, mid, `📣 Yuborilyapti: ${this.who().length} kishi…`); [ok, bad] = await this.spread(gap); } finally { this.on = false; }
    return B.send(id, `✅ E’lon yuborildi: <b>${ok}</b> kishi${bad ? `\nYetib bormadi: ${bad}` : ''}`);
  }
  async spread(gap = this.gap ?? 120) { const B = this.bot; let ok = 0, bad = 0; for (const to of this.who()) { const u = B.user(to); u.el = KEY; u.elt = B.now(); B.store.touch(); const r = await B.send(to, ...this.card(to, true)); if (r?.message_id) ok++; else { bad++; if (r?.code === 403) { u.dm = false; u.off = 1; } } if (gap) await new Promise(r => setTimeout(r, gap)); } return [ok, bad]; }
}
export const fresh = (u, now) => now - (u.elt || 0) < IDLE; // got the announcement today: no reminder on the same evening
