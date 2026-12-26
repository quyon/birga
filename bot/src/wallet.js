// Diamonds, kept by Telegram id. The app asks with Telegram's signed initData; prices come from items.js (made by tools/payitems.mjs), never from the app.
// Buying diamonds for Stars is closed for now: the wallet says so, and the app shows it.
import { ITEMS } from './items.js'; import { whoIs } from './accounts.js';
export class Wallet {
  constructor(store, { token, now = Date.now }) { Object.assign(this, { store, token, now }); }
  of(id) { const w = (this.store.d.wal ||= {})[id]; return { gems: w?.g || 0, items: w?.i || [], sales: false }; }
  put(id, f) { const w = ((this.store.d.wal ||= {})[id] ||= { g: 0, i: [] }); f(w); this.store.flush(); return this.of(id); }
  // GRANTS="<telegram id>=<diamonds>#<mark>,…": sets a balance once for each mark, however often the bot starts
  grants(s) {
    let n = 0; for (const x of String(s || '').split(',')) { const m = /^\s*(\d{1,16})=(\d{1,7})#([\w-]{1,40})\s*$/.exec(x); if (!m) continue; const d = (this.store.d.granted ||= {}); if (d[m[3]]) continue; d[m[3]] = this.now(); this.put(m[1], w => { w.g = +m[2]; }); n++; } return n;
  }
  ask(b) {
    const id = whoIs(b?.initData, this.token, this.now()); if (!id) return [401, { error: 'auth' }]; if (b.a === 'wallet') return [200, this.of(id)]; if (b.a !== 'buy') return [400, { error: b.a === 'invoice' ? 'closed' : 'action' }];
    const price = Object.hasOwn(ITEMS, b.item) ? ITEMS[b.item] : 0, w = this.of(id); if (!price) return [400, { error: 'item' }]; if (w.items.includes(b.item)) return [200, w]; if (w.gems < price) return [200, { ...w, error: 'no_gems' }];
    return [200, this.put(id, w => { w.g -= price; w.i.push(b.item); })];
  }
}
