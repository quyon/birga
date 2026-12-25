// BIRGA — "Biz" screen: the shared board of live widgets for two people.
// Every widget is an event {w:kind, i:id, ...} saved locally and, once paired, sent as an 'act' message,
// so both phones rebuild the same board from the same events. See reduce().
import { Pet } from './pet.js?v=11';
import { ANIMALS, MOODS, WARDROBE } from './data.js?v=11';

const FX = n => `assets/fx/${n}.webp`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const DAY = 86400000;

// [id, picture, colour, pet action, uz, ru, en]
const ST = [
  ['nap', 'zzz', '#8d9bf0', 'sleep', 'Uxlayapman', 'Сплю', 'Sleeping'], ['eat', 'pizza', '#ffb35c', 'chew', 'Ovqatlanyapman', 'Ем', 'Eating'],
  ['study', 'books', '#6cc5a1', 'think', 'O‘qiyapman', 'Учусь', 'Studying'], ['work', 'work', '#7fa7d9', 'think', 'Ishdaman', 'Работаю', 'Working'],
  ['game', 'game', '#a98bf0', 'celebrate', 'O‘yin o‘ynayapman', 'Играю', 'Gaming'], ['music', 'music', '#ff8fb5', 'dance', 'Musiqa eshityapman', 'Слушаю музыку', 'Listening'],
  ['tv', 'tvset', '#f0997a', 'laugh', 'Kino ko‘ryapman', 'Смотрю кино', 'Watching'], ['walk', 'walk', '#7fcf8a', 'hop', 'Sayrdaman', 'Гуляю', 'Out walking'],
  ['sport', 'sport', '#ff9a5c', 'jump', 'Sportdaman', 'Тренируюсь', 'Working out'], ['road', 'bus', '#f2c14e', 'lookAround', 'Yo‘ldaman', 'В пути', 'On my way'],
  ['coffee', 'coffee', '#c79a75', 'drink', 'Choy-qahva payti', 'Пью кофе', 'Coffee time'], ['cook', 'cook', '#ffc36b', 'reactYum', 'Ovqat pishiryapman', 'Готовлю', 'Cooking'],
  ['shower', 'shower', '#74c7ec', 'washGiggle', 'Cho‘milyapman', 'В душе', 'Showering'], ['shop', 'shop', '#ff9ac1', 'happyTap', 'Xariddaman', 'На шопинге', 'Shopping'],
  ['read', 'book', '#8cc7b5', 'lookAround', 'Kitob o‘qiyapman', 'Читаю', 'Reading'], ['busy', 'busy', '#b8a58f', 'rubEyes', 'Bandman', 'Занят(а)', 'Busy'],
  ['miss', 'e1f97a', '#ff8aa0', 'cry', 'Seni sog‘indim', 'Скучаю по тебе', 'Missing you'], ['love', 'hearts', '#ff7f9f', 'reactLove', 'Seni sevaman', 'Люблю тебя', 'Loving you'],
  ['party', 'confetti', '#ffb347', 'celebrate', 'Bayram qilyapman', 'Праздную', 'Celebrating'], ['sad', 'rain', '#86a9d6', 'cry', 'Kayfiyat yo‘q', 'Грущу', 'Feeling down'],
  ['angry', 'anger', '#f27d6b', 'annoyed', 'Jahlim chiqqan', 'Злюсь', 'Angry'], ['sick', 'sick', '#a5cf8c', 'reactCold', 'Kasalman', 'Болею', 'Sick'],
  ['wc', 'toilet', '#9fd0dd', 'toilet', 'Hojatxonadaman', 'В туалете', 'On the toilet'], ['free', 'e1f44b', '#6fcf97', 'wave', 'Bo‘shman, yoz!', 'Свободен, пиши!', 'Free, text me!'],
].map(([id, img, c, act, uz, ru, en]) => ({ id, img, c, act, uz, ru, en }));
const COUNT = [['water', 'cup'], ['miss', 'e1f97a'], ['coffee', 'coffee'], ['poop', 'poop']];
const NOTE_C = ['#fff3a6', '#ffd3e0', '#cdeeff', '#d9f5c8'];
const INK = ['#3b2a2a', '#ff4f7b', '#2f8fe0', '#3fae5a', '#ff9a2e'];
const FACE = { happy: 'M8 14c2 3 6 3 8 0', sad: 'M8 16c2-3 6-3 8 0', tired: 'M8 15h8', angry: 'M8 16c2-2 6-2 8 0', missing: 'M8 14c2 2 6 2 8 0', sleepy: 'M9 15h6', lonely: 'M9 15.5c1.5-1 4.5-1 6 0', excited: 'M7 13c2 4 8 4 10 0z', love: 'M8 14c2 3 6 3 8 0', bored: 'M9 15h6', shy: 'M9 14c1.5 1.5 4.5 1.5 6 0', worried: 'M8 16q2-2 4 0t4 0' };

const TXT = {
  uz: { us: 'Biz', petTab: 'Jonivor', chatTab: 'Chat', invite: 'Yaqin insoningizni taklif qiling', inviteD: 'Kod yuboring va bu ekran ikkalangizda jonli ishlaydi', inviteB: 'Taklif qilish', waitP: 'Sherik kutilmoqda', daysT: 'kundan beri birgamiz', stTitle: 'Hozir nima qilyapsiz?', noSt: 'Holat tanlang', noStP: 'Hali holat qo‘ymagan', poke: 'Turtish', poked: '{n} sizni turtdi!', pokeSent: 'Turtib qo‘ydingiz', now: 'hozir', min: 'daq', h: 'soat', d: 'kun', ago: 'oldin',
    jar: 'Kayfiyat bankasi', jarD: 'So‘nggi 7 kun', addMood: 'Qo‘shish', emptyJar: 'Bo‘sh', notes: 'Xatchalar', addNote: 'Yozish', draw: 'Chizish', noteEmpty: 'Bir-biringizga xatcha qoldiring', noteP: 'Xatchangizni yozing…', send: 'Yopishtirish', clear: 'Tozalash', full: 'Rasm to‘ldi', sleep: 'Kim ko‘p uxladi?', goSleep: 'Uxlashga yotdim', woke: 'Uyg‘ondim', manual: 'O‘zim kiritaman', slept: 'Necha soat uxladingiz?', saveB: 'Saqlash', q0: 'Yomon', q1: 'O‘rtacha', q2: 'Yaxshi', q3: 'A’lo', sleepingNow: 'Uxlayapti', noData: 'Ma’lumot yo‘q', sleepShort: 'Juda qisqa: uyqu yozilmadi',
    cmp: 'Bugun kim oldinda?', c_water: 'Suv', c_miss: 'Sog‘indim', c_coffee: 'Qahva', c_poop: 'Hojatxona', dist: 'Oramizdagi masofa', distOn: 'Joylashuvni ulash', distNote: 'Sherigingiz faqat taxminiy joyni ko‘radi (~1 km)', distWait: 'Sherik hali ulamagan', near: 'Yonma-yonmiz!', geoErr: 'Joylashuv olinmadi', geoAsk: 'Taxminiy joylashuvingiz (~1 km) sherigingizga yuboriladi. Rozimisiz?', distOff: 'Ulashishni to‘xtatish', km: 'km', cd: 'Muhim kun', cdAdd: 'Sana qo‘shish', cdName: 'Nomi (masalan: Yubiley)', left: 'qoldi', today: 'Bugun!', passed: 'o‘tdi', avatar: 'Sizning qahramoningiz', care: 'Birga boqamiz', garden: 'Bog‘imiz', plant: 'Ekish', pickIt: 'Terib olish', waterIt: 'Sug‘orish', feed: 'Ovqat', wash: 'Yuvish', bedB: 'Uxlatish', play: 'O‘ynash', cancel: 'Bekor', ok: 'Roziman', me: 'Men', newNote: '{n} xatcha qoldirdi', newDraw: '{n} rasm chizdi', edit: 'O‘zgartirish' },
  ru: { us: 'Мы', petTab: 'Питомец', chatTab: 'Чат', invite: 'Пригласите близкого человека', inviteD: 'Отправьте код, и этот экран оживёт у вас обоих', inviteB: 'Пригласить', waitP: 'Ждём партнёра', daysT: 'дней вместе', stTitle: 'Чем вы заняты?', noSt: 'Выберите статус', noStP: 'Статуса пока нет', poke: 'Тыкнуть', poked: '{n} тыкает вас!', pokeSent: 'Вы тыкнули', now: 'сейчас', min: 'мин', h: 'ч', d: 'дн', ago: 'назад',
    jar: 'Банка настроений', jarD: 'Последние 7 дней', addMood: 'Добавить', emptyJar: 'Пусто', notes: 'Записки', addNote: 'Написать', draw: 'Рисовать', noteEmpty: 'Оставьте друг другу записку', noteP: 'Напишите записку…', send: 'Приклеить', clear: 'Очистить', full: 'Рисунок заполнен', sleep: 'Кто спал дольше?', goSleep: 'Ложусь спать', woke: 'Проснулся', manual: 'Ввести вручную', slept: 'Сколько часов вы спали?', saveB: 'Сохранить', q0: 'Плохо', q1: 'Средне', q2: 'Хорошо', q3: 'Отлично', sleepingNow: 'Спит', noData: 'Нет данных', sleepShort: 'Слишком мало: сон не записан',
    cmp: 'Кто впереди сегодня?', c_water: 'Вода', c_miss: 'Скучаю', c_coffee: 'Кофе', c_poop: 'Туалет', dist: 'Расстояние между нами', distOn: 'Включить геопозицию', distNote: 'Партнёр видит только примерное место (~1 км)', distWait: 'Партнёр ещё не включил', near: 'Мы рядом!', geoErr: 'Не удалось определить место', geoAsk: 'Ваше примерное место (~1 км) будет отправлено партнёру. Согласны?', distOff: 'Перестать делиться', km: 'км', cd: 'Важный день', cdAdd: 'Добавить дату', cdName: 'Название (например: Годовщина)', left: 'осталось', today: 'Сегодня!', passed: 'прошло', avatar: 'Ваш персонаж', care: 'Растим вместе', garden: 'Наш сад', plant: 'Посадить', pickIt: 'Собрать', waterIt: 'Полить', feed: 'Кормить', wash: 'Мыть', bedB: 'Уложить', play: 'Играть', cancel: 'Отмена', ok: 'Согласен', me: 'Я', newNote: '{n}: новая записка', newDraw: '{n}: новый рисунок', edit: 'Изменить' },
  en: { us: 'Us', petTab: 'Pet', chatTab: 'Chat', invite: 'Invite your person', inviteD: 'Send a code and this board comes alive for both of you', inviteB: 'Invite', waitP: 'Waiting for partner', daysT: 'days together', stTitle: 'What are you up to?', noSt: 'Pick a status', noStP: 'No status yet', poke: 'Poke', poked: '{n} poked you!', pokeSent: 'Poke sent', now: 'now', min: 'min', h: 'h', d: 'd', ago: 'ago',
    jar: 'Mood jar', jarD: 'Last 7 days', addMood: 'Add', emptyJar: 'Empty', notes: 'Sticky notes', addNote: 'Write', draw: 'Draw', noteEmpty: 'Leave each other a note', noteP: 'Write your note…', send: 'Stick it', clear: 'Clear', full: 'The drawing is full', sleep: 'Who slept more?', goSleep: 'Going to sleep', woke: 'I’m awake', manual: 'Enter it myself', slept: 'How long did you sleep?', saveB: 'Save', q0: 'Poor', q1: 'Fair', q2: 'Good', q3: 'Great', sleepingNow: 'Sleeping', noData: 'No data', sleepShort: 'Too short: sleep not saved',
    cmp: 'Who’s ahead today?', c_water: 'Water', c_miss: 'Miss you', c_coffee: 'Coffee', c_poop: 'Poop', dist: 'Distance between us', distOn: 'Share location', distNote: 'Your partner only sees a rough place (~1 km)', distWait: 'Partner hasn’t shared yet', near: 'Side by side!', geoErr: 'Couldn’t get your location', geoAsk: 'Your rough location (~1 km) will be sent to your partner. OK?', distOff: 'Stop sharing', km: 'km', cd: 'Big day', cdAdd: 'Add a date', cdName: 'Name (e.g. Anniversary)', left: 'to go', today: 'Today!', passed: 'ago', avatar: 'Your character', care: 'Raise together', garden: 'Our garden', plant: 'Plant', pickIt: 'Harvest', waterIt: 'Water', feed: 'Feed', wash: 'Wash', bedB: 'Bedtime', play: 'Play', cancel: 'Cancel', ok: 'OK', me: 'Me', newNote: '{n} left a note', newDraw: '{n} drew something', edit: 'Edit' },
};

// ---------- doodles: strokes of points on a 64x64 grid, two characters a point, '.' between strokes ----------
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const MAX_DRAW = 400;
function decodeDraw(s) {
  return String(s || '').split('.').slice(0, 80).map(q => { const pts = []; for (let i = 0; i + 1 < q.length; i += 2) { const x = B64.indexOf(q[i]), y = B64.indexOf(q[i + 1]); if (x >= 0 && y >= 0) pts.push([x, y]); } return pts; }).filter(p => p.length);
}
const drawSvg = (s, c) => `<svg class="doodle" viewBox="0 0 64 64">${decodeDraw(s).map(p => `<path d="M${p.map(q => q.join(' ')).join('L')}${p.length === 1 ? 'l.1 0' : ''}" stroke="${c}"/>`).join('')}</svg>`;

// ---------- board state from events ----------
export function parseEvent(body) { try { const e = JSON.parse(body); return e && typeof e === 'object' && typeof e.w === 'string' ? e : null; } catch { return null; } }
function reduce(evs) {
  const o = { st: null, moods: [], notes: [], sleep: {}, bed: 0, ct: {}, loc: null, av: null, cd: null };
  for (const e of [...evs].sort((a, b) => a.at - b.at)) {
    if (e.w === 'st' && ST.some(s => s.id === e.s)) o.st = { s: e.s, at: e.at };
    else if (e.w === 'mood' && MOODS.some(m => m.id === e.m)) o.moods.push({ m: e.m, at: e.at });
    else if (e.w === 'note' && typeof e.t === 'string') o.notes.push({ t: e.t.slice(0, 140), c: (e.c | 0) & 3, at: e.at });
    else if (e.w === 'dr' && typeof e.p === 'string') o.notes.push({ p: e.p, k: Math.abs(e.k | 0) % INK.length, c: (e.c | 0) & 3, at: e.at });
    else if (e.w === 'bed') o.bed = e.on ? e.at : 0;
    else if (e.w === 'sl' && /^\d{4}-\d\d-\d\d$/.test(e.d) && e.m > 0 && e.m <= 1080) { o.sleep[e.d] = Math.round(e.m); o.bed = 0; }
    else if (e.w === 'ct' && /^\d{4}-\d\d-\d\d$/.test(e.d) && COUNT.some(c => c[0] === e.k) && e.n >= 0) (o.ct[e.d] ||= {})[e.k] = Math.min(999, e.n | 0);
    else if (e.w === 'loc') o.loc = Math.abs(e.a) <= 90 && Math.abs(e.o) <= 180 && typeof e.a === 'number' && typeof e.o === 'number' ? { a: e.a, o: e.o } : null;
    else if (e.w === 'av' && ANIMALS.some(a => a.id === e.a)) o.av = e.a;
    else if (e.w === 'cd' && /^\d{4}-\d\d-\d\d$/.test(e.d)) o.cd = { t: String(e.t || '').slice(0, 30), d: e.d, at: e.at };
  }
  return o;
}
const km = (p, q) => { const r = Math.PI / 180, x = Math.sin((q.a - p.a) * r / 2) ** 2 + Math.cos(p.a * r) * Math.cos(q.a * r) * Math.sin((q.o - p.o) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };

export class Hub {
  constructor(ctx) {
    this.c = ctx; this.open = false; this.pets = []; this.theirs = []; this.mineSrv = []; this.timers = {};
    const el = document.createElement('div'); el.className = 'hub'; el.id = 'hub'; ctx.app.appendChild(el); this.el = el;
    el.innerHTML = '<div class="hscroll" id="hscroll"></div><div class="htabs" id="htabs"></div>';
    this.recalc();
  }
  t(k) { return (TXT[this.c.S.lang] || TXT.uz)[k] ?? TXT.uz[k] ?? k; }
  nm(o) { return o[this.c.S.lang] || o.uz; }
  get net() { return this.c.net(); }
  paired() { return !!this.net?.pair?.b; }
  partner() { return this.c.partnerName(); }
  log() { return (this.c.S.hub ||= { ev: [] }).ev; }
  recalc() {
    const mine = new Map(); for (const e of [...this.log(), ...this.mineSrv]) mine.set(e.i, e);
    this.me = reduce(mine.values()); this.pt = this.paired() ? reduce(this.theirs) : reduce([]);
    // until somebody picks a character: two animals that differ from each other and from the shared pet
    const [base, other] = ['bear', 'bunny', 'cat'].filter(a => a !== this.c.S.animal), second = this.paired() && this.net.pair.b === this.net.uid;
    this.avSet = !!this.me.av; this.me.av ||= second ? other : base; this.pt.av ||= second ? base : other;
  }
  // ---- events ----
  add(e, key) { // key: repeated taps with the same key are sent once, after a pause
    const ev = { ...e, i: Math.random().toString(36).slice(2, 9), at: Date.now() }, log = this.log();
    if (key) { const k = log.findIndex(x => x._k === key); if (k >= 0) log.splice(k, 1); ev._k = key; }
    log.push(ev); if (log.length > 160) log.splice(0, log.length - 160);
    this.c.save(); this.recalc(); this.render();
    if (!key) return this.push(ev);
    clearTimeout(this.timers[key]); this.timers[key] = setTimeout(() => this.push(ev), 1500);
  }
  push(ev) { if (!this.paired()) return; const { at, _k, ...b } = ev; void at; void _k; this.net.send('act', JSON.stringify(b)).catch(() => this.c.toast(this.c.t('e_net'))); }
  row(m) { const e = parseEvent(m.body); if (!e) return null; e.at = Date.parse(m.created_at) || Date.now(); e.i ||= 'm' + m.id; return e; }
  onRow(m) { // live event from the server
    const e = this.row(m); if (!e) return; const mine = m.sender === this.net.uid, list = mine ? this.mineSrv : this.theirs;
    if (list.some(x => x.i === e.i)) return; list.push(e); this.recalc(); this.render();
    if (!mine) { this.announce(e); this.c.onPartner?.(); }
  }
  onRows(rows) { this.theirs = []; this.mineSrv = []; for (const m of rows) { const e = this.row(m); if (e) (m.sender === this.net.uid ? this.mineSrv : this.theirs).push(e); } this.recalc(); this.render(); }
  // just paired: show the partner what this player already has on the board
  async onPair() {
    if (!this.paired()) { this.theirs = []; this.mineSrv = []; this.recalc(); return this.render(); }
    let rows = []; try { rows = await this.net.widgets(); } catch { return this.render(); }
    this.onRows(rows);
    if (!this.mineSrv.length) {
      const M = this.me, d = day(); if (this.avSet) this.send1({ w: 'av', a: M.av });
      if (M.st) this.send1({ w: 'st', s: M.st.s }); const md = M.moods.at(-1); if (md) this.send1({ w: 'mood', m: md.m });
      if (M.sleep[d]) this.send1({ w: 'sl', d, m: M.sleep[d] });
    }
  }
  send1(e) { this.push({ ...e, i: Math.random().toString(36).slice(2, 9) }); }
  announce(e) {
    const n = this.partner(), s = e.w === 'st' && ST.find(x => x.id === e.s);
    const m = s ? [s.img, `${n}: ${this.nm(s)}`] : e.w === 'note' ? ['pin', this.t('newNote').replace('{n}', n)] : e.w === 'dr' ? ['pencil', this.t('newDraw').replace('{n}', n)] : e.w === 'poke' ? ['e1f44b', this.t('poked').replace('{n}', n)] : e.w === 'ct' && e.k === 'miss' && e.n > 0 ? ['e1f97a', `${n}: ${this.t('c_miss')} ×${e.n | 0}`] : null;
    if (!m) return; this.c.toast(`<img src="${FX(m[0])}" alt="" style="width:26px;height:26px;vertical-align:middle"> ${esc(m[1])}`, 2800); this.c.sound.play(e.w === 'poke' ? 'pop' : 'gift'); this.c.haptic('medium');
  }
  // ---- view ----
  show() { this.recalc(); this.open = true; this.el.classList.add('on'); this.render(); }
  hide() { this.open = false; this.el.classList.remove('on'); this.pets.forEach(p => p.destroy()); this.pets = []; }
  ago(at) { const m = Math.floor((Date.now() - at) / 60000); return m < 1 ? this.t('now') : (m < 60 ? `${m} ${this.t('min')}` : m < 1440 ? `${Math.floor(m / 60)} ${this.t('h')}` : `${Math.floor(m / 1440)} ${this.t('d')}`) + ' ' + this.t('ago'); }
  hm(min) { const [h, m] = { uz: [' soat', ' daq'], ru: [' ч', ' мин'], en: ['h', 'm'] }[this.c.S.lang] || ['h', 'm']; return `${Math.floor(min / 60)}${h} ${min % 60}${m}`; }
  render() {
    if (!this.open) return;
    const icon = this.c.icon, S = this.c.S, P = this.paired(), me = this.me, pt = this.pt, pn = P ? esc(this.partner()) : '', myN = esc(this.c.myName()), d = day();
    const card = (cls, title, body, extra = '') => `<section class="w ${cls}">${title ? `<header><b>${title}</b>${extra}</header>` : ''}${body}</section>`;
    const add = (act, label) => `<button class="wadd" data-h="${act}">${label}</button>`;
    const stTile = (o, who, mine) => { const s = o.st && ST.find(x => x.id === o.st.s); return `<button class="w stt" style="--c:${s ? s.c : '#d9cfc4'}" data-h="${mine ? 'status' : P ? 'poke' : 'invite'}"><span class="who">${who}</span><svg class="fig" data-fig="${mine ? 'me' : 'pt'}" viewBox="-190 -430 380 450"></svg>${s ? `<img class="prop" src="${FX(s.img)}" alt="">` : ''}<span class="lbl">${s ? this.nm(s) : mine ? this.t('noSt') : P ? this.t('noStP') : this.t('waitP')}<small>${s ? this.ago(o.st.at) : ''}</small></span></button>`; };
    const days = P ? Math.max(1, Math.ceil((Date.now() - Date.parse(this.net.pair.created_at)) / DAY)) : 0;
    // mood jars
    const jar = o => {
      const L = o.moods.filter(m => Date.now() - m.at < 7 * DAY).slice(-24), n = L.length;
      const balls = L.map((m, i) => { const r = Math.floor(i / 5), c = i % 5, off = r % 2 ? 7 : 0; const x = 21 + c * 14.5 + off * (c < 4 ? 1 : 0.2), y = 103 - r * 13; const md = MOODS.find(q => q.id === m.m); return `<g class="${i === n - 1 ? 'nb' : ''}"><g transform="translate(${x} ${y}) rotate(${(i * 47) % 40 - 20})"><circle r="8" fill="${md.c}" stroke="rgba(60,30,20,.45)" stroke-width="1.2"/><g transform="translate(-6.6 -6.8) scale(.55)" stroke="#4a2c22" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="${FACE[m.m]}"/><path d="M9 9.5h.01M15 9.5h.01"/></g></g></g>`; }).join('');
      const last = L.at(-1), md = last && MOODS.find(q => q.id === last.m);
      return `<svg class="jar" viewBox="0 0 100 122"><path d="M20 22 h60 c0 9 11 11 11 24 v60 q0 11 -11 11 h-60 q-11 0 -11 -11 v-60 c0 -13 11 -15 11 -24z" fill="rgba(255,255,255,.65)" stroke="#4a2c22" stroke-width="3"/>${balls}<rect x="15" y="8" width="70" height="15" rx="6" fill="#ffcf7a" stroke="#4a2c22" stroke-width="3"/><path d="M18 50 v40" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg><i>${md ? this.nm(md) : this.t('emptyJar')}</i>`;
    };
    const notes = [...me.notes.map(n => ({ ...n, by: this.t('me') })), ...pt.notes.map(n => ({ ...n, by: pn }))].sort((a, b) => b.at - a.at).slice(0, 12);
    // sleep
    const q = m => m >= 450 ? 3 : m >= 390 ? 2 : m >= 300 ? 1 : 0, qc = ['#ff6b5e', '#ffb02e', '#7bcf6b', '#27b98f'];
    const ring = (o, who) => { const m = o.sleep[d], k = m ? Math.min(1, m / 540) : 0; return `<div class="sl"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" stroke="rgba(74,44,34,.12)" stroke-width="11"/>${m ? `<circle cx="50" cy="50" r="42" stroke="${qc[q(m)]}" stroke-width="11" stroke-dasharray="${264 * k} 264" transform="rotate(-90 50 50)"/>` : ''}</svg><img src="${FX(o.bed ? 'zzz' : 'e1f634')}" alt=""><b>${who}</b><span style="color:${m ? qc[q(m)] : '#a08a78'}">${o.bed ? this.t('sleepingNow') : m ? this.t('q' + q(m)) : this.t('noData')}</span><small>${m && !o.bed ? this.hm(m) : '&nbsp;'}</small></div>`; };
    // counters
    const mc = me.ct[d] || {}, pc = pt.ct[d] || {};
    const counts = COUNT.map(([k, im]) => { const a = mc[k] || 0, b = pc[k] || 0, w = a + b ? 100 * a / (a + b) : 50; return `<div class="ct"><button class="minus" data-c="${k}" data-n="-1" aria-label="-">−</button><b>${a}</b><button class="cbig" data-c="${k}" data-n="1"><img src="${FX(im)}" alt=""><span>${this.t('c_' + k)}</span></button><b>${P ? b : '·'}</b><div class="vsb"><i style="width:${P ? w : 100}%"></i></div></div>`; }).join('');
    // distance and countdown
    const dk = me.loc && pt.loc ? km(me.loc, pt.loc) : null;
    const cds = [me.cd, pt.cd].filter(Boolean).sort((a, b) => b.at - a.at)[0], left = cds ? Math.round((Date.parse(cds.d + 'T00:00') - Date.parse(d + 'T00:00')) / DAY) : 0;
    const N = S.needs, need = (k, im, v, l) => `<button class="nd" data-go="${k}"><span style="--v:${Math.round(v)}%;--k:${v >= 60 ? '#6fcf7f' : v >= 30 ? '#ffc04d' : '#ff6b5e'}"><img src="${FX(im)}" alt=""></span><b>${l}</b></button>`;
    const y = this.el.querySelector('#hscroll').scrollTop;
    this.pets.forEach(p => p.destroy()); this.pets = [];
    const box = this.el.querySelector('#hscroll');
    box.innerHTML = `<div class="htop"><button class="ava" data-h="avatar" aria-label="${this.t('avatar')}"><svg data-fig="ha" viewBox="-172 -400 344 280"></svg></button><div class="hcen">${P ? `<b>${myN} <img src="${FX('heart')}" alt=""> ${pn}</b><small>${days} ${this.t('daysT')}</small>` : `<h1>BIRGA</h1><small>${myN}</small>`}</div><button class="hset" data-h="settings" aria-label="settings">${icon('gear')}</button></div>
      ${P ? '' : `<button class="winv" data-h="invite"><img src="${FX('love')}" alt=""><span><b>${this.t('invite')}</b><small>${this.t('inviteD')}</small></span><i>${this.t('inviteB')}</i></button>`}
      <div class="hgrid">
      ${stTile(me, this.t('me'), true)}${stTile(pt, pn || '?', false)}
      ${card('full petw', '', `<div class="pname"><b>${esc(S.petName || '')}</b><small>${this.t('care')}</small></div><button class="petroom" data-go="" aria-label="${this.t('petTab')}"><svg viewBox="0 0 360 210" preserveAspectRatio="xMidYMid slice"><rect width="360" height="150" fill="#ffe2b8"/><rect y="150" width="360" height="60" fill="#f7b977"/><rect y="146" width="360" height="7" fill="#fff6e6"/><g stroke="#4a2c22" stroke-width="3.5" stroke-linejoin="round"><path d="M34 20 h64 v66 h-64z" fill="#aee3ff"/><path d="M66 20 v66 M34 53 h64" stroke="#fff" stroke-width="5"/><path d="M34 20 h64 v66 h-64z" fill="none"/><path d="M246 118 v-26 q0 -18 18 -18 h58 q18 0 18 18 v26" fill="#8fd08a"/><path d="M232 158 v-36 q0 -10 11 -10 t11 10 v12 h78 v-12 q0 -10 11 -10 t11 10 v36z" fill="#a5dd9f"/></g><ellipse cx="180" cy="186" rx="104" ry="19" fill="#ff9f8a" stroke="#4a2c22" stroke-width="3"/><g data-fig="pet"></g></svg><span class="pbub">${esc(this.petLine())}</span></button><div class="nds">${need('feed', 'apple', N.hunger, this.t('feed'))}${need('bath', 'soap', N.hygiene, this.t('wash'))}${need('sleep', 'bed', N.energy, this.t('bedB'))}${need('play', 'ball', N.happy, this.t('play'))}</div>`)}
      ${card('full jarw', this.t('jar'), `<div class="two"><div>${jar(me)}<b>${this.t('me')}</b></div><div>${jar(pt)}<b>${pn || '?'}</b></div></div>`, add('mood', '+ ' + this.t('addMood')))}
      ${card('full notew', this.t('notes'), notes.length ? `<div class="notes">${notes.map((n, i) => `<div class="note" style="--n:${NOTE_C[n.c]};--r:${[-3, 2, -1.5, 3][i % 4]}deg">${n.p ? drawSvg(n.p, INK[n.k]) : `<p>${esc(n.t)}</p>`}<small>${n.by} · ${this.ago(n.at)}</small></div>`).join('')}</div>` : `<p class="empty">${this.t('noteEmpty')}</p>`, add('note', this.t('addNote')) + add('draw', this.t('draw')))}
      ${card('full slw', this.t('sleep'), `<div class="two vs">${ring(me, this.t('me'))}<i>VS</i>${ring(pt, pn || '?')}</div><button class="wbtn" data-h="${me.bed ? 'wake' : 'bed'}">${this.t(me.bed ? 'woke' : 'goSleep')}</button>`, add('sleepm', this.t('manual')))}
      ${card('full ctw', this.t('cmp'), `<div class="cth"><b>${this.t('me')}</b><b>${pn || '?'}</b></div>${counts}`)}
      ${card('full gdw', this.t('garden'), this.gardenCard())}
      ${card('distw', this.t('dist'), me.loc ? `<div class="big">${dk == null ? '…' : dk < 2 ? `<small>${this.t('near')}</small>` : `${Math.round(dk).toLocaleString('ru')}<small> ${this.t('km')}</small>`}</div><p>${dk == null ? this.t('distWait') : ''}</p><button class="wlink" data-h="locoff">${this.t('distOff')}</button>` : `<img class="wic" src="${FX('map')}" alt=""><button class="wbtn sm" data-h="loc">${this.t('distOn')}</button><p>${this.t('distNote')}</p>`)}
      ${card('cdw', this.t('cd'), cds ? `<div class="big">${left === 0 ? `<small>${this.t('today')}</small>` : `${Math.abs(left)}<small> ${this.t('d')} ${this.t(left > 0 ? 'left' : 'passed')}</small>`}</div><p>${esc(cds.t)}</p><button class="wlink" data-h="cd">${this.t('edit')}</button>` : `<img class="wic" src="${FX('calendar')}" alt=""><button class="wbtn sm" data-h="cd">${this.t('cdAdd')}</button>`)}
      </div>`;
    this.tabs(this.el.querySelector('#htabs'), 'us');
    box.scrollTop = y;
    this.fig('me', me.av, me.st, {}); if (P) this.fig('pt', pt.av, pt.st, {}); else this.fig('pt', pt.av, null, { ghost: true });
    this.fig('ha', me.av, null, {});
    const p = this.fig('pet', S.animal || 'cat', null, S.outfit); if (p) { p.x = 180; p.y = 194; p.s = 0.36; p.mood = S.mood; if (S.sleeping) p.play('nap'); }
    this.bind();
  }
  status(id) { return ST.find(s => s.id === id); }
  tabs(box, on) {
    box.innerHTML = [['us', 'heart', 'us'], ['pet', 'home', 'petTab'], ['chat', 'chat', 'chatTab']].map(([id, ic, l]) => `<button data-tab="${id}" class="${id === on ? 'on' : ''}">${this.c.icon(ic)}<b>${this.t(l)}</b>${id === 'chat' && this.c.unread() ? `<span class="badge">${this.c.unread()}</span>` : ''}</button>`).join('');
    box.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { this.c.sound.unlock?.(); if (b.dataset.tab === on) return; this.c.sound.play('tab'); if (b.dataset.tab === 'us') this.c.goHub(); if (b.dataset.tab === 'pet') this.c.goPet(); if (b.dataset.tab === 'chat') this.c.goChat(); });
  }
  gardenCard() { // three pots: tap to plant, water, harvest
    const now = Date.now(), G = this.c.garden;
    return `<div class="pots">${this.c.S.plots.slice(0, 3).map((p, i) => { const d = G.def(p.kind), st = p.stage, w = [0, 34, 42, 50, 56, 62, 74][Math.max(0, st)] || 0, im = !p.kind ? '' : st >= 6 ? `assets/furn/${d.fx}.webp` : FX(st <= 2 ? 'seedling' : 'herb'), left = Math.max(0, Math.ceil((p.wateredAt + (d?.ms || G.ms) - now) / 60000)); return `<button data-pot="${i}"><span>${im && st > 0 ? `<img src="${im}" style="width:${w}px;height:${w}px" alt="">` : ''}</span><svg viewBox="0 0 80 56"><path d="M12 16 h56 l-8 34 q-1 4 -5 4 h-30 q-4 0 -5 -4z" fill="#ff9a7a" stroke="#4a2c22" stroke-width="4" stroke-linejoin="round"/><rect x="6" y="4" width="68" height="15" rx="6" fill="#ffb79f" stroke="#4a2c22" stroke-width="4"/></svg><b>${!p.kind ? this.t('plant') : st >= 6 ? this.t('pickIt') : p.needsWater ? this.t('waterIt') : left + ' ' + this.t('min')}</b></button>`; }).join('')}</div>`;
  }
  petLine() { const S = this.c.S, N = S.needs, L = this.c.lines, k = S.sleeping ? null : N.hunger < 35 ? 'hungry' : N.hygiene < 35 ? 'dirty' : N.energy < 25 ? 'sleepy' : N.happy < 30 ? 'bored' : 'hello'; if (!k) return 'Zzz…'; const a = L[k]?.[S.lang] || L[k]?.uz || ['…']; return a[Math.floor(Date.now() / 60000) % a.length]; }
  fig(where, animal, st, outfit) {
    const g = this.el.querySelector(`[data-fig="${where}"]`); if (!g) return null;
    const cfg = ANIMALS.find(a => a.id === animal) || ANIMALS[0], p = new Pet(cfg, g);
    p.x = 0; p.y = 0; p.s = 1; p.setOutfit({ hat: 'none', glasses: 'none', shirt: 'none', neck: 'none', back: 'none', ...(where === 'pet' ? outfit : cfg.outfit?.neck ? { neck: cfg.outfit.neck } : {}) }, WARDROBE.find(w => w.slot === 'shirt').items);
    if (outfit.ghost) g.style.opacity = 0.25;
    const s = st && ST.find(x => x.id === st.s); if (s) { p._act = s.act; p._next = 0; }
    p.update(0); this.pets.push(p); return p;
  }
  update(dt) {
    if (!this.open) return;
    for (const p of this.pets) { // play the status action, rest, play again
      if (p._act && !p.has(p._act) && (p._next -= dt) <= 0) { p.play(p._act); p._next = 1.6; }
      p.update(dt);
    }
  }
  bind() {
    this.el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { this.c.sound.unlock?.(); this.c.sound.play('click'); this.c.haptic('light'); this.act(b.dataset.h); });
    this.el.querySelectorAll('[data-pot]').forEach(b => b.onclick = () => { this.c.sound.unlock?.(); this.pot(+b.dataset.pot); });
    this.el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { this.c.sound.unlock?.(); this.c.goPet(b.dataset.go); });
    this.el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const k = b.dataset.c, d = day(), n = Math.max(0, (this.me.ct[d]?.[k] || 0) + +b.dataset.n); this.c.sound.unlock?.(); this.c.sound.play('pop'); this.c.haptic('light'); this.add({ w: 'ct', d, k, n }, `ct:${d}:${k}`); });
  }
  pot(i) { const p = this.c.S.plots[i]; if (!p.kind || p.stage >= 6 || !p.needsWater) this.c.garden.tap(i); else this.c.garden.water(i); this.render(); }
  act(h) {
    const t = k => this.t(k), sheet = this.c.sheet, close = this.c.closeSheet;
    if (h === 'invite') return this.c.goChat();
    if (h === 'settings') return this.c.settings();
    if (h === 'poke') { if (Date.now() - (this.lastPoke || 0) < 3000) return; this.lastPoke = Date.now(); this.send1({ w: 'poke' }); this.pets[1]?.play('happyTap'); return this.c.toast(`<img src="${FX('e1f44b')}" alt="" style="width:26px;height:26px;vertical-align:middle"> ${t('pokeSent')}`); }
    if (h === 'status') {
      const card = sheet(t('stTitle'), `<div class="scroll"><div class="sts">${ST.map(s => `<button data-s="${s.id}" style="--c:${s.c}" class="${this.me.st?.s === s.id ? 'sel' : ''}"><img src="${FX(s.img)}" alt=""><b>${this.nm(s)}</b></button>`).join('')}</div></div>`);
      card.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { close(); this.add({ w: 'st', s: b.dataset.s }); this.c.reward(); });
    }
    if (h === 'mood') {
      const card = sheet(t('jar'), `<div class="scroll"><div class="moods">${MOODS.map(m => `<button class="mood" style="--c:${m.c}" data-m="${m.id}"><i><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="${FACE[m.id]}"/><path d="M9 9.5h.01M15 9.5h.01"/></svg></i>${esc(this.nm(m))}</button>`).join('')}</div></div>`);
      card.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { close(); this.c.setMood(b.dataset.m); this.add({ w: 'mood', m: b.dataset.m }); });
    }
    if (h === 'avatar') {
      const card = sheet(t('avatar'), `<div class="scroll"><div class="avs">${ANIMALS.map(a => `<button data-a="${a.id}" class="${a.id === this.me.av ? 'sel' : ''}"><svg data-av="${a.id}" viewBox="-190 -510 380 530"></svg><b>${esc(this.nm(a.label))}</b></button>`).join('')}</div></div>`);
      for (const a of ANIMALS) { const p = new Pet(a, card.querySelector(`[data-av="${a.id}"]`)); p.x = 0; p.y = 0; p.s = 1; p.setOutfit({ neck: a.outfit?.neck || 'none' }); p.update(0); }
      card.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { close(); this.add({ w: 'av', a: b.dataset.a }); });
    }
    if (h === 'note') {
      let c = Math.floor(Math.random() * 4);
      const card = sheet(t('notes'), `<textarea class="ntext" maxlength="140" placeholder="${t('noteP')}" style="background:${NOTE_C[c]}"></textarea><div class="ncol">${NOTE_C.map((x, i) => `<button data-n="${i}" style="background:${x}" aria-label="color"></button>`).join('')}</div><div class="cta"><button class="btn green" id="nsend">${t('send')}</button></div>`);
      const tx = card.querySelector('textarea'); card.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { c = +b.dataset.n; tx.style.background = NOTE_C[c]; });
      card.querySelector('#nsend').onclick = () => { const v = tx.value.trim(); if (!v) return; close(); this.add({ w: 'note', t: v, c }); this.c.reward(); };
    }
    if (h === 'draw') this.drawSheet();
    if (h === 'bed') { this.add({ w: 'bed', on: 1 }); this.add({ w: 'st', s: 'nap' }); }
    if (h === 'wake') { const m = Math.round((Date.now() - this.me.bed) / 60000); if (m < 20) { this.add({ w: 'bed', on: 0 }); this.c.toast(t('sleepShort')); } else this.add({ w: 'sl', d: day(), m: Math.min(1080, m) }); this.add({ w: 'st', s: 'free' }); }
    if (h === 'sleepm') {
      let m = this.me.sleep[day()] || 480; const card = sheet(t('sleep'), `<p class="empty">${t('slept')}</p><div class="stepper"><button data-d="-15">−</button><b id="slv">${this.hm(m)}</b><button data-d="15">+</button></div><div class="cta"><button class="btn green" id="slok">${t('saveB')}</button></div>`);
      card.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { m = Math.max(15, Math.min(1080, m + +b.dataset.d)); card.querySelector('#slv').textContent = this.hm(m); });
      card.querySelector('#slok').onclick = () => { close(); this.add({ w: 'sl', d: day(), m }); this.c.reward(); };
    }
    if (h === 'cd') {
      const cur = [this.me.cd, this.pt.cd].filter(Boolean).sort((a, b) => b.at - a.at)[0];
      const card = sheet(t('cd'), `<input class="name" id="cdn" maxlength="30" placeholder="${t('cdName')}" value="${esc(cur?.t || '')}"><input class="name" id="cdd" type="date" value="${esc(cur?.d || '')}"><div class="cta"><button class="btn green" id="cdok">${t('saveB')}</button></div>`);
      card.querySelector('#cdok').onclick = () => { const d = card.querySelector('#cdd').value; if (!d) return; const n = card.querySelector('#cdn').value.trim(); close(); this.add({ w: 'cd', t: n, d }); };
    }
    if (h === 'locoff') this.add({ w: 'loc', a: null });
    if (h === 'loc') {
      const card = sheet(t('dist'), `<p class="empty">${t('geoAsk')}</p><div class="cta"><button class="btn gray" id="gno">${t('cancel')}</button><button class="btn green" id="gok">${t('ok')}</button></div>`);
      card.querySelector('#gno').onclick = close; card.querySelector('#gok').onclick = () => { close(); this.locate(); };
    }
  }
  locate() {
    const done = (a, o) => this.add({ w: 'loc', a: Math.round(a * 100) / 100, o: Math.round(o * 100) / 100 }), fail = () => this.c.toast(this.t('geoErr'));
    const L = this.c.tg?.LocationManager;
    if (L && this.c.tg.isVersionAtLeast?.('8.0')) { const go = () => L.getLocation(p => p ? done(p.latitude, p.longitude) : fail()); try { return L.isInited ? go() : L.init(go); } catch { /* fall through to the browser */ } }
    if (!navigator.geolocation) return fail();
    navigator.geolocation.getCurrentPosition(p => done(p.coords.latitude, p.coords.longitude), fail, { timeout: 12000, maximumAge: 600000 });
  }
  drawSheet() {
    let k = 1, c = Math.floor(Math.random() * 4), strokes = [], cur = null;
    const enc = () => strokes.map(s => s.map(([x, y]) => B64[x] + B64[y]).join('')).join('.');
    const card = this.c.sheet(this.t('draw'), `<div class="dpad" style="background:${NOTE_C[c]}"><svg viewBox="0 0 64 64" class="doodle"></svg></div><div class="ncol">${INK.map((x, i) => `<button data-k="${i}" style="background:${x}" aria-label="ink"></button>`).join('')}</div><div class="cta"><button class="btn gray" id="dclr">${this.t('clear')}</button><button class="btn green" id="dsend">${this.t('send')}</button></div>`);
    const pad = card.querySelector('.dpad'), svg = pad.querySelector('svg');
    const paint = () => { svg.innerHTML = strokes.map(s => `<path d="M${s.map(q => q.join(' ')).join('L')}${s.length === 1 ? 'l.1 0' : ''}" stroke="${INK[k]}"/>`).join(''); };
    const pt = e => { const r = pad.getBoundingClientRect(), f = v => Math.max(0, Math.min(63, Math.round(v * 63))); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; };
    pad.onpointerdown = e => { if (enc().length > MAX_DRAW) return this.c.toast(this.t('full')); pad.setPointerCapture(e.pointerId); cur = [pt(e)]; strokes.push(cur); paint(); };
    pad.onpointermove = e => { if (!cur) return; const q = pt(e), l = cur.at(-1); if (Math.hypot(q[0] - l[0], q[1] - l[1]) < 2.5) return; if (enc().length > MAX_DRAW) { cur = null; return this.c.toast(this.t('full')); } cur.push(q); paint(); };
    pad.onpointerup = pad.onpointercancel = () => { cur = null; };
    card.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { k = +b.dataset.k; paint(); });
    card.querySelector('#dclr').onclick = () => { strokes = []; paint(); };
    card.querySelector('#dsend').onclick = () => { if (!strokes.length) return; const p = enc(); this.c.closeSheet(); this.add({ w: 'dr', p, k, c }); this.c.reward(); };
  }
}
