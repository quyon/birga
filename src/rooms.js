// BIRGA — private rooms. Each room is a home of its own: pet, furniture, garden, partner and chat.
// Coins, food and the wardrobe belong to the player and go along. Rooms never show in each other.
import { Pet } from './pet.js?v=29';
import { ANIMALS } from './data.js?v=29';
export const ROOM_KEYS = ['animal', 'petName', 'needs', 'last', 'bladder', 'outfit', 'mood', 'sleeping', 'lampOn', 'xp', 'level', 'furn', 'furnAt', 'us', 'prevFurn', 'plots', 'beds', 'tree', 'hive', 'hub', 'chatSeen', 'myName', 'pairId', 'care', 'fed', 'talk', 'created'];
export const MAX_ROOMS = 6;
const KIND = { love: 'hearts', friend: 'smileface', family: 'house', other: 'sparkles' };
const IMG = k => `assets/fx/${{ love: 'love', friend: 'party', family: 'window', other: 'sparkles' }[k] || 'love'}.webp`;
const TX = {
  uz: { title: 'Xonalarim', sub: 'Har xona alohida: o‘z jonivori, o‘z chati. Bir xonadagi odam boshqasini ko‘rmaydi.', add: 'Yangi xona', here: 'Shu yerdasiz', alone: 'Hali yolg‘iz', name: 'Xona nomi', love: 'Sevgilim', friend: 'Do‘stim', family: 'Oilam', other: 'Boshqa', make: 'Xona ochish', del: 'Xonani o‘chirish', sure: 'Jonivor, chat va suratlar ikkalangizda ham o‘chadi. O‘chirilsinmi?', yes: 'Ha, o‘chirish', no: 'Yo‘q', main: 'Bizning uy', inv: 'Sizni yangi xonaga taklif qilishdi!', invD: 'Bu alohida xona bo‘ladi, hozirgi xonangiz joyida qoladi.', go: 'Kirish', full: 'Xonalar soni 6 tadan oshmaydi' },
  ru: { title: 'Мои комнаты', sub: 'У каждой комнаты свой питомец и свой чат. Люди из одной комнаты не видят другую.', add: 'Новая комната', here: 'Вы здесь', alone: 'Пока один', name: 'Название', love: 'Любимый человек', friend: 'Друг', family: 'Семья', other: 'Другое', make: 'Открыть комнату', del: 'Удалить комнату', sure: 'Питомец, чат и фото удалятся у вас обоих. Удалить?', yes: 'Да, удалить', no: 'Нет', main: 'Наш дом', inv: 'Вас пригласили в новую комнату!', invD: 'Это отдельная комната, нынешняя останется на месте.', go: 'Войти', full: 'Не больше 6 комнат' },
  en: { title: 'My rooms', sub: 'Each room has its own pet and its own chat. People in one room never see another.', add: 'New room', here: 'You are here', alone: 'Alone so far', name: 'Room name', love: 'My love', friend: 'My friend', family: 'My family', other: 'Other', make: 'Open the room', del: 'Delete room', sure: 'The pet, chat and photos disappear for both of you. Delete?', yes: 'Yes, delete', no: 'No', main: 'Our home', inv: 'You’re invited to a new room!', invD: 'It is a separate room, your current one stays as it is.', go: 'Enter', full: 'Six rooms at most' },
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export class Rooms {
  constructor(ctx) { this.c = ctx; this.unread = {}; const S = ctx.S; S.rooms ||= { cur: 'r1', list: [{ id: 'r1', title: '', kind: 'love' }] }; if (!this.cur()) S.rooms.cur = S.rooms.list[0].id; }
  get S() { return this.c.S; }
  t(k) { return (TX[this.S.lang] || TX.uz)[k]; }
  cur() { return this.S.rooms.list.find(r => r.id === this.S.rooms.cur); }
  title(r = this.cur()) { return r?.title || this.t('main'); }
  others() { return this.S.rooms.list.filter(r => r.id !== this.S.rooms.cur); }
  total() { return Object.values(this.unread).reduce((a, b) => a + b, 0); }
  static snap(S) { const o = {}; for (const k of ROOM_KEYS) if (S[k] !== undefined) o[k] = structuredClone(S[k]); return o; }
  // put the current room away and take another one out; the page then starts again in the new room
  async open(id, fresh) {
    const S = this.S, to = S.rooms.list.find(r => r.id === id); if (!to || id === S.rooms.cur) return;
    await this.c.settle(); const from = this.cur(); if (from) { from.snap = Rooms.snap(S); from.who = this.c.partnerName(); }
    const blank = this.c.blank(), snap = to.snap || {}; for (const k of ROOM_KEYS) { if (snap[k] !== undefined) S[k] = snap[k]; else if (blank[k] !== undefined) S[k] = blank[k]; else delete S[k]; }
    if (!to.snap) S.pairId = null; if (fresh) Object.assign(S, fresh); delete to.snap; S.rooms.cur = id; this.c.restart();
  }
  add(title, kind, fresh) { const R = this.S.rooms; if (R.list.length >= MAX_ROOMS) { this.c.toast(this.t('full')); return null; } const id = 'r' + Date.now().toString(36); R.list.push({ id, title: String(title || '').trim().slice(0, 18), kind }); if (fresh !== false) this.open(id, fresh); return id; }
  // rows of the account that no room knows yet (another device, or a save from before rooms existed)
  sync(rows) {
    const S = this.S, known = new Set([S.pairId, ...this.others().map(r => r.snap?.pairId)]); let changed = false;
    for (const row of rows) { if (known.has(row.id)) continue; if (S.pairId === undefined || (S.pairId === null && row.b && !S.rooms.list.some(r => r.id !== S.rooms.cur) && !S.solo)) { S.pairId = row.id; changed = true; continue; }
      if (!row.b || S.rooms.list.length >= MAX_ROOMS) continue; const p = row.pet || {}; S.rooms.list.push({ id: 'r' + row.id.slice(0, 8), title: '', kind: 'other', who: row.a === this.c.uid() ? row.b_name : row.a_name, snap: { pairId: row.id, animal: p.animal || 'cat', petName: p.petName || 'Momiq', outfit: { hat: 'none', glasses: 'none', shirt: 'none', neck: 'none', back: 'none', ...p.outfit } } }); changed = true; }
    if (changed) this.c.save();
  }
  async poll(net) { for (const r of this.others()) { const id = r.snap?.pairId; if (!id) continue; try { this.unread[r.id] = await net.unreadIn(id, r.snap.chatSeen); } catch { /* offline */ } } this.c.badge(); }
  show() {
    const S = this.S, t = k => this.t(k), card = this.c.sheet(t('title'), `<p class="rsub">${t('sub')}</p><div class="scroll rlist">${S.rooms.list.map(r => { const on = r.id === S.rooms.cur, sn = on ? S : r.snap || {}, who = on ? this.c.partnerName() : r.who; return `<div class="rrow ${on ? 'on' : ''}"><button data-r="${r.id}"><svg data-a="${esc(sn.animal || 'cat')}" viewBox="-190 -500 380 380"></svg><span><b>${esc(r.title || t('main'))}</b><small>${esc(sn.petName || '')}${who ? ' · ' + esc(who) : ' · ' + t('alone')}</small></span>${on ? `<em>${t('here')}</em><u class="rpen" data-pen>${this.c.icon('pencil')}</u>` : this.unread[r.id] ? `<i class="badge">${this.unread[r.id]}</i>` : `<img src="${IMG(r.kind)}" alt="">`}</button></div>`; }).join('')}</div>
      <div class="cta">${S.rooms.list.length > 1 ? `<button class="btn gray" id="rdel">${t('del')}</button>` : ''}<button class="btn green" id="radd">+ ${t('add')}</button></div>`);
    card.querySelectorAll('[data-a]').forEach(s => { const p = new Pet(ANIMALS.find(a => a.id === s.dataset.a) || ANIMALS[0], s); p.x = p.y = 0; p.s = 1; p.update(0); });
    card.querySelectorAll('[data-r]').forEach(b => b.onclick = e => { this.c.sound.play('tab'); if (e.target.closest('[data-pen]')) return this.c.names('home'); if (b.dataset.r === S.rooms.cur) return this.c.closeSheet(); this.open(b.dataset.r); });
    card.querySelector('#radd').onclick = () => this.form(); const d = card.querySelector('#rdel'); if (d) d.onclick = () => this.remove();
  }
  form() {
    if (this.S.rooms.list.length >= MAX_ROOMS) return this.c.toast(this.t('full')); let kind = 'love'; const t = k => this.t(k);
    const card = this.c.sheet(t('add'), `<div class="rkinds">${['love', 'friend', 'family', 'other'].map(k => `<button data-k="${k}" class="${k === kind ? 'on' : ''}"><img src="${IMG(k)}" alt=""><b>${t(k)}</b></button>`).join('')}</div><input class="name" id="rname" maxlength="18" placeholder="${t('name')}"><div class="cta"><button class="btn green" id="rgo">${t('make')}</button></div>`);
    card.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; card.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b)); this.c.sound.play('click'); });
    card.querySelector('#rgo').onclick = () => { this.c.sound.play('yay'); this.add(card.querySelector('#rname').value || t(kind), kind, { pairId: null, solo: 1 }); };
  }
  remove() { // the current room: leave the pair, then move to the next one
    const t = k => this.t(k), card = this.c.sheet(t('del'), `<div class="result"><img src="assets/fx/e1f622.webp" alt="" style="width:80px"><p style="font-weight:800">«${esc(this.title())}» — ${t('sure')}</p></div><div class="cta"><button class="btn gray" id="rn">${t('no')}</button><button class="btn red" id="ry">${t('yes')}</button></div>`);
    card.querySelector('#rn').onclick = () => this.show(); card.querySelector('#ry').onclick = async e => { e.target.disabled = true; try { await this.c.leave(); } catch { e.target.disabled = false; return this.c.toast(this.c.netErr()); } const R = this.S.rooms, gone = R.cur, next = R.list.find(r => r.id !== gone).id; R.list = R.list.filter(r => r.id !== gone); await this.open(next); };
  }
  invited(code) { // an invite link opened while this room already has two people
    if (this.S.rooms.list.length >= MAX_ROOMS) { this.c.toast(this.t('full')); return false; } const card = this.c.sheet(this.t('inv'), `<div class="result"><img src="assets/fx/mail.webp" alt="" style="width:90px"><p style="font-weight:800">${this.t('invD')}</p></div><div class="cta"><button class="btn green" id="rj">${this.t('go')}</button></div>`);
    card.querySelector('#rj').onclick = () => { this.c.keepInvite(code); this.add('', 'other', { pairId: null, solo: 1, autoJoin: code, animal: 'cat', petName: 'Momiq' }); }; return true;
  }
}
