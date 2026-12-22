// BIRGA — partner chat UI: pairing by code, messages, stickers, love taps, typing, presence.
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
  partnerName() { const p = this.net?.pair; if (!p) return ''; return (p.a === this.net.uid ? p.b_name : p.a_name) || this.t('partner'); }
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
  hide() { this.open = false; this.el.classList.remove('on'); try { this.c.tg?.BackButton.hide(); } catch { /* old client */ } }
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
      this.el.querySelector('#mkcode').onclick = async () => { this.c.setMyName(name()); try { await this.net.createPair(name()); this.c.sound.play('gift'); } catch (e) { this.err(e); } };
      this.el.querySelector('#join').onclick = async () => { const code = this.el.querySelector('#jcode').value.trim(); if (code.length < 4) return this.err(new Error('not_found')); this.c.setMyName(name()); try { await this.net.joinPair(code, name()); this.c.sound.play('yay'); this.c.haptic('success'); } catch (e) { this.err(e); } };
      if (invited) this.el.querySelector('#join').classList.add('pulse');
      return;
    }
    if (!p.b) {
      const share = `https://t.me/share/url?url=${encodeURIComponent(this.c.shareUrl(p.code))}&text=${encodeURIComponent(this.t('shareText').replace('{code}', p.code))}`;
      this.el.innerHTML = `${this.headHtml(this.t('chat'))}<div class="pairbox"><img src="${FX('mail')}" alt=""><h3>${this.t('codeReady')}</h3><div class="bigcode">${esc(p.code)}</div><p>${this.t('codeDesc')}</p>
        <button class="btn" id="share">${this.t('share')}</button><button class="btn gray" id="copy">${this.t('copy')}</button><button class="btn gray" id="cancel">${this.t('cancel')}</button><p class="wait">${this.t('waiting')}</p></div>`;
      this.bindHead();
      this.el.querySelector('#share').onclick = () => { try { if (this.c.tg?.openTelegramLink) this.c.tg.openTelegramLink(share); else window.open(share, '_blank'); } catch { /* ignore */ } };
      this.el.querySelector('#copy').onclick = async () => { try { await navigator.clipboard.writeText(p.code); this.c.toast(this.t('copied')); } catch { this.c.toast(p.code); } };
      this.el.querySelector('#cancel').onclick = async () => { try { await this.net.leavePair(); } catch (e) { this.err(e); } };
      return;
    }
    this.el.innerHTML = `${this.headHtml(esc(this.partnerName()), true)}
      <div class="msgs" id="msgs"></div>
      <div class="lovebar">${Object.entries(LOVE).map(([k, im]) => `<button data-love="${k}"><img src="${FX(im)}" alt=""><b>${this.t('love_' + k)}</b></button>`).join('')}<button data-stk="1"><img src="${FX('e1f970')}" alt=""><b>${this.t('stickers')}</b></button></div>
      <div class="stk" id="stk">${STICKERS.map(s => `<button data-s="${s}"><img src="${FX(s)}" alt=""></button>`).join('')}</div>
      <form class="inp" id="inp"><input id="txt" maxlength="500" autocomplete="off" placeholder="${this.t('typeMsg')}"><button class="send" aria-label="send">${icon('r', 'style="width:24px;height:24px;color:#fff;stroke-width:3"')}</button></form>`;
    this.bindHead();
    const box = this.el.querySelector('#msgs'); box.innerHTML = this.msgs.map(m => this.msgHtml(m)).join('') || `<div class="sys">${this.t('sayHi')}</div>`; box.scrollTop = box.scrollHeight;
    const txt = this.el.querySelector('#txt');
    this.el.querySelector('#inp').onsubmit = async e => { e.preventDefault(); const v = txt.value.trim(); if (!v) return; txt.value = ''; try { await this.net.send('text', v); this.c.sound.play('pop'); this.c.afterSend(); } catch (er) { this.err(er); txt.value = v; } };
    txt.oninput = () => { if (Date.now() - this.lastTyping > 2000) { this.lastTyping = Date.now(); this.net.broadcast('typing', {}); } };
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
    if (m.kind === 'sticker') return `<div class="msg ${mine ? 'me' : ''} st"><img src="${FX(STICKERS.includes(m.body) ? m.body : 'heart')}" alt=""><span>${hhmm(m.created_at)}</span></div>`;
    return `<div class="msg ${mine ? 'me' : ''}"><p>${esc(m.body)}</p><span>${hhmm(m.created_at)}</span></div>`;
  }
  appendMsg(m) { const box = this.el.querySelector('#msgs'); if (!box) return this.render(); box.querySelector('.sys:only-child')?.remove(); box.insertAdjacentHTML('beforeend', this.msgHtml(m)); box.scrollTop = box.scrollHeight; }
  err(e) { const k = 'e_' + (e?.message || 'net'); const txt = this.t(k) !== k ? this.t(k) : this.t('e_net'); const el = this.el.querySelector('#perr'); if (el) el.textContent = txt; else this.c.toast(txt); this.c.sound.play('error'); }
}
