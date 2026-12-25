// BIRGA — the dressing room: a stage for the pet above, a wardrobe with everything on hangers below.
// Trying on is free. Every piece costs coins or diamonds; what is not paid for goes back on the rail on leaving.
import { Pet } from './pet.js?v=13';
import { ANIMALS, WARDROBE, SETS, gemOf, setGem, piece2 } from './data.js?v=13';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const GEM = '<img class="gem" alt="" src="assets/fx/gem.webp">', COIN = '<span class="coin"></span>', SHIRTS = WARDROBE.find(w => w.slot === 'shirt').items, SLOTS = WARDROBE.map(w => w.slot), NONE = Object.fromEntries(SLOTS.map(s => [s, 'none']));
const TABS = ['new', 'sets', ...['skin', 'shirt', 'hat', 'glasses', 'neck', 'back', 'hand']], SHOWN = { skin: 'rose', shirt: 'princess', hat: 'tiara', glasses: 'star', neck: 'scarf', back: 'angel', hand: 'wand' }, PART = { hand: 'hold' };
const TX = {
  uz: { new: 'Yangi', sets: 'To‘plam', off: 'Yechish', cart: 'Tanlangan', worn: 'Kiyilgan', own: 'Sizniki', all: 'Hammasini olish', tip: 'Kiyib ko‘rish bepul. Yoqqanini bosing!', set: 'To‘plam 15% arzon', pcs: 'ta narsa', got: 'Endi bu sizniki!', back: 'Olinmagan kiyimlar joyiga qaytdi', few: 'Tanga yetmadi' },
  ru: { new: 'Новое', sets: 'Наборы', off: 'Снять', cart: 'Примерка', worn: 'Надето', own: 'Ваше', all: 'Купить всё', tip: 'Примерять можно бесплатно. Выбирайте!', set: 'Набор дешевле на 15%', pcs: 'предм.', got: 'Теперь это ваше!', back: 'Некупленные вещи вернулись на место', few: 'Не хватает монет' },
  en: { new: 'New', sets: 'Sets', off: 'Undress', cart: 'Trying on', worn: 'Wearing', own: 'Yours', all: 'Get everything', tip: 'Trying on is free. Tap what you like!', set: 'Sets are 15% cheaper', pcs: 'pieces', got: 'It’s yours now!', back: 'Unpaid clothes went back on the rail', few: 'Not enough coins' },
};
const rack = `<svg class="dback" viewBox="0 0 400 340" preserveAspectRatio="xMidYMax slice"><rect width="400" height="340" fill="#f6b9a4"/><rect y="0" width="400" height="250" fill="#fbd3bd"/><g fill="#fff" opacity=".35">${Array.from({ length: 24 }, (_, i) => `<circle cx="${20 + (i % 8) * 52 + (Math.floor(i / 8) % 2) * 26}" cy="${40 + Math.floor(i / 8) * 66}" r="5"/>`).join('')}</g><path d="M0 250 h400 v90 h-400z" fill="#e9a27c"/><path d="M0 250 h400" stroke="#fff3e2" stroke-width="8"/>
  <path d="M150 0 h100 l70 300 h-240z" fill="#fff" opacity=".3"/><ellipse cx="200" cy="300" rx="122" ry="28" fill="#ff8fa6"/><ellipse cx="200" cy="296" rx="110" ry="23" fill="#ffd9e2"/><ellipse cx="200" cy="296" rx="92" ry="17" fill="none" stroke="#ff8fa6" stroke-width="3" stroke-dasharray="8 7"/>
  <g><path d="M40 294 v-118 q0 -34 31 -34 t31 34 v118z" fill="#e2a063"/><path d="M48 286 v-108 q0 -26 23 -26 t23 26 v108z" fill="#d9f3ff"/><path d="M54 216 l30 -30 M54 240 l36 -36" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>
  <g><path d="M300 296 v-130 h84 v130" stroke="#c98f5e" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M308 194 l12 -12 h16 l12 12 -8 10 v50 h-24 v-50z" fill="#8fd3ff"/><path d="M344 194 l10 -12 h16 l10 12 -5 12 9 56 h-42 l9 -56z" fill="#ff9ab8"/></g>
  <path d="M0 0 h92 q-10 110 -58 172 q-18 24 -34 30z" fill="#ef6b7e"/><path d="M400 0 h-92 q10 110 58 172 q18 24 34 30z" fill="#ef6b7e"/><path d="M28 0 q0 100 -28 150 M60 0 q-4 90 -36 150 M372 0 q0 100 28 150 M340 0 q4 90 36 150" stroke="#d64f66" stroke-width="5" fill="none"/><path d="M0 0 h400 v20 q-25 22 -50 0 q-25 22 -50 0 q-25 22 -50 0 q-25 22 -50 0 q-25 22 -50 0 q-25 22 -50 0 q-25 22 -50 0 q-25 22 -50 0z" fill="#ff8797"/></svg>`;

export class Dress {
  constructor(ctx) { this.c = ctx; this.tab = 'new'; this.cache = {}; this.open = false; }
  get S() { return this.c.S; }
  t(k) { return (TX[this.S.lang] || TX.uz)[k]; }
  nm(o) { return o[this.S.lang] || o.uz; }
  cfg() { return ANIMALS.find(a => a.id === this.S.animal) || ANIMALS[0]; }
  own(slot, id) { const it = piece2(slot, id); return !it || id === 'none' || (!it.price && !it.gem) || this.S.owned.wear.includes(slot + ':' + id) || this.c.pay.owns(slot + ':' + id) || SETS.some(s => s.w[slot] === id && this.c.pay.owns('set:' + s.id)) || (this.cfg().outfit || {})[slot] === id; }
  show() {
    if (this.open) return; this.open = true; this.try = { ...NONE, ...this.S.outfit }; this.sel = null; const el = this.el = document.createElement('div'); el.className = 'dress'; el.id = 'dress'; this.c.app.appendChild(el);
    el.innerHTML = `<div class="dstage">${rack}<svg class="dpet" viewBox="-250 -560 500 600"></svg><div class="dtop"></div><button class="hx" data-x="close" aria-label="close">${this.c.icon('x')}</button><button class="doff" data-x="off"><svg viewBox="0 0 24 24"><path d="M8 3 3 6l2 4 2-1v11h10V9l2 1 2-4-5-3c-1 3-7 3-8 0zM9 14h6"/></svg><b>${this.t('off')}</b></button><button class="dcart" data-x="cart"><svg viewBox="0 0 24 24"><path d="M4 9h16l-2 11H6zM8 9l3-6M16 9l-3-6"/></svg><b>${this.t('cart')}</b><i></i></button></div><div class="dward"><div class="dtabs"></div><div class="dlist"></div><div class="dbuy"></div></div>`;
    this.pet = new Pet(this.cfg(), el.querySelector('.dpet')); this.pet.x = 0; this.pet.y = 0; this.pet.s = 1; this.pet.setOutfit(this.try, SHIRTS); el.querySelector('.dpet').onclick = () => this.pet.play('laugh');
    el.querySelectorAll('.dstage [data-x]').forEach(b => b.onclick = () => this.act(b.dataset.x)); this.tabs(); this.list(); this.foot();
    let last = performance.now(); const step = now => { if (!el.isConnected) return; this.pet.update(Math.min(0.05, (now - last) / 1000)); last = now; requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
  close() { // only what belongs to the player stays on
    if (!this.open) return; const o = { ...this.S.outfit }; let left = 0; for (const s of SLOTS) if (this.own(s, this.try[s])) o[s] = this.try[s]; else left++;
    this.open = false; this.pet.destroy(); this.el.remove(); if (left) this.c.toast(this.t('back')); this.c.wear(o);
  }
  cart() { return SLOTS.filter(s => !this.own(s, this.try[s])).map(s => [s, this.try[s]]); }
  act(x) {
    this.c.sound.play('click'); if (x === 'close') return this.close();
    if (x === 'off') { this.try = { ...NONE }; this.sel = null; this.wear('happyTap'); } if (x === 'cart' && this.cart().length) { this.sel = 'cart'; this.foot(); } if (x === 'gems') this.c.pay.show();
  }
  wear(a = 'happyTap') { this.pet.setOutfit(this.try, SHIRTS); this.pet.play(a); this.list(); this.foot(); }
  // the item alone, without the pet: drawn once on a hidden pet, then cropped to its own outline
  art(slot, id) {
    const k = this.cfg().id + slot + id; if (this.cache[k]) return this.cache[k]; const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.setAttribute('style', 'position:absolute;left:-999px;width:300px;height:300px'); this.el.appendChild(v);
    const p = new Pet(this.cfg(), v); p.x = p.y = 0; p.s = 1; p.setOutfit({ ...NONE, [slot]: id }, SHIRTS); p.update(0); let h;
    if (slot === 'skin') h = `<svg viewBox="-190 -480 380 380">${v.innerHTML}</svg>`; else { const g = p.el[PART[slot] || slot]; v.innerHTML = `<g>${g.innerHTML}</g>`; const b = v.firstChild.getBBox(), n = Math.max(b.width, b.height, 60) + 16; h = `<svg viewBox="${(b.x + b.width / 2 - n / 2).toFixed(0)} ${(b.y + b.height / 2 - n / 2).toFixed(0)} ${n.toFixed(0)} ${n.toFixed(0)}">${v.innerHTML}</svg>`; }
    v.remove(); return this.cache[k] = h;
  }
  price(it) { return `<span class="dpr">${it.price && !it.gem ? `<b>${COIN}${it.price}</b>` : ''}<b class="gm">${GEM}${gemOf(it)}</b></span>`; }
  tabs() {
    const box = this.el.querySelector('.dtabs'); box.innerHTML = TABS.map(k => { const w = WARDROBE.find(x => x.slot === k); return `<button data-t="${k}" class="${k === this.tab ? 'on' : ''}">${k === 'new' ? '<img src="assets/fx/sparkles.webp" alt="">' : k === 'sets' ? '<img src="assets/fx/gift.webp" alt="">' : this.art(k, SHOWN[k])}<b>${w ? this.nm(w.label) : this.t(k)}</b></button>`; }).join('');
    box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { this.tab = b.dataset.t; this.sel = null; this.c.sound.play('tab'); box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); this.list(true); this.foot(); });
  }
  list(top) {
    const box = this.el.querySelector('.dlist'), y = top ? 0 : box.scrollTop; this.el.querySelector('.dtop').innerHTML = `<span class="hcoin">${COIN}<b>${this.S.coins}</b></span><button class="hcoin" data-x="gems">${GEM}<b>${this.c.pay.gems}</b><u>+</u></button>`; this.el.querySelector('[data-x=gems]').onclick = () => this.act('gems');
    const n = this.cart().length, i = this.el.querySelector('.dcart i'); i.textContent = n || ''; i.style.display = n ? '' : 'none';
    if (this.tab === 'sets') box.innerHTML = `<p class="dtip">${this.t('set')}</p><div class="dsets">${SETS.map(s => { const p = this.setPrice(s), on = Object.entries(s.w).every(([k, id]) => this.try[k] === id); return `<button data-set="${s.id}" class="${on ? 'sel' : ''}" style="--b:${s.bg}"><h4>${esc(this.nm(s.name))}</h4><div>${Object.entries(s.w).map(([k, id]) => `<span class="${this.own(k, id) ? 'ok' : ''}">${this.art(k, id)}</span>`).join('')}</div>${p.left ? `<span class="dpr">${p.coin ? `<b>${COIN}${p.coin}</b>` : ''}<b class="gm">${GEM}${p.gem}</b></span>` : `<span class="dpr own">${this.t('own')}</span>`}</button>`; }).join('')}</div>`;
    else {
      const all = this.tab === 'new' ? WARDROBE.flatMap(w => w.items.filter(i => i.n && i.id !== 'none').map(i => [w.slot, i])) : WARDROBE.find(w => w.slot === this.tab).items.filter(i => i.id !== 'none').map(i => [this.tab, i]);
      box.innerHTML = `<div class="drail">${all.map(([s, i]) => { const mine = this.own(s, i.id), on = this.try[s] === i.id; return `<button data-o="${i.id}" data-k="${s}" class="${on ? 'sel' : ''}"><svg class="hk" viewBox="0 0 60 30"><path d="M30 14 v-4 q0 -5 5 -5 M6 28 L30 14 L54 28"/></svg>${this.art(s, i.id)}${i.n && !mine ? `<em>${this.t('new')}</em>` : ''}<h5>${esc(this.nm(i.name))}</h5>${mine ? `<span class="dpr own">${on ? this.t('worn') : this.t('own')}</span>` : this.price(i)}</button>`; }).join('')}</div>`;
    }
    box.scrollTop = y;
    box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const s = b.dataset.k, id = b.dataset.o, off = this.try[s] === id; this.c.sound.play('click'); this.try = { ...this.try, [s]: off ? 'none' : id }; this.sel = off ? null : [s, id]; this.wear(off ? 'lookAround' : 'happyTap'); });
    box.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { const s = SETS.find(x => x.id === b.dataset.set); this.c.sound.play('click'); this.try = { ...NONE, skin: this.try.skin, ...s.w }; this.sel = s; this.wear('celebrate'); });
  }
  setPrice(s) { const left = Object.entries(s.w).filter(([k, id]) => !this.own(k, id)), I = left.map(([k, id]) => piece2(k, id)), sum = I.reduce((a, i) => a + gemOf(i), 0); return { left: left.length, gem: Math.min(setGem(s), sum), whole: setGem(s) <= sum, coin: I.every(i => !i.gem) ? Math.floor(I.reduce((a, i) => a + i.price, 0) * 0.85) : 0 }; }
  foot() {
    const box = this.el.querySelector('.dbuy'), s = this.sel, btn = (c, g) => `<div class="dbs">${c ? `<button data-pay="coin">${COIN}${c}</button>` : ''}${g ? `<button class="g" data-pay="gem">${GEM}${g}</button>` : ''}</div>`; let head = '', c = 0, g = 0, pay;
    if (!s) { box.innerHTML = `<p>${this.t('tip')}</p>`; return; }
    if (Array.isArray(s)) { const it = piece2(...s), mine = this.own(...s); head = `<span class="dth">${this.art(...s)}</span><b>${esc(this.nm(it.name))}</b>`; if (mine) { box.innerHTML = `${head}<span class="dpr own">${this.t('worn')}</span>`; return; } c = it.gem ? 0 : it.price; g = gemOf(it); pay = k => k === 'coin' ? this.coins(c, [s]) : this.c.pay.buy(s.join(':'), g); }
    else if (s === 'cart') { const L = this.cart(); if (!L.length) { this.sel = null; return this.foot(); } const I = L.map(([k, id]) => piece2(k, id)); head = `<span class="dth dn">${L.length}</span><b>${L.length} ${this.t('pcs')}</b>`; c = I.every(i => !i.gem) ? I.reduce((a, i) => a + i.price, 0) : 0; g = I.reduce((a, i) => a + gemOf(i), 0); pay = async k => { if (k === 'coin') return this.coins(c, L); if (this.c.pay.live && this.c.pay.gems < g) { this.c.pay.show(g - this.c.pay.gems); return false; } for (const [a, id] of L) if (!await this.c.pay.buy(a + ':' + id, gemOf(piece2(a, id)))) return false; return true; }; }
    else { const p = this.setPrice(s), L = Object.entries(s.w).filter(([k, id]) => !this.own(k, id)); head = `<span class="dth">${this.art(...Object.entries(s.w)[0])}</span><b>${esc(this.nm(s.name))}</b>`; if (!p.left) { box.innerHTML = `${head}<span class="dpr own">${this.t('worn')}</span>`; return; } c = p.coin; g = p.gem; pay = async k => { if (k === 'coin') return this.coins(c, L); if (p.whole) return this.c.pay.buy('set:' + s.id, g); for (const [a, id] of L) if (!await this.c.pay.buy(a + ':' + id, gemOf(piece2(a, id)))) return false; return true; }; }
    box.innerHTML = head + btn(c, g);
    box.querySelectorAll('[data-pay]').forEach(b => b.onclick = async () => { if (this.paying) return; this.paying = true; try { if (await pay(b.dataset.pay)) { if (!this.open) return; this.pet.play('celebrate'); this.c.haptic('success'); this.wear('celebrate'); } } finally { this.paying = false; } });
  }
  coins(n, list) { const S = this.S; if (S.coins < n) { this.c.sound.play('error'); this.c.toast(this.t('few')); return false; } S.coins -= n; for (const [s, id] of list) S.owned.wear.push(s + ':' + id); this.c.save(); this.c.sound.play('buy'); this.c.toast(this.t('got')); return true; }
}
