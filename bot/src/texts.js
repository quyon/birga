// The words live in lang/*.js, one file for each language with the same keys. HTML: names go through n(). Popups (P) are plain text, at most 200 characters.
import uz from './lang/uz.js'; import ru from './lang/ru.js'; import en from './lang/en.js'; import { ROLES } from './game.js';
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const cut = (s, k) => ([...String(s)].length > k ? [...String(s)].slice(0, k - 1).join('') + '…' : String(s));
export const n = p => `<a href="tg://user?id=${p.id}">${esc(p.name)}</a>`;
const RANKS = [0, 5, 20, 50, 100], place = w => RANKS.filter(k => w >= k).length - 1;
const make = f => {
  const h = { esc, cut, n, e: r => ROLES[r].e, place, many: (g, f) => g.players.map((p, i) => (f(p) ? `${i + 1}. ${n(p)}` : '')).filter(Boolean).join('\n'), num: k => String(k).replace(/\B(?=(\d{3})+$)/g, ' ') }, t = f(h);
  t.role = r => `${ROLES[r].e} ${t.R[r][0]}`; h.role = r => `<b>${esc(t.role(r))}</b>`; return t;
};
export const LANG = { uz: make(uz), ru: make(ru), en: make(en) };
export const tr = l => LANG[l] || LANG.uz;
