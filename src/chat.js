// BIRGA — partner chat UI: pairing by code, messages, stickers, love taps, typing, presence.
import { Recorder, canRecord, shrink, probe, parse, extOf, mmss, MAX_FILE, MAX_VOICE } from './media.js?v=26';
const FX = n => `assets/fx/${n}.webp`;
export const STICKERS = ['e1f970', 'e1f602', 'e1f60d', 'e1f97a', 'e1f618', 'e1f622', 'e1f62d', 'e1f621', 'e1f634', 'e1f914', 'e1f44b', 'e1f44d'];
const LOVE = { hug: 'hugface', kiss: 'kiss', heart: 'heart' };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hhmm = d => { const x = new Date(d); return x.toTimeString().slice(0, 5); };

export class Chat {
  constructor(ctx) {
    this.c = ctx; this.net = ctx.net; this.msgs = []; this.open = false; this.unread = 0; this.typingUntil = 0; this.lastTyping = 0;
    const el = document.createElement('div'); el.className = 'chat'; el.id = 'chatv'; ctx.app.appendChild(el); this.el = el;
    if (!this.net) return;
    const n = this.net;
    n.on('pair', p => { this.onPair(p); });
    n.on('message', m => this.onMessage(m));
    n.on('history', rows => this.onHistory(rows));
    n.on('typing', () => { this.typingUntil = Date.now() + 3000; this.renderHead(); setTimeout(() => this.renderHead(), 3100); });
    n.on('presence', () => this.renderHead());
    n.on('left', () => { this.c.toast(this.t('partnerLeft')); this.render(); });
    n.on('pet', (pet, at) => this.c.onPartnerPet(pet, at));
  }
  t(k) { return this.c.t(k); }
  me() { return this.c.myName(); }
  partnerName() { const p = this.net?.pair; if (!p) return ''; return this.c.nick?.() || (p.a === this.net.uid ? p.b_name : p.a_name) || this.t('partner'); }
  paired() { return !!this.net?.pair?.b; }
  async onPair(p) {
    this.c.onPairChanged(p);
    if (p?.b) { this.msgs = await this.net.history().catch(() => []); this.countUnread(); }
    else this.msgs = [];
    if (this.open) this.render();
    this.c.refreshBadge(this.unread);
  }
  countUnread() { const seen = this.c.S.chatSeen || 0; this.unread = this.msgs.filter(m => m.sender !== this.net.uid && m.kind !== 'act' && new Date(m.created_at).getTime() > seen).length; }
  onMessage(m) {
    if (this.msgs.some(x => x.id === m.id)) return;
    this.msgs.push(m); if (this.msgs.length > 200) this.msgs.shift();
    const mine = m.sender === this.net.uid;
    if (!mine) {
      this.typingUntil = 0;
      if (m.kind === 'love') this.c.onLove(m.body, this.partnerName());
      else if (m.kind === 'act') this.c.onActivity(m.body, this.partnerName());
      else if (!this.open) { this.unread++; this.c.onIncoming(m, this.partnerName()); }
      else this.c.S.chatSeen = Date.now();
    }
    this.c.refreshBadge(this.unread);
    if (this.open) this.appendMsg(m, true);
  }
  // messages missed while the connection was down: one toast for the newest, not one for each
  onHistory(rows) {
    const fresh = rows.filter(m => !this.msgs.some(x => x.id === m.id)); if (!fresh.length) return;
    this.msgs = [...this.msgs, ...fresh].sort((a, b) => a.id - b.id).slice(-200);
    if (this.open) {
      const draft = this.el.querySelector('#txt')?.value; this.c.S.chatSeen = Date.now(); this.render();
      const el = this.el.querySelector('#txt'); if (el && draft) el.value = draft;
      return;
    }
    const seen = this.c.S.chatSeen || 0, last = fresh.filter(m => m.sender !== this.net.uid && m.kind !== 'act' && Date.parse(m.created_at) > seen).pop();
    this.countUnread(); this.c.refreshBadge(this.unread);
    if (last) { if (last.kind === 'love') this.c.onLove(last.body, this.partnerName()); else this.c.onIncoming(last, this.partnerName()); }
  }
  show() {
    if (this.open) return;
    this.open = true; this.el.classList.add('on'); this.unread = 0; this.c.S.chatSeen = Date.now(); this.c.save(); this.c.refreshBadge(0);
    try { this.c.tg?.BackButton.show(); } catch { /* old client */ }
    this.render();
  }
  hide() { this.stopRec(true); this.player?.pause(); this.open = false; this.el.classList.remove('on'); this.c.onHide?.(); }
  render() {
    const icon = this.c.icon;
    if (!this.net) { this.el.innerHTML = `${this.headHtml(this.t('chat'))}<div class="pairbox"><img src="${FX('chat')}" alt=""><h3>${this.t('chatSoon')}</h3><p>${this.t('chatSoonD')}</p></div>`; return this.bindHead(); }
    if (!this.net.ready) { this.el.innerHTML = `${this.headHtml(this.t('chat'))}<div class="pairbox"><img src="${FX('chat')}" alt=""><h3>${this.t('connecting')}</h3><p>${this.c.netError ? esc(this.c.netError) : ''}</p></div>`; return this.bindHead(); }
    const p = this.net.pair;
    const invited = this.c.startCode && !p?.b && p?.code !== this.c.startCode;
    if (!p || invited) {
      this.el.innerHTML = `${this.headHtml(this.t('chat'))}<div class="pairbox"><img src="${FX('love')}" alt=""><h3>${this.t('pairTitle')}</h3><p>${this.t(invited ? 'inviteHint' : 'pairDesc')}</p>
        <label>${this.t('yourName')}</label><input class="name" id="pname" maxlength="24" value="${esc(this.me())}">
        <button class="btn" id="mkcode">${icon('plus', 'style="width:22px;height:22px;color:#fff"')} ${this.t('makeCode')}</button>
        <div class="or">${this.t('or')}</div>
        <input class="name code" id="jcode" maxlength="6" placeholder="${this.t('enterCode')}" value="${esc(this.c.startCode || '')}">
        <button class="btn green" id="join">${this.t('joinCode')}</button><p class="err" id="perr"></p></div>`;
      this.bindHead();
      const name = () => (this.el.querySelector('#pname').value.trim() || this.me()).slice(0, 24);
      // one's own code replaces the invitation on the screen; a code that is already waiting is shown again, never made twice
      const once = f => async e => { const b = e.currentTarget; if (b.disabled) return; b.disabled = true; try { await f(); } catch (er) { this.err(er); } finally { b.disabled = false; } };
      this.el.querySelector('#mkcode').onclick = once(async () => { this.c.setMyName(name()); if (!this.net.pair) await this.net.createPair(name()); this.c.dropInvite(); this.render(); this.c.sound.play('gift'); });
      this.el.querySelector('#join').onclick = once(async () => { const code = this.el.querySelector('#jcode').value.trim(); if (code.length < 4) throw new Error('not_found'); this.c.setMyName(name()); await this.net.joinPair(code, name()); this.c.sound.play('yay'); this.c.haptic('success'); });
      if (invited) this.el.querySelector('#join').classList.add('pulse');
      return;
    }
    if (!p.b) {
      const share = `https://t.me/share/url?url=${encodeURIComponent(this.c.shareUrl(p.code))}&text=${encodeURIComponent(this.t('shareText').replace('{code}', p.code))}`;
      this.el.innerHTML = `${this.headHtml(this.t('chat'))}<div class="pairbox"><img src="${FX('mail')}" alt=""><h3>${this.t('codeReady')}</h3><div class="bigcode">${esc(p.code)}</div><p>${this.t('codeDesc')}</p>
        <button class="btn" id="share">${this.t('share')}</button><button class="btn gray" id="copy">${this.t('copy')}</button><button class="btn gray" id="cancel">${this.t('cancel')}</button><p class="wait">${this.t('waiting')}</p></div>`;
      this.bindHead();
      this.el.querySelector('#share').onclick = () => { this.net.mark?.('share'); try { if (this.c.tg?.openTelegramLink) this.c.tg.openTelegramLink(share); else window.open(share, '_blank'); } catch { /* ignore */ } };
      this.el.querySelector('#copy').onclick = async () => { this.net.mark?.('share'); try { await navigator.clipboard.writeText(p.code); this.c.toast(this.t('copied')); } catch { this.c.toast(p.code); } };
      this.el.querySelector('#cancel').onclick = async () => { try { await this.net.leavePair(); } catch (e) { this.err(e); } };
      return;
    }
    this.el.innerHTML = `${this.headHtml(esc(this.partnerName()), true)}
      <div class="msgs" id="msgs"></div>
      <div class="lovebar">${Object.entries(LOVE).map(([k, im]) => `<button data-love="${k}"><img src="${FX(im)}" alt=""><b>${this.t('love_' + k)}</b></button>`).join('')}<button data-stk="1"><img src="${FX('e1f970')}" alt=""><b>${this.t('stickers')}</b></button></div>
      <div class="stk" id="stk">${STICKERS.map(s => `<button data-s="${s}"><img src="${FX(s)}" alt=""></button>`).join('')}</div>
      <form class="inp" id="inp"><label class="att" aria-label="${this.t('attach')}">${icon('camera')}<input type="file" id="file" accept="image/*,video/*" hidden></label><input id="txt" maxlength="500" autocomplete="off" placeholder="${this.t('typeMsg')}"><button type="button" class="mic" aria-label="${this.t('voice')}"><svg viewBox="0 0 24 24"><path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/></svg></button><button class="send" aria-label="send">${icon('r', 'style="width:24px;height:24px;color:#fff;stroke-width:3"')}</button></form>`;
    this.bindHead();
    const box = this.el.querySelector('#msgs'); box.innerHTML = this.msgs.map(m => this.msgHtml(m)).join('') || `<div class="sys">${this.t('sayHi')}</div>`; box.scrollTop = box.scrollHeight;
    const txt = this.el.querySelector('#txt'), form = this.el.querySelector('#inp'), typed = () => form.classList.toggle('typed', !!txt.value.trim());
    this.bindMedia(box); this.el.querySelector('.mic').onclick = () => this.startRec(); this.el.querySelector('#file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) this.sendFile(f); };
    this.el.querySelector('#inp').onsubmit = async e => { e.preventDefault(); const v = txt.value.trim(); if (!v) return; txt.value = ''; typed(); try { await this.net.send('text', v); this.c.sound.play('pop'); this.c.afterSend(); } catch (er) { this.err(er); txt.value = v; } };
    txt.oninput = () => { typed(); if (Date.now() - this.lastTyping > 2000) { this.lastTyping = Date.now(); this.net.broadcast('typing', {}); } };
    this.el.querySelectorAll('[data-love]').forEach(b => b.onclick = async () => { try { await this.net.send('love', b.dataset.love); this.c.sound.play('love'); this.c.haptic('medium'); b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 300 }); } catch (e) { this.err(e); } });
    this.el.querySelector('[data-stk]').onclick = () => this.el.querySelector('#stk').classList.toggle('on');
    this.el.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => { this.el.querySelector('#stk').classList.remove('on'); try { await this.net.send('sticker', b.dataset.s); this.c.sound.play('pop'); } catch (e) { this.err(e); } });
  }
  headHtml(title, partner) {
    const icon = this.c.icon;
    return `<div class="chead"><button class="cx" aria-label="back">${icon('l')}</button><div class="cwho"><b>${title}</b><small id="cstat">${partner ? this.statusText() : ''}</small></div>${partner ? `<button class="cmenu" aria-label="leave">${icon('gear')}</button>` : ''}</div>`;
  }
  bindHead() {
    this.el.querySelector('.cx').onclick = () => this.hide();
    const m = this.el.querySelector('.cmenu'); if (m) m.onclick = () => this.confirmLeave();
  }
  confirmLeave() {
    this.el.querySelector('.cconfirm')?.remove();
    const d = document.createElement('div'); d.className = 'cconfirm';
    d.innerHTML = `<div class="cbox"><img src="${FX('e1f622')}" alt=""><p>${esc(this.t('leaveConfirm'))}</p><button class="btn red" id="lyes">${esc(this.t('leave'))}</button><button class="btn gray" id="lno">${esc(this.t('cancel'))}</button></div>`;
    this.el.appendChild(d); this.c.sound.play('question');
    d.querySelector('#lno').onclick = () => d.remove();
    d.onclick = e => { if (e.target === d) d.remove(); };
    d.querySelector('#lyes').onclick = async () => { d.remove(); try { await this.net.leavePair(); } catch (e) { this.err(e); } };
  }
  statusText() {
    if (Date.now() < this.typingUntil) return `<i class="dot on"></i>${this.t('typing')}`;
    const pr = this.net.partnerPresence?.();
    const days = Math.max(1, Math.ceil((Date.now() - new Date(this.net.pair.created_at).getTime()) / 86400000));
    if (pr) return `<i class="dot on"></i>${this.t('online')}${pr.room ? ' · ' + esc(this.t(pr.room)) : ''}${pr.mood ? ' · ' + esc(pr.moodName || '') : ''}`;
    return `<i class="dot"></i>${this.t('together')}: ${days} ${this.t('days')}`;
  }
  renderHead() { const s = this.el.querySelector('#cstat'); if (s && this.paired()) s.innerHTML = this.statusText(); }
  msgHtml(m) {
    const mine = m.sender === this.net.uid, who = mine ? this.me() : this.partnerName();
    if (m.kind === 'act') { let a = {}; try { a = JSON.parse(m.body); } catch { /* bad row */ } const img = /^assets\/[\w/.-]+\.webp$/.test(a.img || '') ? a.img : ''; return `<div class="sys act">${img ? `<img src="${img}" alt="">` : ''}${esc(this.c.actText(a, who))}<span>${hhmm(m.created_at)}</span></div>`; }
    if (m.kind === 'love') return `<div class="sys love"><img src="${FX(LOVE[m.body] || 'heart')}" alt="">${esc(this.t((mine ? 'lovesent_' : 'lovemsg_') + (LOVE[m.body] ? m.body : 'heart')).replace('{n}', this.partnerName()))}<span>${hhmm(m.created_at)}</span></div>`;
    if (['voice', 'photo', 'video'].includes(m.kind)) return this.mediaHtml(m, mine);
    if (m.kind === 'sticker') return `<div class="msg ${mine ? 'me' : ''} st"><img src="${FX(STICKERS.includes(m.body) ? m.body : 'heart')}" alt=""><span>${hhmm(m.created_at)}</span></div>`;
    return `<div class="msg ${mine ? 'me' : ''}"><p>${esc(m.body)}</p><span>${hhmm(m.created_at)}</span></div>`;
  }
  // ---- voice, photo, video ----
  mediaHtml(m, mine) {
    const o = parse(m), foot = `<span>${hhmm(m.created_at)}</span>`; if (!o) return `<div class="msg ${mine ? 'me' : ''}"><p>…</p>${foot}</div>`;
    if (m.kind === 'voice') return `<div class="msg vo ${mine ? 'me' : ''}" data-m="${esc(o.p)}" data-k="voice"><button class="pl" aria-label="play"><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg></button><i class="wv">${[...o.wave].map(v => `<u style="height:${4 + v * 2.4}px"></u>`).join('')}</i><b>${mmss(o.d)}</b>${foot}</div>`;
    const k = o.w && o.h ? o.w / o.h : 1, w = Math.round(Math.min(230, 280 * k)), h = Math.round(Math.min(280, w / k));
    return `<div class="msg ph ${mine ? 'me' : ''}" data-m="${esc(o.p)}" data-k="${m.kind}" style="width:${w}px"><div class="fr" style="height:${h}px">${m.kind === 'video' ? `<svg class="pv" viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>${o.d ? `<b>${mmss(o.d)}</b>` : ''}` : ''}</div>${foot}</div>`;
  }
  bindMedia(box) {
    this.seen?.disconnect(); this.seen = new IntersectionObserver(es => es.forEach(async e => { // files load only when they come into view
      if (!e.isIntersecting) return; this.seen.unobserve(e.target); const el = e.target, fr = el.querySelector('.fr');
      try { const url = await this.net.mediaUrl(el.dataset.m), im = new Image(); im.alt = ''; im.onload = () => { fr.prepend(im); box.scrollHeight - box.scrollTop - box.clientHeight < 320 && (box.scrollTop = box.scrollHeight); }; im.onerror = () => fr.classList.add('gone'); im.src = url; } catch { fr.classList.add('gone'); }
    }), { root: box, rootMargin: '300px' });
    box.querySelectorAll('.ph').forEach(el => { if (el.dataset.k === 'photo' && !el.querySelector('img')) this.seen.observe(el); el.onclick = () => this.view(el.dataset.m, el.dataset.k); });
    box.querySelectorAll('.vo').forEach(el => { el.querySelector('.pl').onclick = () => this.playVoice(el); });
  }
  async view(path, kind) {
    this.player?.pause(); let url; try { url = await this.net.mediaUrl(path); } catch { return this.c.toast(this.t('e_media')); }
    const d = document.createElement('div'); d.className = 'cview'; d.innerHTML = `${kind === 'video' ? '<video controls autoplay playsinline></video>' : '<img alt="">'}<button class="cvx" aria-label="close">${this.c.icon('x')}</button>`; d.firstChild.src = url; this.el.appendChild(d);
    d.firstChild.onerror = () => { d.remove(); this.c.toast(this.t('e_media')); }; d.querySelector('.cvx').onclick = () => d.remove(); d.onclick = e => { if (e.target === d) d.remove(); };
  }
  async playVoice(el) {
    const bars = [...el.querySelectorAll('u')], P = this.player; if (P?._el === el && !P.ended) { P.paused ? P.play() : P.pause(); return; }
    P?.pause(); P?._reset?.(); let a; try { a = new Audio(await this.net.mediaUrl(el.dataset.m)); } catch { return this.c.toast(this.t('e_media')); }
    this.player = a; a._el = el; const time = el.querySelector('b'), full = time.textContent, len = () => isFinite(a.duration) && a.duration ? a.duration : full.split(':').reduce((x, y) => x * 60 + +y, 0) || 1;
    a._reset = () => { el.classList.remove('on'); bars.forEach(b => b.classList.remove('d')); time.textContent = full; };
    a.onplay = () => el.classList.add('on'); a.onpause = () => el.classList.remove('on'); a.onended = a._reset; a.onerror = () => { a._reset(); this.c.toast(this.t('e_media')); };
    a.ontimeupdate = () => { const k = a.currentTime / len(); bars.forEach((b, i) => b.classList.toggle('d', i / bars.length < k)); time.textContent = mmss(a.currentTime); }; a.play().catch(a.onerror);
  }
  async sendMedia(kind, blob, extra) {
    const ext = extOf(blob); if (!ext) throw new Error('media'); if (blob.size > MAX_FILE) throw new Error('too_big'); this.busy(true);
    try { const p = await this.net.upload(blob, ext); await this.net.send(kind, JSON.stringify({ p, ...extra })); this.c.sound.play('pop'); this.c.afterSend(); } finally { this.busy(false); }
  }
  busy(on) { this.el.querySelector('.cup')?.remove(); if (on) this.el.querySelector('#inp')?.insertAdjacentHTML('beforebegin', `<div class="cup"><i></i>${esc(this.t('sending'))}</div>`); }
  async sendFile(f) {
    try {
      if (f.type.startsWith('image/')) { const { blob, w, h } = await shrink(f); return await this.sendMedia('photo', blob, { w, h }); }
      if (f.size > MAX_FILE) throw new Error('too_big'); const i = await probe(f); await this.sendMedia('video', f, i || {});
    } catch (e) { this.err(e); }
  }
  async startRec() {
    if (this.rec) return; if (!canRecord()) return this.c.toast(this.t('e_mic')); const r = new Recorder(); this.rec = r; this.player?.pause(); this.c.sound.stopMusic?.();
    try { await r.start(); } catch (e) { r.close(); this.rec = null; return this.c.toast(this.t('e_mic')); }
    if (this.rec !== r) return r.cancel(); this.c.haptic('medium');
    const bar = document.createElement('div'); bar.className = 'recb'; bar.innerHTML = `<button class="rx" aria-label="${this.t('cancel')}">${this.c.icon('x')}</button><i class="rd"></i><b>0:00</b><span class="rw"></span><button class="send" aria-label="send">${this.c.icon('r', 'style="width:24px;height:24px;color:#fff;stroke-width:3"')}</button>`; this.el.querySelector('#inp').after(bar); const w = bar.querySelector('.rw');
    r.tick = setInterval(() => { const s = r.seconds; bar.querySelector('b').textContent = mmss(s); w.insertAdjacentHTML('beforeend', `<u style="height:${4 + Math.min(1, r.level() * 1.6) * 24}px"></u>`); if (w.childElementCount > 40) w.firstChild.remove(); if (s >= MAX_VOICE) this.stopRec(); }, 90);
    bar.querySelector('.rx').onclick = () => this.stopRec(true); bar.querySelector('.send').onclick = () => this.stopRec();
  }
  async stopRec(drop) {
    const r = this.rec; if (!r) return; this.rec = null; clearInterval(r.tick); this.el.querySelector('.recb')?.remove(); if (drop || r.seconds < 0.6) return r.cancel();
    try { const { blob, d, wave } = await r.stop(); if (!blob.size) throw new Error('media'); await this.sendMedia('voice', blob, { d, v: wave }); } catch (e) { this.err(e); }
  }
  appendMsg(m) { const box = this.el.querySelector('#msgs'); if (!box) return this.render(); box.querySelector('.sys:only-child')?.remove(); box.insertAdjacentHTML('beforeend', this.msgHtml(m)); this.bindMedia(box); box.scrollTop = box.scrollHeight; }
  err(e) { const k = 'e_' + (e?.message || 'net'); const txt = this.t(k) !== k ? this.t(k) : this.t('e_net'); const el = this.el.querySelector('#perr'); if (el) el.textContent = txt; else this.c.toast(txt); this.c.sound.play('error'); }
}
