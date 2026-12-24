// Diamond shop: Telegram Stars -> diamonds -> outfits. No Supabase or Deno here, so node can test it (tools/paytest.mjs).
export const PACKS = { s: { gems: 60, stars: 50 }, m: { gems: 160, stars: 125 }, l: { gems: 350, stars: 250 }, xl: { gems: 1000, stars: 650 } };
export const ITEMS = /*ITEMS*/{"hat:doppi":13,"hat:party":6,"hat:crown":20,"hat:beanie":8,"hat:flower":5,"hat:cap":9,"hat:leaf":3,"hat:tiara":45,"hat:wizard":45,"hat:berry":35,"hat:frog":40,"hat:phones":40,"hat:halo":30,"hat:space":70,"hat:ducky":13,"hat:chef":11,"hat:santa":9,"hat:bow":12,"hat:snow":40,"glasses:round":6,"glasses:heart":10,"glasses:sun":9,"glasses:star":25,"glasses:pixel":30,"glasses:monocle":11,"shirt:tee-red":6,"shirt:tee-blue":6,"shirt:hoodie-mint":13,"shirt:pajama":11,"shirt:chapan":23,"shirt:princess":90,"shirt:adras":90,"shirt:wedding":120,"shirt:tux":80,"shirt:sailor":60,"shirt:dino":80,"shirt:hero":70,"shirt:suit":80,"shirt:sweater":12,"shirt:sport":14,"shirt:santac":13,"shirt:snowq":90,"shirt:knit":16,"neck:bow":5,"neck:scarf":7,"neck:bell":6,"neck:bigbow":6,"neck:bandana":5,"neck:pearls":35,"neck:chain":40,"neck:lei":8,"back:angel":80,"back:butterfly":90,"back:rocket":90,"back:fairy":60,"back:cape":15,"back:pack":12,"hand:candy":9,"hand:bouquet":13,"hand:balloon":35,"hand:wand":30,"hand:ice":8,"hand:non":7,"hand:choy":7,"hand:teddyb":15,"hand:giftb":11,"skin:snow":25,"skin:honey":25,"skin:choco":25,"skin:sky":50,"skin:rose":50,"skin:mint":50,"skin:lilac":50,"theme:sakura":120,"theme:space":140,"theme:milliy":150,"theme:ocean":120,"set:snowq":187,"set:santa":32,"set:malika":174,"set:milliy":36,"set:space":204,"set:cozy":29,"set:angel":206,"set:hero":93}/*END*/;
const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const hmac = async (key, msg) => crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), enc.encode(msg));
const same = (a, b) => { if (typeof a !== 'string' || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
// https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
export async function whoIs(initData, token, now = Date.now()) {
  const q = new URLSearchParams(String(initData || '')), hash = q.get('hash'); q.delete('hash');
  const text = [...q].map(([k, v]) => `${k}=${v}`).sort().join('\n'), good = hex(await hmac(await hmac(enc.encode('WebAppData'), token), text));
  if (!same(hash, good) || now / 1000 - Number(q.get('auth_date')) > 86400) return null; try { const id = JSON.parse(q.get('user')).id; return Number.isSafeInteger(id) ? id : null; } catch { return null; }
}
const NAME = { uz: 'olmos', ru: 'алмазов', en: 'diamonds' };
const HELP = { terms: 'BIRGA: olmos faqat o‘yin ichidagi kiyim va xona uslublari uchun. Ular Telegram hisobingizga bog‘lanadi, pulga qaytarib almashtirilmaydi. Muammo bo‘lsa: /paysupport', paysupport: 'To‘lov bo‘yicha savolingizni shu yerga yozing va to‘lov sanasini ayting. Ko‘rib chiqib, kerak bo‘lsa yulduzlarni qaytaramiz.' };
// d = { token, secret, tg(method, params), db: { wallet(id), add(charge, id, pack, stars, gems), buy(id, item, price), refund(charge) }, admin }
export async function handle(req, d) {
  if (req.telegram !== undefined) { // webhook
    if (!same(req.telegram, d.secret)) return [401, { error: 'secret' }]; const u = req.body || {};
    const pq = u.pre_checkout_query; if (pq) { const p = PACKS[pq.invoice_payload], ok = !!p && pq.currency === 'XTR' && pq.total_amount === p.stars; await d.tg('answerPreCheckoutQuery', { pre_checkout_query_id: pq.id, ok, ...(ok ? {} : { error_message: 'Narx o‘zgargan, qaytadan urinib ko‘ring.' }) }); return [200, {}]; }
    const m = u.message, sp = m?.successful_payment; if (sp) { const p = PACKS[sp.invoice_payload]; if (p && sp.currency === 'XTR' && sp.total_amount === p.stars) await d.db.add(sp.telegram_payment_charge_id, m.from.id, sp.invoice_payload, p.stars, p.gems); return [200, {}]; }
    const c = String(m?.text || '').match(/^\/(start|terms|paysupport)\b/)?.[1]; if (c) await d.tg('sendMessage', { chat_id: m.chat.id, text: HELP[c] || 'BIRGA — birga jonivor boqamiz 🐾', ...(c === 'start' && d.app ? { reply_markup: { inline_keyboard: [[{ text: 'O‘ynash 🐾', web_app: { url: d.app } }]] } } : {}) });
    else if (m?.text && d.admin && m.chat.id !== d.admin) await d.tg('forwardMessage', { chat_id: d.admin, from_chat_id: m.chat.id, message_id: m.message_id }); return [200, {}];
  }
  const b = req.body || {}, id = await whoIs(b.initData, d.token); if (!id) return [401, { error: 'auth' }];
  if (b.a === 'wallet') return [200, await d.db.wallet(id)];
  if (b.a === 'invoice') { const p = PACKS[b.pack]; if (!p) return [400, { error: 'pack' }]; const n = NAME[b.lang] || NAME.uz; return [200, { link: await d.tg('createInvoiceLink', { title: `${p.gems} ${n}`, description: `BIRGA: ${p.gems} ${n} 💎`, payload: b.pack, currency: 'XTR', prices: [{ label: `${p.gems} ${n}`, amount: p.stars }] }) }]; }
  if (b.a === 'buy') { const price = Object.hasOwn(ITEMS, b.item) ? ITEMS[b.item] : 0; if (!price) return [400, { error: 'item' }]; return [200, await d.db.buy(id, b.item, price)]; }
  return [400, { error: 'action' }];
}
