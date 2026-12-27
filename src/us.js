// BIRGA — "Today": the small daily ritual for two. A shared streak, one question a day, a kind word, the promise.
// Everything travels as board rows {"w":…}, so it needs no new tables. Kept short on purpose: two minutes a day.
import { okPic } from './face.js?v=22';
import { Pet } from './pet.js?v=22';
import { ANIMALS } from './data.js?v=22';
import { QUESTIONS, KIND } from './questions.js?v=22';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const shift = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n, 12)); };
const DAY = /^\d{4}-\d\d-\d\d$/;
// Days on which both cared, counted back from today. One missed day a week is forgiven for free; today never breaks it.
export function streak(mine, theirs, today) {
  const M = new Set(mine), T = new Set(theirs), both = d => M.has(d) && T.has(d); let n = 0, d = today, saved = [], last = null;
  if (both(d)) { n++; last = d; } d = shift(d, -1);
  for (let i = 0; i < 3000; i++, d = shift(d, -1)) {
    if (both(d)) { n++; last = d; continue; }
    const near = saved.at(-1); if (both(shift(d, -1)) && (!near || near >= shift(d, 7))) { saved.push(d); continue; } break;
  }
  return { n, saved: saved.filter(x => last && x > last), today: both(today) };
}
export const questionOf = (pair, key) => { let h = 7; for (const c of String(pair || 'solo')) h = (h * 31 + c.charCodeAt(0)) >>> 0; const [y, m, d] = key.split('-').map(Number); return (h + Math.round(Date.UTC(y, m - 1, d) / 864e5)) % QUESTIONS.length; };

const TX = {
  uz: { title: 'Bugun', days: 'kun birga', start: 'Bugun ikkalangiz jonivorga qarasangiz, birinchi kun yonadi', forgive: 'Haftada bir kun o‘tkazib yuborsangiz ham, olov o‘chmaydi', kept: 'Olov saqlab qolindi', t1: 'Jonivorga qarang', t2: 'Savolga javob bering', t3: 'Iliq gap yuboring', all: 'Ikkalangiz bajardingiz!', take: 'Olish', taken: 'Bugun olindi', q: 'Kun savoli', ph: 'Javobingiz…', send: 'Yuborish', wait: '{p} javob yozsa, shu yerda ko‘rinadi', hid: '{p} javob berdi! O‘zingiz yozsangiz ochiladi', old: 'Oldingi javoblar', kind: '{p}ga iliq gap', kindp: 'O‘zingiz yozing…', kindok: '{n} uni yetkazadi 💌', kinds: 'Bugun yubordingiz', got: '{p}dan xat keldi', thanks: 'Rahmat', solo: 'Bular ikki kishi uchun. Sherigingizni chaqiring!', inv: 'Taklif qilish', oath: 'Va’da', oathgo: 'Va’dani imzolang', o0: 'Bizning va’da', o1: 'Biz {n}ga birga qaraymiz.', o2: 'Navbat bilan ovqat beramiz.', o3: 'Bir-birimizni kutib qolmaymiz.', o4: 'Va har kuni bir og‘iz iliq gap aytamiz.', sign: 'Barmog‘ingiz bilan imzo qo‘ying', clear: 'Tozalash', seal: 'Muhr bosish', half: '{p} imzosi kutilmoqda', done: 'Va’da kuchga kirdi!', save: 'Rasmini saqlash', me: 'Siz', left: 'Bugun yana: ' },
  ru: { title: 'Сегодня', days: 'дн. вместе', start: 'Позаботьтесь сегодня оба, и огонёк загорится', forgive: 'Один пропуск в неделю не гасит огонёк', kept: 'Огонёк сохранён', t1: 'Позаботьтесь о питомце', t2: 'Ответьте на вопрос', t3: 'Скажите тёплое слово', all: 'Вы оба справились!', take: 'Забрать', taken: 'Сегодня получено', q: 'Вопрос дня', ph: 'Ваш ответ…', send: 'Отправить', wait: 'Ответ {p} появится здесь', hid: '{p} уже ответил(а)! Напишите свой, и он откроется', old: 'Прошлые ответы', kind: 'Тёплое слово для {p}', kindp: 'Своими словами…', kindok: '{n} передаст его 💌', kinds: 'Сегодня вы отправили', got: 'Письмо от {p}', thanks: 'Спасибо', solo: 'Это для двоих. Позовите своего человека!', inv: 'Пригласить', oath: 'Обещание', oathgo: 'Подпишите обещание', o0: 'Наше обещание', o1: 'Мы вместе заботимся о {n}.', o2: 'Кормим по очереди.', o3: 'Не заставляем друг друга ждать.', o4: 'И каждый день говорим тёплое слово.', sign: 'Распишитесь пальцем', clear: 'Стереть', seal: 'Поставить печать', half: 'Ждём подпись {p}', done: 'Обещание в силе!', save: 'Сохранить картинку', me: 'Вы', left: 'Осталось: ' },
  en: { title: 'Today', days: 'days together', start: 'Care for your pet today, both of you, and the flame lights up', forgive: 'One missed day a week never puts it out', kept: 'Flame saved', t1: 'Care for your pet', t2: 'Answer the question', t3: 'Say something kind', all: 'You both did it!', take: 'Collect', taken: 'Collected today', q: 'Question of the day', ph: 'Your answer…', send: 'Send', wait: '{p}’s answer will show up here', hid: '{p} has answered! Write yours to open it', old: 'Earlier answers', kind: 'A kind word for {p}', kindp: 'In your own words…', kindok: '{n} will deliver it 💌', kinds: 'You sent today', got: 'A letter from {p}', thanks: 'Thank you', solo: 'This is for two. Call your person!', inv: 'Invite', oath: 'Promise', oathgo: 'Sign the promise', o0: 'Our promise', o1: 'We take care of {n} together.', o2: 'We take turns feeding.', o3: 'We don’t keep each other waiting.', o4: 'And we say something kind every day.', sign: 'Sign with your finger', clear: 'Clear', seal: 'Stamp it', half: 'Waiting for {p} to sign', done: 'The promise is on!', save: 'Save the picture', me: 'You', left: 'Left today: ' },
};
export const flame = (n, lit = true) => `<svg class="flm" viewBox="0 0 60 72"><path d="M30 3 C34 18 52 24 52 45 C52 60 42 69 30 69 C18 69 8 60 8 45 C8 34 15 29 18 20 C22 24 23 27 23 31 C28 24 31 14 30 3z" fill="${lit ? '#ff8a3c' : '#d9cbbd'}" stroke="${lit ? '#c2521c' : '#a8988a'}" stroke-width="4" stroke-linejoin="round"/><path d="M30 34 C33 42 42 45 42 54 C42 61 37 65 30 65 C23 65 18 61 18 54 C18 47 27 43 30 34z" fill="${lit ? '#ffd95c' : '#f0e8df'}"/><g fill="#5b3420"><circle cx="24" cy="53" r="2.6"/><circle cx="36" cy="53" r="2.6"/></g><path d="M26.5 57.5 q3.5 3 7 0" stroke="#5b3420" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`.replace(/(\.\d)00/g, '$1');
const seal = `<svg class="osl" viewBox="0 0 80 80"><path d="${Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 32 : 38, a = i * Math.PI / 12; return (i ? 'L' : 'M') + (40 + Math.cos(a) * r).toFixed(1) + ' ' + (40 + Math.sin(a) * r).toFixed(1); }).join(' ')}z" fill="#e8505f"/><circle cx="40" cy="40" r="26" fill="none" stroke="#fff" stroke-width="2.5"/><g fill="#fff"><ellipse cx="40" cy="47" rx="11" ry="9"/><circle cx="27" cy="37" r="5"/><circle cx="36" cy="29" r="5"/><circle cx="46" cy="29" r="5"/><circle cx="54" cy="37" r="5"/></g></svg>`;

export class Us {
  constructor(ctx) { this.c = ctx; }
  get S() { return this.c.S; }
  t(k) { const s = (TX[this.S.lang] || TX.uz)[k]; return s.replace('{p}', esc(this.c.partner() || '')).replace('{n}', esc(this.S.petName || '')); }
  get d() { // kept per room, and started afresh when the room gets another partner
    const id = this.c.pair()?.b ? this.c.pair().id : ''; let u = this.S.us; if (!u || (id && u.pid && u.pid !== id)) u = this.S.us = { pid: id, me: [], pt: [], qa: {}, kind: {}, oath: {}, paid: '', seen: '' }; if (id && !u.pid) u.pid = id; return u;
  }
  get on() { return !!this.c.pair()?.b; }
  streak() { return streak(this.d.me, this.d.pt, dayKey()); }
  send(e) { if (this.on) this.c.send(e); }
  add(list, day) { if (!list.includes(day)) { list.push(day); list.sort(); if (list.length > 800) list.shift(); return true; } return false; }
  checkin() { const k = dayKey(); if (!this.on || !this.add(this.d.me, k)) return; this.send({ w: 'in', d: k }); this.done(); }
  // rows from the server: mine come back too (another phone, a fresh install)
  rows(list, mine) {
    let hit = false; for (const m of list) {
      let e; try { e = JSON.parse(m.body); } catch { continue; } const me = mine(m), w = me ? 'me' : 'pt', D = this.d;
      if (e.w === 'in' && DAY.test(e.d)) hit = this.add(D[w], e.d) || hit;
      else if (e.w === 'qa' && DAY.test(e.d) && typeof e.t === 'string') { const q = D.qa[e.d] ||= {}; if (q[w] !== e.t) { q[w] = e.t.slice(0, 240); hit = true; } }
      else if (e.w === 'co' && DAY.test(e.d) && typeof e.t === 'string') { const q = D.kind[e.d] ||= {}; if (q[w] !== e.t) { q[w] = e.t.slice(0, 160); hit = true; } }
      else if (e.w === 'nm' && !me && typeof e.v === 'string' && e.v.trim()) { const v = e.v.trim().slice(0, 24); if (D.nm !== v) { D.nm = v; hit = true; } if (typeof e.p === 'string') { const p = okPic(e.p); if ((D.ph || '') !== p) { D.ph = p; hit = true; } } }
      else if (e.w === 'gs' && !me && /^[a-z]{3,8}$/.test(e.g) && e.v > 0 && e.v < 1e6) { const G = D.gm ||= {}; if (!(G[e.g] >= e.v)) { G[e.g] = Math.floor(e.v); hit = true; } }
      else if (e.w === 'oath' && typeof e.p === 'string' && /^[ML\d ]{4,420}$/.test(e.p)) { if (D.oath[w] !== e.p) { D.oath[w] = e.p; hit = true; } }
    }
    if (!hit) return; for (const k of ['qa', 'kind']) { const o = this.d[k], ks = Object.keys(o).sort(); while (ks.length > 60) delete o[ks.shift()]; } this.c.save(); this.c.changed(); if (this.shown() && ![...this.card.querySelectorAll('textarea')].some(x => x.value)) this.show(true); this.letter();
  }
  shown() { return !!this.card?.querySelector('.us') && this.card.parentElement.classList.contains('on'); }
  tasks() { const k = dayKey(), D = this.d, q = D.qa[k] || {}, c = D.kind[k] || {}; return [['t1', D.me.includes(k), D.pt.includes(k)], ['t2', !!q.me, !!q.pt], ['t3', !!c.me, !!c.pt]]; }
  ready() { return this.on && this.d.paid !== dayKey() && this.tasks().every(t => t[1] && t[2]); }
  todo() { return this.on ? this.tasks().filter(t => !t[1]).length + (this.ready() ? 1 : 0) + (this.d.oath.me ? 0 : 1) : 0; }
  done() { this.c.save(); this.c.changed(); }
  letter() { // the pet brings the partner's words, once
    const k = dayKey(), t = this.d.kind[k]?.pt; if (!t || this.d.seen === k || !this.c.free() || document.querySelector('.uslet')) return; this.d.seen = k; this.c.save();
    const el = document.createElement('div'); el.className = 'uslet'; el.innerHTML = `<div class="box"><svg class="pp" viewBox="-190 -510 380 530"></svg><h3>${this.t('got')}</h3><p>${esc(t)}</p><button>${this.t('thanks')} 💗</button></div>`; this.c.app.appendChild(el); this.pet(el.querySelector('.pp'), this.S.animal, this.S.outfit); this.c.sound.play('love'); el.querySelector('button').onclick = () => { el.remove(); this.c.love(); };
  }
  pet(svg, id, outfit = {}) { const p = new Pet(ANIMALS.find(a => a.id === id) || ANIMALS[0], svg); p.x = p.y = 0; p.s = 1; p.setOutfit({ hat: 'none', glasses: 'none', shirt: 'none', neck: 'none', back: 'none', ...outfit }, this.c.shirts); p.play('reactLove'); p.update(0.4); }
  show(again) {
    const k = dayKey(), L = this.S.lang, D = this.d, st = this.streak(), y = again ? this.card?.querySelector('.scroll')?.scrollTop || 0 : 0, Q = QUESTIONS[questionOf(this.on ? this.c.pair().id : '', k)], q = D.qa[k] || {}, c = D.kind[k] || {}, P = esc(this.c.partner() || ''), T = this.tasks();
    const week = Array.from({ length: 7 }, (_, i) => shift(k, i - 6)), wd = { uz: ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'], ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], en: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] }[L];
    const old = Object.keys(D.qa).filter(x => x !== k && D.qa[x].me && D.qa[x].pt).sort().reverse().slice(0, 20);
    const body = `<div class="scroll us"><section class="uf">${flame(st.n, st.n > 0)}<div><b>${st.n}</b> ${this.t('days')}<small>${st.n ? this.t(st.saved.length ? 'kept' : 'forgive') : this.t('start')}</small></div></section>
      <div class="uw">${week.map(x => { const a = D.me.includes(x), b = D.pt.includes(x), s = st.saved.includes(x); return `<span class="${a && b ? 'on' : s ? 'sv' : ''} ${x === k ? 'td' : ''}"><i>${a && b ? '🔥' : s ? '❄️' : `<u class="${a ? 'y' : ''}"></u><u class="${b ? 'y' : ''}"></u>`}</i>${wd[new Date(x + 'T12:00').getDay()]}</span>`; }).join('')}</div>
      ${this.on ? '' : `<button class="btn green" data-u="inv">${this.t('inv')}</button><p class="rsub">${this.t('solo')}</p>`}
      ${this.on && !D.oath.me ? `<button class="uoath" data-u="oath">${seal}<b>${this.t('oathgo')}</b></button>` : ''}
      ${this.on ? `<section class="ut">${T.map(([n, a, b]) => `<div><b>${this.t(n)}</b><span class="${a ? 'y' : ''}">${this.t('me')}</span><span class="${b ? 'y' : ''}">${P}</span></div>`).join('')}<button class="btn ${this.ready() ? 'green' : 'gray'}" data-u="take" ${this.ready() ? '' : 'disabled'}>${D.paid === k ? this.t('taken') : `${this.ready() ? this.t('all') + ' ' : ''}<span class="coin"></span>+60`}</button></section>` : ''}
      <section class="uq"><h4>${this.t('q')}</h4><p>${esc(Q[L] || Q.uz)}</p>${q.me ? `<div class="ua me"><small>${this.t('me')}</small>${esc(q.me)}</div>` : `<textarea maxlength="200" rows="2" placeholder="${this.t('ph')}"></textarea><button class="btn" data-u="qa">${this.t('send')}</button>`}${this.on ? (q.pt ? (q.me ? `<div class="ua"><small>${P}</small>${esc(q.pt)}</div>` : `<p class="uh">🔒 ${this.t('hid')}</p>`) : q.me ? `<p class="uh">${this.t('wait')}</p>` : '') : ''}</section>
      ${this.on ? `<section class="uk"><h4>${this.t('kind')}</h4>${c.me ? `<div class="ua me"><small>${this.t('kinds')}</small>${esc(c.me)}</div>` : `<div class="uc">${KIND[L].map((x, i) => `<button data-c="${i}">${esc(x)}</button>`).join('')}</div><textarea maxlength="140" rows="1" placeholder="${this.t('kindp')}"></textarea><button class="btn" data-u="co">${this.t('send')}</button>`}</section>` : ''}
      ${D.oath.me ? `<button class="uoath" data-u="oath">${seal}<b>${this.t('oath')}</b></button>` : ''}
      ${old.length ? `<section class="uq"><h4>${this.t('old')}</h4>${old.map(x => `<details><summary>${esc(QUESTIONS[questionOf(this.on ? this.c.pair().id : '', x)][L])}</summary><div class="ua me"><small>${this.t('me')}</small>${esc(D.qa[x].me)}</div><div class="ua"><small>${P}</small>${esc(D.qa[x].pt)}</div></details>`).join('')}</section>` : ''}</div>`;
    const card = this.card = this.c.sheet(`${flame(1)} ${this.t('title')}`, body), on = (s, f) => card.querySelectorAll(s).forEach(b => b.onclick = () => f(b)); card.querySelector('.scroll').scrollTop = y;
    on('[data-c]', b => { card.querySelector('.uk textarea').value = b.textContent; card.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); this.c.sound.play('click'); });
    on('[data-u]', b => { const u = b.dataset.u; this.c.sound.play('click'); if (u === 'inv') { this.c.closeSheet(); return this.c.invite(); } if (u === 'oath') { this.c.closeSheet(); return this.oath(); }
      if (u === 'take') { if (!this.ready()) return; D.paid = k; this.c.pay(60); this.c.sound.play('levelup'); this.c.haptic('success'); this.done(); return this.show(true); }
      const v = card.querySelector(u === 'qa' ? '.uq textarea' : '.uk textarea').value.trim().replace(/\s+/g, ' '); if (!v) return; (D[u === 'qa' ? 'qa' : 'kind'][k] ||= {}).me = v; this.send({ w: u, d: k, t: v }); this.c.sound.play('gift'); this.c.haptic('success'); if (u === 'co') this.c.toast(this.t('kindok')); this.done(); this.show(true); });
  }
  // ---- the promise ----
  paper(D, P) { const s = (p, x, label) => `<g transform="translate(${x} 292)">${p ? `<path d="${p}" transform="scale(1.2)" fill="none" stroke="#3a4f9a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` : ''}<path d="M0 64 h120" stroke="#c9a273" stroke-width="2"/><text x="60" y="82" text-anchor="middle" font-size="13" font-weight="800" fill="#8a5a36">${esc(label)}</text></g>`;
    return `<rect x="14" y="14" width="332" height="432" rx="22" fill="#fff6de" stroke="#e2b77c" stroke-width="5"/><rect x="26" y="26" width="308" height="408" rx="14" fill="none" stroke="#f0d3a0" stroke-width="2" stroke-dasharray="6 6"/><g font-family="Nunito,sans-serif" fill="#5b3420"><text x="180" y="70" text-anchor="middle" font-size="25" font-weight="900">${this.t('o0')}</text>${['o1', 'o2', 'o3', 'o4'].map((o, i) => `<text x="180" y="${186 + i * 25}" text-anchor="middle" font-size="14.5" font-weight="800">${this.t(o)}</text>`).join('')}${s(D.oath.me, 44, this.c.me())}${s(D.oath.pt, 196, P)}</g><svg class="opet" x="130" y="76" width="100" height="92" viewBox="-190 -510 380 530"></svg>${D.oath.me && D.oath.pt ? `<svg x="143" y="348" width="74" height="74" viewBox="0 0 80 80">${seal.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><text x="180" y="425" text-anchor="middle" font-family="Nunito,sans-serif" font-size="11" font-weight="900" fill="#c2521c">BIRGA</text>` : ''}`.replace(/(\.\d)00/g, '$1'); }
  oath() {
    document.querySelector('.oath')?.remove(); const D = this.d, el = document.createElement('div'); el.className = 'oath'; const P = this.c.partner() || '…';
    el.innerHTML = `<button class="hx" aria-label="x">${this.c.icon('x')}</button><svg class="opaper" viewBox="0 0 360 460" xmlns="http://www.w3.org/2000/svg">${this.paper(D, P)}</svg>${D.oath.me ? `<p>${this.t(D.oath.pt ? 'done' : 'half')}</p>${D.oath.pt ? `<button class="btn green" data-v>${this.t('save')}</button>` : ''}` : `<p>${this.t('sign')}</p><svg class="osign" viewBox="0 0 100 50"><path d="M8 42 h84" stroke="#e2c79e" stroke-width="1"/><path class="ln" fill="none" stroke="#3a4f9a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="obt"><button class="btn gray" data-c>${this.t('clear')}</button><button class="btn green" data-s disabled>${this.t('seal')}</button></div>`}`;
    this.c.app.appendChild(el); this.pet(el.querySelector('.opet'), this.S.animal, this.S.outfit); el.querySelector('.hx').onclick = () => el.remove(); el.querySelector('[data-v]')?.addEventListener('click', () => { const v = el.querySelector('.opaper'), r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); for (const [k, x] of [['width', 360], ['height', 460], ['fill', '#ffcfa6']]) r.setAttribute(k, x); v.prepend(r); this.c.picture(v); });
    const pad = el.querySelector('.osign'); if (!pad) return; const ln = pad.querySelector('.ln'), ok = el.querySelector('[data-s]'); let d = '', n = 0, last = null;
    const at = e => { const r = pad.getBoundingClientRect(); return [Math.round(Math.max(1, Math.min(99, (e.clientX - r.left) / r.width * 100))), Math.round(Math.max(1, Math.min(49, (e.clientY - r.top) / r.height * 50)))]; };
    const put = (c, q) => { if (d.length > 400) return; d += c + q.join(' '); n++; last = q; ln.setAttribute('d', d); ok.disabled = n < 6; };
    pad.onpointerdown = e => { try { pad.setPointerCapture(e.pointerId); } catch { /* fine without */ } put('M', at(e)); }; pad.onpointermove = e => { if (!last || !(e.buttons || e.pointerType === 'touch')) return; const q = at(e); if (Math.hypot(q[0] - last[0], q[1] - last[1]) >= 4) put('L', q); }; pad.onpointerup = () => { last = null; };
    el.querySelector('[data-c]').onclick = () => { d = ''; n = 0; ln.setAttribute('d', ''); ok.disabled = true; }; ok.onclick = () => { D.oath.me = d; this.send({ w: 'oath', p: d }); this.c.sound.play('levelup'); this.c.haptic('heavy'); this.done(); this.oath(); document.querySelector('.oath').classList.add('stamped'); };
  }
}
