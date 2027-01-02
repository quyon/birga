// Diamonds and items, kept by Telegram id: one wallet for the bot, the app, the clothes shop and the group game. Prices come from catalog.js and items.js, never from outside.
// Every method works in one go, without waiting, and saves the whole file at the end: nothing can be half done or done twice at the same time.
import { ITEMS } from './items.js'; import { whoIs } from './accounts.js'; import { GOODS, PACKS, QTY, REWARD } from './catalog.js';
const ORDER_MS = 30 * 60e3, KEEP = 60;
export class Wallet {
  constructor(store, { token, now = Date.now, sales = false, call = null }) { Object.assign(this, { store, token, now, sales, call, seq: 0 }); }
  get d() { return this.store.d; }
  w(id) { const w = ((this.d.wal ||= {})[id] ||= { g: 0, i: [] }); w.b ||= {}; w.h ||= []; return w; }
  of(id) { const w = this.d.wal?.[id]; return { gems: w?.g || 0, items: w?.i || [], sales: this.sales, packs: PACKS }; }
  bag(id) { const w = this.d.wal?.[id], r = this.held(id); return Object.fromEntries(Object.keys(GOODS).map(k => [k, { have: w?.b?.[k] || 0, held: r?.k === k }])); }
  // one movement of diamonds, with its reason and the balance after it; ref makes it happen once only
  move(id, k, kind, ref, x) { const w = this.w(id); if (ref && w.h.some(e => e.r === ref)) return false; w.g += k; const e = { t: this.now(), d: k, k: kind, b: w.g, ...(ref ? { r: ref } : {}), ...(x ? { x } : {}) }; w.h.push(e); if (w.h.length > KEEP) w.h.splice(0, w.h.length - KEEP); this.lines = [...(this.lines || []), { u: +id, ...e }]; return true; }
  save() { this.store.flush(); for (const l of this.lines || []) this.store.line?.(l); this.lines = []; }
  set(id, n) { this.move(id, n - this.of(id).gems, 'owner'); this.save(); return n; }
  // GRANTS="<telegram id>=<diamonds>#<mark>,…": sets a balance once for each mark, however often the bot starts
  grants(s) { let n = 0; for (const x of String(s || '').split(',')) { const m = /^\s*(\d{1,16})=(\d{1,7})#([\w-]{1,40})\s*$/.exec(x), d = (this.d.granted ||= {}); if (!m || d[m[3]]) continue; d[m[3]] = this.now(); this.set(m[1], +m[2]); n++; } return n; }

  // ---- one protective item for one game ----
  held(id) { const w = this.d.wal?.[id], r = w?.r; if (!r) return null; if (!Object.values(this.d.games).some(g => g.id === r.g)) { w.r = null; return null; } return r; }
  pick(id, gid, k) { // k = null: play without an item
    const w = this.w(id), r = this.held(id); if (r && r.g !== gid) return 'held'; if (k && !(w.b[k] > 0)) return 'nobag'; w.r = k ? { k, g: gid } : null; this.save(); return 'picked';
  }
  free(id, gid) { const w = this.d.wal?.[id]; if (w?.r?.g === gid) w.r = null; }
  // the end of a game, called together with removing it: used items are taken, the others are free again, winners are paid
  settle(g, winners) {
    const out = new Map(), pay = g.players.length >= REWARD.from;
    for (const p of g.players) { const w = this.d.wal?.[p.id], o = {}; if (p.item && p.used && w?.r?.g === g.id && w.b[p.item] > 0) { w.b[p.item]--; this.move(p.id, 0, 'used', 'use:' + g.id, p.item); o.used = p.item; o.left = w.b[p.item]; } this.free(p.id, g.id); if (pay && winners.has(p.id) && this.move(p.id, REWARD.gems, 'win', 'win:' + g.id)) o.gems = this.of(p.id).gems; if (o.used || o.gems !== undefined) out.set(p.id, o); }
    this.save(); return out;
  }
  drop(g) { for (const p of g.players) this.free(p.id, g.id); this.save(); } // a cancelled game costs nobody anything

  // ---- orders ----
  make(o) { const L = (this.d.ord ||= {}), t = this.now(); for (const [k, x] of Object.entries(L)) if (x.st === 'new' && t - x.t > (x.stars ? 3 * 864e5 : 3600e3)) delete L[k]; const id = t.toString(36) + (this.seq++ % 1296).toString(36).padStart(2, '0') + Math.floor(Math.random() * 46656).toString(36); L[id] = { ...o, t, st: 'new' }; this.save(); return id; }
  cart(u, k, qty) { if (!Object.hasOwn(GOODS, k) || !QTY.includes(qty)) return null; const cost = GOODS[k].price * qty, have = this.of(u).gems; if (have < cost) return { miss: cost - have, have }; return { id: this.make({ u, k, qty, cost }), cost, after: have - cost }; }
  buy(u, id) {
    const o = Object.hasOwn(this.d.ord || {}, id) ? this.d.ord[id] : null; if (!o || o.u !== u || !o.k || o.st !== 'new') return { k: 'ordered' }; const cost = GOODS[o.k].price * o.qty, have = this.of(u).gems;
    if (cost !== o.cost) { delete this.d.ord[id]; this.save(); return { k: 'changed', o }; } if (have < cost) return { k: 'missing', miss: cost - have, have }; const w = this.w(u); this.move(u, -cost, 'item', 'o:' + id, `${o.k}×${o.qty}`); w.b[o.k] = (w.b[o.k] || 0) + o.qty; delete this.d.ord[id]; this.save(); return { k: 'bought', o, have: w.b[o.k], gems: w.g };
  }
  drops(u, id) { const o = Object.hasOwn(this.d.ord || {}, id) ? this.d.ord[id] : null; if (!o || o.u !== u || o.st !== 'new') return false; delete this.d.ord[id]; this.save(); return true; }

  // ---- diamonds for Telegram Stars: https://core.telegram.org/bots/payments-stars ----
  order(u, pack) { const p = PACKS.find(p => p.id === pack); return this.sales && p ? { id: this.make({ u, gems: p.gems, stars: p.stars }), gems: p.gems, stars: p.stars, pack: p.id } : null; }
  find(id) { const o = Object.hasOwn(this.d.ord || {}, id) ? this.d.ord[id] : null; return o?.stars ? o : null; }
  check(q) { // before the payment: null when all is right, otherwise the reason
    const o = this.find(q.invoice_payload); if (!o) return 'expired'; if (o.u !== q.from?.id) return 'other'; if (o.st !== 'new') return 'used'; if (q.currency !== 'XTR' || q.total_amount !== o.stars) return 'bad'; if (this.now() - o.t > ORDER_MS) return 'expired'; return null;
  }
  // Telegram says the money has arrived: the only place where bought diamonds are given
  paid(u, s) {
    const ch = String(s.telegram_payment_charge_id || ''), C = (this.d.chg ||= {}), id = s.invoice_payload, o = this.find(id); if (!ch || Object.hasOwn(C, ch)) return { k: 'dup' };
    const why = !o ? 'no order' : o.u !== u ? 'other buyer' : s.currency !== 'XTR' || s.total_amount !== o.stars ? 'amount' : o.st !== 'new' ? 'second payment' : ''; C[ch] = { u, id, stars: s.total_amount, t: this.now(), ...(why ? { why } : { gems: o.gems }) };
    if (why) { this.save(); return { k: 'review', id, why }; } o.st = 'paid'; o.ch = ch; this.move(u, o.gems, 'stars', 'pay:' + ch, `${o.stars}⭐`); this.save(); return { k: 'paid', id, gems: o.gems, stars: o.stars, have: this.of(u).gems };
  }
  returned(ch) { // the Stars went back: the diamonds leave once; a shortage waits for a person
    const c = this.d.chg?.[ch]; if (!c || c.back) return null; c.back = this.now(); const have = this.of(c.u).gems, take = Math.min(have, c.gems || 0); if (c.gems) { this.move(c.u, -take, 'refund', 'back:' + ch, `${c.stars}⭐`); if (take < c.gems) c.short = c.gems - take; } const o = this.find(c.id); if (o?.ch === ch) o.st = 'back'; this.save(); return { u: c.u, gems: take, stars: c.stars, short: c.short || 0, have: this.of(c.u).gems };
  }
  async refund(key) { // by order number or charge id; only the owner's command calls this
    const ch = this.d.chg?.[key] ? key : this.find(key)?.ch, c = ch && this.d.chg[ch]; if (!c) return { k: 'none' }; if (c.back) return { k: 'done' }; const r = await this.call('refundStarPayment', { user_id: c.u, telegram_payment_charge_id: ch }); if (r !== true && !/ALREADY_REFUNDED/i.test(r?.error || '')) return { k: 'error', text: r?.error || 'network' }; return { k: 'ok', ...(this.returned(ch) || {}) };
  }
  async catchUp() { // after a restart: payments and refunds that Telegram knows and we do not
    const out = []; for (let off = 0; off < 5000; off += 100) {
      const r = await this.call('getStarTransactions', { offset: off, limit: 100 }), L = r?.transactions; if (!L) break;
      for (const x of L) { if (x.source?.type === 'user' && x.source.invoice_payload && !this.d.chg?.[x.id]) out.push([x.source.user.id, this.paid(x.source.user.id, { telegram_payment_charge_id: x.id, invoice_payload: x.source.invoice_payload, currency: 'XTR', total_amount: x.amount })]); }
      for (const x of L) if (x.receiver?.type === 'user' && this.d.chg?.[x.id] && !this.d.chg[x.id].back) { const b = this.returned(x.id); if (b) out.push([b.u, { k: 'returned', ...b }]); } if (L.length < 100) break;
    } return out;
  }

  // ---- the app: POST /shop { initData, a: 'wallet' | 'buy' | 'invoice' } ----
  async ask(b, words) {
    const id = whoIs(b?.initData, this.token, this.now()); if (!id) return [401, { error: 'auth' }]; const g = () => ({ gift: this.gift?.(id) || 0 }); if (b.a === 'wallet') return [200, { ...this.of(id), ...g() }]; if (b.a === 'gift') { const k = this.claim ? await this.claim(id) : 'later'; return [200, { ...this.of(id), ...g(), got: k }]; }
    if (b.a === 'invoice') { const o = this.order(id, b.pack); if (!o) return [400, { error: this.sales ? 'pack' : 'closed' }]; const link = await this.call('createInvoiceLink', invoice(o, words(b.lang))); return typeof link === 'string' ? [200, { link }] : [503, { error: 'later' }]; }
    if (b.a !== 'buy') return [400, { error: 'action' }]; const price = Object.hasOwn(ITEMS, b.item) ? ITEMS[b.item] : 0, w = this.of(id); if (!price) return [400, { error: 'item' }]; if (w.items.includes(b.item)) return [200, w]; if (w.gems < price) return [200, { ...w, error: 'no_gems' }];
    this.move(id, -price, 'wear', 'wear:' + b.item, b.item); this.w(id).i.push(b.item); this.save(); return [200, this.of(id)];
  }
}
export const invoice = (o, L) => { const [title, description] = L.inv(o.gems); return { title, description, payload: o.id, provider_token: '', currency: 'XTR', prices: [{ label: title, amount: o.stars }] }; };
