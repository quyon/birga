// BIRGA — "Uy": one cosy room where the shared pet and both players' characters live together.
// Small characters walk freely on the floor (depth sorted); care is done with items from the tray below.
import { Pet } from './pet.js?v=5';
import { FOOD, foodImg, ANIMALS, WARDROBE, FURNITURE } from './data.js?v=5';
import { wallPattern, floorPattern, piece, TvRender, TV_CHANNELS } from './scene.js?v=5';

const NS = 'http://www.w3.org/2000/svg', FX = n => `assets/fx/${n}.webp`;
const OUT = '#4a2c22', LN = `stroke="${OUT}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const W = 400, H = 560, SIZE = 0.27; // scene box; the floor starts at y = 250
const SPOT = { bed: [72, 330], tub: [84, 512], wc: [345, 306], table: [292, 506], mirror: [326, 408], tv: [270, 340], mid: [205, 430] };
const FLOOR = { x0: 45, x1: 355, y0: 345, y1: 528 };
const HABIT = { cat: 'groom', bunny: 'hop', panda: 'stretch', puppy: 'sniff', bear: 'stretch', fox: 'lookAround', koala: 'yawn', chick: 'chirp' };

const TXT = {
  uz: { home: '{n}ning uyi', feed: 'Ovqat', bath: 'Cho‘milish', wc: 'Hojatxona', sleep: 'Uyqu', play: 'O‘yin', shop: 'Do‘kon', soap: 'Sovun', sponge: 'Ko‘pikli', duck: 'O‘rdakli', paper: 'Qog‘oz', bed: 'Uxlatish', wake: 'Uyg‘otish', free: 'Bepul', ball: 'Koptok', hug: 'Quchoqlash', dance: 'Raqs', tickle: 'Qitiqlash', games: 'Tanga ishlash', tv: 'Televizor', nofood: 'Muzlatkich bo‘sh', full: 'To‘yganman!', clean: 'Men toza!', nowc: 'Hozir kerak emas', asleep: 'Uxlayapti… uyg‘otmang', today: 'Bugun boqdingiz', me: 'Siz', lv: 'Mehr', b_wc: 'Hojatxonaga boray!', invite: 'Birga boqish uchun taklif qiling', wear: 'Kiyim', decor: 'Mebel', gift: 'Sovg‘a', photo: 'Surat', heart: 'Rahmat!' },
  ru: { home: 'Дом: {n}', feed: 'Еда', bath: 'Купание', wc: 'Туалет', sleep: 'Сон', play: 'Игры', shop: 'Магазин', soap: 'Мыло', sponge: 'С пеной', duck: 'С уточкой', paper: 'Бумага', bed: 'Уложить', wake: 'Разбудить', free: 'Бесплатно', ball: 'Мяч', hug: 'Обнять', dance: 'Танец', tickle: 'Щекотать', games: 'За монеты', tv: 'Телевизор', nofood: 'Холодильник пуст', full: 'Я наелся!', clean: 'Я чистый!', nowc: 'Пока не нужно', asleep: 'Спит… не будите', today: 'Заботились сегодня', me: 'Вы', lv: 'Любовь', b_wc: 'Мне надо в туалет!', invite: 'Пригласите, чтобы растить вместе', wear: 'Одежда', decor: 'Мебель', gift: 'Подарок', photo: 'Фото', heart: 'Спасибо!' },
  en: { home: '{n}’s home', feed: 'Food', bath: 'Bath', wc: 'Potty', sleep: 'Sleep', play: 'Play', shop: 'Shop', soap: 'Soap', sponge: 'Bubbly', duck: 'Duck bath', paper: 'Paper', bed: 'Bedtime', wake: 'Wake up', free: 'Free', ball: 'Ball', hug: 'Hug', dance: 'Dance', tickle: 'Tickle', games: 'Earn coins', tv: 'TV', nofood: 'The fridge is empty', full: 'I’m full!', clean: 'I’m clean!', nowc: 'Not right now', asleep: 'Sleeping… shh', today: 'Cared today', me: 'You', lv: 'Love', b_wc: 'I need to potty!', invite: 'Invite someone to raise it together', wear: 'Outfit', decor: 'Furniture', gift: 'Gift', photo: 'Photo', heart: 'Thank you!' },
};
const CATS = [['feed', 'apple'], ['bath', 'soap'], ['wc', 'paper'], ['sleep', 'bed'], ['play', 'ball']];
const BATH = [['soap', 'soap', 35, 0], ['sponge', 'sponge', 55, 6], ['duck', 'duck', 90, 15]];

export class House {
  constructor(ctx) {
    this.c = ctx; this.open = false; this.cat = 'feed'; this.pets = {}; this.parts = []; this.busy = false; this.tvOn = false; this.ch = 0; this.nextMeet = 8;
    const el = document.createElement('div'); el.className = 'house'; el.id = 'house'; ctx.app.appendChild(el); this.el = el;
    el.innerHTML = `<div class="hroom"><svg class="hsvg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"></svg><div class="htags"></div><div class="htopb"></div></div><div class="hpanel"></div><div class="htabs"></div>`;
    this.svg = el.querySelector('.hsvg'); this.tags = el.querySelector('.htags');
    this.svg.addEventListener('click', e => this.tap(e));
    // never swap a button out from under a finger: a refresh waits until the press ends
    el.addEventListener('pointerdown', () => { this.down = true; }, true);
    for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, () => { if (!this.down) return; setTimeout(() => { this.down = false; if (this.late) { this.late = false; this.render(); } }, 60); }, true);
  }
  get S() { return this.c.S; }
  t(k) { return (TXT[this.S.lang] || TXT.uz)[k] ?? TXT.uz[k] ?? k; }
  show(cat) { if (cat) this.cat = cat; this.open = true; this.el.classList.add('on'); this.build(); this.render(); }
  hide() { this.open = false; this.el.classList.remove('on'); this.closeAll(); }
  closeAll() { Object.values(this.pets).forEach(p => p.destroy()); this.pets = {}; this.parts = []; }
  hour() { return this.c.hour(); }

  // ---- the room ----
  fit() { // a low window shows the whole room smaller instead of cutting the wall off
    const w = this.svg.clientWidth, h = this.svg.clientHeight; if (this.fw === w && this.fh === h) return; this.fw = w; this.fh = h;
    const low = h / w < 1.2; this.svg.setAttribute('viewBox', low ? `0 96 ${W} ${H - 96}` : `0 0 ${W} ${H}`); this.svg.setAttribute('preserveAspectRatio', low ? 'xMidYMax meet' : 'xMidYMax slice');
  }
  setFurn(f) { this.furn = f; if (this.open) this.build(); }
  build() {
    const F = this.furn || this.S.furn.home, it = s => FURNITURE.home.find(x => x.slot === s)?.items?.find(i => i.id === F[s]);
    const [wt, wc] = (F.wall || 'dots|#ffe0b5').split('|'), h = this.hour(), night = h < 6 || h >= 19, sky = night ? '#33407f' : h >= 17 ? '#ffbf8a' : '#aee3ff';
    const old = {}; for (const k in this.pets) old[k] = { x: this.pets[k].x, y: this.pets[k].y };
    this.closeAll();
    this.svg.innerHTML = `<defs>${wallPattern('hwp', wt, wc)}${floorPattern('hfl', F.floor || 'wood')}</defs>
      <rect x="-200" y="-500" width="800" height="752" fill="url(#hwp)"/><rect x="-200" y="250" width="800" height="400" fill="url(#hfl)"/><rect x="-200" y="242" width="800" height="12" fill="#fff6e6" stroke="${OUT}" stroke-width="3"/>
      <g transform="translate(0 34)" ${LN}><path d="M22 84 h84 v78 h-84z" fill="${sky}"/>${night ? '<circle cx="84" cy="104" r="9" fill="#ffe9a8" stroke-width="2.5"/>' : '<circle cx="84" cy="106" r="11" fill="#ffd35c" stroke-width="2.5"/>'}<path d="M22 162 q24 -26 46 -8 q18 -16 38 -2 v10z" fill="${night ? '#4f7a6a' : '#96db8c'}" stroke-width="2.5"/><path d="M64 84 v78 M22 122 h84" stroke="#fff" stroke-width="5"/><path d="M22 84 h84 v78 h-84z" fill="none"/></g>
      <g data-hot="wc" style="cursor:pointer" ${LN}><path d="M314 254 v-104 q0 -34 33 -34 t33 34 v104z" fill="#9fd8e8"/><path d="M326 244 v-90 q0 -24 21 -24 t21 24 v90z" fill="#c9ecf5" stroke-width="3"/><circle cx="332" cy="200" r="4.5" fill="#ffd35c" stroke-width="3"/></g><image href="${FX('toilet')}" x="331" y="146" width="32" height="32" pointer-events="none"/>
      ${it('decor') ? piece(it('decor'), 262, 128, 42) : ''}
      <ellipse cx="205" cy="446" rx="112" ry="48" fill="${F.rug || '#ff9ab8'}" ${LN}/><ellipse cx="205" cy="446" rx="92" ry="37" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="10 9" stroke-linecap="round" opacity=".7"/>
      <g class="hl"></g><g class="hfx"></g><rect class="hnight" x="-200" y="-500" width="800" height="1200" fill="#1b2050" opacity="0" pointer-events="none"/>`;
    this.layer = this.svg.querySelector('.hl'); this.fx = this.svg.querySelector('.hfx');
    const add = (y, html, hot) => { const g = document.createElementNS(NS, 'g'); if (hot) { g.dataset.hot = hot; g.style.cursor = 'pointer'; } g.innerHTML = html; this.layer.appendChild(g); this.parts.push({ el: g, y }); return g; };
    if (it('sofa')) add(296, piece(it('sofa'), 122, 172, 128));
    const tv = it('tv');
    add(300, `<g ${LN}><rect x="248" y="256" width="66" height="40" rx="8" fill="#e0a366"/></g>${piece(tv?.draw ? tv : { draw: 'tv', c: '#ffb35c' }, 247, 186, 70)}<svg x="257" y="208" width="38" height="31" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice"><g class="htv"></g></svg>`, 'tv');
    // bed: headboard and mattress behind the sleeper, blanket in front
    add(318, `<g ${LN}><path d="M4 330 v-96 q0 -20 20 -20 h96 q20 0 20 20 v96z" fill="#ffb98a"/><rect x="0" y="282" width="144" height="54" rx="12" fill="#fff"/><rect x="38" y="262" width="68" height="34" rx="14" fill="#fff"/></g>`, 'bed');
    add(341, `<g ${LN}><path d="M-2 306 q74 -18 148 0 v36 q0 10 -10 10 h-128 q-10 0 -10 -10z" fill="#8fb7ff"/><path d="M-2 318 q74 -18 148 0" stroke="#fff" stroke-width="7" fill="none"/><path d="M8 352 v8 M136 352 v8"/></g>`, 'bed');
    // wardrobe mirror
    add(398, `<g ${LN}><path d="M352 402 l-8 14 M388 402 l8 14"/><rect x="346" y="306" width="48" height="98" rx="24" fill="#ffcf7a"/><rect x="354" y="314" width="32" height="82" rx="16" fill="#d5f1ff"/></g><path d="M362 338 l14 -14 M362 356 l18 -18" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`, 'mirror');
    // bath
    add(490, `<ellipse cx="84" cy="470" rx="80" ry="17" fill="#fff" ${LN}/><ellipse cx="84" cy="472" rx="68" ry="11" fill="#8fdcff"/>`, 'tub');
    add(530, `<g ${LN}><path d="M4 472 h160 q2 0 2 5 l-8 44 q-4 18 -24 18 h-100 q-20 0 -24 -18 l-8 -44 q0 -5 2 -5z" fill="#fff"/><path d="M36 539 v8 M132 539 v8"/></g><path d="M20 486 h110" stroke="#cfeefb" stroke-width="7" stroke-linecap="round"/><g class="suds" style="display:none">${[[22, 466, 15], [46, 458, 18], [122, 458, 17], [146, 467, 14], [70, 470, 13], [100, 470, 14]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#9fd8f2" stroke-width="3"/>`).join('')}</g>`, 'tub');
    // food table
    add(478, `<g ${LN}><path d="M262 486 l-6 44 M352 486 l6 44"/><ellipse cx="308" cy="482" rx="60" ry="17" fill="#ffd9a0"/><ellipse cx="308" cy="477" rx="30" ry="9" fill="#fff" stroke-width="3"/></g><image class="dish" x="288" y="444" width="38" height="38"/>`, 'table');
    if (it('plant')) add(556, piece(it('plant'), 334, 480, 78));
    if (it('toy')) add(352, piece(it('toy'), 190, 306, 40), 'toy');
    this.ball = { x: 236, y: 500, z: 0, vz: 0, vx: 0, el: null }; this.ball.el = add(500, `<image href="${FX('ball')}" x="-13" y="-26" width="26" height="26"/>`, 'ball'); this.ballPart = this.parts.at(-1);
    this.tv = new TvRender(this.svg.querySelector('.htv'), this.c.tvInfo); this.setTv(this.tvOn);
    this.people(old); this.drawDish(); this.setNight();
  }
  setTv(on) { this.tvOn = on; if (on) this.tv.set(TV_CHANNELS[this.ch % TV_CHANNELS.length]); else { this.tv.set(null); this.tv.g.innerHTML = '<rect width="160" height="120" fill="#26343f"/><path d="M0 0 h60 l-40 120 h-20z" fill="#fff" opacity=".12"/>'; } }
  drawDish() { const id = this.foods()[0], im = this.svg.querySelector('.dish'); if (im) im.setAttribute('href', id ? foodImg(id) : ''); }
  setNight() { const n = this.svg.querySelector('.hnight'), h = this.hour(); n?.setAttribute('opacity', this.S.sleeping ? 0.34 : h < 6 || h >= 21 ? 0.12 : 0); }
  // who is home: the shared pet, my character, the partner's character
  people(old = {}) {
    const S = this.S, hub = this.c.hub(), P = hub.paired(), shirts = WARDROBE.find(w => w.slot === 'shirt').items;
    const mk = (k, animal, outfit, pos) => { const p = new Pet(ANIMALS.find(a => a.id === animal) || ANIMALS[0], this.layer); p.s = k === 'pet' ? SIZE : SIZE * 0.94; [p.x, p.y] = old[k] ? [old[k].x, old[k].y] : pos; p.setOutfit({ hat: 'none', glasses: 'none', shirt: 'none', neck: 'none', ...outfit }, shirts); p.root.dataset.hot = k; p.root.style.cursor = 'pointer'; p.key = k; p.ai = { wait: rnd(0.5, 3) }; p.on('sound', () => {}); this.pets[k] = p; const part = { el: p.root, y: p.y, p }; this.parts.push(part); return p; };
    const p = mk('pet', S.animal || 'cat', S.outfit, SPOT.mid); p.mood = S.mood;
    p.on('fx', k => { if (['hearts', 'yum'].includes(k)) this.emit('heart', p.x, p.y - 104, 5); if (k === 'confetti' || k === 'stars') this.emit('star', p.x, p.y - 104, 5); });
    // both characters differ from the pet only by a shirt, so give each player a colour
    mk('me', hub.me.av, { shirt: shirts.find(s => s.id !== 'none')?.id || 'none' }, [118, 408]);
    if (P) mk('pt', hub.pt.av, { shirt: shirts.filter(s => s.id !== 'none')[1]?.id || 'none' }, [292, 420]);
    this.outfitRef = this.c.pet()?.outfit; this.sig = this.signature();
    if (S.sleeping) this.toBed(p, true);
  }
  signature() { const h = this.c.hub(); return [this.S.animal, h.me.av, h.paired() ? h.pt.av : ''].join(); }

  // ---- panel ----
  foods() { const f = this.pets.pet?.cfg.fav || []; return Object.entries(this.S.fridge).filter(([id, n]) => n > 0 && FOOD[id]).map(([id]) => id).sort((a, b) => f.includes(b) - f.includes(a)); }
  val(k) { const N = this.S.needs; return { feed: N.hunger, bath: N.hygiene, wc: 100 - (this.S.bladder || 0), sleep: N.energy, play: N.happy }[k]; }
  careToday() { // feeding, bathing, bedtime: counted from the shared log
    const d = new Date().toDateString(), c = this.c.chat(), o = { me: 0, pt: 0 };
    if (!this.c.hub().paired()) { o.me = this.S.care?.d === d ? this.S.care.n : 0; return o; }
    for (const m of c?.msgs || []) if (m.kind === 'act' && new Date(m.created_at).toDateString() === d) o[m.sender === c.net.uid ? 'me' : 'pt']++;
    return o;
  }
  render() {
    if (!this.open) return;
    if (this.down) { this.late = true; return; }
    const S = this.S, t = k => this.t(k), icon = this.c.icon, P = this.c.hub().paired(), L = this.c.level(), care = this.careToday(), sleeping = !!S.sleeping;
    this.el.querySelector('.htopb').innerHTML = `<div class="hsign">${esc(t('home').replace('{n}', S.petName || ''))}</div><div class="hchips"><button data-x="coins"><span class="coin"></span><b>${S.coins}</b></button><button data-x="gift" class="${this.c.giftReady() ? 'hot' : ''}" aria-label="${t('gift')}"><img src="${FX('gift')}" alt=""></button><button data-x="wear" aria-label="${t('wear')}">${icon('shirt')}</button><button data-x="furn" aria-label="${t('decor')}">${icon('sofa')}</button><button data-x="photo" aria-label="${t('photo')}">${icon('camera')}</button></div>`;
    const it = (id, im, label, sub, cls = '') => `<button class="hit ${cls}" data-i="${id}"><span><img src="${im}" alt=""></span><b>${esc(label)}</b><small>${sub}</small></button>`;
    const price = n => n ? `<span class="coin"></span>${n}` : t('free');
    let tray = '';
    if (sleeping && this.cat !== 'sleep') tray = `<p class="hmsg"><img src="${FX('zzz')}" alt=""> ${t('asleep')}</p>`;
    else if (this.cat === 'feed') { const fav = this.pets.pet?.cfg.fav || []; tray = it('shop', FX('shop'), t('shop'), '+', 'shop') + (this.foods().map(id => it('f:' + id, foodImg(id), FOOD[id].name[S.lang] || FOOD[id].name.uz, `×${S.fridge[id]}`, fav.includes(id) ? 'fav' : '')).join('') || `<p class="hmsg">${t('nofood')}</p>`); }
    else if (this.cat === 'bath') tray = BATH.map(([id, im, , c]) => it('b:' + id, FX(im), t(id), price(c))).join('');
    else if (this.cat === 'wc') tray = it('wc', FX('paper'), t('paper'), t('free'));
    else if (this.cat === 'sleep') tray = sleeping ? it('wake', FX('sun'), t('wake'), t('free')) : it('bed', FX('bed'), t('bed'), t('free'));
    else tray = it('games', FX('game'), t('games'), '<span class="coin"></span>+', 'shop') + it('ball', FX('ball'), t('ball'), t('free')) + it('hug', FX('hugface'), t('hug'), t('free')) + it('tickle', FX('e1f602'), t('tickle'), t('free')) + it('dance', FX('notes'), t('dance'), t('free')) + it('tv', FX('tvset'), t('tv'), t('free'));
    const pn = this.el.querySelector('.hpanel'), sc = pn.querySelector('.htray')?.scrollLeft || 0;
    pn.innerHTML = `<div class="hrow"><span class="hlv"><img src="${FX('heart')}" alt=""><b>${L.n}</b></span><div class="hbar"><i style="width:${Math.round(L.k * 100)}%"></i></div>${P ? `<span class="hcare">${t('me')} <b>${care.me}</b> : <b>${care.pt}</b> ${esc(this.c.partnerName())}</span>` : `<button class="hinv" data-x="invite">+ ${t('invite')}</button>`}</div>
      <div class="hcats">${CATS.map(([k, im]) => { const v = Math.round(this.val(k)); return `<button data-k="${k}" class="${k === this.cat ? 'on' : ''}"><span style="--v:${v}%;--k:${v >= 60 ? '#6fcf7f' : v >= 30 ? '#ffc04d' : '#ff6b5e'}"><img src="${FX(im)}" alt=""></span><b>${t(k)}</b></button>`; }).join('')}</div><div class="htray">${tray}</div>`;
    pn.querySelector('.htray').scrollLeft = sc;
    this.c.hub().tabs(this.el.querySelector('.htabs'), 'pet');
    const click = () => { this.c.sound.unlock?.(); this.c.sound.play('click'); this.c.haptic('light'); };
    this.el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { click(); this.cat = b.dataset.k; pn.querySelector('.htray').scrollLeft = 0; this.down = false; this.render(); });
    this.el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { click(); this.item(b.dataset.i, b); });
    this.el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { click(); this.c.menu(b.dataset.x); });
  }
  cared() { const d = new Date().toDateString(), S = this.S; if (S.care?.d !== d) S.care = { d, n: 0 }; S.care.n++; }

  // ---- care ----
  async item(id, btn) {
    const S = this.S, pet = this.pets.pet;
    if (id === 'shop') return this.c.menu('shop'); if (id === 'games') return this.c.menu('games');
    if (id === 'wake') { this.c.wake(); this.fromBed(); return this.render(); }
    if (id === 'tv') { this.toggleTv(); return; }
    if (this.busy || S.sleeping) return;
    this.busy = true; pet.ai.lock = true;
    try {
      if (id.startsWith('f:')) await this.feed(id.slice(2), btn);
      else if (id.startsWith('b:')) await this.bath(BATH.find(b => b[0] === id.slice(2)));
      else if (id === 'wc') await this.potty();
      else if (id === 'bed') await this.bedtime();
      else await this.fun(id);
    } finally { this.busy = false; if (this.pets.pet) { this.pets.pet.ai.lock = false; this.pets.pet.ai.wait = 1.5; } this.render(); }
  }
  wait(ms) { return new Promise(r => setTimeout(r, ms)); }
  go(p, [x, y], speed = 120) { return new Promise(r => { p.goal = { x, y, speed, done: r }; setTimeout(r, 6000); }); }
  async feed(id, btn) {
    const S = this.S, d = FOOD[id], p = this.pets.pet; if (!d || !(S.fridge[id] > 0)) return;
    if (S.needs.hunger >= 98) { p.play('reactNo'); this.say(this.t('full')); return this.wait(900); }
    const from = btn?.querySelector('img')?.getBoundingClientRect(); S.fridge[id]--; this.c.save(); this.render();
    await this.fly(foodImg(id), from, p); if (!this.pets.pet) return;
    const drink = d.cat === 'drink' || d.react === 'drink', fav = p.cfg.fav?.includes(id);
    const food = this.held(foodImg(id), p); p.play(drink ? 'drink' : 'chew', { dur: 1.7 }); this.c.sound.play(drink ? 'drink' : 'chew');
    for (const k of [0.75, 0.5, 0.25]) { await this.wait(430); food.scale(k); } food.el.remove(); await this.wait(250);
    p.play(fav ? 'reactLove' : { sour: 'reactSour', spicy: 'reactSpicy', cold: 'reactCold', drink: 'reactDrink', big: 'reactBig', veg: 'reactVeg' }[d.react] || 'reactYum');
    this.say(this.c.line(fav ? 'fav' : ['sour', 'spicy', 'cold'].includes(d.react) ? d.react : 'yum'));
    this.c.need('hunger', d.food); S.bladder = Math.min(100, (S.bladder || 0) + (drink ? 18 : 10)); S.fed++; if (fav) this.c.need('happy', 8);
    this.cared(); this.c.reward(4, fav ? 8 : 3); this.c.act('feed', { f: id, img: foodImg(id) }); this.drawDish(); this.cheer(); await this.wait(1300);
  }
  async bath([id, , pts, cost]) {
    const S = this.S, p = this.pets.pet;
    if (S.needs.hygiene >= 98) { this.say(this.t('clean')); return this.wait(700); }
    if (cost && !this.c.pay(cost)) return;
    await this.go(p, [SPOT.tub[0], 548]); p.play('jump'); await this.wait(350); [p.x, p.y] = SPOT.tub; this.inTub = p; this.svg.querySelector('.suds').style.display = '';
    if (id === 'duck') this.emit('duck', 130, 470, 1, { life: 4, vy: 0, size: 30 });
    this.c.sound.play('water'); for (let i = 0; i < 5; i++) { p.play(i % 2 ? 'laugh' : 'washGiggle'); this.emit('bubble', p.x, p.y - 70, 6, { size: 15 }); if (i % 2) this.c.sound.play('scrub'); await this.wait(720); }
    this.svg.querySelector('.suds').style.display = 'none'; this.inTub = null; p.play('jump'); await this.wait(300); p.x = 186; p.y = 520; p.play('shake'); this.emit('drop', p.x, p.y - 70, 10, { size: 9 }); await this.wait(1000);
    this.c.need('hygiene', pts); this.cared(); this.c.reward(8, 8); this.c.act('wash', { img: FX('soap') }); this.emit('sparkle', p.x, p.y - 80, 8); p.play('celebrate'); this.say(this.t('clean')); this.cheer(); await this.wait(1100);
  }
  async potty() {
    const S = this.S, p = this.pets.pet; if ((S.bladder || 0) < 8) { p.play('reactNo'); this.say(this.t('nowc')); return this.wait(900); }
    await this.go(p, SPOT.wc); p.root.style.opacity = 0; this.svg.querySelector('[data-hot="wc"]').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(0)' }], { duration: 250, iterations: 5 });
    await this.wait(1500); this.c.sound.play('flush'); await this.wait(700); p.root.style.opacity = 1; S.bladder = 0; this.c.need('hygiene', 4); this.cared(); this.c.reward(4, 4); p.play('happyTap'); this.emit('sparkle', p.x, p.y - 80, 5); await this.wait(800); await this.go(p, SPOT.mid);
  }
  async bedtime() { const p = this.pets.pet; p.play('yawn'); this.c.sound.play('yawn'); await this.wait(1300); await this.go(p, [150, 372]); p.play('jump'); await this.wait(350); this.toBed(p); this.c.sleep(); this.cared(); this.setNight(); }
  toBed(p) { p.goal = null; [p.x, p.y] = [SPOT.bed[0], 338]; p.inBed = true; p.actions = []; p.play('sleep'); this.setNight(); }
  fromBed() { const p = this.pets.pet; if (!p?.inBed) return; p.inBed = false; p.actions = []; p.x = 160; p.y = 384; p.play('stretch'); p.ai.wait = 3; this.setNight(); }
  async fun(id) {
    const p = this.pets.pet, all = Object.values(this.pets);
    if (id === 'hug') { const m = this.pets.me; await this.go(m, [p.x + this.side(p, m), p.y + 1], 170); m.play('hug'); p.play('hug'); this.emit('heart', (m.x + p.x) / 2, p.y - 96, 8); this.c.sound.play('love'); }
    if (id === 'tickle') { p.play('laugh'); this.c.sound.play('laugh'); this.emit('star', p.x, p.y - 96, 4); }
    if (id === 'dance') { this.c.sound.startMusic?.('dance'); all.forEach(q => { q.goal = null; q.ai.lock = true; q.play('dance'); }); for (let i = 0; i < 8; i++) { this.emit('note', rnd(90, 310), 370, 1); await this.wait(550); } all.forEach(q => { q.stop('dance'); q.ai.lock = false; }); this.c.sound.stopMusic?.(); }
    if (id === 'ball') { const m = this.pets.me; await Promise.all([this.go(p, [275, 455], 170), this.go(m, [135, 455], 170)]); m.face = 1; p.face = -1; for (let i = 0; i < 4; i++) { const f = i % 2 ? p : m, g = i % 2 ? m : p; f.play('kick'); this.c.sound.play('kick'); await this.toss(f.x + 26 * f.face, g.x + 26 * g.face, 468); g.play('jump'); } p.face = m.face = 1; }
    this.c.need('happy', 12); this.c.reward(3, 2); await this.wait(id === 'dance' ? 100 : 1200);
  }
  // which side of `p` is free for `me` to stand on: away from the third one and from the walls
  side(p, me) { const o = Object.values(this.pets).find(q => q !== p && q !== me && Math.abs((q.goal || q).x - p.x) < 95 && Math.abs((q.goal || q).y - p.y) < 45); if (p.x > 300) return -56; if (p.x < 100) return 56; return o ? ((o.goal || o).x > p.x ? -56 : 56) : p.x > 200 ? -56 : 56; }
  toss(x0, x1, y) { return new Promise(r => { this.ball.toss = { x0, x1, y, t: 0, done: r }; }); }
  toggleTv() { if (this.tvOn) { this.ch++; if (this.ch % TV_CHANNELS.length === 0) { this.setTv(false); return; } } this.setTv(true); this.c.sound.play('tab'); this.c.toast(this.c.t('ch_' + TV_CHANNELS[this.ch % TV_CHANNELS.length])); }
  cheer() { for (const k of ['me', 'pt']) { const q = this.pets[k]; if (q && !q.goal && !q.inBed) q.play(pick(['happyTap', 'wave', 'jump'])); } }
  // the partner just did something for the pet on their phone: show it here
  async remote(a) {
    if (!this.open) return; const p = this.pets.pet, q = this.pets.pt; this.render(); if (!p || !q || this.busy) return;
    if (a.k === 'sleep') return this.toBed(p); if (a.k === 'wake') return this.fromBed(); if (p.inBed) return;
    await this.go(q, [p.x + this.side(p, q), p.y + 1], 170); if (this.busy || !this.pets.pt) return; q.play('happyTap');
    if (a.k === 'feed' && FOOD[a.f]) { const h = this.held(foodImg(a.f), p); p.play('chew'); await this.wait(1200); h.el.remove(); p.play(p.cfg.fav?.includes(a.f) ? 'reactLove' : 'reactYum'); } else { p.play('celebrate'); this.emit('sparkle', p.x, p.y - 80, 8); }
  }

  // ---- small helpers ----
  held(src, p) { const e = document.createElementNS(NS, 'image'); e.setAttribute('href', src); this.fx.appendChild(e); const scale = k => { const w = 40 * k, m = p.point('mouth'); e.setAttribute('width', w); e.setAttribute('height', w); e.setAttribute('x', m.x - w / 2 + 16); e.setAttribute('y', m.y - w / 2 + 10); }; scale(1); return { el: e, scale }; }
  scr(x, y) { const q = this.svg.createSVGPoint(); q.x = x; q.y = y; const r = q.matrixTransform(this.svg.getScreenCTM()), b = this.el.getBoundingClientRect(); return { x: r.x - b.left, y: r.y - b.top }; }
  fly(src, from, p) {
    const b = this.el.getBoundingClientRect(), m = p.point('mouth'), to = this.scr(m.x, m.y), i = document.createElement('img'); i.src = src; i.className = 'hfly'; this.el.appendChild(i); p.goal = null; p.play('eatOpen');
    const x0 = from ? from.left - b.left : to.x, y0 = from ? from.top - b.top : to.y + 200;
    return i.animate([{ transform: `translate(${x0}px,${y0}px) scale(1)` }, { transform: `translate(${(x0 + to.x) / 2 - 24}px,${Math.min(y0, to.y) - 60}px) scale(1.25)`, offset: 0.55 }, { transform: `translate(${to.x - 24}px,${to.y - 24}px) scale(.8)` }], { duration: 620, easing: 'ease-in-out' }).finished.catch(() => {}).then(() => { i.remove(); p.stop('eatOpen'); });
  }
  say(text, ms = 2600) { if (text) this.bubble = { text, until: performance.now() + ms }; }
  emit(kind, x, y, n = 4, o = {}) {
    this.ps ||= []; for (let i = 0; i < n && this.ps.length < 70; i++) {
      let e; if (kind === 'bubble' || kind === 'drop') { e = document.createElementNS(NS, 'circle'); e.setAttribute('r', (o.size || 14) * rnd(0.4, 0.8)); e.setAttribute('fill', kind === 'drop' ? '#8fdcff' : '#fff'); e.setAttribute('stroke', '#7cc4ea'); e.setAttribute('stroke-width', 2.5); }
      else { const s = (o.size || 24) * rnd(0.8, 1.15); e = document.createElementNS(NS, 'image'); e.setAttribute('href', FX({ heart: 'heart', star: 'star', sparkle: 'sparkles', note: 'note', duck: 'duck', z: 'zzz' }[kind])); e.setAttribute('width', s); e.setAttribute('height', s); e.setAttribute('x', -s / 2); e.setAttribute('y', -s / 2); }
      this.fx.appendChild(e); this.ps.push({ e, x: x + rnd(-34, 34) * (n > 1), y: y + rnd(-14, 14), vx: rnd(-14, 14) * (n > 1), vy: o.vy ?? rnd(-60, -26), t: 0, life: (o.life || 1.3) * rnd(0.8, 1.2) });
    }
  }
  tap(e) {
    const h = e.target.closest('[data-hot]')?.dataset.hot; if (!h) return; this.c.sound.unlock?.(); this.c.haptic('light');
    const cat = { wc: 'wc', bed: 'sleep', tub: 'bath', table: 'feed', ball: 'play' }[h]; if (cat) { this.c.sound.play('tab'); this.cat = cat; return this.render(); }
    if (h === 'tv') return this.toggleTv(); if (h === 'mirror') return this.c.menu('wear'); if (h === 'toy') { this.emit('heart', 210, 316, 3); return this.c.sound.play('pop'); }
    const p = this.pets[h]; if (!p || p.inBed || (this.busy && h === 'pet')) return;
    if (h === 'pt') { this.c.poke(); return p.play('happyTap'); }
    p.goal = null; p.play(pick(['happyTap', 'laugh', 'wave', 'jump'])); this.c.sound.play(h === 'pet' ? 'happy' : 'pop'); this.emit('heart', p.x, p.y - 98, 3);
    if (h === 'pet' && Date.now() - (this.lastPat || 0) > 1500) { this.lastPat = Date.now(); this.c.need('happy', 2); }
  }

  // ---- life ----
  think(p, dt) {
    const a = p.ai; if (a.lock || p.goal || p.inBed || p === this.inTub) return; if (p.busy()) return;
    if ((a.wait -= dt) > 0) return; const r = Math.random(), home = Object.values(this.pets).filter(q => q !== p && !q.goal && !q.inBed && !q.ai.lock);
    if (r < 0.5) { const y = rnd(FLOOR.y0 + 20, FLOOR.y1), low = y > 445; p.goal = { x: rnd(low ? 190 : FLOOR.x0 + 20, low ? 262 : FLOOR.x1 - 45), y, speed: rnd(38, 60) }; } // the tub and the table fill the lower corners
    else if (r < 0.66 && home.length) { const q = pick(home); if (q.y > 350) { q.ai.wait = 6; p.goal = { x: q.x + this.side(q, p), y: q.y + 1, speed: 60, done: () => { const g = pick([['hug', 'heart'], ['wave', null], ['laugh', 'star'], ['dance', 'note']]); for (const z of [p, q]) { if (z.goal || z.ai.lock) continue; z.play(g[0], g[0] === 'dance' ? { loop: false, dur: 2 } : {}); } if (g[1]) this.emit(g[1], (p.x + q.x) / 2, p.y - 98, 4); } }; } }
    else p.play(pick([HABIT[p.cfg.id] || 'groom', 'lookAround', 'wave', p.key === 'pet' ? 'jump' : 'think']));
    a.wait = rnd(1.5, 5);
  }
  update(dt) {
    if (!this.open) return; const now = performance.now(), S = this.S, main = this.c.pet();
    if (this.sig !== this.signature() && !this.busy) { this.build(); this.render(); }
    if (main && main.outfit !== this.outfitRef) { this.outfitRef = main.outfit; this.pets.pet.setOutfit(main.outfit, WARDROBE.find(w => w.slot === 'shirt').items); this.pets.pet.play('happyTap'); }
    const pet = this.pets.pet; if (!!S.sleeping !== !!pet.inBed && !this.busy) S.sleeping ? this.toBed(pet) : this.fromBed();
    pet.mood = S.mood; pet.setDirty(S.needs.hygiene < 30 ? 1 : 0);
    for (const p of Object.values(this.pets)) {
      this.think(p, dt); const g = p.goal;
      if (g) { const dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy), st = g.speed * dt; if (d <= st + 0.5) { p.x = g.x; p.y = g.y; p.goal = null; p.stop('stroll'); p.face = 1; g.done && g.done(); } else { p.x += dx / d * st; p.y += dy / d * st; if (Math.abs(dx) > 6) p.face = dx < 0 ? -1 : 1; if (!p.has('stroll')) p.play('stroll'); } }
      else if (p.has('stroll')) p.stop('stroll');
      p.update(dt);
    }
    const free = Object.values(this.pets).filter(p => !p.goal && !p.inBed && p !== this.inTub && p.root.style.opacity !== '0');
    for (const p of free) for (const q of free) { const dx = q.x - p.x; if (p === q || Math.abs(dx) > 52 || Math.abs(q.y - p.y) > 40 || dx < 0) continue; const k = 34 * dt; if (p.x > FLOOR.x0 + 20) p.x -= k; if (q.x < FLOOR.x1 - 10) q.x += k; } // give each other room
    const b = this.ball; if (b.toss) { const o = b.toss; o.t += dt / 0.55; const k = Math.min(1, o.t); b.x = o.x0 + (o.x1 - o.x0) * k; b.y = o.y; b.z = Math.sin(k * Math.PI) * 60; if (k >= 1) { b.toss = null; b.z = 0; o.done(); } }
    b.el.setAttribute('transform', `translate(${b.x.toFixed(1)} ${(b.y - b.z).toFixed(1)}) rotate(${(b.x * 4 % 360).toFixed(0)} 0 -13)`); this.ballPart.y = b.y;
    // nearer things are drawn later
    for (const q of this.parts) if (q.p) q.y = q.p.y; const ord = [...this.parts].sort((x, y) => x.y - y.y), sig = ord.map(q => this.parts.indexOf(q)).join(); if (sig !== this.ord || this.layer.lastChild !== ord.at(-1).el) { this.ord = sig; ord.forEach(q => this.layer.appendChild(q.el)); }
    this.ps = (this.ps || []).filter(q => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; const k = q.t / q.life; if (k >= 1) { q.e.remove(); return false; } q.e.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(${Math.min(1, k * 7).toFixed(2)})`); q.e.setAttribute('opacity', Math.min(1, (1 - k) * 2).toFixed(2)); return true; });
    if (pet.inBed && Math.random() < dt * 0.7) this.emit('z', pet.x + 40, pet.y - 100, 1, { life: 2, size: 22, vy: -22 });
    if (this.tvOn) this.tv.update(dt);
    if (!this.nextSay || now > this.nextSay) { this.nextSay = now + rnd(9000, 15000); if (!S.sleeping && !this.busy) { const N = S.needs; this.say(S.bladder > 60 ? this.t('b_wc') : this.c.line(N.hunger < 35 ? 'hungry' : N.hygiene < 35 ? 'dirty' : N.energy < 25 ? 'sleepy' : N.happy < 35 ? 'bored' : 'hello'), 4200); } }
    this.fit(); this.drawTags(now);
    if (now - (this.lastPanel || 0) > 5000 && !this.busy) { this.lastPanel = now; const k = CATS.map(c => Math.round(this.val(c[0]))).join() + S.coins; if (k !== this.panelSig) { this.panelSig = k; this.render(); } }
  }
  drawTags(now) {
    const hub = this.c.hub(), out = [];
    for (const [k, p] of Object.entries(this.pets)) {
      const top = p.point('top'), q = this.scr(top.x, (p.inBed ? p.y - 98 : top.y) - (p.cfg.id === 'bunny' ? 38 : 18));
      const st = k === 'pet' ? null : (k === 'me' ? hub.me : hub.pt).st, name = k === 'pet' ? this.S.petName : k === 'me' ? this.t('me') : this.c.partnerName(), s = st && hub.status(st.s);
      const on = k === 'pt' && this.c.online();
      if (k === 'pet' && this.bubble && now < this.bubble.until) out.push(`<div class="hbub" style="left:${Math.max(84, Math.min(this.el.clientWidth - 84, q.x))}px;top:${q.y}px">${esc(this.bubble.text)}</div>`);
      else out.push(`<div class="htag ${k}" style="left:${q.x.toFixed(0)}px;top:${q.y.toFixed(0)}px">${on ? '<i></i>' : ''}${esc(name)}${s ? `<img src="${FX(s.img)}" alt="">` : ''}</div>`);
    }
    const h = out.join(''); if (h !== this.tagSig) { this.tagSig = h; this.tags.innerHTML = h; }
  }
}
