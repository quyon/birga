// Commands of the owner, in his private chat only; silent for everybody else.
import { cut, esc } from './texts.js';
export const OWNER = ['olmos', 'tolov', 'qaytar', 'javob'];
const HELP = '💎 <b>Olmos boshqaruvi</b> (faqat sizda ishlaydi)\n\n<code>/olmos ID</code> – nechta borligini ko‘rish\n<code>/olmos ID 500</code> – 500 ta qo‘shish\n<code>/olmos ID -500</code> – 500 ta olib tashlash\n<code>/olmos ID =500</code> – aniq 500 ta qilish\n\n<code>/tolov</code> – oxirgi Stars to‘lovlari\n<code>/qaytar BUYURTMA</code> – to‘lovni qaytarish\n<code>/javob ID matn</code> – yordam so‘raganga javob';
const show = (id, name, now, was) => `💎 ${name && name !== '?' ? `<b>${esc(name)}</b> · ` : ''}<code>${id}</code>\n${was === undefined ? `Olmosi: <b>${now}</b>` : `${was} → <b>${now}</b>`}${name ? '' : '\n\n⚠️ Bu odam botni hali ochmagan. ID to‘g‘riligini tekshiring.'}`;
export async function owner(bot, cmd, text) {
  const W = bot.wallet, D = bot.d;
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
