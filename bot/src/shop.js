// The private chat's menus: the shop, and the rules with the roles. Each is one message that turns its pages.
import { SINCE, ROLES, cast, MIN, MAX } from './game.js'; import { GOODS, PACKS, QTY } from './catalog.js'; import { invoice } from './wallet.js'; import { LANG, tr } from './texts.js';
const b = (text, ...a) => ({ text, callback_data: a.join('|') }), rows = (a, k = 2) => a.reduce((r, x, i) => (i % k ? r[r.length - 1].push(x) : r.push([x]), r), []);
export const good = (L, k) => `${GOODS[k].e} ${L.G[k][0]}`;
const goodsList = (L, f) => Object.keys(GOODS).map(k => `<b>${good(L, k)}</b>${f(k)}`).join('\n');

// ---- rules and roles: 'm|page|arg' ----
export function rulesPage(L, page = 'home', arg = '', n = 8) {
  const back = (p = 'home', a = '') => [b(L.B.goback, 'm', p, a)];
  if (page === 'roles') { const T = arg || 'thief', L1 = Object.keys(ROLES).filter(r => T === 'all' || ROLES[r].team === T); return [L.teams, [['thief', 'solo', 'guest'].map(t => b((T === t ? '• ' : '') + L.TEAM[t], 'm', 'roles', t)), [b((T === 'all' ? '• ' : '') + L.B.all, 'm', 'roles', 'all')], ...rows(L1.map(r => b(L.role(r), 'm', 'role', r))), back()]]; }
  if (page === 'role' && ROLES[arg]) {
    const r = ROLES[arg], M = L.LIMIT, lim = r.night ? [...(arg === 'elephant' || arg === 'squirrel' ? [] : [r.self === 'once' ? M.selfonce : M.notself]), ...(r.again === false ? [M.again] : []), ...(r.once ? [M.once] : [])] : [M.day];
    return [L.card(arg, SINCE[arg], L.TEAM[r.team], L.GOAL[r.team === 'solo' ? arg : r.team], lim).replace('{text}', L.R[arg][1]), [back('roles', r.team)]];
  }
  if (page === 'comp') { const k = Math.max(MIN, Math.min(MAX, +arg || n)), c = cast(k), go = d => b((d > 0 ? '+' : '−') + Math.abs(d), 'm', 'comp', Math.max(MIN, Math.min(MAX, k + d))); return [L.comp(k, Object.entries(c).filter(x => x[1]).map(([r, q]) => `${L.role(r)}${q > 1 ? ` × ${q}` : ''}`).join('\n')), [[go(-5), go(-1), go(1), go(5)], back()]]; }
  if (page === 'items') return [L.goodsinfo(goodsList(L, k => ` · ${GOODS[k].price} 💎\n${L.G[k][1]}\n<i>${L.G[k][2]}</i>\n`).trim()), [[b(L.B.shop, 's', 'home')], back()]];
  if (page === 'afk') return [L.afkinfo, [back()]];
  return [L.rules, [[b(L.B.roles, 'm', 'roles', 'thief'), b(L.B.comp, 'm', 'comp', n)], [b(L.B.items, 'm', 'items'), b(L.B.afk, 'm', 'afk')]]];
}

// ---- the shop: 's|page|…' ----
export function shopPage(L, W, u, page = 'home', arg = '', app = '') {
  const gems = W.of(u).gems, bag = W.bag(u), back = (p = 'home') => [b(L.B.goback, 's', p)];
  if (page === 'goods') return [L.goods(gems, goodsList(L, k => ` · ${GOODS[k].price} 💎 · 🎒 ${bag[k].have}\n${L.G[k][1]}\n`).trim()), [...Object.keys(GOODS).map(k => [b(`${good(L, k)} · ${GOODS[k].price} 💎`, 's', 'good', k)]), back()]];
  if (page === 'good' && GOODS[arg]) return [L.good(`<b>${good(L, arg)}</b>`, L.G[arg][1], L.G[arg][2], GOODS[arg].price, bag[arg].have, gems), [QTY.map(q => b(`${q} · ${GOODS[arg].price * q} 💎`, 's', 'cart', arg, q)), back('goods')]];
  if (page === 'wear') return [L.wear, [...(app ? [[{ text: L.B.app, web_app: { url: app } }]] : []), back()]];
  if (page === 'bag') { const held = Object.keys(bag).find(k => bag[k].held); return [L.bag(goodsList(L, k => `: ${bag[k].have}`), W.of(u).items.length, held && good(L, held)), [[b(L.B.goods, 's', 'goods')], back()]]; }
  if (page === 'gems') return W.sales ? [L.gems(gems), [...PACKS.map(p => [b(`${p.gems.toLocaleString('ru')} 💎 — ${p.stars} ⭐️`, 's', 'pack', p.id)]), back()]] : [L.soldout, [back()]];
  if (page === 'log') { const day = t => new Date(t + 5 * 3600e3).toISOString().slice(5, 16).replace('T', ' ').replace(/^(\d\d)-(\d\d)/, '$2.$1'); return [L.log((W.d.wal?.[u]?.h || []).slice(-15).reverse().map(e => { const [k, q] = String(e.x || '').split('×'); return `${day(e.t)}  <b>${e.d > 0 ? '+' : ''}${e.d}</b> 💎  ${L.LOG[e.k]}${GOODS[k] ? `: ${good(L, k)}${q ? ` × ${q}` : ''}` : ''}  → ${e.b}`; }).join('\n')), [back()]]; }
  return [L.shop(gems), [[b(L.B.goods, 's', 'goods'), b(L.B.wear, 's', 'wear')], [b(L.B.bag, 's', 'bag'), b(L.B.log, 's', 'log')], [b(L.B.gems, 's', 'gems')]]];
}
const missing = (L, r) => [L.missing(r.miss, r.have), [[b(L.B.gems, 's', 'gems')], [b(L.B.goback, 's', 'goods')]]];
// a pressed button; returns the page to show, or { pop } / { invoice }
export function shopPress(L, W, u, a, app) {
  const [, page, x, q] = a; if (page === 'cart') { const r = W.cart(u, x, +q); if (!r) return { pop: L.P.old }; if (r.miss) return { page: missing(L, r) }; return { page: [L.sure(good(L, x), +q, r.cost, r.after), [[b(L.B.ok, 's', 'ok', r.id), b(L.B.cancel, 's', 'no', r.id)]]] }; }
  if (page === 'ok') { const r = W.buy(u, x); if (r.k === 'ordered') return { pop: L.P.ordered }; if (r.k === 'missing') return { page: missing(L, r) }; if (r.k === 'changed') { const c = W.cart(u, r.o.k, r.o.qty); return { page: c.miss ? missing(L, c) : [L.changed + '\n\n' + L.sure(good(L, r.o.k), r.o.qty, c.cost, c.after), [[b(L.B.ok, 's', 'ok', c.id), b(L.B.cancel, 's', 'no', c.id)]]] }; } return { page: [L.bought(good(L, r.o.k), r.o.qty, r.have, r.gems), [[b(L.B.bag, 's', 'bag')], [b(L.B.goback, 's', 'goods')]]] }; }
  if (page === 'no') return W.drops(u, x) ? { page: [L.dropped, [[b(L.B.goback, 's', 'goods')]]] } : { pop: L.P.ordered };
  if (page === 'pack') { const o = W.order(u, x); return o ? { invoice: { chat_id: u, start_parameter: 'shop', ...invoice(o, L) } } : { page: shopPage(L, W, u, 'gems') }; }
  return { page: shopPage(L, W, u, page, x, app) };
}
export const langKb = [Object.keys(LANG).map(l => b(tr(l).lang, 'l', l))];
