// BIRGA — the furniture shop: the real room on top changes at once, everything below can be tried for free.
// What is owned or paid for stays; the rest goes back on leaving. The home is shared, so the partner sees the change.
import { FURNITURE, THEMES, furnOptions, furnGem } from './data.js?v=10';
import { swatchSvg, drawItem } from './scene.js?v=10';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const GEM = '<img class="gem" alt="" src="assets/fx/gem.webp">', COIN = '<span class="coin"></span>', ROOMS = ['home', 'kitchen', 'bath', 'bed', 'garden'], IC = { home: 'living', kitchen: 'dining', bath: 'bath', bed: 'bed', garden: 'garden' };
const TX = {
  uz: { sets: 'Uslublar', tip: 'Sinab ko‘rish bepul. Yoqqanini bosing!', own: 'Sizniki', on: 'Turibdi', new: 'Yangi', pcs: 'ta narsa', few: 'Tanga yetmadi', got: 'Uyingizga qo‘yildi!', back: 'Olinmagan narsalar joyiga qaytdi', all: 'Butun uy uchun' },
  ru: { sets: 'Стили', tip: 'Примерять можно бесплатно. Выбирайте!', own: 'Ваше', on: 'Стоит', new: 'Новое', pcs: 'предм.', few: 'Не хватает монет', got: 'Теперь это у вас дома!', back: 'Некупленное вернулось на место', all: 'На весь дом' },
  en: { sets: 'Styles', tip: 'Trying is free. Tap what you like!', own: 'Yours', on: 'In place', new: 'New', pcs: 'pieces', few: 'Not enough coins', got: 'It’s in your home now!', back: 'Unpaid things went back', all: 'For the whole home' },
};
export class Decor {
  constructor(ctx) { this.c = ctx; this.open = false; }
  get S() { return this.c.S; }
  t(k) { return (TX[this.S.lang] || TX.uz)[k]; }
  nm(o) { return o[this.S.lang] || o.uz; }
  opts(r, s) { return furnOptions(r, FURNITURE[r].find(x => x.slot === s), id => this.c.pay.owns(id)); }
  item(r, s, id) { return this.opts(r, s).find(o => o.id === id); }
  own(r, s, id) { const it = this.item(r, s, id), k = r + ':' + id; return this.S.furn[r][s] === id || (it && !it.price) || this.S.owned.furn.includes(k) || this.c.pay.owns('furn:' + k) || THEMES.some(t => this.c.pay.owns('theme:' + t.id) && (t.set[r]?.[s] === id || (s === 'wall' && t.wall === id) || (s === 'floor' && t.floor === id))); }
  show(room) {
    if (this.open) return; this.open = true; this.room = ROOMS.includes(room) ? room : 'home'; this.slot = FURNITURE[this.room][0].slot; this.try = structuredClone(this.S.furn); this.sel = null; this.theme = null;
    const el = this.el = document.createElement('div'); el.className = 'decor'; el.id = 'decor'; el.innerHTML = `<div class="dtop"></div><button class="hx" data-x aria-label="close">${this.c.icon('x')}</button><div class="dpan"><div class="drooms"></div><div class="dtabs"></div><div class="dlist"></div><div class="dbuy"></div></div>`; this.c.app.appendChild(el);
    el.querySelector('[data-x]').onclick = () => { this.c.sound.play('click'); this.close(); }; this.c.view(this.room, true); this.draw(true);
  }
  close() {
    if (!this.open) return; const F = structuredClone(this.S.furn), ch = {}; let left = 0;
    for (const r of ROOMS) for (const s in this.try[r]) if (this.try[r][s] !== F[r][s]) { if (this.own(r, s, this.try[r][s])) { F[r][s] = this.try[r][s]; (ch[r] ||= {})[s] = this.try[r][s]; } else left++; }
    this.open = false; this.el.remove(); if (left) this.c.toast(this.t('back')); this.c.place(F, ch); this.c.view(this.room, false);
  }
  put() { this.c.preview(this.try); }
  cart() { const o = []; for (const r of ROOMS) for (const s in this.try[r]) if (!this.own(r, s, this.try[r][s])) o.push([r, s, this.try[r][s]]); return o; }
  pic(o) { return o.swatch ? swatchSvg(...o.swatch) : o.color ? `<span class="sw" style="background:radial-gradient(circle at 35% 30%,#fff8,transparent 60%),${o.color}"></span>` : o.draw ? `<span class="di">${drawItem(o)}</span>` : o.fx ? `<img alt="" src="assets/furn/${o.fx}.webp" ${o.hue ? `style="filter:hue-rotate(${o.hue}deg)"` : ''}>` : `<span class="sw" style="background:#ffe9a8"></span>`; }
  themed(t) { const F = structuredClone(this.try); for (const r of ['home', 'kitchen', 'bath', 'bed']) Object.assign(F[r], t.set[r] || {}, { wall: t.wall, floor: t.floor }); return F; }
  draw(top) {
    const q = s => this.el.querySelector(s), list = q('.dlist'), y = top ? 0 : list.scrollTop, on = (b, s, f) => b.querySelectorAll(s).forEach(x => x.onclick = () => { this.c.sound.play('click'); f(x); });
    q('.dtop').innerHTML = `<span class="hcoin">${COIN}<b>${this.S.coins}</b></span><button class="hcoin" data-g>${GEM}<b>${this.c.pay.gems}</b><u>+</u></button>`; q('[data-g]').onclick = () => this.c.pay.show();
    q('.drooms').innerHTML = ROOMS.map(r => `<button data-r="${r}" class="${r === this.room ? 'on' : ''}" aria-label="${this.c.t(r)}">${this.c.sticker(IC[r])}</button>`).join('');
    q('.dtabs').innerHTML = `<button data-t="_" class="${this.slot === '_' ? 'on' : ''}">${this.t('sets')}</button>` + FURNITURE[this.room].map(s => `<button data-t="${s.slot}" class="${s.slot === this.slot ? 'on' : ''}">${esc(this.nm(s.label))}</button>`).join('');
    if (this.slot === '_') list.innerHTML = `<p class="dtip">${this.t('all')}</p><div class="dthm">${THEMES.map(t => `<button data-th="${t.id}" class="${this.theme === t.id ? 'sel' : ''}">${swatchSvg('wall', ...t.wall.split('|'))}<i style="background:${t.c[1]}"></i><b>${esc(this.nm(t.name))}</b>${this.c.pay.owns('theme:' + t.id) ? `<span class="dpr own">${this.t('own')}</span>` : `<span class="dpr"><b class="gm">${GEM}${t.gem}</b></span>`}</button>`).join('')}</div>`;
    else list.innerHTML = `<div class="dgrid">${this.opts(this.room, this.slot).map(o => { const mine = this.own(this.room, this.slot, o.id), sel = this.try[this.room][this.slot] === o.id; return `<button data-o="${esc(o.id)}" class="${sel ? 'sel' : ''}">${this.pic(o)}${o.n && !mine ? `<em>${this.t('new')}</em>` : ''}${mine ? `<span class="dpr own">${this.t(sel ? 'on' : 'own')}</span>` : `<span class="dpr"><b>${COIN}${o.price}</b><b class="gm">${GEM}${furnGem(o.price)}</b></span>`}</button>`; }).join('')}</div>`;
    list.scrollTop = y;
    on(this.el, '[data-r]', b => { this.room = b.dataset.r; if (this.slot !== '_') this.slot = FURNITURE[this.room][0].slot; this.sel = null; this.c.view(this.room, true); this.put(); this.draw(true); });
    on(this.el, '[data-t]', b => { this.slot = b.dataset.t; this.sel = null; const x = q('.dtabs').scrollLeft; this.draw(true); q('.dtabs').scrollLeft = x; });
    on(this.el, '[data-o]', b => { this.try[this.room][this.slot] = b.dataset.o; this.theme = null; this.sel = [this.room, this.slot, b.dataset.o]; this.put(); this.draw(); });
    on(this.el, '[data-th]', b => { this.theme = b.dataset.th; this.sel = null; this.try = this.themed(THEMES.find(t => t.id === this.theme)); this.put(); this.draw(); }); this.foot();
  }
  foot() {
    const box = this.el.querySelector('.dbuy'), th = this.theme && THEMES.find(t => t.id === this.theme), C = this.cart(); let list = [], g = 0, c = 0, name = '', id = null;
    if (th && !this.c.pay.owns('theme:' + th.id)) { name = this.nm(th.name); g = th.gem; id = 'theme:' + th.id; }
    else if (C.length) { list = C; const I = C.map(x => this.item(...x)); c = I.reduce((a, i) => a + (i?.price || 0), 0); g = I.reduce((a, i) => a + furnGem(i?.price || 0), 0); name = C.length > 1 ? `${C.length} ${this.t('pcs')}` : this.nm(FURNITURE[C[0][0]].find(s => s.slot === C[0][1]).label); }
    if (!name) { box.innerHTML = `<p>${this.t('tip')}</p>`; return; }
    box.innerHTML = `<b>${esc(name)}</b><div class="dbs">${c ? `<button data-p="c">${COIN}${c}</button>` : ''}<button class="g" data-p="g">${GEM}${g}</button></div>`;
    box.querySelectorAll('[data-p]').forEach(b => b.onclick = async () => {
      if (this.busy) return; this.busy = true;
      try {
        if (b.dataset.p === 'c') { if (this.S.coins < c) { this.c.sound.play('error'); return this.c.toast(this.t('few')); } this.S.coins -= c; for (const [r, , v] of list) this.S.owned.furn.push(r + ':' + v); this.c.save(); this.c.sound.play('buy'); }
        else if (id) { if (!await this.c.pay.buy(id, g)) return; } else { if (this.c.pay.live && this.c.pay.gems < g) return this.c.pay.show(g - this.c.pay.gems); for (const [r, s, v] of list) if (!await this.c.pay.buy(`furn:${r}:${v}`, furnGem(this.item(r, s, v).price))) return; }
        if (!this.open) return; this.c.toast(this.t('got')); this.c.haptic('success'); this.c.bought(list.length || 5); this.draw();
      } finally { this.busy = false; }
    });
  }
}
