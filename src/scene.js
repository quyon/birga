// BIRGA — 2D scene: rooms drawn in SVG + Fluent 3D emoji props (MIT), particles, Birga TV.
import { mix } from './pet.js?v=10';
import { FURNITURE, PLANTS, foodImg, FOOD } from './data.js?v=10';

const NS = 'http://www.w3.org/2000/svg';
export const W = 400, H = 800;
export const ROOMS = ['home', 'kitchen', 'bath', 'bed', 'garden'];
export const SPOTS = {
  home: { x: 205, y: 612, s: 0.6 },
  kitchen: { x: 200, y: 606, s: 0.62 },
  bath: { x: 205, y: 598, s: 0.58 },
  bed: { x: 205, y: 628, s: 0.58 },
  garden: { x: 205, y: 474, s: 0.42 },
};
const fx = n => `assets/fx/${n}.webp`;
const furnImg = c => `assets/furn/${c}.webp`;
const light = (c, k) => mix(c, '#ffffff', k), dark = (c, k) => mix(c, '#2a1420', k);
const rnd = (a, b) => a + Math.random() * (b - a);
const img = (href, x, y, w, h = w, extra = '') => `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" ${extra}/>`;
const findItem = (room, slot, id) => FURNITURE[room].find(s => s.slot === slot)?.items?.find(i => i.id === id);
const hueStyle = it => it?.hue ? `style="filter:hue-rotate(${it.hue}deg)"` : '';

// ---------- drawn furniture: same thick outline as the pets ----------
const OUT = '#4a2c22', LN = `stroke="${OUT}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const DRAW = { // each piece in a 100x100 box
  yolka: c => `<g ${LN}><path d="M44 84 h12 v10 h-12z" fill="#a8683e"/><path d="M50 40 L82 86 H18z" fill="${dark(c, 0.12)}"/><path d="M50 24 L75 64 H25z" fill="${c}"/><path d="M50 8 L67 40 H33z" fill="${light(c, 0.15)}"/><path d="M50 -4 l4 8 9 1 -6 6 1 9 -8 -4 -8 4 1 -9 -6 -6 9 -1z" fill="#ffd95c" stroke-width="3"/></g><path d="M37 34 q14 8 24 -4 M30 58 q22 12 38 -4 M24 80 q30 12 50 -4" stroke="#fff3c0" stroke-width="3" fill="none"/>${[[42, 32, '#ff6f73'], [58, 44, '#ffd95c'], [38, 54, '#8fd3ff'], [60, 62, '#ff9ac1'], [32, 76, '#ffd95c'], [50, 80, '#ff6f73'], [68, 78, '#8fd3ff']].map(([x, y, k]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${k}"/>`).join('')}`,
  snowman: c => `<g ${LN}><path d="M22 62 L6 50 M78 62 L94 48" stroke="#a8683e"/><circle cx="50" cy="70" r="26" fill="${c}"/><circle cx="50" cy="32" r="20" fill="${c}"/><path d="M34 18 q16 -22 32 0z" fill="#ef5d57"/><path d="M30 20 h40" stroke-width="9"/><path d="M30 20 h40" stroke="#fff" stroke-width="4"/><path d="M34 48 q16 10 32 0 l-2 8 q-14 8 -28 0z" fill="#4fae74"/></g><path d="M50 32 l14 4 -14 3z" fill="#ff9a3c"/><g fill="${OUT}"><circle cx="43" cy="29" r="2.6"/><circle cx="57" cy="29" r="2.6"/><circle cx="50" cy="66" r="2.6"/><circle cx="50" cy="78" r="2.6"/></g>`,
  wreath: c => `<g fill="none"><circle cx="50" cy="50" r="33" stroke="${OUT}" stroke-width="23"/><circle cx="50" cy="50" r="33" stroke="${c}" stroke-width="16"/><circle cx="50" cy="50" r="33" stroke="${light(c, 0.25)}" stroke-width="7" stroke-dasharray="7 9"/></g>${[[50, 17], [79, 34], [79, 66], [21, 66], [21, 34]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${['#ff6f73', '#ffd95c'][i % 2]}"/>`).join('')}<g ${LN}><path d="M50 82 L28 72 v22z M50 82 L72 72 v22z" fill="#ef5d57"/><circle cx="50" cy="82" r="6" fill="#ff8a8a"/></g>`,
  sofa2: c => `<g ${LN}><path d="M20 84 v8 M80 84 v8"/><path d="M10 60 v-28 q0 -16 20 -16 q10 -8 20 -2 q10 -6 20 2 q20 0 20 16 v28z" fill="${c}"/><path d="M36 22 v32 M64 22 v32" stroke-width="2.4"/><rect x="16" y="54" width="68" height="20" rx="9" fill="${light(c, 0.28)}"/><path d="M4 58 q0 -10 9 -10 t9 10 v22 h56 v-22 q0 -10 9 -10 t9 10 v20 q0 8 -8 8 h-76 q-8 0 -8 -8z" fill="${c}"/><rect x="24" y="38" width="20" height="20" rx="6" fill="#fff" transform="rotate(-10 34 48)"/><rect x="58" y="39" width="19" height="19" rx="6" fill="#ffd36b" transform="rotate(12 67 48)"/></g>`,
  bean: c => `<g ${LN}><path d="M50 12 q14 0 18 16 q30 14 26 44 q-4 20 -44 20 t-44 -20 q-4 -30 26 -44 q4 -16 18 -16z" fill="${c}"/><path d="M24 58 q26 18 52 0" fill="none"/><path d="M50 12 v14 M22 40 q8 -10 18 -12" fill="none" stroke-width="2.6"/></g>`,
  flat: c => `<g ${LN}><path d="M36 84 h28 M50 72 v12"/><rect x="5" y="20" width="90" height="56" rx="7" fill="${c}"/><rect x="12" y="27" width="76" height="42" rx="3" fill="#26343f"/></g>`,
  guitar: c => `<g ${LN}><path d="M46 8 h9 v38 h-9z" fill="#8a5434"/><path d="M42 4 h17 v10 h-17z" fill="#5a3422"/><path d="M50 40 q16 0 16 12 q-4 8 6 14 q8 26 -22 28 q-30 -2 -22 -28 q10 -6 6 -14 q0 -12 16 -12z" fill="${c}"/><circle cx="50" cy="66" r="7" fill="#5a3422"/></g><path d="M48 16 v66 M53 16 v66" stroke="#fff" stroke-width="1.2"/>`,
  shelf: c => `<g ${LN}><rect x="6" y="56" width="88" height="10" rx="4" fill="${c}"/><rect x="14" y="28" width="10" height="28" fill="#ff8fa6"/><rect x="25" y="22" width="11" height="34" fill="#7fc4ff"/><rect x="37" y="31" width="9" height="25" fill="#ffd36b"/><path d="M62 56 v-13 h20 v13z" fill="#ff9a7a"/><path d="M72 43 c-14 -2 -14 -16 -10 -20 c4 4 8 6 10 14 c0 -12 6 -16 12 -18 c2 10 0 20 -12 24z" fill="#8fdc7a"/></g>`,
  neon: c => `<path d="M50 84 C6 56 10 18 34 18 C44 18 50 28 50 32 C50 28 56 18 66 18 C90 18 94 56 50 84z" fill="none" stroke="${c}" stroke-width="15" opacity=".28"/><path d="M50 84 C6 56 10 18 34 18 C44 18 50 28 50 32 C50 28 56 18 66 18 C90 18 94 56 50 84z" fill="none" stroke="${c}" stroke-width="7"/><path d="M50 84 C6 56 10 18 34 18 C44 18 50 28 50 32 C50 28 56 18 66 18 C90 18 94 56 50 84z" fill="none" stroke="#fff" stroke-width="2.6"/>`,
  castle: c => `<g ${LN}><path d="M14 94 v-46 l12 -20 12 20 v14 h24 v-14 l12 -20 12 20 v46z" fill="${c}"/><path d="M10 48 l16 -26 16 26z M58 48 l16 -26 16 26z" fill="#a98bf0"/><path d="M42 94 v-16 q0 -9 8 -9 t8 9 v16z" fill="#8a5434"/></g>`,
  car: c => `<g ${LN}><path d="M8 72 v-16 q0 -8 12 -10 l12 -16 q2 -4 8 -4 h22 q6 0 10 4 l12 16 q10 2 10 10 v16z" fill="${c}"/><path d="M36 34 h12 v14 h-20z M54 34 h10 l10 14 h-20z" fill="#cfeeff"/><circle cx="28" cy="74" r="12" fill="#4a4452"/><circle cx="72" cy="74" r="12" fill="#4a4452"/><circle cx="28" cy="74" r="4" fill="#fff"/><circle cx="72" cy="74" r="4" fill="#fff"/></g>`,
  monstera: c => `<g ${LN}><path d="M50 66 q-6 -20 -22 -28 M50 66 q4 -26 22 -36 M50 66 q0 -20 -2 -44" fill="none"/><path d="M30 42 q-26 4 -24 -18 q24 -8 30 10z M70 34 q24 0 22 -22 q-22 -6 -28 12z M48 26 q-18 -10 -4 -24 q18 4 14 22z" fill="#6cc067"/><path d="M28 66 h44 l-5 28 h-34z" fill="${c}"/></g>`,
  sofa: c => `<g ${LN}><path d="M20 84 v8 M80 84 v8"/><path d="M14 58 v-22 q0 -14 14 -14 h44 q14 0 14 14 v22z" fill="${c}"/><path d="M50 24 v32" stroke-width="2.6"/><rect x="18" y="52" width="64" height="20" rx="8" fill="${light(c, 0.35)}"/><path d="M4 56 q0 -10 9 -10 t9 10 v12 h56 v-12 q0 -10 9 -10 t9 10 v22 q0 6 -6 6 h-80 q-6 0 -6 -6z" fill="${c}"/></g><path d="M28 32 h12" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
  tv: c => `<g ${LN}><path d="M38 24 L26 6 M54 24 L68 6"/><circle cx="26" cy="6" r="3" fill="${c}"/><circle cx="68" cy="6" r="3" fill="${c}"/><rect x="5" y="22" width="90" height="64" rx="15" fill="${c}"/><path d="M24 86 v7 M76 86 v7"/><rect x="13" y="30" width="58" height="47" rx="9" fill="#26343f"/><circle cx="83" cy="41" r="5" fill="#fff"/><circle cx="83" cy="56" r="5" fill="#fff"/></g><path d="M79 68 h8 M79 74 h8" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/>`,
  plant: c => `<g ${LN}><path d="M50 64 C46 40 30 26 14 28 C16 46 30 58 50 64z" fill="#7fce78"/><path d="M50 64 C54 36 70 22 88 24 C86 44 72 58 50 64z" fill="#96db8c"/><path d="M50 64 C38 42 40 18 50 6 C60 18 62 42 50 64z" fill="#6cc069"/><path d="M28 62 h44 l-6 30 q-1 4 -5 4 h-22 q-4 0 -5 -4z" fill="${c}"/><rect x="24" y="58" width="52" height="12" rx="5" fill="${light(c, 0.3)}"/></g>`,
  picture: c => `<g ${LN}><rect x="8" y="14" width="84" height="70" rx="8" fill="${c}"/><rect x="18" y="24" width="64" height="50" rx="4" fill="#bfe9ff"/></g><path d="M50 66 C28 50 34 34 50 44 C66 34 72 50 50 66z" fill="#ff7f9f" stroke="${OUT}" stroke-width="3.4"/>`,
  teddy: c => `<g ${LN}><ellipse cx="50" cy="72" rx="24" ry="20" fill="${c}"/><circle cx="29" cy="20" r="10" fill="${c}"/><circle cx="71" cy="20" r="10" fill="${c}"/><ellipse cx="50" cy="38" rx="31" ry="26" fill="${c}"/><ellipse cx="30" cy="90" rx="11" ry="7" fill="${light(c, 0.45)}"/><ellipse cx="70" cy="90" rx="11" ry="7" fill="${light(c, 0.45)}"/></g><ellipse cx="50" cy="46" rx="11" ry="8" fill="${light(c, 0.6)}"/><circle cx="37" cy="37" r="4" fill="${OUT}"/><circle cx="63" cy="37" r="4" fill="${OUT}"/><ellipse cx="50" cy="42" rx="4" ry="3" fill="${OUT}"/>`,
  tree: (c, bare) => `<g ${LN}><path d="M44 96 l3 -34 h8 l3 34z" fill="#c98f5e"/><path d="M22 66 q-18 -3 -14 -20 q-4 -18 14 -21 q6 -19 28 -19 t28 19 q18 3 14 21 q4 17 -14 20 q-14 10 -28 4 q-14 6 -28 -4z" fill="${c}"/></g><path d="M26 34 q6 -10 16 -12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/><g ${bare ? 'display="none"' : ''} fill="#ff7f6b" ${LN}><circle cx="34" cy="50" r="5"/><circle cx="66" cy="40" r="5"/><circle cx="56" cy="58" r="5"/></g>`,
};
export const drawItem = o => `<svg viewBox="-3 -3 106 106" style="stroke:none">${DRAW[o.draw](o.c)}</svg>`;
export const piece = (o, x, y, w, extra = '') => o.draw ? `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 100 100" overflow="visible" ${extra}>${DRAW[o.draw](o.c, o.bare)}</svg>` : img(furnImg(o.fx), x, y, w, w, `${extra} ${hueStyle(o)}`);

// ---------- patterns ----------
export function wallPattern(id, type, color) {
  const m = light(color, 0.38), d = dark(color, 0.1);
  const bg = `<rect width="100%" height="100%" fill="${color}"/>`;
  const P = (w, h, body) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${bg}${body}</pattern>`;
  switch (type) {
    case 'stripes': return P(36, 36, `<rect x="0" width="14" height="36" fill="${m}" opacity=".7"/>`);
    case 'qor': return P(90, 100, `<path d="M24 74 l16 -46 16 46z M30 74 h20 v8 h-20z" fill="${m}" opacity=".4"/><g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M72 18 v18 M64 22.5 l16 9 M80 22.5 l-16 9"/></g><circle cx="12" cy="16" r="3.5" fill="#fff" opacity=".8"/><circle cx="72" cy="70" r="4" fill="#fff" opacity=".8"/><circle cx="10" cy="92" r="2.5" fill="#fff" opacity=".8"/>`);
    case 'dots': return P(34, 34, `<circle cx="8" cy="8" r="5" fill="${m}"/><circle cx="25" cy="25" r="5" fill="${m}"/>`);
    case 'hearts': return P(44, 44, `<path d="M11 16 C3 10 5 3 11 7 C17 3 19 10 11 16Z" fill="${m}"/><path d="M33 38 C25 32 27 25 33 29 C39 25 41 32 33 38Z" fill="${m}"/>`);
    case 'stars': return P(48, 48, `<path d="M12 4 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="${m}"/><circle cx="36" cy="34" r="2.5" fill="${m}"/><circle cx="34" cy="10" r="1.6" fill="${m}"/>`);
    case 'atlas': return P(48, 64, `<path d="M8 0 q10 8 0 16 q-10 8 0 16 q10 8 0 16 q-10 8 0 16" stroke="#ef5d57" stroke-width="7" fill="none"/><path d="M24 0 q-8 8 0 16 q8 8 0 16 q-8 8 0 16 q8 8 0 16" stroke="${m}" stroke-width="6" fill="none"/><path d="M40 0 q10 8 0 16 q-10 8 0 16 q10 8 0 16 q-10 8 0 16" stroke="#ffcf3a" stroke-width="7" fill="none"/>`);
    case 'clouds': return P(80, 60, `<path d="M10 30 a10 10 0 0 1 12 -10 a13 13 0 0 1 24 4 a8 8 0 0 1 0 16 h-32 a8 8 0 0 1 -4 -10z" fill="${m}"/>`);
    case 'sakura': return P(110, 110, `${[[24, 26, 1], [82, 58, 0.8], [30, 86, 0.7]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})">${[0, 72, 144, 216, 288].map(a => `<path d="M0 0 C-9 -8 -7 -20 0 -17 C7 -20 9 -8 0 0z" fill="#fff" opacity=".85" transform="rotate(${a})"/>`).join('')}<circle r="3.5" fill="#ff8fb0"/></g>`).join('')}<path d="M70 12 q8 4 4 12 M8 60 q8 2 6 10" stroke="#ff8fb0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`);
    case 'space': return P(150, 150, `<circle cx="36" cy="40" r="17" fill="#ff9f6b"/><path d="M12 48 q24 10 50 -14" stroke="#ffe0a8" stroke-width="5" fill="none"/><circle cx="112" cy="104" r="12" fill="#8fd3ff"/><circle cx="108" cy="100" r="3" fill="#fff"/>${[[84, 22], [130, 50], [66, 84], [20, 112], [90, 136], [140, 12], [60, 130]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.6 + i % 3}" fill="#fff"/>`).join('')}<path d="M112 34 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#ffe58a"/>`);
    case 'milliy': return P(100, 100, `<g fill="none" stroke="#fff" stroke-width="5"><path d="M50 6 L94 50 L50 94 L6 50z"/></g><path d="M50 24 L76 50 L50 76 L24 50z" fill="#e8434b"/><path d="M50 36 L64 50 L50 64 L36 50z" fill="#ffd23f"/><g fill="#2f9e8f"><path d="M0 -14 L14 0 L0 14 L-14 0z"/><path d="M100 -14 L114 0 L100 14 L86 0z"/><path d="M0 86 L14 100 L0 114 L-14 100z"/><path d="M100 86 L114 100 L100 114 L86 100z"/></g>`);
    case 'ocean': return P(120, 90, `<path d="M0 20 q15 -12 30 0 t30 0 t30 0 t30 0 M0 65 q15 -12 30 0 t30 0 t30 0 t30 0" stroke="${m}" stroke-width="6" fill="none"/><path d="M30 44 q14 -12 26 0 q-12 12 -26 0z M56 44 l10 -8 v16z" fill="#ffb35c"/><circle cx="96" cy="38" r="5" fill="#fff" opacity=".8"/><circle cx="104" cy="48" r="3" fill="#fff" opacity=".8"/>`);
    case 'bricks': return P(60, 40, `<path d="M0 1.5 h60 M0 21.5 h60 M15 0 v20 M45 20 v20" stroke="${m}" stroke-width="3.5"/>`);
    case 'forest': return P(90, 100, `<path d="M22 60 l14 -40 14 40z" fill="${d}" opacity=".5"/><path d="M58 96 l12 -36 12 36z" fill="${d}" opacity=".35"/><circle cx="74" cy="24" r="4" fill="${m}"/><circle cx="10" cy="86" r="4" fill="${m}"/>`);
    case 'checks': return P(40, 40, `<rect width="20" height="40" fill="${m}" opacity=".45"/><rect width="40" height="20" fill="${m}" opacity=".45"/>`);
    case 'tiles': return P(40, 40, `<rect x="1.5" y="1.5" width="37" height="37" rx="5" fill="${light(color, 0.18)}" stroke="${d}" stroke-width="1.5"/><path d="M8 8 h10" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>`);
    default: /* paws */ return P(64, 64, `<g fill="${m}"><ellipse cx="16" cy="20" rx="7" ry="6"/><circle cx="9" cy="11" r="3"/><circle cx="15" cy="7.5" r="3"/><circle cx="21" cy="8" r="3"/><circle cx="25" cy="13" r="3"/></g><g fill="${m}" transform="translate(32 32)"><ellipse cx="16" cy="20" rx="7" ry="6"/><circle cx="9" cy="11" r="3"/><circle cx="15" cy="7.5" r="3"/><circle cx="21" cy="8" r="3"/><circle cx="25" cy="13" r="3"/></g>`);
  }
}
export function floorPattern(id, type) {
  const P = (w, h, body) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern>`;
  switch (type) {
    case 'darkwood': return P(120, 40, `<rect width="120" height="40" fill="#8a5434"/><path d="M0 0.5h120M0 20.5h120M40 0v20M100 20v20" stroke="#6a3c22" stroke-width="2"/><path d="M10 10 h30 M60 30 h25" stroke="#9c6442" stroke-width="2" opacity=".7"/>`);
    case 'tiles': return P(60, 60, `<rect width="60" height="60" fill="#f4ece0"/><rect width="30" height="30" fill="#e6d9c6"/><rect x="30" y="30" width="30" height="30" fill="#e6d9c6"/>`);
    case 'marble': return P(120, 120, `<rect width="120" height="120" fill="#f3f1f5"/><path d="M0 60h120M60 0v120" stroke="#d9d3df" stroke-width="2"/><path d="M6 20 q20 8 30 30 M70 84 q24 0 40 28 M78 14 q16 12 30 10" stroke="#ddd6e6" stroke-width="3" fill="none"/>`);
    case 'pinkcheck': return P(80, 80, `<rect width="80" height="80" fill="#ffe3ec"/><rect width="40" height="40" fill="#ffc4d6"/><rect x="40" y="40" width="40" height="40" fill="#ffc4d6"/>`);
    case 'night': return P(80, 80, `<rect width="80" height="80" fill="#4b4488"/><rect width="40" height="40" fill="#585099"/><rect x="40" y="40" width="40" height="40" fill="#585099"/><circle cx="20" cy="20" r="2" fill="#fff"/><circle cx="62" cy="30" r="1.6" fill="#fff"/>`);
    case 'sand': return P(80, 60, `<rect width="80" height="60" fill="#f7dfae"/><path d="M0 20 q20 -8 40 0 t40 0 M0 50 q20 -8 40 0 t40 0" stroke="#ebc98a" stroke-width="3" fill="none"/>`);
    case 'carpet': return P(24, 24, `<rect width="24" height="24" fill="#cfa3d6"/><circle cx="6" cy="6" r="1.4" fill="#e2c3e7"/><circle cx="18" cy="16" r="1.4" fill="#b98ac2"/>`);
    case 'herring': return P(40, 40, `<rect width="40" height="40" fill="#d6a067"/><path d="M0 20 L20 0 M20 40 L40 20 M20 0 L40 20 M0 20 L20 40" stroke="#b97f48" stroke-width="2.5"/>`);
    default: return P(120, 40, `<rect width="120" height="40" fill="#e0ac72"/><path d="M0 0.5h120M0 20.5h120M40 0v20M100 20v20" stroke="#c48a52" stroke-width="2"/><path d="M8 10 h34 M58 30 h30" stroke="#ebbd88" stroke-width="2" opacity=".8"/>`);
  }
}
export function swatchSvg(kind, a, b) { // small preview svg for furniture panel
  const id = 'sw' + Math.random().toString(36).slice(2, 8);
  const def = kind === 'wall' ? wallPattern(id, a, b) : floorPattern(id, a);
  return `<svg class="sw" viewBox="0 0 80 80" style="stroke:none"><defs>${def}</defs><rect width="80" height="80" rx="14" fill="url(#${id})"/></svg>`;
}

// ---------- sky by hour ----------
function skyAt(h) {
  if (h >= 7 && h < 17) return { top: '#6cc4ff', bot: '#d5f1ff', night: 0, sun: true };
  if (h >= 17 && h < 19.5) return { top: '#ff9a6b', bot: '#ffe0a3', night: 0.12, sun: true, dusk: true };
  if (h >= 5.5 && h < 7) return { top: '#9fb6ff', bot: '#ffd9b8', night: 0.1, sun: true, dusk: true };
  return { top: '#141a46', bot: '#3c3a7d', night: 0.38, moon: true };
}

// ---------- seasons (device calendar, northern hemisphere) ----------
const SEASONS = {
  spring: { hill1: '#a9e487', hill2: '#9adf78', back: '#8ad968', ground: '#95e274', blade: '#62bf48', window: '#9be07a' },
  summer: { hill1: '#9fdc7a', hill2: '#8fd36a', back: '#7fcf5c', ground: '#86d763', blade: '#5fb544', window: '#8fd36a' },
  autumn: { hill1: '#e3bd62', hill2: '#d9a94c', back: '#cda345', ground: '#d9b558', blade: '#a9803a', window: '#dcb457', tree: 'hue-rotate(-62deg) saturate(1.25) brightness(1.08)' },
  winter: { hill1: '#eef6fc', hill2: '#e0edf7', back: '#dce9f3', ground: '#f0f7fc', blade: '#b7cddd', window: '#eef6fb', tree: 'saturate(.4) brightness(1.3)' },
};
export const seasonOf = m => (m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn');

// ---------- Birga TV channels (drawn in a 160x120 box) ----------
export const TV_CHANNELS = ['aqua', 'space', 'nature', 'cartoon', 'us'];
export class TvRender {
  constructor(svgGroup, getInfo) { this.g = svgGroup; this.getInfo = getInfo; this.ch = null; this.t = 0; }
  set(ch) {
    this.ch = ch; this.t = 0; const g = this.g; this.items = [];
    const add = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); g.appendChild(e); return e; };
    g.innerHTML = '';
    if (ch === 'aqua') {
      g.innerHTML = `<defs><linearGradient id="tvA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fd0ff"/><stop offset="1" stop-color="#1265b8"/></linearGradient></defs><rect width="160" height="120" fill="url(#tvA)"/><path d="M0 108 q20 -8 40 0 t40 0 t40 0 t40 0 v12 h-160z" fill="#f3d79a"/><g opacity=".25" fill="#fff"><path d="M20 0 l14 0 l-30 120 l-14 0z"/><path d="M80 0 l10 0 l-24 120 l-10 0z"/></g>`;
      add('image', { href: fx('herb'), x: 8, y: 76, width: 34, height: 34 }); add('image', { href: fx('herb'), x: 122, y: 72, width: 38, height: 38 });
      for (const [n, y, sp, sz] of [['tropicalfish', 34, 22, 34], ['fish', 62, -16, 30], ['blowfish', 84, 12, 30], ['octopus', 88, -6, 30], ['tropicalfish', 18, -28, 22]]) this.items.push({ e: add('image', { href: fx(n), width: sz, height: sz }), y, sp, sz, x: Math.random() * 160, kind: 'swim' });
      for (let i = 0; i < 8; i++) this.items.push({ e: add('circle', { r: 1.5 + Math.random() * 2.5, fill: 'rgba(255,255,255,.7)', stroke: '#fff' }), x: Math.random() * 160, y: Math.random() * 120, sp: 10 + Math.random() * 14, kind: 'bubble' });
    } else if (ch === 'space') {
      g.innerHTML = `<defs><radialGradient id="tvS" cx="60%" cy="40%" r="80%"><stop offset="0" stop-color="#3a2a7a"/><stop offset="1" stop-color="#0b0a24"/></radialGradient></defs><rect width="160" height="120" fill="url(#tvS)"/>`;
      for (let i = 0; i < 26; i++) this.items.push({ e: add('circle', { cx: Math.random() * 160, cy: Math.random() * 120, r: Math.random() * 1.4 + 0.4, fill: '#fff' }), ph: Math.random() * 6, kind: 'twinkle' });
      this.items.push({ e: add('image', { href: fx('planet'), x: 96, y: 12, width: 50, height: 50 }), kind: 'float', bx: 96, by: 12 });
      this.items.push({ e: add('image', { href: fx('earth'), x: 6, y: 76, width: 36, height: 36 }), kind: 'float', bx: 6, by: 76 });
      this.items.push({ e: add('image', { href: fx('rocket'), width: 36, height: 36 }), kind: 'rocket' });
      this.items.push({ e: add('image', { href: fx('ufo'), width: 30, height: 30 }), kind: 'ufo' });
      this.items.push({ e: add('image', { href: fx('comet'), width: 26, height: 26 }), kind: 'comet' });
    } else if (ch === 'nature') {
      g.innerHTML = `<rect width="160" height="120" fill="#a8e2ff"/><circle cx="132" cy="22" r="14" fill="#ffe066"/><path d="M0 74 q40 -22 80 -6 q40 16 80 -8 v60 h-160z" fill="#7fd36a"/><path d="M0 92 q50 -14 100 0 q30 8 60 -4 v32 h-160z" fill="#5cbf4e"/>`;
      for (const [n, x, y] of [['tulip', 14, 84], ['hibiscus', 52, 90], ['blossom', 96, 86], ['tulip', 124, 92], ['sunflowerx', 0, 0]]) if (n !== 'sunflowerx') add('image', { href: fx(n), x, y, width: 24, height: 24 });
      for (let i = 0; i < 3; i++) this.items.push({ e: add('image', { href: fx(i === 2 ? 'bee' : 'butterfly'), width: 24, height: 24 }), kind: 'flutter', ph: i * 2, r: 30 + i * 10 });
      this.items.push({ e: add('image', { href: fx('cloud'), width: 40, height: 40 }), kind: 'cloud', x: 20, y: 4 });
    } else if (ch === 'cartoon') {
      g.innerHTML = `<rect width="160" height="120" fill="#ffe7b3"/><path d="M0 96 h160 v24 h-160z" fill="#8fd36a"/><image href="${fx('rainbow')}" x="40" y="2" width="80" height="80" opacity=".9"/>`;
      this.items.push({ e: add('image', { href: fx('chick'), width: 40, height: 40 }), kind: 'hop' });
      this.items.push({ e: add('image', { href: fx('ball'), width: 22, height: 22 }), kind: 'roll' });
      this.items.push({ e: add('image', { href: fx('note'), width: 16, height: 16 }), kind: 'note' });
    } else if (ch === 'us') {
      g.innerHTML = `<defs><linearGradient id="tvU" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ab8"/><stop offset="1" stop-color="#ffcf7a"/></linearGradient></defs><rect width="160" height="120" fill="url(#tvU)"/>`;
      this.info = { clock: add('text', { x: 80, y: 44, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 900, fill: '#fff', 'font-family': 'Nunito, sans-serif' }), line1: add('text', { x: 80, y: 68, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: '#6a2a3a', 'font-family': 'Nunito, sans-serif' }), line2: add('text', { x: 80, y: 86, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#6a2a3a', 'font-family': 'Nunito, sans-serif' }) };
      this.items.push({ e: add('image', { href: fx('love'), x: 8, y: 92, width: 22, height: 22 }), kind: 'beat' });
      this.items.push({ e: add('image', { href: fx('love'), x: 130, y: 92, width: 22, height: 22 }), kind: 'beat' });
      this.items.push({ e: add('image', { href: fx('calendar'), x: 6, y: 6, width: 22, height: 22 }), kind: 'none' });
    }
  }
  update(dt) {
    if (!this.ch) return; this.t += dt; const t = this.t;
    const tr = (e, x, y, extra = '') => e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${extra}`);
    for (const it of this.items) {
      switch (it.kind) {
        case 'swim': { it.x += it.sp * dt; if (it.x > 175) it.x = -it.sz; if (it.x < -it.sz - 15) it.x = 170; const flip = it.sp < 0 ? ` scale(-1 1) translate(${-it.sz} 0)` : ''; tr(it.e, it.x, it.y + Math.sin(t * 2 + it.y) * 4, flip); break; }
        case 'bubble': it.y -= it.sp * dt; if (it.y < -4) { it.y = 124; it.x = Math.random() * 160; } it.e.setAttribute('cx', (it.x + Math.sin(t * 3 + it.y * 0.1) * 2).toFixed(1)); it.e.setAttribute('cy', it.y.toFixed(1)); break;
        case 'twinkle': it.e.setAttribute('opacity', (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + it.ph))).toFixed(2)); break;
        case 'float': tr(it.e, 0, Math.sin(t + it.bx) * 3); break;
        case 'rocket': { const k = (t * 0.18) % 1; tr(it.e, -40 + k * 240, 110 - k * 140, ` rotate(0)`); break; }
        case 'ufo': { const k = ((t * 0.11) + 0.5) % 1; tr(it.e, 170 - k * 210, 50 + Math.sin(t * 3) * 8); break; }
        case 'comet': { const k = ((t * 0.3) + 0.2) % 1.6; tr(it.e, 180 - k * 160, -20 + k * 60); break; }
        case 'flutter': { const a = t * 0.8 + it.ph; tr(it.e, 68 + Math.cos(a) * it.r + Math.sin(a * 3) * 6, 54 + Math.sin(a * 1.3) * 16 + Math.sin(t * 12 + it.ph) * 2, ` scale(${(1 - Math.abs(Math.sin(t * 14 + it.ph)) * 0.25).toFixed(2)} 1)`); break; }
        case 'cloud': tr(it.e, ((t * 6) % 200) - 40, 4); break;
        case 'hop': { const k = (t * 0.25) % 1; const x = 20 + Math.abs(((k * 2) % 2) - 1) * 110; const y = 60 - Math.abs(Math.sin(t * 5)) * 26; tr(it.e, x, y, k > 0.5 ? ' scale(-1 1) translate(-40 0)' : ''); break; }
        case 'roll': { const k = (t * 0.25 + 0.15) % 1; const x = 30 + Math.abs(((k * 2) % 2) - 1) * 110; tr(it.e, x, 76, ` rotate(${(t * 300) % 360} 11 11)`); break; }
        case 'note': tr(it.e, 60 + Math.sin(t * 2) * 30, 30 + ((t * 20) % 30)); it.e.setAttribute('opacity', (1 - ((t * 20) % 30) / 30).toFixed(2)); break;
        case 'beat': { const s = 1 + Math.max(0, Math.sin(t * 6)) * 0.18; it.e.setAttribute('transform', `translate(${+it.e.getAttribute('x') + 11} ${+it.e.getAttribute('y') + 11}) scale(${s.toFixed(2)}) translate(${-(+it.e.getAttribute('x') + 11)} ${-(+it.e.getAttribute('y') + 11)})`); break; }
      }
    }
    if (this.ch === 'us' && this.info && (!this._it || t - this._it > 1)) { this._it = t; const i = this.getInfo(); this.info.clock.textContent = i.clock; this.info.line1.textContent = i.line1; this.info.line2.textContent = i.line2; }
  }
}

// ---------- the scene ----------
export class Scene {
  constructor(host) {
    this.host = host;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice'); svg.setAttribute('class', 'scene');
    svg.innerHTML = `<defs id="sdefs"></defs><g id="sBack"></g><g id="sPet"></g><g id="sFront"></g><g id="sFx"></g><rect id="sNight" x="-200" y="0" width="800" height="800" fill="#141c48" opacity="0" pointer-events="none"/><g id="sTop"></g>`;
    host.appendChild(svg); this.svg = svg;
    this.defs = svg.querySelector('#sdefs'); this.back = svg.querySelector('#sBack'); this.petLayer = svg.querySelector('#sPet'); this.front = svg.querySelector('#sFront'); this.fx = svg.querySelector('#sFx'); this.night = svg.querySelector('#sNight'); this.top = svg.querySelector('#sTop');
    this.parts = []; this.room = 'home'; this.furn = null; this.forceHour = null; this.forceMonth = null; this.falling = []; this.lampOn = true; this.t = 0; this.tvOn = false; this.tvChannel = 0; this.plots = []; this.ambient = [];
  }
  hour() { if (this.forceHour !== null) return this.forceHour; const d = new Date(); return d.getHours() + d.getMinutes() / 60; }
  season() { return seasonOf(this.forceMonth || new Date().getMonth() + 1); }
  // true when the time of day or the season has moved on since the room was drawn
  stale() { return !!this.sky && (skyAt(this.hour()).top !== this.sky.top || this.season() !== this.drawnSeason); }
  toScene(cx, cy) { const p = this.svg.createSVGPoint(); p.x = cx; p.y = cy; return p.matrixTransform(this.svg.getScreenCTM().inverse()); }
  toScreen(x, y) { const p = this.svg.createSVGPoint(); p.x = x; p.y = y; const m = this.svg.getScreenCTM(); const r = p.matrixTransform(m); const hr = this.host.getBoundingClientRect(); return { x: r.x - hr.left, y: r.y - hr.top }; }
  setRoom(room, furn, plots) { this.room = room; if (furn) this.furn = furn; if (plots) this.plots = plots; this.build(); }
  rebuild() { this.build(); }

  build() {
    const r = this.room, F = this.furn[r], sky = skyAt(this.hour()); this.sky = sky; this.drawnSeason = this.season();
    const [wpType, wpColor] = (F.wall || 'paws|#7fd0c8').split('|');
    this.defs.innerHTML = wallPattern('wp', wpType, wpColor) + floorPattern('fl', F.floor || 'wood') +
      `<linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky.top}"/><stop offset="1" stop-color="${sky.bot}"/></linearGradient>
       <linearGradient id="wallShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".92" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
       <linearGradient id="floorShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
       <radialGradient id="vign" cx="50%" cy="48%" r="75%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>
       <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3b0" stop-opacity=".85"/><stop offset="1" stop-color="#ffd25a" stop-opacity="0"/></radialGradient>
       <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c9d6e2"/><stop offset="1" stop-color="#8fa2b6"/></linearGradient>
       <radialGradient id="bubbleG" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#e9f7ff" stop-opacity=".8"/><stop offset="1" stop-color="#9fd8ff" stop-opacity=".6"/></radialGradient>`;
    const b = this['room_' + r](F, sky);
    this.back.innerHTML = b.back; this.front.innerHTML = b.front + `<rect x="-200" y="0" width="800" height="800" fill="url(#vign)" pointer-events="none"/>`;
    this.hot = {}; this.svg.querySelectorAll('[data-hot]').forEach(e => this.hot[e.dataset.hot] = e);
    this.fx.innerHTML = ''; this.particles = [];
    this.ambient = []; this.falling = [];
    if (r === 'home') { const g = this.svg.querySelector('#tvScreen'); this.tv = new TvRender(g, () => this.tvInfo?.() || { clock: '', line1: '', line2: '' }); this.setTv(this.tvOn, true); }
    if (r === 'garden') { this.setPlots(this.plots); this.spawnAmbient(); this.spawnFalling(); }
    this.ball = r === 'home' ? { x: 336, y: 618, vx: 0, vy: 0, rot: 0, el: this.hot.ball } : null;
    this.updateNight();
  }
  window(x, y, w, h, sky, curtains = '#ff9a8a') {
    const sun = sky.moon ? img(fx('moon'), x + w - 46, y + 10, 36) + `<g fill="#fff">${[[0.2, 0.3], [0.5, 0.2], [0.35, 0.6], [0.7, 0.55]].map(([a, c]) => `<circle cx="${x + a * w}" cy="${y + c * h}" r="1.6"/>`).join('')}</g>` : img(fx('sun'), x + w - 52, y + 6, 44) + img(fx('cloud'), x + 6, y + h * 0.35, 46);
    return `<g data-hot="window">
      <rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" rx="14" fill="#fff" stroke="${OUT}" stroke-width="4"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="url(#skyG)"/>${sun}
      ${sky.moon ? '' : `<path d="M${x} ${y + h} q${w * 0.3} -${h * 0.3} ${w * 0.6} -${h * 0.1} q${w * 0.25} -${h * 0.18} ${w * 0.4} -${h * 0.05} v${h * 0.15} h-${w}z" fill="${SEASONS[this.season()].window}"/>`}
      <path d="M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}" stroke="#fff" stroke-width="7"/>
      <rect x="${x - 16}" y="${y + h + 6}" width="${w + 32}" height="12" rx="6" fill="#fff" stroke="#e2d4c4" stroke-width="2"/>
      <path d="M${x - 22} ${y - 18} h${w + 44}" stroke="#b97a4a" stroke-width="6" stroke-linecap="round"/>
      <path d="M${x - 18} ${y - 16} q14 ${h * 0.5} -6 ${h + 30} h34 q-14 -${h * 0.6} 6 -${h + 30}z" fill="${curtains}" stroke="${OUT}" stroke-width="4"/>
      <path d="M${x + w + 18} ${y - 16} q-14 ${h * 0.5} 6 ${h + 30} h-34 q14 -${h * 0.6} -6 -${h + 30}z" fill="${curtains}" stroke="${OUT}" stroke-width="4"/></g>`;
  }
  walls(floorY) {
    return `<rect x="-200" y="0" width="800" height="${floorY}" fill="url(#wp)"/><rect x="-200" y="0" width="800" height="${floorY}" fill="url(#wallShade)"/>
      <rect x="-200" y="${floorY}" width="800" height="${H - floorY}" fill="url(#fl)"/><rect x="-200" y="${floorY}" width="800" height="${H - floorY}" fill="url(#floorShade)"/>
      <rect x="-200" y="${floorY - 12}" width="800" height="14" fill="#fff" opacity=".9"/><rect x="-200" y="${floorY}" width="800" height="3" fill="#000" opacity=".08"/>`;
  }

  // ----- HOME -----
  room_home(F, sky) {
    const sofa = findItem('home', 'sofa', F.sofa), tv = findItem('home', 'tv', F.tv) || { fx: '1f4fa' }, plant = findItem('home', 'plant', F.plant), decor = findItem('home', 'decor', F.decor), toy = findItem('home', 'toy', F.toy);
    const tx = 14, ty = 312, tw = 146, sx = tx + tw * 0.15, sy = ty + tw * 0.32, sw = tw * 0.54, sh = tw * 0.43, rug = F.rug || '#ff9ab8';
    this.tvRect = { x: sx, y: sy, w: sw, h: sh };
    const back = this.walls(520) + this.window(144, 130, 112, 120, sky, '#ff9a8a') +
      (decor ? piece(decor, 26, 216, 74, 'data-hot="decor"') : '') +
      `<g data-hot="tv"><g ${LN}><rect x="8" y="454" width="160" height="66" rx="12" fill="#e0a366"/><path d="M88 456 v62"/></g><circle cx="78" cy="486" r="4.5" fill="${OUT}"/><circle cx="98" cy="486" r="4.5" fill="${OUT}"/>${piece(tv.draw ? tv : { draw: 'tv', c: '#ffb35c' }, tx, ty, tw)}
        <svg x="${sx}" y="${sy}" width="${sw}" height="${sh}" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice"><g id="tvScreen"></g><rect id="tvOff" width="160" height="120" fill="#26343f"/><path id="tvGlare" d="M0 0 h60 l-40 120 h-20z" fill="#fff" opacity=".1"/></svg></g>` +
      (sofa ? piece(sofa, 196, 330, 206) : '') + (toy ? piece(toy, 268, 398, 66, 'data-hot="toy"') : '') +
      `<ellipse cx="205" cy="618" rx="164" ry="42" fill="${rug}" ${LN}/><ellipse cx="205" cy="618" rx="138" ry="31" fill="none" stroke="${light(rug, 0.45)}" stroke-width="5" stroke-dasharray="12 10" stroke-linecap="round"/>` +
      `<g data-hot="ball" id="ball"><image href="${fx('ball')}" x="-22" y="-22" width="44" height="44"/></g>`;
    const front = plant ? piece(plant, -16, 520, 104, 'data-hot="plant"') : '';
    return { back, front };
  }
  setTv(on, silent) {
    this.tvOn = on; if (!this.tv) return; const off = this.svg.querySelector('#tvOff');
    if (on) { this.tv.set(TV_CHANNELS[this.tvChannel % TV_CHANNELS.length]); off.setAttribute('opacity', 0); }
    else { this.tv.set(null); this.tv.g.innerHTML = ''; off.setAttribute('opacity', 1); }
    void silent;
  }
  nextChannel() { this.tvChannel = (this.tvChannel + 1) % TV_CHANNELS.length; if (this.tvOn) this.tv.set(TV_CHANNELS[this.tvChannel]); return TV_CHANNELS[this.tvChannel]; }

  // ----- KITCHEN -----
  room_kitchen(F, sky) {
    const fr = F.fridge || '#9be3c8', cl = F.cloth || '#f07a3c';
    const back = this.walls(540) + this.window(40, 150, 90, 100, sky, '#ffd166') +
      `<g><rect x="160" y="250" width="120" height="10" rx="4" fill="#b97a4a"/>${img(foodImg('kompot'), 162, 208, 44)}${img(foodImg('honey'), 198, 212, 40)}${img(fx('teacup'), 234, 210, 42)}</g>` +
      `<g data-hot="fridge"><rect x="292" y="240" width="104" height="300" rx="20" fill="${fr}" stroke="${OUT}" stroke-width="4"/><rect x="292" y="240" width="104" height="300" rx="20" fill="url(#wallShade)"/><path d="M292 350 h104" stroke="${OUT}" stroke-width="4"/><rect x="306" y="290" width="8" height="44" rx="4" fill="#fff" opacity=".85"/><rect x="306" y="370" width="8" height="70" rx="4" fill="#fff" opacity=".85"/><rect x="330" y="262" width="44" height="34" rx="6" fill="#fff" opacity=".6"/>${img(fx('heart'), 340, 382, 26)}${img(fx('star'), 352, 410, 22)}</g>`;
    const front = `<g><path d="M-20 548 h440 v16 h-440z" fill="#c98b4e"/><path d="M-20 562 h440 v90 q-27 18 -55 0 q-27 18 -55 0 q-27 18 -55 0 q-27 18 -55 0 q-27 18 -55 0 q-27 18 -55 0 q-27 18 -55 0 q-27 18 -55 0z" fill="${cl}" stroke="${OUT}" stroke-width="4"/><path d="M-20 580 h440" stroke="${light(cl, 0.45)}" stroke-width="5" stroke-dasharray="14 10"/>` +
      [110, 200, 290].map((x, i) => `<g data-hot="plate${i}"><ellipse cx="${x}" cy="552" rx="46" ry="14" fill="#fff" stroke="${OUT}" stroke-width="3.5"/><ellipse cx="${x}" cy="550" rx="30" ry="8" fill="#f2ece6"/></g>`).join('') + '</g>';
    this.plates = [110, 200, 290].map(x => ({ x, y: 524 }));
    return { back, front };
  }

  // ----- BATH -----
  room_bath(F) {
    const tub = F.tub || '#ffffff';
    const back = this.walls(540) +
      img(fx('window'), 140, 120, 120) +
      img(furnImg('1fa9e'), 18, 170, 90, 90) +
      `<g><rect x="322" y="240" width="64" height="8" rx="4" fill="#bfc9d4"/><path d="M328 248 h52 v76 q-26 10 -52 0z" fill="#ff9ab8" stroke="#d9708e" stroke-width="2.5"/><path d="M328 300 h52" stroke="#fff" stroke-width="4" opacity=".7"/></g>` +
      `<g data-hot="toilet">${img(fx('toilet'), -8, 418, 130)}</g>` +
      `<path d="M396 150 v150 h-70" stroke="url(#chrome)" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<ellipse cx="205" cy="520" rx="170" ry="22" fill="${dark(tub, 0.25)}"/><ellipse cx="205" cy="522" rx="156" ry="15" fill="#7ccfff" opacity=".7"/>`;
    const front = `<g data-hot="tub"><path d="M28 520 h354 q6 0 4 8 l-14 92 q-6 34 -44 34 h-250 q-38 0 -44 -34 l-14 -92 q-2 -8 4 -8z" fill="${tub}" stroke="${OUT}" stroke-width="4"/><path d="M40 536 h330" stroke="#fff" stroke-width="6" opacity=".8" stroke-linecap="round"/><path d="M70 654 l-10 22 M340 654 l10 22" stroke="url(#chrome)" stroke-width="12" stroke-linecap="round"/>
      ${img(fx('bubbles'), 36, 474, 62)}${img(fx('bubbles'), 306, 470, 58)}</g>
      <g data-hot="duck" id="duck">${img(fx('duck'), 300, 452, 64)}</g>
      <g data-hot="showerHead" id="showerHead" transform="translate(318 300)"><path d="M8 0 h-20" stroke="url(#chrome)" stroke-width="10" stroke-linecap="round"/><path d="M-12 -14 l-44 0 q-10 0 -10 10 l0 4 h64z" fill="url(#chrome)" stroke="#8fa2b6" stroke-width="2.5"/><g fill="#5a7a96">${[-54, -44, -34, -24, -14].map(x => `<circle cx="${x}" cy="4" r="2"/>`).join('')}</g></g>`;
    this.shower = { x: 318, y: 300 };
    return { back, front };
  }

  // ----- BEDROOM -----
  room_bed(F, sky) {
    const bc = F.bed || '#ff9f5a', rug = F.rug || '#b9a8ff', lamp = findItem('bed', 'lamp', F.lamp);
    const back = this.walls(540) + this.window(40, 120, 100, 110, { ...sky, ...(sky.moon ? {} : {}) }, '#a98bf0') +
      img(furnImg('1f5bc-fe0f'), 250, 150, 70, 70) +
      `<ellipse cx="205" cy="680" rx="170" ry="40" fill="${rug}" stroke="${dark(rug, 0.2)}" stroke-width="3"/>` +
      `<g data-hot="bed"><path d="M40 540 v-150 q0 -40 40 -40 h250 q40 0 40 40 v150z" fill="${bc}" stroke="${OUT}" stroke-width="4"/><path d="M70 400 q135 -40 270 0" stroke="${light(bc, 0.35)}" stroke-width="8" fill="none" stroke-linecap="round"/>
        <rect x="30" y="500" width="350" height="70" rx="22" fill="#fff6ee" stroke="${OUT}" stroke-width="4"/>
        <path d="M150 498 q-20 -40 55 -42 q75 2 55 42 q-55 14 -110 0z" fill="#ffffff" stroke="${OUT}" stroke-width="4"/><path d="M168 480 q37 -10 74 0" stroke="#efe4da" stroke-width="4" fill="none"/></g>` +
      `<g data-hot="lamp"><rect x="318" y="520" width="74" height="70" rx="10" fill="#c98b4e" stroke="${OUT}" stroke-width="4"/><rect x="326" y="540" width="58" height="10" rx="4" fill="#d9a06a"/>
        ${lamp?.fx ? img(furnImg(lamp.fx), 322, 452, 66) : `<path d="M344 520 v-36" stroke="#8a5a2e" stroke-width="6"/><path d="M324 484 h44 l-8 -36 h-28z" fill="#ffe08a" stroke="#d9a400" stroke-width="3" stroke-linejoin="round"/>`}
        <circle id="lampGlow" cx="355" cy="470" r="80" fill="url(#glow)" opacity="${this.lampOn ? 0.9 : 0}" pointer-events="none"/></g>`;
    const front = `<g id="blanket" style="display:none"><path d="M24 520 q180 -30 362 0 v80 q0 24 -24 24 h-314 q-24 0 -24 -24z" fill="${light(bc, 0.25)}" stroke="${OUT}" stroke-width="4"/><path d="M24 540 q180 -26 362 0" stroke="#fff" stroke-width="6" opacity=".7" fill="none"/><g fill="${light(bc, 0.55)}">${[70, 140, 210, 280, 340].map((x, i) => `<circle cx="${x}" cy="${575 + (i % 2) * 18}" r="9"/>`).join('')}</g></g>`;
    return { back, front };
  }
  setBlanket(on) { const b = this.svg.querySelector('#blanket'); if (b) b.style.display = on ? '' : 'none'; }
  setLamp(on) { this.lampOn = on; const g = this.svg.querySelector('#lampGlow'); if (g) g.setAttribute('opacity', on ? 0.9 : 0); this.updateNight(); }
  updateNight() {
    let n = this.sky?.night || 0;
    if (this.room === 'bed') n = Math.max(n, this.lampOn ? 0.12 : 0.5);
    else if (this.room !== 'garden' && n > 0 && this.lampOn) n *= 0.55;
    this.night.setAttribute('opacity', n.toFixed(2));
  }

  // ----- GARDEN -----
  room_garden(F, sky) {
    const tree = findItem('garden', 'tree', F.tree) || { fx: '1f333' }, fc = F.fence || '#ffffff';
    const season = this.season(), C = SEASONS[season], winter = season === 'winter', autumn = season === 'autumn';
    const treeC = { ...tree, bare: season !== 'summer', c: winter ? '#e6f3fb' : autumn ? '#f2a24e' : tree.c };
    const leafy = (winter && tree.fx === '1f332');
    const sun = sky.moon ? img(fx('moon'), 280, 70, 64) : img(fx('sun'), 270, 60, 86);
    const back = `<rect x="-200" y="0" width="800" height="800" fill="url(#skyG)"/>${sun}
      ${sky.moon ? `<g fill="#fff">${Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 73) % 420}" cy="${(i * 47) % 300 + 20}" r="${1 + (i % 3) * 0.6}"/>`).join('')}</g>` : ''}
      <g id="clouds">${sky.moon ? '' : img(fx('cloud'), 20, 90, 90) + img(fx('cloud'), 180, 150, 70)}</g>
      <ellipse cx="80" cy="470" rx="240" ry="110" fill="${C.hill1}"/><ellipse cx="360" cy="480" rx="220" ry="100" fill="${C.hill2}"/>
      ${tree.draw ? piece(treeC, -34, 246, 214, 'data-hot="tree"') : img(furnImg(tree.fx), -40, 250, 220, 220, `data-hot="tree" ${leafy && C.tree ? `style="filter:${C.tree}"` : ''}`)}
      <rect x="-200" y="430" width="800" height="400" fill="${C.back}"/>
      <g>${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 32 - 6} 470 v-56 l11 -12 l11 12 v56z" fill="${fc}" stroke="${OUT}" stroke-width="4"/>`).join('')}<rect x="-200" y="426" width="800" height="10" fill="${fc}" stroke="${OUT}" stroke-width="4"/><rect x="-200" y="452" width="800" height="10" fill="${fc}" stroke="${OUT}" stroke-width="4"/>${winter ? `<g fill="#fff" stroke="#c9dcea" stroke-width="1.5">${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 32 - 8} 412 q2 -14 13 -15 q11 1 13 15 q-13 6 -26 0z"/>`).join('')}</g>` : ''}</g>
      <rect x="-200" y="468" width="800" height="340" fill="${C.ground}"/>
      <g stroke="${C.blade}" stroke-width="3" stroke-linecap="round">${Array.from({ length: 40 }, (_, i) => { const x = (i * 97) % 420 - 10, y = 490 + ((i * 53) % 280); return `<path d="M${x} ${y} l-4 -10 M${x} ${y} l3 -12 M${x} ${y} l8 -8"/>`; }).join('')}</g>
      ${winter ? `<g fill="#fff" opacity=".9"><ellipse cx="60" cy="500" rx="70" ry="12"/><ellipse cx="350" cy="650" rx="90" ry="16"/><ellipse cx="90" cy="690" rx="80" ry="14"/></g>${img(fx('snowman'), 292, 386, 96, 96, 'data-hot="snowman" id="snowman"')}`
        : autumn ? [[340, 512, 34, 'maple'], [14, 640, 36, 'fallenleaf'], [150, 640, 26, 'maple'], [250, 505, 24, 'fallenleaf'], [300, 660, 30, 'maple'], [60, 500, 24, 'maple']].map(([x, y, w, n]) => img(fx(n), x, y, w)).join('')
          : img(fx('tulip'), 350, 520, 40) + img(fx('hibiscus'), 10, 640, 40)}`;
    const front = `<g id="plots">${[95, 205, 315].map((x, i) => `<g data-hot="plot${i}"><ellipse cx="${x}" cy="578" rx="52" ry="20" fill="#7a4a2c"/><ellipse cx="${x}" cy="572" rx="46" ry="14" fill="#9a603a"/><path d="M${x - 30} 570 q8 -4 16 0 M${x + 6} 574 q8 -4 16 0" stroke="#6a3c22" stroke-width="2.5" fill="none"/><g class="plant"></g></g>`).join('')}</g>
      <g id="can" data-hot="can" transform="translate(362 520)"><path d="M-26 -10 h40 v34 q0 8 -8 8 h-24 q-8 0 -8 -8z" fill="#4fb3e8" stroke="#2a7fb0" stroke-width="3"/><path d="M14 -2 l28 -18 l4 6 l-26 22" fill="#4fb3e8" stroke="#2a7fb0" stroke-width="3" stroke-linejoin="round"/><path d="M-22 -10 q14 -26 32 0" stroke="#2a7fb0" stroke-width="5" fill="none"/><circle cx="44" cy="-18" r="6" fill="#7fd0ff" stroke="#2a7fb0" stroke-width="2"/></g>`;
    return { back, front };
  }
  setPlots(plots) {
    this.plots = plots; if (this.room !== 'garden') return;
    plots.slice(0, 3).forEach((p, i) => {
      const g = this.svg.querySelector(`[data-hot="plot${i}"] .plant`); if (!g) return; const x = [95, 205, 315][i];
      if (!p.kind) { g.innerHTML = ''; return; }
      const def = PLANTS.find(q => q.id === p.kind); const st = p.stage;
      let h = '';
      if (st <= 0) h = `<ellipse cx="${x}" cy="568" rx="6" ry="4" fill="#5a3a20"/>`;
      else if (st <= 2) h = img(fx('seedling'), x - 18 - st * 5, 534 - st * 12, 36 + st * 10);
      else if (st <= 5) h = img(fx('herb'), x - 26 - st * 3, 514 - st * 10, 52 + st * 6);
      else h = img(furnImg(def.fx), x - 41, 478, 82);
      if (p.needsWater && st < 6) h += `<g opacity=".9">${img(fx('drop'), x + 22, 522, 26)}</g>`;
      g.innerHTML = h;
    });
  }
  plotPos(i) { return { x: [95, 205, 315][i % 3], y: 535 }; }
  // snow in winter, leaves in autumn: a fixed set of flakes that wrap around, so it never piles up
  spawnFalling() {
    const s = this.season(), n = s === 'winter' ? 34 : s === 'autumn' ? 9 : 0;
    for (let i = 0; i < n; i++) {
      const snow = s === 'winter', size = snow ? rnd(3, 8) : rnd(20, 30), e = document.createElementNS(NS, snow ? 'circle' : 'image');
      if (snow) { e.setAttribute('r', (size / 2).toFixed(1)); e.setAttribute('fill', '#fff'); e.setAttribute('stroke', '#bcd3e4'); e.setAttribute('stroke-width', 0.7); }
      else { e.setAttribute('href', fx(i % 2 ? 'maple' : 'fallenleaf')); e.setAttribute('width', size); e.setAttribute('height', size); e.setAttribute('x', -size / 2); e.setAttribute('y', -size / 2); }
      e.setAttribute('pointer-events', 'none'); e.setAttribute('class', 'fall'); this.fx.appendChild(e);
      this.falling.push({ e, x: rnd(-60, 460), y: rnd(-20, 700), v: snow ? 22 + size * 6 : rnd(38, 62), sway: snow ? rnd(6, 16) : rnd(24, 44), ph: rnd(0, 6), spin: snow ? 0 : rnd(40, 80) });
    }
  }
  spawnAmbient() {
    if (this.sky.moon || !['spring', 'summer'].includes(this.season())) return;
    for (const n of ['butterfly', 'butterfly', 'bee']) { const e = document.createElementNS(NS, 'image'); e.setAttribute('href', fx(n)); e.setAttribute('width', 30); e.setAttribute('height', 30); this.fx.appendChild(e); this.ambient.push({ e, ph: Math.random() * 6, cx: rnd(80, 320), cy: rnd(330, 480) }); }
  }

  // ----- particles -----
  emit(kind, x, y, n = 6, o = {}) {
    for (let i = 0; i < n; i++) {
      if (this.particles.length > 140) break;
      const p = { kind, x: x + rnd(-1, 1) * (o.spread ?? 30), y: y + rnd(-1, 1) * (o.spreadY ?? o.spread ?? 20), vx: (o.vx ?? 0) + rnd(-1, 1) * (o.jitter ?? 40), vy: (o.vy ?? -60) + rnd(-1, 1) * (o.jitter ?? 40) * 0.6, g: o.gravity ?? 0, age: 0, life: (o.life ?? 1.4) * rnd(0.8, 1.2), size: (o.size ?? 34) * rnd(0.75, 1.15), rot: rnd(-20, 20), vr: rnd(-90, 90) * (o.spin ?? 0.4), grow: o.grow ?? 0, floor: o.floor };
      let e;
      const imgK = { heart: 'heart', star: 'star', sparkle: 'sparkles', z: 'zzz', note: Math.random() < 0.5 ? 'note' : 'notes', fire: 'fire', snow: 'snow', anger: 'anger', think: 'think', puff: 'dash', yum: 'hearts', coinfx: 'coin', fly: 'fly', question: 'question', glow: 'glowstar', mail: 'mail' }[kind];
      if (imgK) { e = document.createElementNS(NS, 'image'); e.setAttribute('href', fx(imgK)); e.setAttribute('width', 1); e.setAttribute('height', 1); e.setAttribute('x', -0.5); e.setAttribute('y', -0.5); }
      else if (kind === 'confetti') { e = document.createElementNS(NS, 'rect'); e.setAttribute('x', -0.5); e.setAttribute('y', -0.25); e.setAttribute('width', 1); e.setAttribute('height', 0.5); e.setAttribute('fill', ['#ff5f86', '#ffd23f', '#4fc3ff', '#7be08a', '#b98bff'][i % 5]); p.size = rnd(8, 14); p.vr = rnd(-400, 400); }
      else { e = document.createElementNS(NS, 'circle'); e.setAttribute('r', 0.5); const fill = { drop: '#7fd0ff', bubble: 'url(#bubbleG)', crumb: o.color || '#e8b06a', dust: '#a08060', foam: '#fff' }[kind] || '#fff'; e.setAttribute('fill', fill); if (kind === 'bubble') { e.setAttribute('stroke', '#9fd8ff'); e.setAttribute('stroke-width', 0.06); } if (kind === 'drop') { e.setAttribute('stroke', '#3a9ad8'); e.setAttribute('stroke-width', 0.12); } }
      e.setAttribute('pointer-events', 'none'); p.e = e; this.fx.appendChild(e); this.particles.push(p);
    }
  }
  update(dt) {
    this.t += dt;
    for (const p of this.particles) {
      p.age += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.floor && p.y > p.floor) { p.y = p.floor; p.vy *= -0.2; p.vx *= 0.5; }
      if (p.kind === 'z' || p.kind === 'note' || p.kind === 'heart') p.x += Math.sin(p.age * 4) * 0.6;
      const k = p.age / p.life, s = p.size * (1 + p.grow * k) * (k < 0.12 ? k / 0.12 : 1);
      p.e.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.rot.toFixed(1)}) scale(${s.toFixed(2)})`);
      p.e.setAttribute('opacity', Math.max(0, Math.min(1, (1 - k) * 2)).toFixed(2));
    }
    this.particles = this.particles.filter(p => { if (p.age >= p.life) { p.e.remove(); return false; } return true; });
    for (const a of this.ambient) { const t = this.t + a.ph; a.e.setAttribute('transform', `translate(${(a.cx + Math.cos(t * 0.5) * 90).toFixed(1)} ${(a.cy + Math.sin(t * 0.8) * 40).toFixed(1)}) scale(${(1 - Math.abs(Math.sin(t * 14)) * 0.3).toFixed(2)} 1)`); }
    for (const f of this.falling) {
      f.y += f.v * dt; if (f.y > 720) { f.y = -20; f.x = rnd(-60, 460); }
      const a = this.t * 1.1 + f.ph; f.e.setAttribute('transform', `translate(${(f.x + Math.sin(a) * f.sway).toFixed(1)} ${f.y.toFixed(1)}) rotate(${(Math.sin(a) * f.spin).toFixed(1)})`);
    }
    if (this.tv && this.room === 'home' && this.tvOn) this.tv.update(dt);
    // ball physics
    const b = this.ball; if (b && b.el) {
      b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vx * dt * 3;
      if (b.y > 618) { if (b.vy > 120) this.onBounce?.(); b.y = 618; b.vy *= -0.55; b.vx *= 0.82; if (Math.abs(b.vy) < 40) b.vy = 0; }
      if (b.x < 30) { b.x = 30; b.vx *= -0.7; } if (b.x > 370) { b.x = 370; b.vx *= -0.7; }
      if (Math.abs(b.vx) < 2 && b.vy === 0) b.vx = 0;
      b.el.setAttribute('transform', `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.rot.toFixed(1)})`);
    }
  }

  // ----- photo (rasterise the SVG) -----
  async photo(scale = 2) {
    const clone = this.svg.cloneNode(true);
    const r = this.svg.getBoundingClientRect(); const vb = this.svg.viewBox.baseVal;
    clone.setAttribute('width', r.width); clone.setAttribute('height', r.height);
    const imgs = [...clone.querySelectorAll('image')];
    const cache = this._dataCache ||= {};
    await Promise.all(imgs.map(async im => { const href = im.getAttribute('href'); if (!href || href.startsWith('data:')) return; if (!cache[href]) cache[href] = fetch(href).then(x => x.blob()).then(b => new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); })).catch(() => ''); im.setAttribute('href', await cache[href]); }));
    clone.querySelectorAll('[style*="hue-rotate"]').forEach(e => { e.setAttribute('filter', ''); });
    const xml = new XMLSerializer().serializeToString(clone);
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    const im = new Image(); await new Promise((res, rej) => { im.onload = res; im.onerror = rej; im.src = url; });
    const c = document.createElement('canvas'); c.width = Math.round(r.width * scale); c.height = Math.round(r.height * scale);
    const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height); void vb;
    return c.toDataURL('image/jpeg', 0.9);
  }
}
export { FOOD };
