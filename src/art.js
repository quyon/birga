// BIRGA — hand-drawn vector pieces for the house: sticker icons and the close-up scenes.
import { mix } from './pet.js?v=6';
const INK = '#5b3420', S = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
const lt = (c, k) => mix(c, '#ffffff', k), dk = (c, k) => mix(c, '#3b2030', k);
const IC = { // 48x48 icons
  living: `<g ${S}><path d="M9 25 v-8 q0 -7 7 -7 h16 q7 0 7 7 v8z" fill="#ff9f8a"/><path d="M4 28 q0 -6 5.5 -6 t5.5 6 v4 h18 v-4 q0 -6 5.5 -6 t5.5 6 v8 q0 4 -4 4 h-32 q-4 0 -4 -4z" fill="#ff7f73"/><path d="M10 40 v4 M38 40 v4"/><path d="M24 24 c-5 -4 -3 -8 0 -5 c3 -3 5 1 0 5z" fill="#fff" stroke-width="1.8"/></g>`,
  dining: `<g ${S}><path d="M17 14 q-4 -4 0 -8 M25 14 q-4 -4 0 -8 M33 14 q-4 -4 0 -8" stroke="#b98a5a"/><path d="M5 22 h40 q0 17 -13 19 h-14 q-13 -2 -13 -19z" fill="#4fa8e8"/><ellipse cx="25" cy="22" rx="20" ry="6" fill="#ffd36b"/><path d="M12 30 l4 4 4 -4 4 4 4 -4 4 4 4 -4" stroke="#fff" stroke-width="2.2" fill="none"/><path d="M17 44 h16"/></g>`,
  bath: `<g ${S}><circle cx="12" cy="13" r="5" fill="#d7f3ff"/><circle cx="22" cy="8" r="3.5" fill="#d7f3ff"/><path d="M38 24 v-13 q0 -5 -5 -5 t-5 5" fill="none"/><path d="M4 24 h40 v5 q0 12 -12 12 h-16 q-12 0 -12 -12z" fill="#7fd0c8"/><path d="M13 41 l-2 4 M35 41 l2 4"/><path d="M4 24 h40" stroke-width="5" stroke="#fff"/><path d="M2.5 21.5 h43 M2.5 26.5 h43" /></g>`,
  bed: `<g ${S}><path d="M4 12 v31 M44 26 v17"/><path d="M4 36 h40 v-7 q0 -6 -6 -6 h-34z" fill="#9a86ea"/><rect x="7" y="17" width="14" height="10" rx="4" fill="#fff"/><path d="M34 4 a8 8 0 1 0 8 10 a7 7 0 0 1 -8 -10z" fill="#ffd35c"/></g>`,
  garden: `<g ${S}><path d="M24 30 v-10"/><path d="M24 24 q-12 0 -12 -9 q12 -1 12 9z M24 21 q0 -11 13 -11 q0 11 -13 11z" fill="#8fdc7a"/><path d="M11 29 h26 l-3 14 h-20z" fill="#ff9a6b"/><path d="M8 27 h32 v5 h-32z" fill="#ffb58f"/></g>`,
  exit: `<g ${S}><path d="M8 24 L24 8 L40 24 V41 H8z" fill="#ffd982"/><path d="M4 25 L24 6 L44 25" fill="none" stroke-width="4"/><path d="M24 36 c-9 -7 -6 -14 0 -9 c6 -5 9 2 0 9z" fill="#ff6f91"/></g>`,
  shop: `<g ${S}><path d="M8 16 h32 l3 27 h-38z" fill="#ffcf5c"/><path d="M16 20 v-7 q0 -8 8 -8 t8 8 v7" fill="none"/><ellipse cx="24" cy="33" rx="5" ry="4" fill="#fff" stroke-width="2"/><circle cx="17.5" cy="27" r="2" fill="#fff" stroke-width="1.8"/><circle cx="24" cy="25" r="2" fill="#fff" stroke-width="1.8"/><circle cx="30.5" cy="27" r="2" fill="#fff" stroke-width="1.8"/></g>`,
  wear: `<g ${S}><path d="M16 7 q8 7 16 0 l11 7 -5 10 -5 -2 v20 h-18 v-20 l-5 2 -5 -10z" fill="#6fc3f0"/><path d="M15 31 h18" stroke="#fff" stroke-width="4"/><path d="M15 28 h18 M15 34 h18" stroke-width="1.6"/></g>`,
  furn: `<g ${S}><rect x="6" y="6" width="32" height="13" rx="4" fill="#ff8fb0"/><path d="M38 12 h5 v11 h-19 v6" fill="none"/><rect x="19" y="29" width="10" height="15" rx="4" fill="#ffd36b"/></g>`,
  games: `<g ${S}><path d="M14 14 h20 q10 0 11 13 q1 12 -6 12 q-4 0 -7 -7 h-16 q-3 7 -7 7 q-7 0 -6 -12 q1 -13 11 -13z" fill="#a08cf0"/><path d="M15 19 v8 M11 23 h8" stroke="#fff" stroke-width="3.4"/><circle cx="31" cy="20" r="2.6" fill="#ffd35c" stroke-width="1.8"/><circle cx="36" cy="26" r="2.6" fill="#7fe0c0" stroke-width="1.8"/></g>`,
  photo: `<g ${S}><path d="M17 12 l3 -5 h8 l3 5" fill="#fff"/><rect x="4" y="12" width="40" height="29" rx="7" fill="#7fdcc0"/><circle cx="24" cy="26" r="9" fill="#fff"/><circle cx="24" cy="26" r="4.5" fill="#5aa9f0"/><circle cx="37.5" cy="18" r="1.5" fill="#fff"/></g>`,
  chat: `<g ${S}><path d="M10 6 h28 q7 0 7 7 v14 q0 7 -7 7 h-15 l-9 9 v-9 h-4 q-7 0 -7 -7 v-14 q0 -7 7 -7z" fill="#ff9ab8"/><path d="M24 28 c-9 -7 -6 -14 0 -9 c6 -5 9 2 0 9z" fill="#fff" stroke-width="2"/></g>`,
  gift: `<g ${S}><rect x="7" y="20" width="34" height="23" rx="3" fill="#ffd35c"/><rect x="4" y="13" width="40" height="10" rx="3" fill="#ffe28f"/><path d="M20 13 h8 v30 h-8z" fill="#ff6f73"/><path d="M24 13 q-12 2 -11 -5 q3 -7 11 5 q8 -12 11 -5 q1 7 -11 5z" fill="#ff8a8d"/></g>`,
};
// white sticker edge = the same shapes once more underneath, thick and white
export const sticker = id => `<svg class="istk" viewBox="-5 -5 58 58" aria-hidden="true"><g class="wh">${IC[id]}</g>${IC[id]}</svg>`;

const grid = (id, a, b, n = 60) => `<pattern id="${id}" width="${n * 2}" height="${n * 2}" patternUnits="userSpaceOnUse"><rect width="${n * 2}" height="${n * 2}" fill="${a}"/><rect width="${n}" height="${n}" fill="${b}"/><rect x="${n}" y="${n}" width="${n}" height="${n}" fill="${b}"/></pattern>`;
export const flower = (x, y, r, c, m = '#ffd35c') => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="${-r}" rx="${r * 0.62}" ry="${r * 0.8}" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="${r * 0.55}" fill="${m}"/></g>`;

// ---- dining close-up, 400 x 500: the pet sits between .back and .front ----
export function diningBack(F, wall, floor) {
  return `<defs>${wall}</defs><rect x="-100" y="-300" width="600" height="900" fill="url(#hwp)"/>
    <g><path d="M-20 -300 v372 q30 16 62 0 v-372z" fill="#ff9f8a"/><path d="M0 -300 v376 M22 -300 v376" stroke="#ef8571" stroke-width="4"/><path d="M420 -300 v372 q-30 16 -62 0 v-372z" fill="#ff9f8a"/><path d="M400 -300 v376 M378 -300 v376" stroke="#ef8571" stroke-width="4"/>
    <rect x="66" y="72" width="82" height="9" rx="4.5" fill="#c98f5e"/><path d="M78 72 q-9 -24 7 -33 h12 q16 9 7 33z" fill="${F.fridge}"/><rect x="83" y="31" width="16" height="9" rx="4" fill="#fff"/><circle cx="125" cy="60" r="12" fill="#fff"/><path d="M137 56 q9 3 0 10" stroke="#fff" stroke-width="4" fill="none"/></g>
    <path d="M140 262 v-86 q0 -52 60 -52 t60 52 v86z" fill="#c98f5e"/><path d="M156 262 v-82 q0 -40 44 -40 t44 40 v82z" fill="#e3b07c"/>`;
}
export function diningFront(F) {
  const c = F.cloth, l = lt(c, 0.72), m = lt(c, 0.38), d = dk(c, 0.22);
  return `<path d="M-40 372 q240 -200 480 0 v34 q-240 120 -480 0z" fill="#7a4a30" opacity=".18" transform="translate(0 22)"/>
    <path d="M-44 344 q0 -104 244 -104 t244 104 v64 q-22 34 -72 22 q-34 34 -86 14 q-40 32 -86 0 q-52 32 -86 0 q-52 20 -86 -14 q-50 12 -72 -22z" fill="${c}" stroke="${d}" stroke-width="3.5"/>
    <path d="M-44 408 q22 34 72 22 q34 34 86 14 q34 32 86 0 q46 32 86 0 q52 20 86 -14 q50 12 72 -22" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="2 12" stroke-linecap="round" transform="translate(0 -15)"/>
    <ellipse cx="200" cy="334" rx="232" ry="88" fill="${l}"/><ellipse cx="200" cy="334" rx="206" ry="74" fill="none" stroke="${m}" stroke-width="7" stroke-dasharray="20 12" stroke-linecap="round"/>
    ${[[46, 352], [354, 352], [112, 390], [288, 390]].map(([x, y]) => flower(x, y, 8, m, c)).join('')}
    <ellipse cx="200" cy="352" rx="76" ry="27" fill="${d}" opacity=".18" transform="translate(0 7)"/><ellipse cx="200" cy="350" rx="74" ry="26" fill="#4f9fe0" stroke="${INK}" stroke-width="2.5"/><ellipse cx="200" cy="348" rx="54" ry="17" fill="#fff"/><ellipse cx="200" cy="349" rx="64" ry="21.5" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 7"/>
    <g ${S}><path d="M56 318 q-2 -22 24 -22 t24 22 q0 14 -24 14 t-24 -14z" fill="#fff"/><path d="M103 312 l13 -9" stroke-width="6"/><path d="M57 312 q-12 0 -10 10 q3 6 12 4" fill="none"/><path d="M72 296 q8 -9 16 0" fill="#fff"/></g>${flower(80, 315, 5, '#4f9fe0')}
    <g ${S}><path d="M304 306 h34 q0 20 -17 20 t-17 -20z" fill="#fff"/><ellipse cx="321" cy="306" rx="17" ry="5" fill="#c8843c"/></g>`;
}

// ---- bath close-up, 400 x 700 ----
export function bathBack(F, wall) {
  return `<defs>${wall}${grid('hfl', '#eefaf6', '#d8f1ea', 50)}</defs><rect x="-100" y="-400" width="600" height="700" fill="url(#hwp)"/><rect x="-100" y="262" width="600" height="900" fill="url(#hfl)"/><rect x="-100" y="254" width="600" height="13" fill="#fff"/>
    <g><circle cx="200" cy="100" r="52" fill="#fff"/><circle cx="200" cy="100" r="43" fill="#d9f4ff"/><path d="M172 96 l26 -26 M178 112 l42 -42" stroke="#fff" stroke-width="8" stroke-linecap="round"/><rect x="14" y="140" width="92" height="9" rx="4.5" fill="#e2a870"/><rect x="22" y="104" width="20" height="36" rx="7" fill="#ffb3c9"/><rect x="27" y="94" width="10" height="11" rx="3" fill="#fff"/><rect x="50" y="112" width="24" height="28" rx="7" fill="#ffe08a"/><path d="M88 140 q-13 -22 4 -40 q9 18 -4 40z" fill="#8fdc9a"/>
    <path d="M28 158 h64 v76 q-8 7 -16 0 q-8 7 -16 0 q-8 7 -16 0 q-8 7 -16 0z" fill="#ff9f8a"/><path d="M28 206 h64" stroke="#fff" stroke-width="8"/></g>
    <g data-hot="wc" style="cursor:pointer"><rect x="290" y="146" width="78" height="62" rx="14" fill="#fff" stroke="#b9dcd6" stroke-width="3"/><rect x="319" y="136" width="20" height="10" rx="5" fill="#ffd35c"/><path d="M298 218 h62 q4 34 -18 44 v18 h-26 v-18 q-22 -10 -18 -44z" fill="#fff" stroke="#b9dcd6" stroke-width="3"/><ellipse cx="329" cy="217" rx="37" ry="12" fill="#ffc2d4" stroke="#b9dcd6" stroke-width="3"/><ellipse cx="329" cy="217" rx="22" ry="6" fill="#8fdcff"/></g>`;
}
export function tubBack(c) { return `<ellipse cx="200" cy="378" rx="190" ry="62" fill="${c}" stroke="${INK}" stroke-width="3.5"/><ellipse cx="200" cy="380" rx="172" ry="49" fill="#7fd6f5"/><path d="M40 366 q160 -52 320 0" stroke="#c9f1ff" stroke-width="9" fill="none" stroke-linecap="round"/>`; }
export function tubFront(c) {
  const foam = [[52, 404, 20], [82, 416, 24], [118, 424, 20], [286, 424, 21], [322, 414, 24], [350, 402, 17]];
  return `<path d="M12 380 h376 q0 61 -188 62 t-188 -62z" fill="#7fd6f5"/><path d="M128 392 q18 -9 36 0 t36 0 t36 0 t36 0" stroke="#d6f6ff" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${foam.map(([x, y, r]) => `<circle cx="${x}" cy="${y - 6}" r="${r}" fill="#fff"/>`).join('')}
    <path d="M10 380 q0 62 190 62 t190 -62 q4 104 -40 140 q-26 22 -150 22 t-150 -22 q-44 -36 -40 -140z" fill="${c}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M34 440 q10 50 34 66" stroke="${dk(c, 0.12)}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M78 534 q-4 22 -18 24 h28 q8 -8 10 -20z M322 534 q4 22 18 24 h-28 q-8 -8 -10 -20z" fill="#ffd36b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    ${flower(200, 490, 11, '#ffb3c9')}${flower(146, 482, 7, '#a9dcff')}${flower(254, 482, 7, '#a9dcff')}`;
}
export const bubble = (x, y, r, i) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${['#c9ecff', '#e2d9ff', '#d3f7ee'][i % 3]}" fill-opacity=".86" stroke="#fff" stroke-width="${Math.max(1.6, r * 0.07)}"/><path d="M${-r * 0.62} ${-r * 0.1} a${r * 0.62} ${r * 0.62} 0 0 1 ${r * 0.42} ${-r * 0.48}" stroke="#fff" stroke-width="${r * 0.17}" fill="none" stroke-linecap="round"/><circle cx="${r * 0.42}" cy="${r * 0.42}" r="${r * 0.12}" fill="#fff"/></g>`;
export const soapSvg = `<svg viewBox="0 0 110 84"><g stroke="#b5476c" stroke-width="3.5" stroke-linejoin="round"><path d="M12 42 q0 -22 26 -22 h36 q26 0 26 22 v8 q0 22 -26 22 h-36 q-26 0 -26 -22z" fill="#f27fa4"/><path d="M12 40 q0 -20 26 -20 h36 q26 0 26 20 t-26 20 h-36 q-26 0 -26 -20z" fill="#ffabc4"/></g><path d="M56 52 c-15 -10 -9 -22 0 -14 c9 -8 15 4 0 14z" fill="#fff"/><g fill="#fff" stroke="#bfe6f7" stroke-width="2.5"><circle cx="24" cy="20" r="11"/><circle cx="41" cy="13" r="8"/><circle cx="89" cy="23" r="9"/></g></svg>`;

// ---- living room and bedroom furniture, x from -100 to 500 ----
export function livingWall(sky, night) {
  return `<g transform="translate(26 0)"><rect x="-86" y="196" width="118" height="136" rx="14" fill="#fff"/><rect x="-77" y="205" width="100" height="118" rx="8" fill="${sky}"/><circle cx="0" cy="232" r="13" fill="${night ? '#fff3c4' : '#ffe07a'}"/><path d="M-77 300 l30 -44 20 26 18 -20 32 40 v21 h-100z" fill="${night ? '#5a6aa8' : '#9cc7e8'}"/><path d="M-55 268 l8 -12 9 12 -5 4 -5 -4z" fill="#fff"/><path d="M-77 306 q50 -16 100 2 v15 h-100z" fill="${night ? '#4b7a68' : '#96d88a'}"/><path d="M-27 205 v118" stroke="#fff" stroke-width="6"/><path d="M-98 186 h142" stroke="#c98f5e" stroke-width="8" stroke-linecap="round"/><path d="M-94 190 h32 q2 80 -22 148 h-10z M40 190 h-32 q-2 80 22 148 h10z" fill="#ff9f8a"/></g>
    <g><path d="M400 402 v-150 q0 -42 42 -42 t42 42 v150z" fill="#c4784a"/><path d="M410 402 v-146 q0 -36 32 -36 t32 36 v146z" fill="#e0a06a"/><path d="M442 222 v180" stroke="#c4784a" stroke-width="4"/><g fill="none" stroke="#c4784a" stroke-width="3"><path d="M418 300 l8 -12 8 12 -8 12z M450 300 l8 -12 8 12 -8 12z M418 350 l8 -12 8 12 -8 12z M450 350 l8 -12 8 12 -8 12z"/></g><circle cx="435" cy="326" r="4" fill="#ffd36b"/><circle cx="449" cy="326" r="4" fill="#ffd36b"/></g>`;
}
export const rugArt = (x, y, w, h, c) => `<g transform="translate(${x} ${y})"><g stroke="${lt(c, 0.5)}" stroke-width="5" stroke-linecap="round">${Array.from({ length: 11 }, (_, i) => { const k = -h * 0.72 + i * h * 0.144; return `<path d="M${-w - 9} ${k} h16 M${w - 7} ${k} h16"/>`; }).join('')}</g><rect x="${-w}" y="${-h * 0.82}" width="${w * 2}" height="${h * 1.64}" rx="16" fill="${c}"/><rect x="${-w + 13}" y="${-h * 0.82 + 12}" width="${w * 2 - 26}" height="${h * 1.64 - 24}" rx="10" fill="${lt(c, 0.32)}"/><path d="M${-w * 0.6} 0 L0 ${-h * 0.56} L${w * 0.6} 0 L0 ${h * 0.56}z" fill="${c}"/><path d="M${-w * 0.38} 0 L0 ${-h * 0.36} L${w * 0.38} 0 L0 ${h * 0.36}z" fill="${lt(c, 0.62)}"/>${flower(-w * 0.76, -h * 0.46, 8, '#fff')}${flower(w * 0.76, -h * 0.46, 8, '#fff')}${flower(-w * 0.76, h * 0.46, 8, '#fff')}${flower(w * 0.76, h * 0.46, 8, '#fff')}</g>`;
export function bedroomWall(sky, night, lamp) {
  const fl = ['#ffb3c9', '#ffe08a', '#a9e6d2', '#bcd4ff'];
  return `<path d="M-100 128 q75 44 150 0 t150 0 t150 0 t150 0" fill="none" stroke="#a98f6a" stroke-width="2.5"/>${Array.from({ length: 17 }, (_, i) => { const x = -84 + i * 36, y = 128 + 21 * Math.sin(((x + 100) % 150) / 150 * Math.PI); return `<path d="M${x - 11} ${y} h22 l-11 21z" fill="${fl[i % 4]}"/>`; }).join('')}
    <g transform="translate(-62 0)"><circle cx="312" cy="242" r="52" fill="#fff"/><circle cx="312" cy="242" r="43" fill="${sky}"/>${night ? '<path d="M320 214 a26 26 0 1 0 18 38 a22 22 0 0 1 -18 -38z" fill="#ffe9a8"/><circle cx="286" cy="228" r="2.5" fill="#fff"/><circle cx="296" cy="264" r="2" fill="#fff"/>' : '<circle cx="324" cy="230" r="14" fill="#ffe07a"/><path d="M272 262 q22 -18 40 0 q20 -14 40 2 q-14 21 -40 21 t-40 -23z" fill="#fff"/>'}</g>
    <g data-hot="lamp" style="cursor:pointer"><path d="M46 362 v44 M22 408 h48" stroke="#c98f5e" stroke-width="7" stroke-linecap="round"/><path d="M24 362 l11 -44 h22 l11 44z" fill="${lamp ? '#ffe48a' : '#b7a8cf'}"/>${lamp ? '<circle cx="46" cy="346" r="66" fill="#fff0a8" opacity=".28"/>' : ''}</g>`;
}
export const wardrobeArt = `<g data-hot="mirror" style="cursor:pointer"><path d="M388 470 v-184 q0 -20 20 -20 h88 v204z" fill="#8fc9c0"/><path d="M400 458 v-164 q0 -14 14 -14 h34 v178z" fill="#b7e2da"/><path d="M456 458 v-178 h40 v178z" fill="#6aa89f"/><path d="M462 300 h34" stroke="#ffd36b" stroke-width="5"/><path d="M470 304 l20 10 v60 h-24 v-60z" fill="#ff9ab8"/><circle cx="440" cy="376" r="5" fill="#ffd36b"/>${flower(424, 330, 11, '#fff')}<path d="M396 470 v12 M488 470 v12" stroke="#6aa89f" stroke-width="10" stroke-linecap="round"/></g>`;
export function bedArt(c) { // front view: [behind the pet, over the pet], centred on x = 150
  const d = dk(c, 0.2), l = lt(c, 0.45);
  return [`<ellipse cx="150" cy="566" rx="106" ry="14" fill="#000" opacity=".1"/><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M60 560 v-156 q0 -50 50 -50 q16 -20 40 -20 t40 20 q50 0 50 50 v156z" fill="${c}"/><path d="M74 470 v-60 q0 -40 40 -40 h72 q40 0 40 40 v60z" fill="${l}"/><rect x="88" y="414" width="124" height="60" rx="26" fill="#fff"/></g>`,
    `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M62 482 q88 -28 176 0 v66 q0 12 -12 12 h-152 q-12 0 -12 -12z" fill="#fff4dc"/><path d="M62 482 q88 -28 176 0 v17 q-88 -28 -176 0z" fill="#fff"/><path d="M56 536 h188 v24 q0 8 -8 8 h-172 q-8 0 -8 -8z" fill="${d}"/></g>${[[96, 516], [150, 508], [204, 516]].map(([x, y], i) => flower(x, y, 7, ['#ffb3c9', '#a9dcff', '#ffd79a'][i])).join('')}`];
}
export function gardenArt(sky, night, tree, fence) {
  const g = night ? '#5d9a6c' : '#9fdc86';
  return `<rect x="-200" y="-400" width="800" height="900" fill="${sky}"/>${night ? '<circle cx="300" cy="170" r="26" fill="#fff3c4"/>' : '<circle cx="300" cy="170" r="30" fill="#ffe07a"/><path d="M30 186 q8 -24 32 -16 q14 -22 36 -4 q26 -2 24 20z" fill="#fff"/>'}<path d="M-200 400 q130 -130 280 -40 q140 -110 420 20 v120 h-700z" fill="${night ? '#4b8070' : '#c3eaa4'}"/>
    ${tree}${Array.from({ length: 15 }, (_, i) => `<path d="M${-100 + i * 42} 440 v-56 l13 -14 13 14 v56z" fill="${fence}" stroke="${dk(fence, 0.16)}" stroke-width="2.5"/>`).join('')}<path d="M-200 402 h800 M-200 424 h800" stroke="${fence}" stroke-width="8"/>
    <rect x="-200" y="436" width="800" height="700" fill="${g}"/>${[[30, 480], [350, 500], [120, 690], [300, 670], [-30, 600], [430, 610]].map(([x, y], i) => flower(x, y, 6, i % 2 ? '#fff' : '#ffc2d4')).join('')}`;
}
