// BIRGA — the shared home: four full-screen rooms and a garden.
// home: walk around, play · kitchen: feeding at the table · bath: rub with soap · bed: tuck in · garden: three pots
import { personSvg } from './face.js?v=30';
import { Pet, ACTION_NAMES, TICKLE, mix } from './pet.js?v=30';
import { FOOD, foodImg, ANIMALS, WARDROBE, FURNITURE } from './data.js?v=30';
import { wallPattern, floorPattern, piece, TvRender, TV_CHANNELS } from './scene.js?v=30';
import { sticker, diningBack, diningFront, bathBack, tubBack, tubFront, bubble, soapSvg, livingWall, rugArt, bedroomWall, wardrobeArt, bedArt } from './art.js?v=30';
import { kitchenRoom, tableFront, bathRoom, tubSmall, rackArt, puff, plant } from './interior.js?v=30';
import { BEDS, BED_PRICE, bedArt as gardenBed, gardenScene } from './garden.js?v=30';
import { flame } from './us.js?v=30';
import { Talk } from './talk.js?v=30';

const NS = 'http://www.w3.org/2000/svg', FX = n => `assets/fx/${n}.webp`, INK = '#5b3420';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const HA = { ru: { 'hi-hi': 'хи-хи', 'ha-ha': 'ха-ха', 'chi-chi': 'чи-чи', 'he-he': 'хе-хе', 'hu-hu': 'ху-ху', 'ho-ho': 'хо-хо', 'hm-hm': 'хм-хм' }, en: { 'hi-hi': 'hee-hee', 'chi-chi': 'chee-chee', 'he-he': 'heh-heh', 'hu-hu': 'hoo-hoo' } };
const CRIES = new Set(['meow', 'happy', 'sad', 'love', 'annoyed', 'laugh', 'question', 'cry', 'yum', 'yawn', 'sour', 'spicy', 'ahh', 'yay', 'brr', 'burp', 'tickle']); // what the pet says itself; the rest of the sounds belong to things
const HABIT = { cat: 'groom', bunny: 'hop', panda: 'stretch', puppy: 'sniff', bear: 'stretch', fox: 'lookAround', koala: 'yawn', chick: 'chirp' };
// the kitchen and the bathroom are rooms to walk in (dine, wash); the table and the tub open as close-ups (kitchen, bath)
const FULL = { kitchen: 'dine', bath: 'wash' }, CLOSE = { dine: 'kitchen', wash: 'bath' };
// where a lifted pet can be put down: [x0, x1, y0, y1, what happens]
const DROP = { wash: [[30, 162, 300, 540, 'wc'], [180, 440, 520, 730, 'tub']], bath: [[268, 390, 150, 300, 'wc']], dine: [[158, 392, 500, 690, 'table']], bed: [[40, 262, 380, 600, 'bed']], home: [[86, 266, 330, 510, 'sofa']] };
const AREA = { home: [70, 300, 560, 640], bed: [262, 330, 610, 660], garden: [40, 340, 474, 488], dine: [46, 116, 580, 660], wash: [52, 150, 580, 660] };
const ROOM_OF = { feed: 'kitchen', bath: 'bath', wc: 'bath', sleep: 'bed', play: 'home' };
// vb: least height shown and the y kept in the middle; p: where the pet is and its size
const VIEW = { dine: [640, 420], wash: [640, 420], home: [640, 420], bed: [640, 420], garden: [640, 470], kitchen: [400, 236], bath: [640, 392] };
const PET = { dine: [84, 640, 0.29], wash: [104, 640, 0.29], home: [180, 612, 0.29], kitchen: [200, 318, 0.5], bath: [200, 462, 0.5], bed: [285, 648, 0.29], garden: [140, 482, 0.24] };
const BED_AT = [150, 524, 0.36], SCRUB = 26;

const PEN = '<svg viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="#ffd36b" stroke="#5b3420" stroke-width="2.6" stroke-linejoin="round"/></svg>';
const WCI = '<svg viewBox="0 0 48 48"><g stroke="#5b3420" stroke-width="3" stroke-linejoin="round"><path d="M14 6 h20 l-1 18 h-18z" fill="#d6f3ec"/><path d="M10 24 h28 q0 12 -8 15 l1 6 h-14 l1 -6 q-8 -3 -8 -15z" fill="#fff"/><ellipse cx="24" cy="24" rx="14" ry="4.5" fill="#7fd6f5"/></g></svg>';
const HANDI = '<svg viewBox="0 0 48 48"><path d="M17 27 V9 q0 -5 4.5 -5 t4.5 5 v13 l9 2 q7 2 6 9 l-2 9 q-1 4 -5 4 H20 q-3 0 -5 -3 L6 32 q-2 -4 1 -5.5 q3 -1.5 5 1 l5 5z" fill="#ffd9b5" stroke="#5b3420" stroke-width="3" stroke-linejoin="round"/></svg>';

const TXT = {
  uz: { relief: 'Rahmat, {me}! Yengil tortdim 💗', lift_wc: 'Qorni og‘riyapti! Ushlab, hojatxonaga o‘tqazing', lift_tub: 'Kir bo‘libdi! Ushlab, vannaga soling', lift_table: 'Ushlab, stolga olib boring', lift_bed: 'Ushlab, karavotga yotqizing', nap: 'Mening qornim… hojatga!', our: 'Bizning uy', home: 'Mehmonxona', kitchen: 'Oshxona', bath: 'Hammom', bed: 'Yotoqxona', garden: 'Bog‘', shop: 'Do‘kon', wear: 'Kiyim', furn: 'Mebel', games: 'O‘yinlar', photo: 'Surat', chat: 'Chat', gift: 'Sovg‘a', exit: 'Biz', full: 'To‘yganman!', clean: 'Men toza!', nowc: 'Hozir kerak emas', b_wc: 'Hojatxonaga boray!', rub: 'Sovunni ushlab, jonivorga surting', sleep: 'Uxlatish', wake: 'Uyg‘otish', feedIt: 'Ovqat berish', bedIt: 'Uxlatish', later: 'Keyinroq', gone: '{n} uxlayapti', goSee: 'Yoniga borish', rooms: 'Xonalar', talk: 'Suhbat', waterAll: 'Sug‘orish', got: 'Olish', reward: '{n} uchun yangi sovg‘alar!', today: 'Bugun', me: 'Siz', invite: 'Taklif', ball: 'Koptok', hug: 'Erkalash', dance: 'Raqs', tickle: 'Qitiqlash', cm: 'sm', g: 'g' },
  ru: { relief: 'Спасибо, {me}! Стало легче 💗', lift_wc: 'Болит животик! Поднимите и посадите на унитаз', lift_tub: 'Испачкался! Поднимите и опустите в ванну', lift_table: 'Поднимите и поднесите к столу', lift_bed: 'Поднимите и уложите в кровать', nap: 'Ой, животик… в туалет!', our: 'Наш дом', home: 'Гостиная', kitchen: 'Кухня', bath: 'Ванная', bed: 'Спальня', garden: 'Сад', shop: 'Магазин', wear: 'Одежда', furn: 'Мебель', games: 'Игры', photo: 'Фото', chat: 'Чат', gift: 'Подарок', exit: 'Мы', full: 'Я наелся!', clean: 'Я чистый!', nowc: 'Пока не нужно', b_wc: 'Мне надо в туалет!', rub: 'Возьмите мыло и потрите питомца', sleep: 'Уложить', wake: 'Разбудить', feedIt: 'Покормить', bedIt: 'Уложить спать', later: 'Позже', gone: '{n} спит', goSee: 'Подойти', rooms: 'Комнаты', talk: 'Болтать', waterAll: 'Полить всё', got: 'Забрать', reward: 'Новые подарки для {n}!', today: 'Сегодня', me: 'Вы', invite: 'Позвать', ball: 'Мяч', hug: 'Обнять', dance: 'Танец', tickle: 'Щекотать', cm: 'см', g: 'г' },
  en: { relief: 'Thank you, {me}! Much better 💗', lift_wc: 'Tummy ache! Lift your pet onto the toilet', lift_tub: 'All dirty! Lift your pet into the tub', lift_table: 'Lift your pet to the table', lift_bed: 'Lift your pet into bed', nap: 'My tummy… potty time!', our: 'Our home', home: 'Living room', kitchen: 'Kitchen', bath: 'Bathroom', bed: 'Bedroom', garden: 'Garden', shop: 'Shop', wear: 'Outfit', furn: 'Furniture', games: 'Games', photo: 'Photo', chat: 'Chat', gift: 'Gift', exit: 'Us', full: 'I’m full!', clean: 'I’m clean!', nowc: 'Not right now', b_wc: 'I need to potty!', rub: 'Hold the soap and rub your pet', sleep: 'Tuck in', wake: 'Wake up', feedIt: 'Feed the pet', bedIt: 'Tuck in', later: 'Later', gone: '{n} is asleep', goSee: 'Go there', rooms: 'Rooms', talk: 'Talk', waterAll: 'Water all', got: 'Collect', reward: 'New gifts for {n}!', today: 'Today', me: 'You', invite: 'Invite', ball: 'Ball', hug: 'Cuddle', dance: 'Dance', tickle: 'Tickle', cm: 'cm', g: 'g' },
};
const NAV = [['home', 'living'], ['dine', 'dining'], ['wash', 'bath'], ['bed', 'bed']];
const RAIL = ['shop', 'wear', 'furn', 'games', 'photo', 'chat'];
const PLAY = [['talk', 'chat'], ['ball', 'ball'], ['hug', 'heart'], ['tickle', 'e1f602'], ['dance', 'notes']];

const pot = (F, x, y, w) => { const i = FURNITURE.kitchen.find(s => s.slot === 'plant').items.find(o => o.id === F.plant); return i && i.id !== 'leaf' ? piece(i, x, y, w) : plant(x + w / 2, y + w * 0.98, 0.98); };
const closet = c => !c || c === '#8fc9c0' ? wardrobeArt : wardrobeArt.replaceAll('#8fc9c0', c).replaceAll('#b7e2da', mix(c, '#ffffff', 0.4)).replaceAll('#6aa89f', mix(c, '#3b2030', 0.2));

export class House {
  constructor(ctx) {
    this.c = ctx; this.open = false; this.room = 'home'; this.busy = false; this.tvOn = false; this.ch = 0; this.pan = 0; this.ps = []; this.rail = true;
    const el = document.createElement('div'); el.className = 'house'; el.id = 'house'; ctx.app.appendChild(el); this.el = el;
    el.innerHTML = `<div class="hroom"><svg class="hsvg"></svg><div class="htags"></div></div><div class="hui"></div>`;
    this.svg = el.querySelector('.hsvg'); this.tags = el.querySelector('.htags'); this.tags.addEventListener('pointerdown', e => { if (!e.target.closest('.hname')) return; e.stopPropagation(); const x = e.clientX, y = e.clientY; addEventListener('pointerup', u => { if (Math.hypot(u.clientX - x, u.clientY - y) < 16) setTimeout(() => { this.c.sound.play('click'); this.c.names('pet'); }, 60); }, { once: true }); }); this.ui = el.querySelector('.hui');
    // drag sideways to look around the room; a short press is a tap
    let p0 = null;
    this.svg.addEventListener('pointerdown', e => { p0 = { x: e.clientX, y: e.clientY, pan: this.pan, moved: false, pet: !!e.target.closest('[data-hot=pet]') && this.canLift() }; });
    this.svg.addEventListener('pointermove', e => { if (p0?.pet) { if (this.held) return this.carry(e); if (Math.hypot(e.clientX - p0.x, e.clientY - p0.y) > 9 && this.canLift()) { p0.moved = true; try { this.svg.setPointerCapture(e.pointerId); } catch { /* fine without */ } this.lift(e); } return; } if (!p0 || !this.wide()) return; const d = e.clientX - p0.x; if (Math.abs(d) > 8) p0.moved = true; if (p0.moved) { const m = this.room === 'garden' ? 150 : 92; this.pan = clamp(p0.pan - d * this.unit, -m, m); this.fit(true); } });
    for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, () => { if (this.held) this.drop(); if (p0) { this.dragged = p0.moved; p0 = null; } });
    this.svg.addEventListener('click', e => { if (this.dragged) { this.dragged = false; return; } this.tap(e); });
    // never swap a button out from under a finger: a refresh waits until the press ends
    el.addEventListener('pointerdown', () => { this.down = true; }, true);
    for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, () => { if (!this.down) return; setTimeout(() => { this.down = false; if (this.late) { this.late = false; this.render(); } }, 60); }, true);
  }
  get S() { return this.c.S; }
  t(k) { k = CLOSE[k] || k; return (TXT[this.S.lang] || TXT.uz)[k] ?? TXT.uz[k] ?? k; }
  wide() { return !FULL[this.room]; }
  hour() { return this.c.hour(); }
  show(cat) { this.open = true; this.el.classList.add('on'); this.go(cat ? ROOM_OF[cat] || cat : this.S.sleeping ? 'bed' : 'home', true); }
  hide() { this.talk?.hide(); this.open = false; this.token = null; this.busy = false; this.held = null; this.el.classList.remove('on'); this.setTv(false); this.pet?.destroy(); this.pet = null; }
  go(room, force) {
    if (room === this.room && !force) return; this.talk?.hide(); this.token = {}; this.busy = false; this.held = null; this.room = room; this.pan = 0; this.bubble = null; this.prompt = null; this.foam = []; this.nextSay = performance.now() + 700; this.want = null;
    this.el.dataset.room = room; this.build(); this.render();
    if (room === 'bath' && !this.S.sleeping && this.S.needs.hygiene < 70) this.hand = true;
  }

  // ---- drawing the rooms ----
  decor(r, on) { // the furniture shop shows the whole room in the upper half
    this.el.classList.toggle('shop', on); const to = FULL[r] || r; if (this.room !== to) this.go(to); else this.render(); this.pan = 0; this.fw = 0; this.fit(true); }
  setFurn(f) { this.furn = f; if (this.open) this.build(); }
  build() {
    const all = this.furn || this.S.furn, F = all[CLOSE[this.room] || this.room], G = all.home, r = this.room, h = this.hour(), night = h < 6 || h >= 19, sky = night ? '#33407f' : h >= 17 ? '#ffbf8a' : '#aee3ff';
    const it = (room, s) => FURNITURE[room].find(x => x.slot === s)?.items?.find(i => i.id === all[room][s]);
    const old = this.pet && this.builtRoom === r ? [this.pet.x, this.pet.y] : null; this.builtRoom = r;
    const wall = F.wall ? wallPattern('hwp', ...F.wall.split('|')) : '', base = `<defs>${wall}${F.floor ? floorPattern('hfl', F.floor) : ''}</defs><rect x="-300" y="-500" width="1000" height="905" fill="url(#hwp)"/><rect x="-300" y="402" width="1000" height="900" fill="url(#hfl)"/><rect x="-300" y="392" width="1000" height="13" fill="#fff8ec"/>`;
    const soft = `<style>.soft [stroke="#4a2c22"]{stroke:#9a6440;stroke-width:2.4px}</style>`; let back = '', front = '';
    if (r === 'home') {
      back = base + livingWall(sky, night) + `<g class="soft">${it('home', 'decor') ? piece(it('home', 'decor'), 268, 236, 54) : ''}</g><g class="sign"></g>` + this.cosy(night) + rugArt(180, 606, 132, 66, G.rug || '#ff9ab8') +
        `<g class="soft">${it('home', 'sofa') ? piece(it('home', 'sofa'), 88, 314, 176) : ''}<g data-hot="tv" style="cursor:pointer"><path d="M286 426 h92 v48 q0 6 -6 6 h-80 q-6 0 -6 -6z" fill="#e2a870"/><path d="M294 434 h36 v36 h-36z M334 434 h36 v36 h-36z" fill="#f0c08c"/><circle cx="325" cy="452" r="3" fill="#a86f42"/><circle cx="339" cy="452" r="3" fill="#a86f42"/>${piece(it('home', 'tv')?.draw ? it('home', 'tv') : { draw: 'tv', c: '#ffb35c' }, 288, 340, 88)}<svg x="300.5" y="367.5" width="48" height="39" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice"><g class="htv"></g></svg></g>${it('home', 'toy') ? `<g data-hot="toy" style="cursor:pointer">${piece(it('home', 'toy'), 2, 440, 66)}</g>` : ''}</g>`;
      front = rackArt + `<g class="soft">${it('home', 'plant') ? piece(it('home', 'plant'), -104, 560, 104) : ''}</g>`;
    } else if (r === 'bed') {
      const c = F.bed || '#ff9f5a', b = bedArt(c), lampFx = it('bed', 'lamp')?.fx;
      back = base + bedroomWall(sky, night, !this.S.sleeping) + (lampFx ? `<image href="assets/furn/${lampFx}.webp" x="18" y="350" width="56" height="56" pointer-events="none"/>` : '') + closet(F.closet) + rugArt(285, 640, 96, 44, F.rug || '#b9a8ff') + `<path d="M22 408 h48 v66 h-48z" fill="#e2a870"/><path d="M28 416 h36 v22 h-36z M28 444 h36 v22 h-36z" fill="#f0c08c"/><g data-hot="bed" style="cursor:pointer">${b[0]}</g>`;
      front = `<g class="bedf" data-hot="bed" style="cursor:pointer">${b[1]}</g>`;
    } else if (r === 'dine') { back = kitchenRoom(F, wall, F.floor ? floorPattern('hfl', F.floor) : '', pot(F, 392, 352, 126)); front = `<g transform="translate(70 0)">${tableFront(F)}</g>`; } else if (r === 'wash') { back = bathRoom(F, wall, F.floor && F.floor !== 'tiles' ? floorPattern('hfl', F.floor) : '', pot(F, -98, 540, 126)); front = tubSmall(F.tub); }
    else if (r === 'kitchen') { back = diningBack(F, wall); front = diningFront(F); }
    else if (r === 'bath') { back = bathBack(F, wall) + tubBack(F.tub); front = tubFront(F.tub); }
    else { back = gardenScene(this.S, sky, night, piece(it('garden', 'tree') || { draw: 'tree', c: '#7fce78' }, -184, 330, 204), F.fence || '#ffffff'); front = `<g class="beds">${this.beds()}</g>`; }
    this.svg.innerHTML = `${soft}<g class="bk">${back}</g><g class="pl"></g><g class="fr">${front}</g><g class="foam"></g><g class="puffs" pointer-events="none"></g><g class="aim" pointer-events="none"></g><g class="hfx"></g><rect class="hnight" x="-300" y="-600" width="1000" height="1900" fill="#1b2050" opacity="0" pointer-events="none"/>`;
    this.layer = this.svg.querySelector('.pl'); this.fx = this.svg.querySelector('.hfx'); this.ps = []; this.puffs = null;
    if (r === 'home') { this.tv = new TvRender(this.svg.querySelector('.htv'), this.c.tvInfo); this.setTv(this.tvOn); this.sign(); }
    this.hidePet(false); this.pet?.destroy(); const S = this.S, p = new Pet(ANIMALS.find(a => a.id === S.animal) || ANIMALS[0], this.layer), P = PET[r]; this.pet = p;
    [p.x, p.y] = old || P; p.s = P[2]; p.setOutfit({ hat: 'none', glasses: 'none', shirt: 'none', neck: 'none', back: 'none', ...S.outfit }, WARDROBE.find(w => w.slot === 'shirt').items); p.mood = S.mood; p.root.dataset.hot = 'pet'; p.root.style.cursor = 'pointer'; p.wait = 1.5;
    p.on('fx', k => { if (['hearts', 'yum'].includes(k)) this.emit('heart', p.x, this.headY(), 5); if (k === 'confetti' || k === 'stars') this.emit('star', p.x, this.headY(), 6); }); this.c.sound.pet(p.cfg.id); p.on('sound', n => { if (!this.idling && CRIES.has(n)) this.c.sound.play(n); }); // its own voice, but no noise from what it does out of boredom
    this.outfitRef = this.c.pet()?.outfit; this.sig = this.signature(); if (r === 'kitchen') this.cutlery();
    if (S.sleeping) { if (r === 'bed') this.toBed(); else this.hidePet(true); }
    this.night(); this.fw = 0; this.fit();
  }
  beds() { const S = this.S; return BEDS.map((_, i) => i > S.beds ? '' : gardenBed(i, S.plots[i], i < S.beds, BED_PRICE[i])).join(''); }
  gardenDirty() { if (this.open && this.room === 'garden') { const g = this.svg.querySelector('.beds'); if (g) g.innerHTML = this.beds(); } this.render(); }
  cosy(night) { // fairy lights, a floor lamp, books: small things that make the living room lived in
    const L = ['#ffd36b', '#ff9ab8', '#8fd3ff', '#a9e6b0'];
    return `<path d="M-120 96 q80 46 160 0 M260 96 q80 46 160 0 t160 0" fill="none" stroke="#a5714a" stroke-width="2.5"/>${[-96, -64, -32, 0, 24, 276, 304, 336, 368, 396, 440, 470].map((x, i) => { const u = x < 100 ? (x + 120) / 160 : ((x - 260) % 160) / 160; return `<circle cx="${x}" cy="${(98 + 46 * 2 * u * (1 - u)).toFixed(0)}" r="5.5" fill="${L[i % 4]}"/>${night ? `<circle cx="${x}" cy="${(98 + 46 * 2 * u * (1 - u)).toFixed(0)}" r="13" fill="${L[i % 4]}" opacity=".3"/>` : ''}`; }).join('')}
      <g><path d="M70 482 v-140" stroke="#c98f5e" stroke-width="6" stroke-linecap="round"/><ellipse cx="70" cy="484" rx="20" ry="6" fill="#c98f5e"/><path d="M46 344 l12 -42 h24 l12 42z" fill="#ffe9a8"/><circle cx="70" cy="330" r="${night ? 74 : 44}" fill="#fff0a8" opacity="${night ? 0.3 : 0.16}"/></g>
      ${night ? '' : '<path d="M-60 402 L58 402 L150 640 L-10 640z" fill="#fff" opacity=".13"/>'}`;
  }
  cutlery() { // paws holding a fork and a knife over the table edge
    const c = this.pet.cfg.limbs || this.pet.cfg.fur, g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'cut'); const st = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    g.innerHTML = `<g transform="translate(112 250) rotate(-16)" ${st}><path d="M0 0 v-46 M-9 -66 v12 q0 9 9 9 t9 -9 v-12 M0 -66 v18" fill="none" stroke-width="9"/><path d="M0 0 v-46 M-9 -66 v12 q0 9 9 9 t9 -9 v-12 M0 -66 v18" fill="none" stroke="#e9eef2" stroke-width="4"/><ellipse cy="-6" rx="17" ry="15" fill="${c}"/></g><g transform="translate(288 250) rotate(16)" ${st}><path d="M-5 -20 v-46 q14 4 14 26 v20z" fill="#e9eef2"/><ellipse cy="-6" rx="17" ry="15" fill="${c}"/></g>`;
    this.svg.querySelector('.fr').appendChild(g);
  }
  face(svg, animal, outfit) { const p = new Pet(ANIMALS.find(a => a.id === animal) || ANIMALS[0], svg); p.x = p.y = 0; p.s = 1; p.setOutfit({ hat: 'none', glasses: 'none', shirt: 'none', neck: 'none', back: 'none', ...outfit }, WARDROBE.find(w => w.slot === 'shirt').items); p.update(0); }
  sign() { // the board on the wall: both players, the pet and its level
    const g = this.svg.querySelector('.sign'); if (!g) return; const hub = this.c.hub(), P = hub.paired(), L = this.c.level(), w = 164, x = 180 - w / 2, y = 132;
    const f = (cx, k) => `<circle cx="${cx}" cy="${y}" r="21" fill="#fff"/><circle cx="${cx}" cy="${y}" r="18" fill="${k === 'me' ? '#ffd9e4' : '#d5e8ff'}"/>` + (k === 'pt' && !P ? `<path d="M${cx - 8} ${y} h16 M${cx} ${y - 8} v16" stroke="#5a8fd0" stroke-width="5" stroke-linecap="round"/>` : personSvg(this.c.who()[k], k, cx, y, 18)) + (k === 'pt' && this.c.online() ? `<circle cx="${cx + 15}" cy="${y + 14}" r="5.5" fill="#3fc95f" stroke="#fff" stroke-width="2.5"/>` : '');
    g.innerHTML = `<g data-hot="sign" style="cursor:pointer"><path d="M${x + 24} ${y} L180 ${y - 74} L${x + w - 24} ${y}" fill="none" stroke="#a5714a" stroke-width="3"/><circle cx="180" cy="${y - 74}" r="5" fill="#a5714a"/><rect x="${x}" y="${y}" width="${w}" height="112" rx="16" fill="#c9845a"/><rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="100" rx="11" fill="#fff3d9"/><text x="180" y="${y + 41}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="16" fill="${INK}">${esc((this.c.rooms()?.title() || this.t('our')).slice(0, 16))}</text><svg data-f="pet" x="${x + 14}" y="${y + 47}" width="50" height="50" viewBox="-190 -500 380 380"></svg><text x="${x + 72}" y="${y + 66}" font-family="Nunito,sans-serif" font-weight="900" font-size="14" fill="${INK}">${esc((this.S.petName || '').slice(0, 9))}</text><text x="${x + 72}" y="${y + 87}" font-family="Nunito,sans-serif" font-weight="900" font-size="12" fill="#c25a2a">Lv${L.n}</text><rect x="${x + 98}" y="${y + 77}" width="52" height="11" rx="5.5" fill="#efd6b5"/><rect x="${x + 98}" y="${y + 77}" width="${Math.max(6, 52 * L.k)}" height="11" rx="5.5" fill="#ff9f43"/>${f(157, 'me')}${f(203, 'pt')}</g>`;
    this.face(g.querySelector('[data-f=pet]'), this.S.animal);
    this.signSig = this.sigOfSign();
  }
  sigOfSign() { const L = this.c.level(); return [L.n, Math.round(L.k * 26), this.c.online(), this.S.petName, this.S.lang, this.c.rooms()?.title(), JSON.stringify(this.c.who())].join(); }
  signature() { const h = this.c.hub(); return [this.S.animal, h.paired()].join(); }
  setTv(on) { this.tvOn = on; if (this.room !== 'home' || !this.tv) return; if (on) this.tv.set(TV_CHANNELS[this.ch % TV_CHANNELS.length]); else { this.tv.set(null); this.tv.g.innerHTML = '<rect width="160" height="120" fill="#26343f"/><path d="M0 0 h60 l-40 120 h-20z" fill="#fff" opacity=".12"/>'; } }
  night() { const h = this.hour(); this.svg.querySelector('.hnight')?.setAttribute('opacity', this.S.sleeping && this.room !== 'garden' ? (this.room === 'bed' ? 0.3 : 0.12) : ['kitchen', 'bath'].includes(this.room) ? 0 : h < 6 || h >= 21 ? 0.1 : 0); }
  fit(force) {
    // while outfits are tried on, the camera moves so that the pet stands above the panel
    const w = this.svg.clientWidth, h = this.svg.clientHeight, wear = false; if (!w || (!force && this.fw === w && this.fh === h && this.fwear === wear)) return; this.fw = w; this.fh = h; this.fwear = wear;
    const shop = this.el.classList.contains('shop'); let [min, mid] = shop ? [600, 430] : this.talk?.open ? [400, 505] : VIEW[this.room], vw = 400, vh = 400 * h / w, pan = this.pan; if (vh < min) { vw *= min / vh; vh = min; if (min === 640 && !shop && this.room !== 'bath') mid += 34; } if (CLOSE[this.room] && !shop) mid = Math.max(420, 846 - vh / 2); this.unit = vw / w;
    if (wear && this.pet) { vw *= 0.8; vh *= 0.8; mid = this.pet.y + vh * 0.08; pan = this.pet.x - 200; }
    this.svg.setAttribute('viewBox', `${200 - vw / 2 + pan} ${mid - vh / 2} ${vw} ${vh}`);
  }

  // ---- buttons ----
  val(r) { const N = this.S.needs; return { home: N.happy, kitchen: N.hunger, bath: Math.min(N.hygiene, 100 - (this.S.bladder || 0)), bed: N.energy }[CLOSE[r] || r]; }
  careToday() {
    const d = new Date().toDateString(), c = this.c.chat(), o = { me: 0, pt: 0 };
    if (!this.c.hub().paired()) { o.me = this.S.care?.d === d ? this.S.care.n : 0; return o; }
    for (const m of c?.msgs || []) if (m.kind === 'act' && new Date(m.created_at).toDateString() === d) o[m.sender === c.net.uid ? 'me' : 'pt']++;
    return o;
  }
  shelf() { // cooked dishes on top, everything else in rows of five; favourites carry a heart
    const S = this.S, fav = this.pet?.cfg.fav || [], own = id => S.fridge[id] || 0, nm = id => FOOD[id].name[S.lang] || FOOD[id].name.uz;
    const all = Object.keys(FOOD), dish = all.filter(id => FOOD[id].cat === FOOD.osh?.cat).sort((a, b) => own(b) - own(a)).slice(0, 3);
    const rest = all.filter(id => !dish.includes(id) && (own(id) || fav.includes(id))).sort((a, b) => (own(b) > 0) - (own(a) > 0) || fav.includes(b) - fav.includes(a));
    for (const id of all) { if (rest.length >= 10) break; if (!dish.includes(id) && !rest.includes(id)) rest.push(id); }
    const b = id => `<button class="fd ${own(id) ? '' : 'no'}" data-f="${id}" aria-label="${esc(nm(id))}"><img src="${foodImg(id)}" alt="">${fav.includes(id) ? '<svg class="hrt" viewBox="0 0 24 22"><path d="M12 21 C-4 10 3 -3 12 5 C21 -3 28 10 12 21z" fill="#ff6f91"/></svg>' : ''}<i>x${own(id)}</i></button>`;
    const rows = []; for (let i = 0; i < rest.length; i += 5) { const r = rest.slice(i, i + 5); while (r.length < 5) r.push(null); rows.push(`<div class="frow">${r.map(id => id ? b(id) : '<span class="fd empty"></span>').join('')}</div>`); }
    return `<div class="ftop"><button class="buy" data-x="shop">${sticker('shop')}<b>${this.t('shop')}</b></button><div class="frow fdish">${dish.map(b).join('')}</div></div>${rows.join('')}`;
  }
  render() {
    if (!this.open) return; if (this.down) { this.late = true; return; }
    const S = this.S, t = k => this.t(k), r = this.room, close = r === 'kitchen' || r === 'bath', un = this.c.hub().c.unread(), P = this.c.hub().paired(), care = this.careToday();
    const sc = this.ui.querySelector('.fshelf')?.scrollTop || 0, away = S.sleeping && r !== 'bed';
    const us = this.c.us?.(), U = us ? { n: us.streak().n, todo: us.todo() } : { n: 0 };
    const chip = `<div class="hl"><button class="hcoin" data-x="coins"><span class="coin"></span><b>${S.coins}</b></button><button class="hcoin hgem" data-x="gems"><img class="gem" src="${FX('gem')}" alt=""><b>${this.c.gems()}</b></button>${close || !this.c.kgift?.() ? '' : `<button class="hplus" data-x="kgift">🎁 +${this.c.kgift()}</button>`}${close ? '' : `<button class="hus" data-x="us" aria-label="streak">${flame(1, U.n > 0)}<b>${U.n}</b>${U.todo ? '<i></i>' : ''}</button><button class="hgift" data-x="rooms" aria-label="${t('rooms')}">${sticker('rooms')}${this.c.rooms()?.total() ? `<span class="badge">${this.c.rooms().total()}</span>` : ''}</button><button class="hgift ${this.c.giftReady() ? 'hot' : ''}" data-x="gift" aria-label="${t('gift')}">${sticker('gift')}</button>`}</div>`;
    const alert = k => { if (S.sleeping) return k === 'bed' ? `<em class="al"><img src="${FX('zzz')}" alt=""></em>` : ''; return k !== r && this.val(k) < 45 ? `<em class="al"><svg data-face viewBox="-190 -500 380 380"></svg><u>!</u></em>` : ''; };
    let html = chip;
    if (close) html += `<button class="hx" data-x="close" aria-label="${t('home')}">${this.c.icon('x')}</button>`;
    else html += `<button class="hexit" data-x="exit" aria-label="${t('exit')}">${sticker('exit')}</button><div class="hrail ${this.rail ? '' : 'shut'}">${this.rail ? RAIL.map(k => `<button data-x="${k}" aria-label="${t(k)}">${sticker(k)}<b>${t(k)}</b>${k === 'chat' && un ? `<span class="badge">${un}</span>` : k === 'games' && this.c.turns?.() ? `<span class="badge">${this.c.turns()}</span>` : ''}</button>`).join('') : ''}<button class="arr" data-x="rail" aria-label="menu">${!this.rail && this.c.turns?.() ? '<span class="badge">!</span>' : ''}<svg viewBox="0 0 24 24"><path d="M6 ${this.rail ? 15 : 9} l6 ${this.rail ? -6 : 6} 6 ${this.rail ? 6 : -6}" stroke="#a88d74" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      <div class="hnav"><div class="bar">${NAV.map(([k, ic]) => `<button data-r="${k}" class="${k === r ? 'on' : ''}" aria-label="${t(k)}">${sticker(ic)}<b>${t(k)}</b>${alert(k)}</button>`).join('')}</div><button data-r="garden" class="gd ${r === 'garden' ? 'on' : ''}" aria-label="${t('garden')}">${sticker('garden')}<b>${t('garden')}</b>${S.plots.some(p => p.kind && (p.needsWater || p.stage >= 6)) && r !== 'garden' ? '<em class="dot"></em>' : ''}</button></div>`;
    if (away && r !== 'garden') html += `<div class="hask"><p>${esc(t('gone').replace('{n}', S.petName || ''))}</p><button data-r="bed">${t('goSee')}</button></div>`;
    else if (r === 'home') html += `<div class="hplay">${PLAY.map(([k, im]) => `<button data-p="${k}" aria-label="${t(k)}"><img src="${FX(im)}" alt=""><b>${t(k)}</b></button>`).join('')}</div>`;
    if (!close && !P && r !== 'garden' && !away) html += this.c.first?.()?.pill() || '';
    if (r === 'home' && P) html += `<div class="hcare">${t('today')}: ${t('me')} <b>${care.me}</b> · ${esc(this.c.partnerName())} <b>${care.pt}</b></div>`;
    if (r === 'bed') html += `<div class="hask one"><button data-b="${S.sleeping ? 'wake' : 'sleep'}">${t(S.sleeping ? 'wake' : 'sleep')}</button></div>`;
    const need = !S.sleeping && { wash: (S.bladder || 0) > 40 ? 'lift_wc' : S.needs.hygiene < 70 ? 'lift_tub' : '', dine: S.needs.hunger < 85 ? 'lift_table' : '' }[r]; if (need) html += `<div class="hlift">${HANDI}<b>${t(need)}</b></div>`;
    if (r === 'garden' && S.plots.some((p, i) => i < S.beds && p.kind && p.needsWater)) html += `<div class="hplay"><button data-w="1"><img src="${FX('shower')}" alt=""><b>${t('waterAll')}</b></button></div>`;
    if (r === 'kitchen') html += `<div class="fshelf">${this.shelf()}</div>`;
    if (r === 'bath' && !away) html += this.prompt ? `<div class="hask"><button data-r="${this.prompt}">${t(this.prompt === 'bed' ? 'bedIt' : 'feedIt')}</button><button class="lt" data-x="close">${t('later')}</button></div>` : `<div class="btray"><div class="sdish"></div><button class="hsoap ${this.hand ? 'hand' : ''}" aria-label="${t('rub')}">${soapSvg}</button><p>${t('rub')}</p></div>`;
    this.ui.innerHTML = html; const sh = this.ui.querySelector('.fshelf'); if (sh) sh.scrollTop = sc;
    this.ui.querySelectorAll('[data-face]').forEach(s => this.face(s, S.animal));
    const on = (q, f) => this.ui.querySelectorAll(q).forEach(b => b.onclick = () => { this.c.sound.unlock?.(); this.c.sound.play('click'); this.c.haptic('light'); this.down = false; f(b); });
    on('[data-r]', b => this.go(b.dataset.r)); on('[data-j]', b => { const j = b.dataset.j; if (j === 'call') return this.c.first().call(b); if (j === 'game') return this.c.menu('games'); if (S.sleeping) this.c.wake(); this.go(j === 'feed' ? 'kitchen' : 'bath'); }); on('[data-x]', b => this.menu(b.dataset.x)); on('[data-f]', b => this.run(() => this.feed(b.dataset.f, b))); on('[data-p]', b => b.dataset.p === 'talk' ? this.startTalk() : this.run(() => this.fun(b.dataset.p)));
    on('[data-b]', () => this.bedTap()); on('[data-w]', () => { S.plots.forEach((p, i) => { if (i < S.beds && p.kind && p.needsWater) { this.c.water(i); this.splash(i); } }); this.pet?.play('happyTap'); this.gardenDirty(); });
    const soap = this.ui.querySelector('.hsoap'); if (soap) this.soapDrag(soap);
    if (this.signSig !== this.sigOfSign()) this.sign(); this.panelSig = this.uiSig();
  }
  splash(i) { const [x, y] = BEDS[i]; this.emit('drop', x, y - 40, 7, { vy: 34, size: 17, life: 0.9 }); }
  bed(i) { const S = this.S, p = S.plots[i], ripe = p.stage >= 6, dry = p.kind && p.needsWater && !ripe; this.c.plotTap(i); if (dry) this.splash(i); if (ripe) { this.emit('sparkle', BEDS[i][0], BEDS[i][1] - 40, 10); this.pet?.play('celebrate'); } this.gardenDirty(); }
  uiSig() { const S = this.S; return [S.coins, this.c.gems(), this.c.kgift?.(), this.c.rooms()?.total(), !!S.sleeping, this.c.hub().c.unread(), NAV.map(([k]) => this.val(k) < 45), S.plots.map(p => [p.kind, p.stage, p.needsWater]), this.careToday().pt, S.beds, this.c.us?.()?.streak().n, this.c.us?.()?.todo()].join(); }
  menu(x) {
    if (x === 'close') return this.go(FULL[this.room] || 'home'); if (x === 'rail') { this.rail = !this.rail; return this.render(); }
    if (x === 'exit') return this.c.hub().c.goHub(); if (x === 'chat') return this.c.hub().c.goChat();
    if (x === 'furn') return this.c.furniture(CLOSE[this.room] || this.room); this.c.menu(x);
  }

  // ---- care ----
  async run(f) { if ((this.busy && !this.guest) || this.S.sleeping || !this.pet) return; if (this.busy) this.token = {}; /* the partner's meal was being shown: the player's own hand goes first */ this.guest = false; this.busy = true; const tk = this.token; this.pet.goal = null; try { await f(tk); } catch (e) { if (e !== 'left') throw e; } finally { if (this.token === tk) { this.busy = false; if (this.pet) this.pet.wait = 1.5; this.render(); } } }
  // waiting stops for good when the player leaves the room, so a half-finished scene never runs on in another one
  wait(ms) { const tk = this.token; return new Promise((r, j) => setTimeout(() => this.token === tk ? r() : j('left'), ms)); }
  walk(x, y, speed = 120) { const p = this.pet, tk = this.token; return new Promise((r, j) => { p.goal = { x, y, speed, done: r }; setTimeout(() => this.token === tk ? r() : j('left'), 5000); }); }
  cared() { this.c.us?.()?.checkin(); this.caredN(); }
  caredN() { const d = new Date().toDateString(), S = this.S; if (S.care?.d !== d) S.care = { d, n: 0 }; S.care.n++; }
  headY() { return this.pet.y - 330 * this.pet.s; }
  async feed(id, btn) {
    const S = this.S, d = FOOD[id], p = this.pet; if (!d) return; if (!(S.fridge[id] > 0)) return this.c.menu('shop');
    if (S.needs.hunger >= 98) { p.play('reactNo'); this.say(this.t('full')); return this.wait(900); }
    const from = btn?.querySelector('img')?.getBoundingClientRect(), wanted = this.want === id; S.fridge[id]--; const n = btn?.querySelector('i'); if (n) n.textContent = 'x' + S.fridge[id];
    // the reward is booked at once, the show follows
    const drink = d.cat === 'drink' || d.react === 'drink', fav = p.cfg.fav?.includes(id), L0 = this.c.level().n;
    this.c.need('hunger', d.food); S.bladder = Math.min(100, (S.bladder || 0) + (drink ? 18 : 10)); S.fed++; if (fav || wanted) this.c.need('happy', 8); this.cared(); this.c.act('feed', { f: id, img: foodImg(id) }); this.c.save(); this.want = null;
    await this.fly(foodImg(id), from, p);
    const im = document.createElementNS(NS, 'image'); im.setAttribute('href', foodImg(id)); this.fx.appendChild(im); const size = k => { const m = p.point('mouth'), w = 66 * k; for (const [a, v] of [['width', w], ['height', w], ['x', m.x - w / 2], ['y', m.y - w / 2 + 14]]) im.setAttribute(a, v); }; size(1);
    p.play(drink ? 'drink' : 'chew', { dur: 1.7 }); this.c.sound.play(drink ? 'drink' : 'chew');
    try { for (const k of [0.75, 0.5, 0.25]) { await this.wait(430); size(k); } } finally { im.remove(); this.c.reward(4, wanted ? 12 : fav ? 8 : 3); }
    p.play(fav ? 'reactLove' : { sour: 'reactSour', spicy: 'reactSpicy', cold: 'reactCold', drink: 'reactDrink', big: 'reactBig', veg: 'reactVeg' }[d.react] || 'reactYum'); this.emit(fav || wanted ? 'heart' : 'star', p.x, this.headY(), wanted ? 10 : 5);
    this.say(this.c.line(fav || wanted ? 'fav' : ['sour', 'spicy', 'cold'].includes(d.react) ? d.react : 'yum')); if (this.c.level().n === L0) await this.wait(1100);
  }
  // the soap follows the finger; rubbing the pet covers it in bubbles
  soapDrag(el) {
    let st = null; const home = () => { el.style.transform = ''; el.classList.remove('drag'); };
    const move = e => { if (!st) return; el.style.transform = `translate(${e.clientX - st.x}px,${e.clientY - st.y}px) rotate(${Math.sin(e.clientX / 14) * 8}deg)`; const q = this.toScene(e.clientX, e.clientY); if (Math.hypot(q.x - 200, q.y - 305) < 112 && Math.hypot(q.x - (st.lx ?? -99), q.y - (st.ly ?? -99)) > 17) { st.lx = q.x; st.ly = q.y; this.rub(q.x, q.y); } };
    el.onpointerdown = e => { this.c.sound.unlock?.(); if (this.busy || this.S.sleeping) return; if (this.S.needs.hygiene >= 98 && !this.foam.length) { this.say(this.t('clean')); return; } this.hand = false; el.classList.remove('hand'); el.classList.add('drag'); st = { x: e.clientX, y: e.clientY, t: Date.now() }; try { el.setPointerCapture(e.pointerId); } catch { /* fine without */ } this.c.sound.play('water'); };
    el.onpointermove = move; el.onpointercancel = () => { st = null; home(); };
    el.onpointerup = e => { if (!st) return; const tapped = Date.now() - st.t < 350 && Math.hypot(e.clientX - st.x, e.clientY - st.y) < 8; st = null; if (!tapped) return home(); this.autoRub(el); };
  }
  async autoRub(el) { // a plain tap: the soap does the round by itself
    const b = el.getBoundingClientRect(), tk = this.token; if (this.auto) return; this.auto = true;
    try { for (let i = 0; i < SCRUB + 4 && this.token === tk && !this.busy; i++) { const a = i * 0.9, x = 200 + Math.cos(a) * (38 + i * 1.6), y = 302 + Math.sin(a * 1.3) * 62, s = this.scr(x, y), o = this.el.getBoundingClientRect(); el.classList.add('drag'); el.style.transform = `translate(${s.x + o.left - b.left - b.width / 2}px,${s.y + o.top - b.top - b.height / 2}px)`; this.rub(x, y); await this.wait(110); } } catch { /* left the room */ } finally { this.auto = false; el.style.transform = ''; el.classList.remove('drag'); }
  }
  rub(x, y) {
    if (this.busy) return; this.bubble = null; const g = this.svg.querySelector('.foam'), i = this.foam.length, b = { x: x + rnd(-20, 20), y: y + rnd(-16, 16), r: rnd(15, 27), i }; const e = document.createElementNS(NS, 'g'); e.innerHTML = bubble(0, 0, b.r, i); g.appendChild(e); b.e = e; e.setAttribute('transform', `translate(${b.x} ${b.y})`); this.foam.push(b);
    if (i % 4 === 0) { this.c.sound.play('scrub'); this.c.haptic('light'); } if (i % 6 === 2 && !this.pet.busy()) this.pet.play(pick(['washGiggle', 'laugh'])); this.pet.setDirty(Math.min(this.pet.dirty ?? 0, 1 - i / SCRUB));
    if (this.foam.length >= SCRUB) this.run(() => this.rinse());
  }
  async rinse() { // all foam lifts off as big bubbles
    const S = this.S, p = this.pet; this.c.need('hygiene', 100); this.cared(); this.c.act('wash', { img: FX('soap') }); this.c.save(); this.ui.querySelector('.btray')?.classList.add('gone');
    this.rising = performance.now(); this.c.sound.play('water'); p.setDirty(0); p.play('laugh'); await this.wait(1500); this.rising = 0; this.foam.forEach(b => b.e.remove()); this.foam = [];
    p.play('celebrate'); this.emit('sparkle', p.x, this.headY(), 10); this.say(this.t('clean')); const L0 = this.c.level().n; this.c.reward(8, 8); if (this.c.level().n === L0) await this.wait(900); this.prompt = S.needs.hunger < 85 ? 'kitchen' : S.needs.energy < 70 ? 'bed' : null;
  }
  // ---- lifting the pet with a finger ----
  canLift() { return !!DROP[this.room] && !!this.pet && !this.busy && !this.auto && !this.S.sleeping && !this.pet.inBed && !this.foam.length && !this.talk?.open; }
  lift(e) {
    const p = this.pet; this.held = { x: p.x, y: p.y }; p.goal = null; p.actions = []; p.play('dangle'); this.bubble = null; this.c.sound.play('pop'); this.c.haptic('light'); this.svg.querySelector('.puffs').after(this.layer);
    this.svg.querySelector('.aim').innerHTML = DROP[this.room].filter(d => d[4] !== 'sofa').map(([a, b, c, d]) => `<g transform="translate(${(a + b) / 2} ${c - 12})"><g class="arrow"><path d="M-16 -44 h32 v22 h18 L0 10 L-34 -22 h18z" fill="#ff8a4c" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></g></g>`).join(''); this.carry(e);
  }
  carry(e) { const q = this.toScene(e.clientX, e.clientY), p = this.pet; this.held.at = q; p.x = q.x; p.y = q.y + 215 * p.s; const z = this.zone(), k = z?.[4]; if (k !== this.held.z) { this.held.z = k; if (k) this.c.haptic('light'); this.svg.querySelector('.aim').classList.toggle('hit', !!k); } }
  zone() { const q = this.held.at; return DROP[this.room].find(([a, b, c, d]) => q.x > a && q.x < b && q.y > c && q.y < d); }
  drop() {
    const p = this.pet, z = this.held.at && this.zone()?.[4], from = this.held; this.held = null; this.svg.querySelector('.aim').innerHTML = ''; if (!p) return; p.stop('dangle'); p.wait = 2; const under = () => this.svg.querySelector('.bk').after(this.layer);
    if (z === 'wc') return this.run(async () => { try { await this.potty(true); } finally { if (this.pet === p && p.y < 500 && this.room === 'wash') { under(); p.x = 104; p.y = 600; } if (this.pet === p && this.room === 'bath') { under(); [p.x, p.y] = PET.bath; } } });
    if (z === 'tub') return this.run(async () => { p.x = 306; p.y = 622; under(); p.play('land'); this.c.sound.play('splash'); this.c.haptic('medium'); this.emit('drop', 306, 580, 12, { vy: -60, size: 20, life: 0.9 }); this.emit('bubble', 306, 570, 8); await this.wait(750); this.go('bath'); });
    if (z === 'table') return this.run(async () => { p.x = 270; p.y = 560; under(); p.play('land'); this.c.sound.play('happy'); await this.wait(600); this.go('kitchen'); });
    if (z === 'bed') { under(); return this.run(async () => { this.c.sleep(); this.cared(); this.toBed(); this.c.sound.play('yawn'); }); }
    if (z === 'sofa') { p.x = clamp(p.x, 130, 222); p.y = 452; under(); p.play('happyTap'); p.wait = 6; this.emit('heart', p.x, this.headY(), 4); return this.c.sound.play('happy'); }
    if (this.room === 'bath') { under(); [p.x, p.y] = PET.bath; p.play('land'); return this.c.sound.play('splash'); }
    const [x0, x1, y0, y1] = AREA[this.room]; under(); this.fall = { x0: p.x, y0: p.y, x1: clamp(p.x, x0, x1), y1: clamp(p.y, y0, y1), k: 0, high: clamp(p.y, y0, y1) - p.y > 110 };
  }
  async potty(put) {
    const S = this.S, p = this.pet; p.stop('holdIt'); if ((S.bladder || 0) < 8) { p.play('reactNo'); this.say(this.t('nowc')); return this.wait(800); }
    const full = this.room === 'wash', [hx, hy, hs] = PET[this.room], [wx, wy, ws] = full ? [96, 462, 0.27] : [329, 242, 0.25], back = this.svg.querySelector('.bk');
    if (full && !put) await this.walk(100, 580); S.bladder = 0; this.c.need('hygiene', 2); this.cared(); this.c.save(); this.render(); if (!put) { p.play('jump'); await this.wait(350); }
    this.svg.querySelector('.fr').after(this.layer); p.s = ws; p.x = wx; p.y = wy; p.play('toilet'); this.bubble = null; try { await this.wait(2000); this.c.sound.play('flush'); this.emit('heart', p.x, p.y - 60, 6); await this.wait(1500); } finally { if (this.pet === p) { back.after(this.layer); p.s = hs; p.x = hx; p.y = full ? 600 : hy; } }
    this.say(this.t('relief').replace('{me}', this.c.myName())); p.play('happyTap'); this.emit('sparkle', p.x, this.headY(), 6); this.c.reward(4, 4); await this.wait(600);
  }
  bedTap() { if (this.S.sleeping) { this.c.wake(); this.fromBed(); this.c.sound.play('happy'); return this.render(); } this.run(() => this.bedtime()); }
  async bedtime() { const p = this.pet; p.play('yawn'); this.c.sound.play('yawn'); await this.wait(1200); await this.walk(232, 606); p.play('jump'); await this.wait(350); this.c.sleep(); this.cared(); this.toBed(); }
  toBed() { const p = this.pet; p.goal = null; [p.x, p.y, p.s] = BED_AT; p.inBed = true; p.actions = []; this.hidePet(false); p.play('sleep'); this.lamp(); this.night(); }
  fromBed() { const p = this.pet; this.hidePet(false); if (!p.inBed) return; p.inBed = false; p.actions = []; [p.x, p.y, p.s] = PET.bed; p.play('stretch'); p.wait = 3; this.lamp(); this.night(); }
  lamp() { if (this.room !== 'bed') return; const g = this.svg.querySelector('[data-hot="lamp"] circle'); if (g) g.style.display = this.S.sleeping ? 'none' : ''; }
  ha(p, n = 1) { const T = TICKLE[p.cfg.id]; for (let i = 0; i < n; i++) this.emit('ha', p.x + rnd(-1, 1) * 120 * p.s, this.headY() + rnd(-10, 60) * p.s, 1, { text: T.ha, vy: rnd(-56, -34), life: 1.1 }); }
  // a feather runs over the belly while the pet laughs
  async feather(p, ms) {
    const g = document.createElementNS(NS, 'g'); g.innerHTML = '<g><path d="M0 0 C-14 -20 -17 -52 3 -76 C20 -54 17 -20 0 0Z" fill="#fff" stroke="#4a2c22" stroke-width="3" stroke-linejoin="round"/><path d="M1 12 C0 -14 1 -44 3 -66 M0 -18 l-9 -9 M1 -34 l-10 -10 M1 -24 l10 -10 M2 -42 l9 -9" fill="none" stroke="#ff8fb0" stroke-width="2.6" stroke-linecap="round"/></g>'; this.fx.appendChild(g); const t0 = performance.now(); let k = 0, next = 350;
    try { while (k < 1) { const t = performance.now() - t0; k = Math.min(1, t / ms); const a = Math.min(1, k * 8, (1 - k) * 8); g.setAttribute('opacity', a.toFixed(2)); g.setAttribute('transform', `translate(${(p.x + Math.sin(t / 105) * 62 * p.s + 16).toFixed(1)} ${(p.y - (96 + Math.sin(t / 210) * 22) * p.s).toFixed(1)}) rotate(${(-132 + Math.sin(t / 105) * 24).toFixed(1)}) scale(${(p.s * 1.5).toFixed(2)})`); if (t > next) { next += 420; this.ha(p); } await this.wait(24); } } finally { g.remove(); }
  }
  // a finger on the belly; nobody can be tickled for ever
  giggle(p) {
    const now = Date.now(); this.tk = now - (this.tkAt || 0) < 2600 ? (this.tk || 0) + 1 : 1; this.tkAt = now; p.goal = null; if (p.has('dizzy')) return; this.ha(p, 2); this.c.haptic('light');
    if (this.tk > 8) { this.tk = 0; p.actions = []; p.play('dizzy'); p.wait = 3; this.say(this.c.line('tickleEnd')); this.emit('star', p.x, this.headY(), 6); return; }
    if (!p.has('tickle')) { p.actions = p.actions.filter(a => a.name === 'holdIt'); p.tickle(); p.wait = TICKLE[p.cfg.id].dur + 1; if (this.tk === 1) this.say(this.c.line('tickle')); }
  }
  async fun(id) {
    const p = this.pet; this.c.need('happy', 12); this.cared();
    if (id === 'hug') { p.play('hug'); this.emit('heart', p.x, this.headY(), 10); this.c.sound.play('love'); await this.wait(1500); }
    if (id === 'tickle') { p.tickle(); this.say(this.c.line('tickle')); await this.feather(p, TICKLE[p.cfg.id].dur * 1000); this.emit('heart', p.x, this.headY(), 6); }
    if (id === 'dance') { this.c.sound.startMusic?.('dance'); p.play('dance'); try { for (let i = 0; i < 8; i++) { this.emit('note', rnd(p.x - 80, p.x + 80), this.headY(), 1); await this.wait(550); } } finally { this.c.sound.stopMusic?.(); p.stop('dance'); } }
    if (id === 'ball') {
      await this.walk(110, 620, 170); p.face = 1; const im = document.createElementNS(NS, 'image'); im.setAttribute('href', FX('ball')); im.setAttribute('width', 34); im.setAttribute('height', 34); this.fx.appendChild(im);
      try { for (let i = 0; i < 3; i++) { p.play('kick'); this.c.sound.play('kick'); const t0 = performance.now(); let k = 0; while (k < 1) { k = Math.min(1, (performance.now() - t0) / 950); const u = k < 0.5 ? k * 2 : 2 - k * 2; im.setAttribute('x', p.x + 30 + u * 150); im.setAttribute('y', p.y - 34 - Math.abs(Math.sin(k * Math.PI * 2)) * 90); await this.wait(24); } p.play('jump'); } } finally { im.remove(); }
      p.play('celebrate'); await this.wait(700);
    }
    this.c.reward(3, 2);
  }
  toggleTv() { if (this.tvOn) { this.ch++; if (this.ch % TV_CHANNELS.length === 0) { this.setTv(false); return; } } this.setTv(true); this.c.sound.play('tab'); this.c.toast(this.c.t('ch_' + TV_CHANNELS[this.ch % TV_CHANNELS.length])); }

  // ---- talking ----
  startTalk() {
    if (this.busy || this.S.sleeping || this.room !== 'home') return; const c = this.c;
    this.talk ||= new Talk({ root: this.el, icon: c.icon, sound: c.sound, save: c.save, t: c.t, get S() { return c.S; }, hour: () => this.hour(), me: () => c.S.myName || c.S.tgName || '', partner: () => c.hub().paired() ? c.partnerName() : '', care: () => this.careToday().pt, fav: () => { const f = FOOD[pick(this.pet.cfg.fav)]; return (f.name[this.S.lang] || f.name.uz).toLowerCase(); },
      speak: (text, act, calm) => this.speak(text, act, calm), tell: c.tell, win: () => c.menu('talkwin'), go: r => r === 'invite' ? c.menu('invite') : this.go(r), onHide: () => { this.el.classList.remove('talking'); this.pet?.stop('speak'); this.fw = 0; this.fit(); this.render(); } });
    this.el.classList.add('talking'); this.pan = 0; this.pet.goal = null; this.pet.x = 200; this.pet.y = 604; this.pet.face = 1; this.bubble = null; this.talk.show(); this.fw = 0; this.fit();
  }
  speak(text, act, calm) { const p = this.pet; if (!p) return; clearTimeout(this.sp); const ms = calm ? 1200 : this.c.sound.babble(text) || 1200; p.play('speak'); if (act && ACTION_NAMES.includes(act)) { p.play(act); if (['reactLove', 'hug'].includes(act)) this.emit('heart', p.x, this.headY(), 6); } this.sp = setTimeout(() => p.stop('speak'), Math.max(600, ms)); }

  // the partner just did something on their phone
  remote(a, text) {
    if (!this.open || !this.pet) return; if (text) this.note(text);
    if (a.k === 'sleep') { if (this.room === 'bed') this.toBed(); else this.hidePet(true); this.night(); } else if (a.k === 'wake') { this.fromBed(); this.night(); }
    else if (!this.S.sleeping && !this.busy) { const p = this.pet; p.goal = null; this.held = null; if (a.k === 'feed' && FOOD[a.f]) this.run(async () => { await this.fly(foodImg(a.f), null, p); p.play('chew'); await this.wait(1200); p.play('reactYum'); this.emit('heart', p.x, this.headY(), 6); }), this.guest = true; else { p.play('celebrate'); this.emit(a.k === 'wash' ? 'bubble' : 'heart', p.x, this.headY(), 8); } }
    this.render();
  }
  note(html) { this.el.querySelector('.hnote')?.remove(); const d = document.createElement('div'); d.className = 'hnote'; d.innerHTML = `<svg viewBox="-190 -500 380 380"></svg><p>${html}</p>`; this.el.appendChild(d); this.face(d.querySelector('svg'), this.c.hub().pt.av); setTimeout(() => d.remove(), 3800); }
  levelUp(n, gifts) { // new level: the pet has grown, two presents
    this.el.querySelector('.hlvl')?.remove(); const S = this.S, d = document.createElement('div'); d.className = 'hlvl'; const cm = (10 + Math.sqrt(S.xp) * 0.85).toFixed(1), g = (40 + S.xp * 0.24).toFixed(0);
    d.innerHTML = `<div class="box"><svg class="pp" viewBox="-190 -510 380 530"></svg><button class="hx" aria-label="x">${this.c.icon('x')}</button><h3>Lv${n}</h3><div class="grow"><span>↕ ${cm} ${this.t('cm')}</span><span>⚖ ${g} ${this.t('g')}</span></div><p>${esc(this.t('reward').replace('{n}', S.petName || ''))}</p><div class="gf">${gifts.map(id => `<i><img src="${foodImg(id)}" alt=""></i>`).join('')}<i><span class="coin"></span><b>+100</b></i></div><button class="ok">${this.t('got')}</button></div>`;
    this.el.appendChild(d); this.face(d.querySelector('.pp'), S.animal, S.outfit); const shut = () => { d.remove(); this.c.sound.play('coin'); this.render(); }; d.querySelector('.ok').onclick = shut; d.querySelector('.hx').onclick = shut;
  }

  hidePet(v) { this.hidden = v; if (this.layer) this.layer.style.display = v ? 'none' : ''; }

  // ---- small helpers ----
  toScene(x, y) { const q = this.svg.createSVGPoint(); q.x = x; q.y = y; return q.matrixTransform(this.svg.getScreenCTM().inverse()); }
  scr(x, y) { const q = this.svg.createSVGPoint(); q.x = x; q.y = y; const r = q.matrixTransform(this.svg.getScreenCTM()), b = this.el.getBoundingClientRect(); return { x: r.x - b.left, y: r.y - b.top }; }
  fly(src, from, p) {
    const b = this.el.getBoundingClientRect(), m = p.point('mouth'), to = this.scr(m.x, m.y), i = document.createElement('img'); i.src = src; i.className = 'hfly'; this.el.appendChild(i); p.play('eatOpen');
    const x0 = from ? from.left - b.left : b.width - 60, y0 = from ? from.top - b.top : 80;
    const an = i.animate([{ transform: `translate(${x0}px,${y0}px) scale(1)` }, { transform: `translate(${(x0 + to.x) / 2 - 27}px,${Math.min(y0, to.y) - 50}px) scale(1.25)`, offset: 0.55 }, { transform: `translate(${to.x - 27}px,${to.y - 27}px) scale(1)` }], { duration: 600, easing: 'ease-in-out' }); // a hidden tab pauses animations, so never wait on one alone
    return Promise.race([an.finished.catch(() => {}), new Promise(r => setTimeout(r, 900))]).then(() => { i.remove(); p.stop('eatOpen'); });
  }
  say(text, ms = 2800) { if (text) this.bubble = { text, until: performance.now() + ms }; }
  emit(kind, x, y, n = 4, o = {}) {
    if (!this.fx) return; for (let i = 0; i < n && this.ps.length < 60; i++) {
      let e; if (kind === 'bubble') { e = document.createElementNS(NS, 'g'); e.innerHTML = bubble(0, 0, rnd(6, 13), i); } else if (kind === 'ha') { e = document.createElementNS(NS, 'g'); e.innerHTML = `<text text-anchor="middle" font-family="Nunito" font-weight="900" font-size="19" fill="${pick(['#ff7a59', '#ff5f91', '#ffb01f'])}" stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round" transform="rotate(${rnd(-14, 14).toFixed(0)})">${HA[this.S.lang]?.[o.text] || o.text}!</text>`; } else { const s = (o.size || 26) * rnd(0.8, 1.2); e = document.createElementNS(NS, 'image'); e.setAttribute('href', FX({ heart: 'heart', star: 'star', sparkle: 'sparkles', note: 'note', z: 'zzz', drop: 'drop' }[kind])); for (const [a, v] of [['width', s], ['height', s], ['x', -s / 2], ['y', -s / 2]]) e.setAttribute(a, v); }
      this.fx.appendChild(e); const w = 110 * (this.pet?.s || 0.3) * 1.1; this.ps.push({ e, x: x + rnd(-w, w) * (n > 1), y: y + rnd(-16, 16), vx: rnd(-14, 14) * (n > 1), vy: o.vy ?? rnd(-62, -26), t: 0, life: (o.life || 1.4) * rnd(0.8, 1.2) });
    }
  }
  tap(e) {
    const h = e.target.closest('[data-hot]')?.dataset.hot; if (!h) return; this.c.sound.unlock?.(); this.c.haptic('light');
    if (h === 'tv') return this.toggleTv(); if (h === 'mirror') return this.c.menu('wear'); if (h === 'bed') return this.bedTap(); if (h === 'wc') return this.run(() => this.potty()); if (h === 'tub' || h === 'table') return this.run(async () => { await (h === 'tub' ? this.walk(166, 640) : this.walk(126, 620)); this.go(h === 'tub' ? 'bath' : 'kitchen'); }); if (h === 'lamp') return this.c.sound.play('click');
    if (h === 'toy') { this.emit('heart', 36, 440, 3); return this.c.sound.play('pop'); } if (h === 'sign') return this.c.hub().paired() ? this.c.menu('rooms') : this.c.menu('invite');
    if (h.startsWith('bed') && h.length > 3) return this.bed(+h.slice(3)); if (h === 'tree' || h === 'hive') { if (this.c.gift(h)) { this.emit('sparkle', h === 'tree' ? -84 : 460, h === 'tree' ? 400 : 480, 9); this.build(); this.render(); } return; } if (h === 'pond') { this.emit('bubble', 466, 640, 7); return this.c.sound.play('splash'); }
    const p = this.pet; if (h !== 'pet' || !p || this.busy) return; if (p.inBed) return this.bedTap(); if (this.toScene(e.clientX, e.clientY).y > p.y - 168 * p.s || p.has('tickle')) this.giggle(p); else { p.goal = null; p.wait = 2; p.play(pick(['happyTap', 'wave', 'jump'])); this.c.sound.play('happy'); this.emit('heart', p.x, this.headY(), 3); }
    if (Date.now() - (this.lastPat || 0) > 1500) { this.lastPat = Date.now(); this.c.need('happy', 2); }
  }

  // ---- life ----
  think(p, dt) {
    if (this.busy || this.held || this.fall || this.talk?.open || p.goal || p.inBed || p.busy() || this.S.sleeping || this.foam.length || (p.wait -= dt) > 0) return; p.wait = rnd(1.5, 4.5); const close = this.room === 'kitchen' || this.room === 'bath';
    if (!close && Math.random() < 0.55) { const [x0, x1, y0, y1] = AREA[this.room]; p.goal = { x: rnd(x0, x1), y: rnd(y0, y1), speed: rnd(38, 60) }; } else { this.idling = true; p.play(pick(close ? ['lookAround', 'wave', 'happyTap', 'think'] : [HABIT[p.cfg.id] || 'groom', 'lookAround', 'wave', 'jump'])); this.idling = false; }
  }
  update(dt) {
    if (!this.open || !this.pet) return; const now = performance.now(), S = this.S, main = this.c.pet();
    if (this.sig !== this.signature() && !this.busy) { this.build(); this.render(); }
    const p = this.pet; if (main && main.outfit !== this.outfitRef) { this.outfitRef = main.outfit; p.setOutfit(main.outfit, WARDROBE.find(w => w.slot === 'shirt').items); if (!p.inBed) p.play('happyTap'); }
    if (!this.busy) { if (this.room === 'bed' && !!S.sleeping !== !!p.inBed) { S.sleeping ? this.toBed() : this.fromBed(); this.render(); } else if (this.room !== 'bed' && this.hidden !== !!S.sleeping) { this.hidePet(!!S.sleeping); this.night(); this.render(); } }
    p.mood = (p.dirty || 0) > 0.6 || S.needs.hunger < 25 ? 'sad' : S.mood; if (!this.foam.length && !this.busy) p.setDirty(clamp((55 - S.needs.hygiene) / 40, 0, 1));
    if (this.fall) { const f = this.fall; f.k = Math.min(1, f.k + dt * 3.2); p.x = f.x0 + (f.x1 - f.x0) * f.k; p.y = f.y0 + (f.y1 - f.y0) * f.k * f.k; if (f.k >= 1) { this.fall = null; p.play(f.high ? 'dizzy' : 'land'); this.c.sound.play('pop'); } }
    const ache = (S.bladder || 0) > 60 && !this.busy && !this.held && !this.fall && !S.sleeping && !p.goal && !this.talk?.open && this.room !== 'garden' && this.room !== 'kitchen' && !this.foam.length; if (ache && p.wait > 0.6 && !p.busy()) { if (!p.has('holdIt')) p.play('holdIt'); } else if (p.has('holdIt') && (!ache || p.wait <= 0.6)) p.stop('holdIt');
    this.dust(p, dt); this.think(p, dt); const g = p.goal;
    if (g) { const dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy), st = g.speed * dt; if (d <= st + 0.5) { p.x = g.x; p.y = g.y; p.goal = null; p.stop('stroll'); p.face = 1; g.done && g.done(); } else { p.x += dx / d * st; p.y += dy / d * st; if (Math.abs(dx) > 6) p.face = dx < 0 ? -1 : 1; if (!p.has('stroll')) p.play('stroll'); } } else if (p.has('stroll')) p.stop('stroll');
    p.update(dt);
    if (this.rising) { const k = (now - this.rising) / 1500; for (const b of this.foam) { const j = Math.max(0, k * 1.25 - (b.i % 9) * 0.03); b.e.setAttribute('transform', `translate(${(b.x + (b.x - 200) * j * 1.2 + Math.sin(j * 7 + b.i) * 14).toFixed(1)} ${(b.y - j * j * 620).toFixed(1)}) scale(${(1 + j * 2.4).toFixed(2)})`); } }
    else for (const b of this.foam) b.e.setAttribute('transform', `translate(${b.x.toFixed(1)} ${(b.y + Math.sin(now / 420 + b.i) * 2).toFixed(1)}) scale(${Math.min(1, ((b.age = (b.age || 0) + dt) * 6)).toFixed(2)})`);
    this.ps = this.ps.filter(q => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; const k = q.t / q.life; if (k >= 1) { q.e.remove(); return false; } q.e.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(${Math.min(1, k * 7).toFixed(2)})`); q.e.setAttribute('opacity', Math.min(1, (1 - k) * 2).toFixed(2)); return true; });
    if (p.inBed && Math.random() < dt * 0.7) this.emit('z', p.x + 50, p.y - 130, 1, { life: 2, size: 24, vy: -22 });
    if (this.tvOn && this.room === 'home') this.tv.update(dt);
    if (now > this.nextSay) { this.nextSay = now + rnd(8000, 13000); if (!S.sleeping && !this.busy && !this.foam.length && !this.talk?.open) { const N = S.needs; if (this.room === 'kitchen') { if (N.hunger < 96) { const own = Object.keys(S.fridge).filter(i => S.fridge[i] > 0 && FOOD[i]); this.want = own.length ? pick(own) : pick(p.cfg.fav); } } else this.say(S.bladder > 60 ? this.t(this.room === 'wash' ? 'nap' : 'b_wc') : this.c.line(N.hunger < 35 ? 'hungry' : N.hygiene < 35 ? 'dirty' : N.energy < 25 ? 'sleepy' : N.happy < 35 ? 'bored' : 'hello'), 4600); } }
    if (now - (this.lastLet || 0) > 2500) { this.lastLet = now; this.c.us?.()?.letter(); }
    this.fit(); this.drawTags(now);
    if (now - (this.lastPanel || 0) > 500 && !this.busy && !this.foam.length && !this.auto) { this.lastPanel = now; const g = this.room === 'garden' ? S.plots.map(q => [q.kind, q.stage, q.needsWater]).join() + S.beds : ''; if (g !== this.gardenSig) { this.gardenSig = g; this.gardenDirty(); } if (this.uiSig() !== this.panelSig) this.render(); }
  }
  dust(p, dt) { // little clouds around a dirty pet
    const g = this.svg.querySelector('.puffs'), on = (p.dirty || 0) > 0.45 && !this.hidden && !this.foam.length && !p.inBed; if (!on) { if (this.puffs) { this.puffs = null; g.innerHTML = ''; } return; }
    if (!this.puffs) { g.innerHTML = [0, 1, 2, 3, 4].map(i => `<g>${puff(i)}</g>`).join(''); this.puffs = [...g.children]; } this.dt = (this.dt || 0) + dt; const k = p.s / 0.29;
    this.puffs.forEach((e, i) => { const a = i * 1.26 + this.dt * 0.5; e.setAttribute('transform', `translate(${(p.x + Math.cos(a) * 58 * k).toFixed(1)} ${(p.y - 62 * k + Math.sin(a * 1.7) * 46 * k).toFixed(1)}) scale(${(k * (0.8 + Math.sin(this.dt * 2 + i) * 0.18)).toFixed(2)})`); });
  }
  drawTags(now) {
    const p = this.pet, S = this.S, W = this.el.clientWidth, name = esc(S.petName || ''), out = [], at = (x, y, cls, h) => { const q = this.scr(x, y); out.push(`<div class="${cls}" style="left:${(cls === 'pot' ? q.x : clamp(q.x, 86, W - (cls === 'hbub' && this.wide() && this.rail ? 166 : 86))).toFixed(0)}px;top:${q.y.toFixed(0)}px">${h}</div>`); }, bar = (v, c) => `<s><i style="width:${Math.round(clamp(v, 4, 100))}%;background:${c}"></i></s>`;
    const visible = !this.hidden, top = p.y - (p.cfg.id === 'bunny' ? 590 : 505) * p.s;
    if (p.inBed) { const L = this.c.level(); at(150, 336, 'hbar', `<b>Lv${L.n}</b>${bar(L.k * 100, '#ff9f43')}`); at(150, 588, 'hbar', `<b>${name}</b>${bar(S.needs.energy, '#7f8cf0')}`); }
    else if (visible) {
      if (this.room === 'kitchen') at(200, 294, 'hplate', `<b>${name}</b>${bar(S.needs.hunger, '#ff9f43')}`);
      if (this.room === 'bath' && !this.prompt) at(200, 470, 'hbar', `<b>${name}</b>${bar(this.foam.length && !this.rising ? S.needs.hygiene + (100 - S.needs.hygiene) * this.foam.length / SCRUB : S.needs.hygiene, '#4fc3dc')}`);
      if (this.bubble && now < this.bubble.until) at(p.x, top - 4, 'hbub', esc(this.bubble.text)); else if (this.room === 'kitchen' && this.want && !this.busy) at(200, top - 2, 'hbub want', `<img src="${foodImg(this.want)}" alt="">`);
      else if (p.has('holdIt') && !['kitchen', 'bath'].includes(this.room)) at(p.x, top - 2, 'hbub want', WCI);
      if (!['kitchen', 'bath'].includes(this.room)) at(p.x, p.y + 27, 'hname', name + PEN);
    }
    if (this.room === 'garden') S.plots.forEach((q, i) => { if (i >= S.beds || !q.kind) return; const [x, y] = BEDS[i], left = q.wateredAt + this.c.growMs(q) - Date.now(), m = Math.ceil(left / 60000); at(x, y + 33, 'pot', q.stage >= 6 ? '<img src="assets/fx/sparkles.webp" alt="">' : q.needsWater ? `<img src="${FX('drop')}" alt="">` : left > 0 ? (m >= 60 ? Math.ceil(m / 60) + this.c.t('hour') : m + ' ' + this.c.t('min')) : '…'); });
    const h = out.join(''); if (h !== this.tagSig) { this.tagSig = h; this.tags.innerHTML = h; }
  }
}
