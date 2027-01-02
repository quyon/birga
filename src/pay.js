// BIRGA — diamonds. Bought with Telegram Stars; the balance and the bought items live on the server.
// The bot's server (bot/src/wallet.js) checks who is asking by Telegram's signed initData.
import { NET_CONFIG } from './config.js?v=30';
export const PACKS = [{ id: 's', gems: 60, stars: 50 }, { id: 'm', gems: 160, stars: 125 }, { id: 'xl', gems: 1000, stars: 650, tag: 'best' }]; // shown until the server's own list (bot/src/catalog.js) arrives
const TX = {
  uz: { title: 'Olmoslar', sub: 'Olmosga kiyim, xona uslubi va guruh o‘yini buyumlarini olasiz. Guruhda yutsangiz, olmos bepul. Shartlar: botda /terms', soon: 'Olmos sotuvi tez orada Telegram ichida ochiladi. Hozircha kiyimni kiydirib ko‘rishingiz mumkin.', tg: 'Olmosni Telegram ichida sotib olasiz.', top: 'Ko‘p olinadi', best: 'Eng foydali', need: 'Yana {n} olmos kerak', ok: '+{n} olmos!', fail: 'To‘lov o‘tmadi', bought: 'Endi bu sizniki!', g: '{n} olmos sovg‘a', gd: 'BIRGA kanaliga obuna bo‘ling va jonivoringizga toj oling.', g1: 'Kanalga o‘tish', g2: 'Sovg‘ani olish', gfirst: 'Avval kanalga obuna bo‘ling', glater: 'Hozir tekshirib bo‘lmadi, birozdan keyin bosing', ghad: 'Bu sovg‘ani olgansiz' },
  ru: { title: 'Алмазы', sub: 'За алмазы — наряды, стили комнат и предметы групповой игры. За победы в группе алмазы дают бесплатно. Условия: /terms в боте', soon: 'Продажа алмазов скоро откроется в Telegram. Пока наряды можно примерить.', tg: 'Алмазы покупаются внутри Telegram.', top: 'Популярно', best: 'Выгоднее всего', need: 'Нужно ещё {n}', ok: '+{n} алмазов!', fail: 'Оплата не прошла', bought: 'Теперь это ваше!', g: '{n} алмазов в подарок', gd: 'Подпишитесь на канал BIRGA и купите питомцу корону.', g1: 'Открыть канал', g2: 'Забрать подарок', gfirst: 'Сначала подпишитесь на канал', glater: 'Сейчас проверить не вышло, нажмите чуть позже', ghad: 'Вы уже забрали этот подарок' },
  en: { title: 'Diamonds', sub: 'Diamonds buy outfits, room styles and group game items. Win in a group and get them for free. Terms: /terms in the bot', soon: 'Diamonds open soon inside Telegram. For now you can try outfits on.', tg: 'Diamonds are sold inside Telegram.', top: 'Popular', best: 'Best value', need: '{n} more needed', ok: '+{n} diamonds!', fail: 'The payment did not go through', bought: 'It’s yours now!', g: '{n} diamonds for you', gd: 'Join the BIRGA channel and get your pet a crown.', g1: 'Open the channel', g2: 'Get the gift', gfirst: 'Join the channel first', glater: 'Could not check just now, press a little later', ghad: 'You already have this gift' },
};
if (location.hostname === 'localhost') { const q = new URLSearchParams(location.search).get('auth'); if (q) NET_CONFIG.payUrl = q + '/shop'; } // tests
const GEM = `<img class="gem" alt="" src="assets/fx/gem.webp">`;
export class Pay {
  constructor(ctx) { this.c = ctx; this.gems = 0; this.gift = 0; this.packs = PACKS; this.items = new Set(); }
  get live() { return !!(NET_CONFIG.payUrl && this.c.tg?.initData); }
  get open() { return this.live && this.sales && !!this.c.tg.openInvoice; } // diamonds may be bought
  t(k, n) { return (TX[this.c.S.lang] || TX.uz)[k].replace('{n}', n); }
  async call(body) { const r = await fetch(NET_CONFIG.payUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initData: this.c.tg.initData, ...body }) }); const o = await r.json(); if (!r.ok && !o.error) throw new Error('net'); return o; }
  take(w) { if (typeof w.gems === 'number') this.gems = w.gems; if ('gift' in w) this.gift = w.gift; if ('sales' in w) this.sales = w.sales; if (w.packs?.length) this.packs = w.packs; if (w.items) this.items = new Set(w.items); this.c.changed(); }
  async load() { if (!this.live) return; try { this.take(await this.call({ a: 'wallet' })); } catch { /* shown as 0, asked again when the shop opens */ } }
  owns(id) { return this.items.has(id); }
  show(need) {
    const card = this.c.sheet(`${GEM} ${this.t('title')}`, `<p class="rsub">${need ? `<b>${this.t('need', need)}</b> ` : ''}${this.t('sub')}</p>${this.gift ? `<button class="gwide" data-g>🎁 <b>${this.t('g', this.gift)}</b><u>›</u></button>` : ''}<div class="packs">${this.packs.map((p, i) => `<button data-p="${p.id}" ${this.open ? '' : 'disabled'}>${p.tag ? `<em>${this.t(p.tag)}</em>` : ''}<span>${GEM.repeat(Math.min(3, i + 1))}</span><b>${p.gems}</b><small>⭐ ${p.stars}</small></button>`).join('')}</div>${this.open ? '' : `<p class="psoon">${this.t(NET_CONFIG.payUrl && !this.live ? 'tg' : 'soon')}</p>`}`);
    const gb = card.querySelector('[data-g]'); if (gb) gb.onclick = () => { this.c.sound.play('click'); this.present(); }; card.querySelectorAll('[data-p]').forEach(b => b.onclick = () => this.pay(b.dataset.p, b)); this.load();
  }
  // the gift for following the Telegram channel: two steps, checked by the bot
  present() {
    if (!this.gift) return this.show(); const card = this.c.sheet(`🎁 ${this.t('g', this.gift)}`, `<div class="gbox"><p class="gbig">${GEM}<b>+${this.gift}</b></p><p class="rsub">${this.t('gd')}</p><button class="btn" data-1>📣 ${this.t('g1')}</button><button class="btn green" data-2>🎁 ${this.t('g2')}</button></div>`), url = 'https://t.me/BirgaWorld';
    card.querySelector('[data-1]').onclick = () => { this.c.sound.play('click'); if (this.c.tg?.openTelegramLink && this.c.tg.initData) this.c.tg.openTelegramLink(url); else window.open(url, '_blank'); };
    card.querySelector('[data-2]').onclick = async e => { const b = e.currentTarget, n = this.gift; b.disabled = true; try { const w = await this.call({ a: 'gift' }); this.take(w); if (w.got === 'done') { this.c.toast(this.t('ok', n)); this.c.sound.play('levelup'); this.c.spend(); } else this.c.toast(this.t('g' + (w.got || 'later')), 2600); } catch { this.c.toast(this.t('glater'), 2600); } finally { b.disabled = false; } };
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
