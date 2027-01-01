// BIRGA — the first day: whom to call, how an invitation is accepted, and three small jobs with a gift for somebody who is still alone.
import { Pet } from './pet.js?v=28';
import { ANIMALS } from './data.js?v=28';
const TX = {
  uz: { hi: 'Uyga xush kelibsiz!', ask: 'Meni kim bilan boqasiz?', askD: 'Ikki kishi, bitta jonivor. Do‘stingiz yoki sevganingizni chaqiring.', call: 'Sherik chaqirish', later: 'Keyinroq', gift: 'Sherigingiz kelsa, ikkalangizga 300 tanga', wait: 'Sherik kutilmoqda', again: 'Yana chaqirish', sent: 'Taklif ketdi! Kelishi bilan xabar beraman 💌',
    feed: '{n}ni ovqatlantiring', wash: '{n}ni cho‘miltiring', game: 'Bitta o‘yin o‘ynang', did: 'Barakalla!', all: 'Birinchi kun sovg‘asi!', allD: 'Hammasini bajardingiz. {n} juda xursand!', take: 'Olish', came: '{p} keldi!', cameD: 'Endi {n}ni ikkalangiz boqasiz. Sovg‘a: 300 tanga!', go: 'Boshladik',
    acc: '{p} sizni chaqirdi!', accD: '{n} ismli jonivorni birga boqasizlar', acc0: 'Bitta jonivorni birga boqasizlar', yes: 'Qabul qilish', no: 'Hozir emas', own: 'Hozirgi {o} o‘rniga umumiy jonivoringiz keladi.', name: 'Ismingiz', load: 'Eshik ochilyapti…', full: 'Bu uyga boshqa odam kirib bo‘libdi. O‘zingizniki bo‘ladi!', gone: 'Bu taklif eskiribdi. Yangisini so‘rang yoki o‘zingiz boshlang.' },
  ru: { hi: 'Добро пожаловать домой!', ask: 'С кем вы меня растите?', askD: 'Двое — и один питомец. Позовите друга или любимого человека.', call: 'Позвать партнёра', later: 'Позже', gift: 'Когда партнёр придёт, вам обоим по 300 монет', wait: 'Ждём партнёра', again: 'Позвать ещё раз', sent: 'Приглашение ушло! Скажу, как только придут 💌',
    feed: 'Покормите: {n}', wash: 'Искупайте: {n}', game: 'Сыграйте одну игру', did: 'Молодец!', all: 'Подарок первого дня!', allD: 'Вы всё сделали. {n} очень рад!', take: 'Забрать', came: 'Пришёл партнёр: {p}!', cameD: 'Теперь {n} у вас общий. Подарок: 300 монет!', go: 'Начинаем',
    acc: '{p} зовёт вас!', accD: 'Будете вместе растить питомца по имени {n}', acc0: 'Будете вместе растить одного питомца', yes: 'Принять', no: 'Не сейчас', own: 'Вместо вашего питомца {o} придёт общий.', name: 'Ваше имя', load: 'Открываем дверь…', full: 'В этот дом уже вошёл другой человек. Заведите свой!', gone: 'Это приглашение устарело. Попросите новое или начните сами.' },
  en: { hi: 'Welcome home!', ask: 'Who will raise me with you?', askD: 'Two people, one pet. Invite a friend or someone you love.', call: 'Invite a partner', later: 'Later', gift: 'When your partner comes, you both get 300 coins', wait: 'Waiting for your partner', again: 'Invite again', sent: 'The invitation is out! I’ll tell you when they come 💌',
    feed: 'Feed {n}', wash: 'Give {n} a bath', game: 'Play one game', did: 'Well done!', all: 'First day gift!', allD: 'You did it all. {n} is so happy!', take: 'Take it', came: '{p} is here!', cameD: '{n} is now yours together. A gift: 300 coins!', go: 'Let’s go',
    acc: '{p} is calling you!', accD: 'You will raise {n} together', acc0: 'You will raise one pet together', yes: 'Accept', no: 'Not now', own: 'Your shared pet comes in place of {o}.', name: 'Your name', load: 'Opening the door…', full: 'Someone else has already entered this home. Start your own!', gone: 'This invitation is too old. Ask for a new one or start by yourself.' },
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), JOBS = [['feed', 40], ['wash', 40], ['game', 40]], GIFT = 150, TOGETHER = 300;
export class First {
  constructor(ctx) { this.c = ctx; }
  get S() { return this.c.S; }
  get d() { return (this.S.first ||= {}); }
  get net() { return this.c.net(); }
  get alone() { return !this.net?.pair?.b; }
  t(k, o = {}) { return (TX[this.S.lang] || TX.uz)[k].replace(/\{(\w)\}/g, (_, x) => esc(x === 'n' ? o.n || this.S.petName || '' : o[x] ?? '')); }
  // a full card with the live pet on it
  card(cls, html, pet) {
    document.querySelector('.fcard')?.remove(); const el = document.createElement('div'); el.className = 'fcard ' + cls; el.innerHTML = `<div class="fbox">${pet ? '<svg class="fpet" viewBox="-200 -470 400 500"></svg>' : ''}${html}</div>`; this.c.app.appendChild(el);
    if (pet) { const p = new Pet(ANIMALS.find(a => a.id === pet) || ANIMALS[0], el.querySelector('.fpet')); p.x = p.y = 0; p.s = 1; if (pet === this.S.animal && cls !== 'acc') p.setOutfit(this.S.outfit, this.c.shirts); p.play(cls === 'ask' ? 'wave' : 'celebrate'); let last = performance.now(), n = 0; const step = now => { if (!el.isConnected) return p.destroy(); p.update(Math.min(0.05, (now - last) / 1000)); last = now; if (++n % 260 === 0) p.play('wave'); requestAnimationFrame(step); }; requestAnimationFrame(step); }
    return el;
  }
  // ---- calling the partner: one tap, Telegram's own list of chats, a picture instead of a bare link
  ask() { if (!this.alone || this.d.asked || !this.c.free()) return; this.offer(); } // after the egg, once
  offer() {
    if (!this.alone) return; this.d.asked = 1; this.c.save();
    const el = this.card('ask', `<h2>${this.t('ask')}</h2><p>${this.t('askD')}</p><button class="btn green" data-y>💌 ${this.t('call')}</button><small><span class="coin"></span> ${this.t('gift')}</small><button class="fno" data-n>${this.t('later')}</button>`, this.S.animal);
    el.querySelector('[data-n]').onclick = () => { this.c.sound.play('click'); el.remove(); }; el.querySelector('[data-y]').onclick = e => this.call(e.currentTarget).then(ok => ok && el.remove());
  }
  async call(b) {
    if (this.busy) return false; this.busy = true; if (b) b.disabled = true; this.c.sound.play('click'); const { net, c } = this, tg = c.tg; try {
      if (!net?.ready) throw new Error('net'); if (net.pair?.b) return true; if (!net.pair) await net.createPair(c.myName()); this.d.wait = net.pair.id; c.save(); const pet = c.snapshot(), link = c.shareUrl(net.pair.code), open = () => { const u = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(c.t('shareText').replace('{code}', net.pair.code))}`; if (tg?.initData && tg.openTelegramLink) tg.openTelegramLink(u); else window.open(u, '_blank'); };
      let id = null; if (tg?.initData && tg.isVersionAtLeast?.('8.0') && tg.shareMessage) id = await net.invite?.(pet, this.S.lang).catch(() => null); else await net.card?.(pet);
      if (id) tg.shareMessage(id, ok => ok && this.sent()); else { open(); this.sent(); } return true;
    } catch (e) { console.warn('call', e.message); c.toast(c.netText(e)); return false; } finally { this.busy = false; if (b) b.disabled = false; this.c.changed(); }
  }
  sent() { this.net?.mark?.('share'); this.d.sent = Date.now(); this.c.save(); this.c.toast(this.t('sent'), 3200); this.c.changed(); }
  // ---- accepting: nothing to type, no egg: the home and the pet are ready
  async accept(code, done, go) { // done(true): in the home; done(false): go on without it
    const el = this.card('acc', `<div class="fspin"></div><p>${this.t('load')}</p>`), { c } = this; let k; try { for (let i = 0; i < 60 && !this.net?.ready; i++) await new Promise(r => setTimeout(r, 250)); k = await this.net.peek(code); if (k.error) throw new Error(k.error); } catch (e) { el.remove(); const m = e.message; if (m === 'full' || m === 'not_found') c.toast(this.t(m === 'full' ? 'full' : 'gone'), 3600); c.drop(); return done(false); }
    const own = !go && this.S.animal && this.S.petName, me = c.tg?.initData ? '' : `<input class="name" maxlength="24" placeholder="${this.t('name')}" value="${esc(this.S.myName || '')}">`; const x = this.card('acc', `<h2>${this.t('acc', { p: k.name })}</h2><p>${this.t(k.petName ? 'accD' : 'acc0', { n: k.petName })}</p>${me}<button class="btn green" data-y>🏠 ${this.t('yes')}</button><small>${own ? this.t('own', { o: own }) : ''}</small><button class="fno" data-n>${this.t('no')}</button>`, k.animal);
    x.querySelector('[data-n]').onclick = () => { x.remove(); this.S.skipInv = code; c.drop(); c.save(); done(false); };
    x.querySelector('[data-y]').onclick = async e => { const b = e.currentTarget; if (b.disabled) return; b.disabled = true; c.sound.unlock?.(); try { const nm = x.querySelector('.name')?.value.trim(); if (nm) c.setMyName(nm); this.d.wait = code; this.d.asked = 1; if (!own || go) { this.S.animal = k.animal; this.S.petName = k.petName || (ANIMALS.find(a => a.id === k.animal) || ANIMALS[0]).name; } await this.net.joinPair(code, c.myName()); this.net.mark?.('pet'); c.drop(); c.save(); x.remove(); c.haptic('success'); done(true); } catch (er) { if (!own && !go) this.S.animal = null; b.disabled = false; c.toast(c.netText(er), 3000); } }; if (go) x.querySelector('[data-y]').click(); // already agreed to in the sheet about a new room
  }
  // the partner is here for the first time: a gift for both, once for each person
  paired(p) { const w = this.d.wait; if (!p?.b || !w || (w !== p.id && w !== p.code)) return; delete this.d.wait; document.querySelector('.fcard.ask')?.remove(); if (this.d.met) return this.c.save(); this.d.met = 1; this.fresh = true; setTimeout(() => { this.fresh = false; }, 6000); this.c.coins(TOGETHER); this.c.save();
    setTimeout(() => { const el = this.card('met', `<h2>${p.a === this.net.uid ? this.t('came', { p: this.c.partner() }) : this.t('hi')}</h2><p>${this.t('cameD')}</p><button class="btn green" data-y>${this.t('go')}</button>`, this.S.animal); this.c.sound.play('levelup'); this.c.haptic('success'); el.querySelector('[data-y]').onclick = () => { this.c.sound.play('gift'); el.remove(); }; }, 900); }
  // ---- three jobs while alone
  did(k) { const d = this.d; if (!this.alone || d[k] || d.done) return; d[k] = 1; const n = JOBS.find(j => j[0] === k)?.[1] || 0; this.c.coins(n); this.c.toast(`${this.t('did')} <b>+${n}</b> <span class="coin"></span>`, 1800); this.c.save(); if (JOBS.every(j => d[j[0]])) { d.done = 1; this.c.save(); setTimeout(() => this.gift(), 2200); } this.c.changed(); }
  gift() { const el = this.card('met', `<h2>${this.t('all')}</h2><p>${this.t('allD')}</p><button class="btn green" data-y>${this.t('take')} · <span class="coin"></span> ${GIFT}</button>`, this.S.animal); this.c.sound.play('levelup'); el.querySelector('[data-y]').onclick = () => { this.c.coins(GIFT); this.c.sound.play('gift'); el.remove(); if (!this.d.sent && this.alone) { this.d.asked = 0; setTimeout(() => this.ask(), 500); } }; }
  // the line on top of the house
  pill() { if (!this.alone || !this.net) return ''; const d = this.d, j = !d.done && JOBS.find(x => !d[x[0]]), n = JOBS.filter(x => d[x[0]]).length; return j ? `<button class="hjob" data-j="${j[0]}"><i>${n + 1}/3</i><b>${this.t(j[0])}</b><u>›</u></button>` : `<button class="hjob love" data-j="call"><b>💌 ${this.t(d.sent ? 'again' : 'call')}</b><u>›</u></button>`; }
}
