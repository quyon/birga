// Commands of the owner, in his private chat only; silent for everybody else.
import { cut, esc, n } from './texts.js';
export const OWNER = ['stat', 'odamlar', 'guruhlar', 'olmos', 'tolov', 'qaytar', 'javob'], STAT = '📊 Statistika';
const HELP = '💎 <b>Olmos boshqaruvi</b> (faqat sizda ishlaydi)\n\n<code>/olmos ID</code> – nechta borligini ko‘rish\n<code>/olmos ID 500</code> – 500 ta qo‘shish\n<code>/olmos ID -500</code> – 500 ta olib tashlash\n<code>/olmos ID =500</code> – aniq 500 ta qilish\n\n<code>/stat</code> – kimlar foydalanyapti\n<code>/tolov</code> – oxirgi Stars to‘lovlari\n<code>/qaytar BUYURTMA</code> – to‘lovni qaytarish\n<code>/javob ID matn</code> – yordam so‘raganga javob';
const show = (id, name, now, was) => `💎 ${name && name !== '?' ? `<b>${esc(name)}</b> · ` : ''}<code>${id}</code>\n${was === undefined ? `Olmosi: <b>${now}</b>` : `${was} → <b>${now}</b>`}${name ? '' : '\n\n⚠️ Bu odam botni hali ochmagan. ID to‘g‘riligini tekshiring.'}`;
// ---- who uses the bot: counts, people, groups. No messages and nothing about homes: the bot does not see them.
const DAY = 864e5, TZ = 5 * 3600e3, PER = 10; export const dayOf = t => Math.floor((t + TZ) / DAY);
const ago = (t, now) => { if (!t) return 'avvalroq'; const m = Math.floor((now - t) / 60e3); return m < 2 ? 'hozir' : m < 60 ? `${m} daqiqa oldin` : m < 1440 ? `${Math.floor(m / 60)} soat oldin` : `${Math.floor(m / 1440)} kun oldin`; }, date = t => new Date(t + TZ).toISOString().slice(0, 10).split('-').reverse().join('.');
const b = (text, ...a) => ({ text, callback_data: a.join('|') }), tabs = on => [[['home', '📊 Umumiy'], ['people', '👥 Odamlar'], ['groups', '💬 Guruhlar']].map(([k, t]) => b((k === on ? '• ' : '') + t, 'o', k, 0))];
const pager = (k, i, all) => (all > PER ? [[...(i ? [b('⬅️', 'o', k, i - 1)] : []), b(`${i + 1}/${Math.ceil(all / PER)}`, 'o', k, i), ...((i + 1) * PER < all ? [b('➡️', 'o', k, i + 1)] : [])]] : []);
export async function stat(bot, page = 'home', at = 0) {
  const D = bot.d, now = bot.now(), U = Object.entries(D.users).map(([id, u]) => ({ ...u, id: +id })), G = Object.entries(D.chats).filter(([, c]) => !c.out);
  if (page === 'people') {
    const L = U.sort((x, y) => (y.t || 0) - (x.t || 0) || y.games - x.games), i = Math.max(0, Math.min(+at || 0, Math.ceil(L.length / PER) - 1));
    return [`👥 <b>Odamlar: ${L.length}</b>\nOxirgi faol bo‘lgani birinchi.\n\n${L.slice(i * PER, (i + 1) * PER).map((u, k) => `${i * PER + k + 1}. ${n(u)}${u.un ? ` @${esc(u.un)}` : ''}${u.off ? ' 🚫' : ''}\n<code>${u.id}</code> · ${ago(u.t, now)}${u.app || D.acc?.[u.id] ? ' · 🐾' : ''}${u.games ? ` · 🎂 ${u.games}` : ''} · 💎 ${bot.wallet.of(u.id).gems}`).join('\n\n') || 'Hali hech kim yo‘q.'}\n\n🐾 ilovani ochgan · 🎂 guruh o‘yinlari · 🚫 botni to‘xtatgan`, [...pager('people', i, L.length), ...tabs('people')]];
  }
  if (page === 'groups') {
    G.sort((x, y) => (y[1].t || 0) - (x[1].t || 0)); const i = Math.max(0, Math.min(+at || 0, Math.ceil(G.length / PER) - 1)), S = await Promise.all(G.slice(i * PER, (i + 1) * PER).map(async ([id, c]) => [c, await bot.tg.call('getChatMemberCount', { chat_id: +id }, 1), D.games[id]]));
    return [`💬 <b>Guruhlar: ${G.length}</b>\n\n${S.map(([c, k, g], j) => `${i * PER + j + 1}. <b>${esc(c.title || '?')}</b>\n${typeof k === 'number' ? `${k} a’zo` : 'bot endi u yerda emas'}${c.g ? ` · 🎂 ${c.g} o‘yin · oxirgisi ${ago(c.t, now)}` : ''}${g ? ' · hozir o‘yin ketyapti' : ''}`).join('\n\n') || 'Hali guruh yo‘q.'}`, [...pager('groups', i, G.length), ...tabs('groups')]];
  }
  const within = ms => U.filter(u => u.t > now - ms).length, d0 = dayOf(now), days = [...Array(7)].map((_, i) => [d0 - 6 + i, D.days?.[d0 - 6 + i] || { a: 0, n: 0 }]), top = Math.max(1, ...days.map(x => x[1].a)), sum = k => days.reduce((a, x) => a + x[1][k], 0), games = Object.values(D.stats || {}).reduce((a, x) => a + (x.g || 0), 0);
  return [`📊 <b>BIRGA’dan kimlar foydalanyapti</b>\n\n👥 Jami: <b>${U.length}</b> kishi\n🟢 Hozir: <b>${within(600e3)}</b>\n📅 Bugun: <b>${days[6][1].a}</b> · 7 kunda: <b>${within(7 * DAY)}</b> · 30 kunda: <b>${within(30 * DAY)}</b>\n🆕 Yangi: bugun <b>${days[6][1].n}</b> · 7 kunda <b>${sum('n')}</b>\n\n🐾 Ilovani ochgan: <b>${U.filter(u => u.app || D.acc?.[u.id]).length}</b>\n🎂 Guruhda o‘ynagan: <b>${U.filter(u => u.games).length}</b>\n💬 Guruhlar: <b>${G.length}</b> · tugagan o‘yinlar: <b>${games}</b>\n🚫 Botni to‘xtatgan: <b>${U.filter(u => u.off).length}</b>\n\n<b>Oxirgi 7 kun, faol odamlar</b>\n<code>${days.map(([d, x]) => `${date(d * DAY - TZ).slice(0, 5)} ${'█'.repeat(Math.round(x.a / top * 10)).padEnd(10, '░')} ${x.a}`).join('\n')}</code>\n\n<i>Kunlik hisob ${date(D.since)} dan boshlangan.</i>`, tabs('home')];
}
export async function owner(bot, cmd, text) {
  const W = bot.wallet, D = bot.d; if (cmd === 'stat') return stat(bot); if (cmd === 'odamlar') return stat(bot, 'people'); if (cmd === 'guruhlar') return stat(bot, 'groups');
  if (cmd === 'olmos') { // "ID": the balance, "ID 500": add, "ID -500": take, "ID =500": set
    const x = /^\/olmos(?:@\w+)?\s+(\d{1,16})(?:\s+([=+-]?)(\d{1,7}))?\s*$/i.exec(text); if (!x) return HELP; const id = x[1], was = W.of(id).gems, k = +x[3], name = D.users[id]?.name; if (x[3] === undefined) return show(id, name, was);
    const now = Math.max(0, Math.min(9999999, x[2] === '=' ? k : x[2] === '-' ? was - k : was + k)); W.set(id, now); console.log('olmos o‘zgartirildi'); return show(id, name, now, was);
  }
  if (cmd === 'tolov') { // a doubtful payment is shown by its own charge id: its order number belongs to the first, good one
    const L = Object.entries(D.chg || {}).map(([ch, c]) => ({ ...c, ch })).sort((a, b) => b.t - a.t), ok = L.filter(c => !c.why && !c.back), day = t => new Date(t + 5 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
    return `⭐️ <b>To‘lovlar</b>\nJami: ${ok.length} ta, ${ok.reduce((s, c) => s + c.stars, 0)} ⭐️\n\n${L.slice(0, 12).map(c => `${day(c.t)} · <code>${c.u}</code> · ${c.stars} ⭐️${c.gems ? ` → ${c.gems} 💎` : ''}\n<code>${esc(c.why ? c.ch : c.id)}</code>${c.back ? ' ↩️ qaytarilgan' : ''}${c.why ? ` ⚠️ tekshiring: ${c.why}` : ''}${c.short ? ` ⚠️ ${c.short} 💎 yetishmadi` : ''}`).join('\n\n') || 'Hali to‘lov yo‘q.'}`;
  }
  if (cmd === 'qaytar') { const key = text.split(/\s+/)[1]; if (!key) return HELP; const r = await W.refund(key); if (r.k === 'ok' && r.u) bot.tellBack(r); return { none: 'Bunday to‘lov topilmadi.', done: 'Bu to‘lov avval qaytarilgan.', error: `Telegram qabul qilmadi: ${esc(r.text)}`, ok: `↩️ Qaytarildi: ${r.stars} ⭐️, ${r.gems} 💎 hisobdan chiqdi.${r.short ? ` ${r.short} 💎 sarflab bo‘lingan ekan.` : ''}` }[r.k]; }
  const x = /^\/javob(?:@\w+)?\s+(\d{1,16})\s+([\s\S]+)$/i.exec(text); if (!x) return HELP; const m = await bot.dm({ id: +x[1] }, L => L.answer(cut(x[2], 3000))); return m?.message_id ? '✅ Yuborildi.' : 'Yetib bormadi: u botni to‘xtatgan bo‘lishi mumkin.';
}
