// BIRGA — diamonds. Bought with Telegram Stars; the balance and the bought items live on the server.
// The bot's server (bot/src/wallet.js) checks who is asking by Telegram's signed initData.
import { NET_CONFIG } from './config.js?v=26';
export const PACKS = [{ id: 's', gems: 60, stars: 50 }, { id: 'm', gems: 160, stars: 125 }, { id: 'xl', gems: 1000, stars: 650, tag: 'best' }]; // shown until the server's own list (bot/src/catalog.js) arrives
const TX = {
  uz: { title: 'Olmoslar', sub: 'Olmosga kiyim, xona uslubi va guruh o‘yini buyumlarini olasiz. Guruhda yutsangiz, olmos bepul. Shartlar: botda /terms', soon: 'Olmos sotuvi tez orada Telegram ichida ochiladi. Hozircha kiyimni kiydirib ko‘rishingiz mumkin.', tg: 'Olmosni Telegram ichida sotib olasiz.', top: 'Ko‘p olinadi', best: 'Eng foydali', need: 'Yana {n} olmos kerak', ok: '+{n} olmos!', fail: 'To‘lov o‘tmadi', bought: 'Endi bu sizniki!' },
  ru: { title: 'Алмазы', sub: 'За алмазы — наряды, стили комнат и предметы групповой игры. За победы в группе алмазы дают бесплатно. Условия: /terms в боте', soon: 'Продажа алмазов скоро откроется в Telegram. Пока наряды можно примерить.', tg: 'Алмазы покупаются внутри Telegram.', top: 'Популярно', best: 'Выгоднее всего', need: 'Нужно ещё {n}', ok: '+{n} алмазов!', fail: 'Оплата не прошла', bought: 'Теперь это ваше!' },
  en: { title: 'Diamonds', sub: 'Diamonds buy outfits, room styles and group game items. Win in a group and get them for free. Terms: /terms in the bot', soon: 'Diamonds open soon inside Telegram. For now you can try outfits on.', tg: 'Diamonds are sold inside Telegram.', top: 'Popular', best: 'Best value', need: '{n} more needed', ok: '+{n} diamonds!', fail: 'The payment did not go through', bought: 'It’s yours now!' },
};
if (location.hostname === 'localhost') { const q = new URLSearchParams(location.search).get('auth'); if (q) NET_CONFIG.payUrl = q + '/shop'; } // tests
const GEM = `<img class="gem" alt="" src="assets/fx/gem.webp">`;
export class Pay {
  constructor(ctx) { this.c = ctx; this.gems = 0; this.packs = PACKS; this.items = new Set(); }
  get live() { return !!(NET_CONFIG.payUrl && this.c.tg?.initData); }
  get open() { return this.live && this.sales && !!this.c.tg.openInvoice; } // diamonds may be bought
  t(k, n) { return (TX[this.c.S.lang] || TX.uz)[k].replace('{n}', n); }
  async call(body) { const r = await fetch(NET_CONFIG.payUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initData: this.c.tg.initData, ...body }) }); const o = await r.json(); if (!r.ok && !o.error) throw new Error('net'); return o; }
  take(w) { if (typeof w.gems === 'number') this.gems = w.gems; if ('sales' in w) this.sales = w.sales; if (w.packs?.length) this.packs = w.packs; if (w.items) this.items = new Set(w.items); this.c.changed(); }
  async load() { if (!this.live) return; try { this.take(await this.call({ a: 'wallet' })); } catch { /* shown as 0, asked again when the shop opens */ } }
  owns(id) { return this.items.has(id); }
  show(need) {
    const card = this.c.sheet(`${GEM} ${this.t('title')}`, `<p class="rsub">${need ? `<b>${this.t('need', need)}</b> ` : ''}${this.t('sub')}</p><div class="packs">${this.packs.map((p, i) => `<button data-p="${p.id}" ${this.open ? '' : 'disabled'}>${p.tag ? `<em>${this.t(p.tag)}</em>` : ''}<span>${GEM.repeat(Math.min(3, i + 1))}</span><b>${p.gems}</b><small>⭐ ${p.stars}</small></button>`).join('')}</div>${this.open ? '' : `<p class="psoon">${this.t(NET_CONFIG.payUrl && !this.live ? 'tg' : 'soon')}</p>`}`);
    card.querySelectorAll('[data-p]').forEach(b => b.onclick = () => this.pay(b.dataset.p, b)); this.load();
  }
  async pay(id, b) {
    const pack = this.packs.find(p => p.id === id); b.disabled = true;
    try { const { link } = await this.call({ a: 'invoice', pack: id, lang: this.c.S.lang }); if (!link) throw new Error('net'); const st = await new Promise(r => this.c.tg.openInvoice(link, r)); if (st !== 'paid') { if (st === 'failed') this.c.toast(this.t('fail')); return; }
      const had = this.gems; for (let i = 0; i < 8; i++) { await new Promise(r => setTimeout(r, 900)); await this.load(); if (this.gems > had) break; } this.c.toast(this.t('ok', pack.gems)); this.c.sound.play('levelup'); this.show();
    } catch { this.c.toast(this.t('fail')); } finally { b.disabled = false; }
  }
  // true when the item belongs to the player afterwards
  async buy(item, price) {
    if (this.owns(item)) return true; if (!this.live || this.gems < price) { this.show(this.live ? price - this.gems : 0); return false; }
    try { const w = await this.call({ a: 'buy', item }); this.take(w); if (w.error) { this.show(Math.max(1, price - this.gems)); return false; } this.c.sound.play('buy'); this.c.toast(this.t('bought')); return true; } catch { this.c.toast(this.t('fail')); return false; }
  }
}
