// BIRGA — 2D layered pet rig (SVG). Built like a Duolingo-style puppet:
// separate eyes, brows, mouth, ears, arms, tail driven by a pose state, so a
// few reusable pieces combine into many expressions and actions.
import { HATS, GLASSES, SHIRTS, NECK, BACK, HAND, SKINS } from './wear.js?v=30';
const NS = 'http://www.w3.org/2000/svg';
const FX = n => `assets/fx/${n}.webp`;
let UID = 0;

// ---------- colour helpers ----------
const hex2 = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const rgb2 = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, k) => { const A = hex2(a), B = hex2(b); return rgb2(A.map((v, i) => v + (B[i] - v) * k)); };
const dark = (c, k) => mix(c, '#2a1420', k);
const light = (c, k) => mix(c, '#ffffff', k);
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const bump = (k, a = 0, b = 1) => k < a || k > b ? 0 : Math.sin((k - a) / (b - a) * Math.PI); // 0→1→0 inside [a,b]
const env = (k, i = 0.15, o = 0.15) => Math.min(1, k / i, (1 - k) / o); // fade in/out weight

// ---------- mouths (anchor at 0,0 just under the nose) ----------
function mouthSvg(shape, c) {
  const L = '#4a2c22', IN = '#7a2436', T = '#ff8a9a';
  const smile = `<path d="M-24 -2 q12 13 24 2 q12 11 24 -2" stroke="${L}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  switch (shape) {
    case 'smile': return smile;
    case 'smileOpen': return `<path d="M-20 2 q20 34 40 0 q-20 6 -40 0z" fill="${IN}"/><path d="M-11 12 q11 12 22 0 q-11 -5 -22 0z" fill="${T}"/>` + `<path d="M-26 -2 q13 12 26 2 q13 10 26 -2" stroke="${L}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
    case 'laugh': return `<path d="M-30 -2 q30 56 60 0 q-30 8 -60 0z" fill="${IN}"/><path d="M-16 20 q16 18 32 0 q-16 -8 -32 0z" fill="${T}"/><path d="M-30 -2 q30 8 60 0" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'open': return `<ellipse cx="0" cy="12" rx="15" ry="16" fill="${IN}"/><ellipse cx="0" cy="20" rx="9" ry="6" fill="${T}"/>`;
    case 'bigopen': return `<ellipse cx="0" cy="16" rx="24" ry="27" fill="${IN}" stroke="${L}" stroke-width="3"/><ellipse cx="0" cy="30" rx="15" ry="9" fill="${T}"/>`;
    case 'o': return `<ellipse cx="0" cy="10" rx="9" ry="10" fill="${IN}" stroke="${L}" stroke-width="3"/>`;
    case 'kiss': return `<path d="M-4 2 q10 4 2 9 q8 5 -2 10" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'chew1': return `<path d="M-18 4 q18 14 36 0" stroke="${L}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
    case 'chew2': return `<path d="M-16 6 q16 -6 32 0" stroke="${L}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M-8 8 q8 6 16 0" fill="${IN}"/>`;
    case 'sad': return `<path d="M-18 14 q18 -14 36 0" stroke="${L}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
    case 'cry': return `<path d="M-24 22 q24 -30 48 0 q-24 -6 -48 0z" fill="${IN}" stroke="${L}" stroke-width="3"/>`;
    case 'angry': return `<path d="M-20 12 q20 -10 40 0" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-6 4 l3 5 l3 -5" fill="#fff"/>`;
    case 'flat': return `<path d="M-14 8 h28" stroke="${L}" stroke-width="4.5" stroke-linecap="round"/>`;
    case 'sour': return `<path d="M-8 6 q-6 6 0 10 q8 4 14 -2 q4 -8 -4 -10 q-6 -2 -10 2z" fill="${IN}" stroke="${L}" stroke-width="3"/>`;
    case 'tongue': return `<path d="M-22 -2 q22 20 44 0 q-22 4 -44 0z" fill="${IN}"/><path d="M-10 4 q0 26 10 26 q10 0 10 -26z" fill="#ff7d93" stroke="${L}" stroke-width="2.5"/><path d="M0 8 v14" stroke="#e05a72" stroke-width="2"/>`;
    case 'lick': return `<path d="M-24 -2 q12 13 24 2 q12 11 24 -2" stroke="${L}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M8 6 q4 16 14 12 q6 -4 0 -14z" fill="#ff7d93" stroke="${L}" stroke-width="2.5"/>`;
    case 'wavy': return `<path d="M-22 10 q5.5 -7 11 0 t11 0 t11 0 t11 0" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'teeth': return `<rect x="-18" y="2" width="36" height="14" rx="6" fill="#fff" stroke="${L}" stroke-width="3"/><path d="M-6 2v14M6 2v14" stroke="${L}" stroke-width="2"/>`;
    case 'sleep': return `<path d="M-10 6 q10 6 20 0" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'surprised': return `<ellipse cx="0" cy="14" rx="11" ry="14" fill="${IN}" stroke="${L}" stroke-width="3"/>`;
    default: return smile;
  }
}
// chick beak variants
function beakSvg(shape) {
  const open = ['smileOpen', 'laugh', 'open', 'bigopen', 'cry', 'tongue', 'surprised', 'chew2'].includes(shape);
  const o = shape === 'bigopen' || shape === 'laugh' ? 16 : shape === 'cry' ? 12 : 9;
  return open
    ? `<path d="M-20 -4 q20 -14 40 0 q-20 8 -40 0z" fill="#ffa21f" stroke="#d9701a" stroke-width="3"/><path d="M-15 4 q15 ${o + 8} 30 0 q-15 4 -30 0z" fill="#ff8a1a" stroke="#d9701a" stroke-width="3"/><path d="M-8 4 q8 ${o} 16 0z" fill="#c2403d"/>`
    : `<path d="M-20 -4 q20 -14 40 0 q-20 18 -40 0z" fill="#ffa21f" stroke="#d9701a" stroke-width="3"/><path d="M-18 0 q18 6 36 0" stroke="#d9701a" stroke-width="2.5" fill="none"/>`;
}

// ---------- the rig ----------
const clampA = v => Math.max(-20, Math.min(62, v)).toFixed(1);
export class Pet {
  constructor(cfg, layer) {
    this.cfg = this.base = cfg; this.skin = 'none'; this.id = ++UID; this.layer = layer;
    this.x = 200; this.y = 600; this.s = 0.62; this.face = 1; this.visible = true;
    this.mood = 'happy'; this.need = null; this.lang = 'uz';
    this.actions = []; this.walk = null; this.t = 0; this.listeners = {};
    this.blinkT = 2; this.blinkK = 0; this.look = { x: 0, y: 0 }; this.lookTarget = null; this.lookTimer = 0; this.saccade = { x: 0, y: 0, t: 0 };
    this.earT = 3; this.wet = 0; this.dirty = 0; this.outfit = {};
    this.P = {}; this._mouth = ''; this._eyeMode = '';
    this.build();
  }
  on(n, f) { (this.listeners[n] ||= []).push(f); }
  emit(n, ...a) { (this.listeners[n] || []).forEach(f => f(...a)); }

  // ---- construction ----
  build() {
    const c = this.cfg, u = 'p' + this.id;
    // sticker style: flat colours, one thick dark outline for everything
    const fur = c.fur, fur2 = c.fur2 || light(fur, 0.8), line = c.line || '#4a2c22';
    const lim = c.limbs || fur, limLine = line, SW = 7;
    this.col = { fur, fur2, line, lim, limLine, inner: c.inner || '#ffb3c2', nose: c.nose || '#4a2c22' };
    const C = this.col;
    const defs = `<defs>
      <radialGradient id="${u}w" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#f4fbff"/><stop offset="1" stop-color="#cfe8f7"/></radialGradient><radialGradient id="${u}g"><stop offset=".15" stop-color="#5f564c" stop-opacity=".62"/><stop offset=".6" stop-color="#6b6258" stop-opacity=".42"/><stop offset="1" stop-color="#8a8178" stop-opacity="0"/></radialGradient>
    </defs>`;
    const F = fur, FL = lim, CR = fur2;
    const st = `stroke="${line}" stroke-width="${SW}" stroke-linejoin="round"`;
    const stl = st;
    const isChick = c.id === 'chick';

    // body: small and round, the head does the talking
    const BODY = 'M-70 -170 C-92 -100 -92 -14 0 -12 C92 -14 92 -100 70 -170 Z';
    const body = isChick
      ? `<path d="M-84 -160 C-106 -80 -92 -12 0 -10 C92 -12 106 -80 84 -160 Z" fill="${F}" ${st}/><ellipse cy="-74" rx="46" ry="50" fill="${CR}"/>`
      : `<path d="${BODY}" fill="${F}"/>` +
        `<path d="M-40 -150 C-54 -90 -48 -26 0 -24 C48 -26 54 -90 40 -150 Z" fill="${CR}"/>` +
        (c.id === 'panda' ? `<path d="M-70 -170 C-78 -146 -80 -126 -80 -112 L80 -112 C80 -126 78 -146 70 -170 Z" fill="${FL}"/>` : '') +
        `<path d="${BODY}" fill="none" ${st}/>`;
    // feet
    const foot = (x) => isChick
      ? `<g transform="translate(${x} -16)"><ellipse cx="0" cy="4" rx="28" ry="14" fill="#ff9a2e" ${st}/></g>`
      : `<g transform="translate(${x} -28)"><ellipse cy="6" rx="34" ry="21" fill="${c.limbs ? FL : c.id === 'bear' ? F : CR}" ${st}/></g>`;
    // arm (local: shoulder at 0,0 hanging down)
    const arm = isChick
      ? `<path d="M2 -20 C-38 -2 -46 46 -20 56 C2 62 12 30 12 -10" fill="${F}" ${st}/>`
      : `<path d="M-15 -26 C-25 16 -20 46 0 49 C20 46 25 16 15 -26" fill="${FL}" ${stl}/>`;
    // tail (local: base at 0,0)
    const tails = {
      cat: `<path d="M8 6 C-70 10 -82 -70 -50 -96 C-38 -106 -24 -96 -32 -84 C-54 -60 -44 -14 12 -12 Z" fill="${F}" ${st}/><path d="M-62 -44 l20 4 M-60 -70 l18 -2" stroke="${c.stripe || line}" stroke-width="8" stroke-linecap="round"/><path d="M-46 -96 C-40 -102 -30 -98 -32 -86" stroke="${light(fur, 0.7)}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
      fox: `<path d="M10 4 C-60 30 -128 -30 -96 -104 C-88 -120 -66 -118 -70 -98 C-80 -44 -40 -18 14 -16 Z" fill="${F}" ${st}/><path d="M-96 -104 C-88 -120 -66 -118 -70 -98 C-74 -86 -92 -84 -98 -92 Z" fill="#fff" ${st}/>`,
      dog: `<path d="M4 2 C-30 -4 -54 -36 -50 -70 C-48 -84 -34 -84 -34 -70 C-34 -44 -20 -24 8 -16 Z" fill="${F}" ${st}/>`,
      puff: `<circle cx="-6" cy="-6" r="22" fill="${c.id === 'panda' ? FL : light(fur, 0.35)}" ${c.id === 'panda' ? stl : st}/>`,
      none: '',
    };
    // ears (local: base at 0,0, left ear; right mirrored)
    const IN = C.inner;
    const ears = {
      cat: `<path d="M-34 26 C-36 -10 -34 -40 -26 -62 C-22 -74 -10 -74 0 -66 C20 -50 40 -30 56 -8 Z" fill="${F}" ${st}/><path d="M-18 6 C-20 -14 -18 -32 -14 -44 C0 -34 14 -22 26 -8 Z" fill="${IN}"/>`,
      fox: `<path d="M-36 28 C-40 -14 -38 -52 -30 -76 C-26 -88 -14 -88 -4 -78 C20 -56 42 -32 58 -8 Z" fill="${F}" ${st}/><path d="M-34 -52 C-33 -62 -32 -70 -30 -76 C-26 -88 -14 -88 -4 -78 C4 -70 10 -64 16 -58 C-2 -62 -20 -60 -34 -52 Z" fill="#4a2c22"/><path d="M-20 6 C-22 -14 -20 -28 -17 -38 C-2 -32 14 -20 26 -8 Z" fill="#fff"/>`,
      bunny: `<path d="M-22 8 C-36 -70 -28 -150 0 -158 C28 -150 36 -70 22 8 Z" fill="${F}" ${st}/><path d="M-11 -6 C-20 -66 -14 -126 0 -132 C14 -126 20 -66 11 -6 Z" fill="${IN}"/>`,
      round: `<circle cx="0" cy="-10" r="34" fill="${c.earColor ? FL : F}" ${c.earColor ? stl : st}/><circle cx="2" cy="-8" r="18" fill="${c.id === 'panda' ? dark(c.earColor, -0.1) : IN}" opacity="${c.id === 'panda' ? 0.5 : 1}"/>`,
      floppy: `<path d="M-6 -16 C-40 -26 -62 10 -56 60 C-52 86 -26 88 -20 62 C-14 34 -6 12 14 0 Z" fill="${c.earColor || dark(fur, 0.2)}" ${st}/>`,
      koala: `<circle cx="-6" cy="-6" r="56" fill="${F}" ${st}/><circle cx="-2" cy="-4" r="36" fill="${light(fur2, 0.3)}"/>`,
      none: '',
    };
    const earPos = { cat: [-96, -330, -0.25], fox: [-98, -330, -0.25], bunny: [-48, -352, -0.12], round: [-104, -338, 0], floppy: [-112, -322, 0], koala: [-128, -300, 0], none: [0, 0, 0] }[c.ears];
    // head
    // wide bun-shaped head
    const headPath = isChick ? 'M0 -376 C100 -376 146 -322 146 -254 C146 -186 90 -144 0 -144 C-90 -144 -146 -186 -146 -254 C-146 -322 -100 -376 0 -376 Z'
      : 'M0 -364 C104 -364 158 -312 158 -246 C158 -178 100 -140 0 -140 C-100 -140 -158 -178 -158 -246 C-158 -312 -104 -364 0 -364 Z';
    const band = (d, w = 11) => `<path d="${d}" stroke="${c.stripe}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
    let marks = '';
    if (c.id === 'cat') marks = band('M0 -354 V-320', 13) + band('M-34 -350 V-330') + band('M34 -350 V-330') + band('M-150 -262 H-126') + band('M-148 -236 H-128') + band('M150 -262 H126') + band('M148 -236 H128');
    if (c.id === 'panda') marks = `<g fill="${c.patch}"><ellipse cx="-68" cy="-240" rx="36" ry="42" transform="rotate(28 -68 -240)"/><ellipse cx="68" cy="-240" rx="36" ry="42" transform="rotate(-28 68 -240)"/></g>`;
    if (c.id === 'puppy') marks = `<path d="M30 -360 C104 -350 152 -308 156 -250 C140 -214 84 -196 52 -218 C22 -240 14 -320 30 -360 Z" fill="${c.earColor}"/>`;
    if (c.id === 'fox') marks = `<path d="M-157 -236 C-120 -262 -60 -250 0 -206 C60 -250 120 -262 157 -236 C152 -176 98 -140 0 -140 C-98 -140 -152 -176 -157 -236 Z" fill="#fff"/>`;
    const headLine = `<path d="${headPath}" fill="none" ${st}/>`;
    const tuft = c.tuft ? `<g transform="translate(0 -372)"><path d="M-4 4 C-22 -24 -8 -44 4 -30 C12 -46 34 -34 14 4 Z" fill="${F}" ${st}/></g>` : '';
    const cheeks = '';
    const muzzle = ['bear', 'puppy', 'cat'].includes(c.id) ? `<ellipse cx="0" cy="-204" rx="${c.id === 'bear' ? 48 : 42}" ry="${c.id === 'bear' ? 34 : 29}" fill="${CR}"/>` : '';
    const nose = isChick ? '' : c.bigNose ? `<path d="M-22 -240 C-22 -264 22 -264 22 -240 C22 -214 12 -204 0 -204 C-12 -204 -22 -214 -22 -240 Z" fill="${C.nose}"/><ellipse cx="-7" cy="-246" rx="6" ry="5" fill="#fff" opacity=".45"/>`
      : `<ellipse cx="0" cy="-222" rx="12" ry="8.5" fill="${C.nose}"/>`;
    const whiskers = c.whiskers && c.id !== 'fox' ? `<g stroke="${line}" stroke-width="4.5" stroke-linecap="round"><path d="M-124 -208 l-28 -3 M-122 -192 l-26 7 M124 -208 l28 -3 M122 -192 l26 7"/></g>` : '';
    const ink = '#2b1a1a', ring = '';
    const eye = () => `<g class="eye" data-part="eye"><ellipse rx="30" ry="32" fill="#fff" opacity="0"/>
        <g class="eo"><g class="pu"><ellipse rx="20" ry="24" fill="${ink}"${ring}/><circle cx="7" cy="-9" r="8" fill="#fff"/><circle cx="-7" cy="10" r="3.8" fill="#fff" opacity=".9"/></g></g>
        <g class="ec"></g></g>`;
    const neckY = isChick ? -170 : -158; this.wearY = isChick ? -150 : -136;
    this.anchors = { neck: [0, neckY], head: [0, -255], mouth: [0, isChick ? -200 : -206], top: [0, -372], eyes: [isChick ? 62 : 70, -238] };
    const html = `${defs}
      <ellipse class="shadow" cx="0" cy="0" rx="118" ry="18" fill="rgba(70,40,30,.22)"/>
      <g class="bodyG"><g class="back"></g>
        <g class="tail" transform="translate(${c.tail === 'fox' ? -60 : -70} -46)">${tails[c.tail] || ''}</g>
        <g class="feet">${foot(-50)}${foot(50)}</g>
        <g data-part="belly">${body}</g>
        <g class="dirtB"></g>
        <g class="shirt"></g>
        <g class="armL" data-part="hand">${arm}</g>
        <g class="armR" data-part="hand"><g transform="scale(-1 1)">${arm}</g></g>
        <g class="neckwear"></g>
        <g class="soles" style="display:none" data-part="foot">${[-1, 1].map(q => `<g transform="translate(${q * 50} -30) rotate(${q * 8})"><ellipse rx="33" ry="31" fill="${isChick ? '#ff9a2e' : c.limbs ? FL : c.id === 'bear' ? F : CR}" ${st}/>${isChick ? '' : `<g fill="#ff9db0"><ellipse cy="9" rx="14" ry="11"/><circle cx="-16" cy="-7" r="5.5"/><circle cx="-5.5" cy="-15" r="5.5"/><circle cx="6" cy="-15" r="5.5"/><circle cx="16" cy="-7" r="5.5"/></g>`}</g>`).join('')}</g>
        <g class="trem" style="display:none" fill="none" stroke="${line}" stroke-width="6" stroke-linecap="round">${[-1, 1].map(q => `<path d="M${q * 122} -96 q${q * 7} 9 0 18 t0 18 M${q * 144} -90 q${q * 6} 8 0 16 t0 16"/>`).join('')}</g>
        <g class="foamB"></g>
        <g class="headG" data-part="head">
          <g class="earL" data-part="ear">${ears[c.ears]}</g>
          <g class="earR" data-part="ear"><g transform="scale(-1 1)">${ears[c.ears]}</g></g>
          ${tuft}<path d="${headPath}" fill="${F}" data-part="head"/>
          <g data-part="head">${marks}${cheeks}${headLine}</g>
          <path class="tint" d="${headPath}" fill="#ff3b30" opacity="0" pointer-events="none"/>
          <g data-part="muzzle">${muzzle}</g>
          <ellipse class="blushL" cx="-104" cy="-204" rx="21" ry="12" fill="#ff8fa6"/><ellipse class="blushR" cx="104" cy="-204" rx="21" ry="12" fill="#ff8fa6"/>
          <g class="eyeL">${eye()}</g><g class="eyeR">${eye()}</g>
          <path class="browL" d="M-13 3 Q0 -5 13 3" stroke="${line}" stroke-width="6" fill="none" stroke-linecap="round"/>
          <path class="browR" d="M-13 3 Q0 -5 13 3" stroke="${line}" stroke-width="6" fill="none" stroke-linecap="round"/>
          <g data-part="nose">${nose}${whiskers}</g>
          <g class="mouth" transform="translate(${this.anchors.mouth[0]} ${this.anchors.mouth[1]})"></g>
          <g class="tears"></g>
          <g class="dirtH"></g>
          <g class="foamH"></g>
          <g class="glasses"></g>
          <g class="hat"></g>
          <g class="sweat" opacity="0"><path d="M118 -320 C110 -300 112 -286 122 -286 C132 -286 134 -300 118 -320 Z" fill="#9fdcff" stroke="#4aa8e8" stroke-width="2.5"/></g>
        </g>
        <g class="hold" data-part="hand"></g>
        <g class="wet" opacity="0"></g>
        <ellipse class="grime" cx="0" cy="-196" rx="196" ry="220" fill="url(#${u}g)" opacity="0" pointer-events="none"/>
      </g>`;
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'pet'); g.innerHTML = html; this.root = g; this.layer.appendChild(g);
    const q = s => g.querySelector(s);
    this.el = { shadow: q('.shadow'), body: q('.bodyG'), head: q('.headG'), tail: q('.tail'), armL: q('.armL'), armR: q('.armR'), earL: q('.earL'), earR: q('.earR'), feet: q('.feet'), footL: q('.feet').children[0], footR: q('.feet').children[1],
      eyeL: q('.eyeL'), eyeR: q('.eyeR'), browL: q('.browL'), browR: q('.browR'), mouth: q('.mouth'), tint: q('.tint'), blushL: q('.blushL'), blushR: q('.blushR'), tears: q('.tears'), sweat: q('.sweat'),
      shirt: q('.shirt'), back: q('.back'), hold: q('.hold'), soles: q('.soles'), trem: q('.trem'), grime: q('.grime'), neck: q('.neckwear'), glasses: q('.glasses'), hat: q('.hat'), foamB: q('.foamB'), foamH: q('.foamH'), dirtB: q('.dirtB'), dirtH: q('.dirtH'), wet: q('.wet') };
    for (const k of ['eyeL', 'eyeR']) { const e = this.el[k]; this.el[k + 'o'] = e.querySelector('.eo'); this.el[k + 'c'] = e.querySelector('.ec'); this.el[k + 'p'] = e.querySelector('.pu'); }
    this.earPos = earPos; this.isChick = isChick;
    this.el.footL.dataset.part = 'foot'; this.el.footR.dataset.part = 'foot'; this.el.tail.dataset.part = 'tail';
    // tears streams
    this.el.tears.innerHTML = [-1, 1].map(s => `<path d="M${s * 74 - 10} -222 C${s * 74 - 14} -180 ${s * 74 - 10} -150 ${s * 74} -140 C${s * 74 + 10} -150 ${s * 74 + 14} -180 ${s * 74 + 10} -222 Z" fill="#8fd4ff" stroke="#4aa8e8" stroke-width="2.5" opacity=".9"/>`).join('');
    this.el.wet.innerHTML = [[-60, -300], [70, -330], [-90, -200], [100, -220], [-40, -120], [60, -90], [0, -360]].map(([x, y]) => `<path d="M${x} ${y} C${x - 6} ${y + 12} ${x - 5} ${y + 20} ${x} ${y + 20} C${x + 5} ${y + 20} ${x + 6} ${y + 12} ${x} ${y} Z" fill="#9fdcff" stroke="#4aa8e8" stroke-width="2"/>`).join('');
    this.el.dirtB.innerHTML = `<g fill="#7a5a3a" opacity=".35"><ellipse cx="-40" cy="-80" rx="16" ry="10"/><ellipse cx="34" cy="-120" rx="12" ry="8"/><ellipse cx="50" cy="-50" rx="10" ry="7"/></g>`;
    this.el.dirtH.innerHTML = `<g fill="#7a5a3a" opacity=".35"><ellipse cx="96" cy="-300" rx="14" ry="9"/><ellipse cx="-100" cy="-180" rx="12" ry="8"/><ellipse cx="-30" cy="-340" rx="10" ry="6"/></g>`;
    this.update(0);
  }

  // ---- outfit ----
  setOutfit(o, shirts = []) {
    const sk = SKINS[o.skin] ? o.skin : 'none';
    if (sk !== this.skin) { // another fur colour: draw the pet again in the same place
      const [f, f2, d, l] = SKINS[sk] || [], b = this.base; this.skin = sk;
      this.cfg = sk === 'none' ? b : { ...b, fur: f, fur2: f2, line: l, inner: f2, ...(b.stripe ? { stripe: d } : {}), ...(b.limbs ? { limbs: d } : {}), ...(b.earColor ? { earColor: d } : {}), ...(b.patch ? { patch: d } : {}) };
      const old = this.root, next = old.nextSibling; this._mouth = ''; this.build(); Object.assign(this.root.dataset, old.dataset); this.root.style.cursor = old.style.cursor; this.layer.insertBefore(this.root, next); old.remove();
    }
    this.outfit = { ...o };
    const c = this.cfg, E = this.el, isChick = this.isChick;
    const img = (n, x, y, w, extra = '') => `<image href="${FX(n)}" x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}" ${extra}/>`;
    // neck
    const ny = this.wearY;
    const collar = col => `<path d="M-76 ${ny - 8} C-40 ${ny + 14} 40 ${ny + 14} 76 ${ny - 8}" stroke="${col}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
    E.neck.innerHTML = ({
      bell: collar('#2fb8b0') + img('bell', 0, ny + 20, 46),
      bigbow: img('ribbon', 0, ny + 4, 84),
      bow: img('ribbon', 0, ny + 8, 58),
      bandana: `<path d="M-80 ${ny - 10} C-40 ${ny + 6} 40 ${ny + 6} 80 ${ny - 10} L0 ${ny + 52} Z" fill="${c.id === 'panda' ? '#7cc93a' : '#ef5d57'}" stroke="${dark(c.id === 'panda' ? '#7cc93a' : '#ef5d57', 0.3)}" stroke-width="3" stroke-linejoin="round"/><g fill="#fff" opacity=".85"><circle cx="-30" cy="${ny + 6}" r="4"/><circle cx="10" cy="${ny + 18}" r="4"/><circle cx="30" cy="${ny + 2}" r="4"/><circle cx="-6" cy="${ny + 34}" r="3.5"/></g>`,
      scarf: `<path d="M-82 ${ny - 12} C-40 ${ny + 16} 40 ${ny + 16} 82 ${ny - 12} L84 ${ny + 4} C40 ${ny + 34} -40 ${ny + 34} -84 ${ny + 4} Z" fill="#ffb02e" stroke="#c9801a" stroke-width="3"/><path d="M30 ${ny + 14} l20 0 l6 58 l-24 4 Z" fill="#ffb02e" stroke="#c9801a" stroke-width="3" stroke-linejoin="round"/><path d="M-60 ${ny + 4} h120" stroke="#ef5d57" stroke-width="5" opacity=".7"/>`,
    })[o.neck] || NECK[o.neck] || '';
    // shirt
    const sh = shirts.find(s => s.id === o.shirt);
    if (E.back) E.back.innerHTML = BACK[o.back] || '';
    if (E.hold) E.hold.innerHTML = HAND[o.hand] || '';
    if (SHIRTS[o.shirt]) E.shirt.innerHTML = SHIRTS[o.shirt]('w' + this.id);
    else if (sh && sh.id !== 'none' && !isChick) {
      const col = sh.color, dk = dark(col, 0.3), len = sh.atlas ? -16 : -54;
      let deco = '';
      if (sh.dots) deco = `<g fill="#fff" opacity=".7"><circle cx="-40" cy="-130" r="6"/><circle cx="30" cy="-110" r="6"/><circle cx="-20" cy="-80" r="6"/><circle cx="50" cy="-70" r="5"/><circle cx="0" cy="-140" r="5"/></g>`;
      if (sh.atlas) deco = `<g opacity=".9"><path d="M-70 -150 q10 20 0 40 q-10 20 0 40 q10 20 0 40" stroke="#ffcf3a" stroke-width="7" fill="none"/><path d="M70 -150 q-10 20 0 40 q10 20 0 40 q-10 20 0 40" stroke="#ffcf3a" stroke-width="7" fill="none"/><path d="M-50 -140 q8 16 0 32 q-8 16 0 32 q8 16 0 32" stroke="#ef5d57" stroke-width="6" fill="none"/><path d="M50 -140 q-8 16 0 32 q8 16 0 32 q-8 16 0 32" stroke="#ef5d57" stroke-width="6" fill="none"/></g><path d="M-14 -160 L0 -20 L14 -160" fill="${this.col.fur2}" stroke="${dk}" stroke-width="3"/>`;
      if (sh.hood) deco = `<path d="M-60 -172 C-40 -150 40 -150 60 -172" stroke="${dk}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-12 -150 v30 M12 -150 v30" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="-34" y="-96" width="68" height="28" rx="12" fill="${dk}" opacity=".35"/>`;
      E.shirt.innerHTML = `<path d="M-84 -170 C-94 -110 -92 -70 -86 ${len} L86 ${len} C92 -70 94 -110 84 -170 C40 -150 -40 -150 -84 -170 Z" fill="${col}" stroke="${dk}" stroke-width="3.2" stroke-linejoin="round"/>${deco}`;
    } else E.shirt.innerHTML = '';
    // glasses (eye line)
    const ey = this.anchors.eyes[1], ex = this.anchors.eyes[0];
    E.glasses.innerHTML = ({
      round: `<g fill="rgba(200,230,255,.25)" stroke="#7a4a6b" stroke-width="6"><circle cx="${-ex}" cy="${ey}" r="48"/><circle cx="${ex}" cy="${ey}" r="48"/></g><path d="M-12 ${ey - 6} q12 -10 24 0" stroke="#7a4a6b" stroke-width="6" fill="none"/>`,
      heart: [-1, 1].map(s => `<path transform="translate(${s * ex} ${ey + 4}) scale(1.05)" d="M0 30 C-60 -6 -44 -56 0 -30 C44 -56 60 -6 0 30 Z" fill="rgba(255,79,123,.35)" stroke="#ff4f7b" stroke-width="6"/>`).join('') + `<path d="M-14 ${ey - 8} q14 -10 28 0" stroke="#ff4f7b" stroke-width="6" fill="none"/>`,
      sun: img('sunglasses', 0, ey - 4, 236),
    })[o.glasses] || GLASSES[o.glasses] || '';
    // hats (head top ~ -370)
    const top = this.anchors.top[1] + (c.ears === 'bunny' ? 6 : 0);
    E.hat.innerHTML = ({
      doppi: `<g transform="translate(0 ${top + 8})"><path d="M-74 10 L-62 -40 Q0 -58 62 -40 L74 10 Q0 24 -74 10 Z" fill="#1f1d24" stroke="#000" stroke-width="3" stroke-linejoin="round"/><path d="M-72 4 Q0 18 72 4" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>${[-38, 0, 38].map(x => `<path transform="translate(${x} -16)" d="M-8 10 C-14 -4 -4 -16 6 -14 C14 -12 14 -2 8 2 C4 6 -2 2 0 -4" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>`).join('')}</g>`,
      party: `<g transform="translate(16 ${top + 6}) rotate(10)"><path d="M-40 6 L0 -96 L40 6 Q0 18 -40 6 Z" fill="#ff5f86" stroke="#c23a60" stroke-width="3" stroke-linejoin="round"/><path d="M-26 -30 L22 -14 M-14 -62 L12 -54" stroke="#ffd84a" stroke-width="9" stroke-linecap="round"/><circle cy="-98" r="13" fill="#ffd84a" stroke="#d9a400" stroke-width="3"/></g>`,
      crown: img('crown', 0, top - 26, 120),
      beanie: `<g transform="translate(0 ${top + 14})"><path d="M-84 6 C-84 -70 84 -70 84 6 Z" fill="#e85a6a" stroke="#b33a4a" stroke-width="3"/><rect x="-90" y="-6" width="180" height="26" rx="12" fill="#f07a88" stroke="#b33a4a" stroke-width="3"/><circle cy="-66" r="18" fill="#fff" stroke="#d8d0d0" stroke-width="3"/></g>`,
      flower: img('blossom', 82, top + 34, 72),
      cap: img('cap', 0, top - 8, 150),
      leaf: img('leaf', 10, top - 10, 76),
    })[o.hat] || (HATS[o.hat] ? (c.ears === 'bunny' ? `<g transform="translate(0 6)">${HATS[o.hat]}</g>` : HATS[o.hat]) : '');
  }

  // ---- state helpers ----
  setWet(v) { this.wet = clamp(v, 0, 1); }
  setDirty(v) { this.dirty = clamp(v, 0, 1); }
  play(name, opts = {}) {
    const def = ACTIONS[name]; if (!def) return;
    this.actions = this.actions.filter(a => a.name !== name && !(def.group && ACTIONS[a.name].group === def.group));
    this.actions.push({ name, t: 0, dur: opts.dur || def.dur, loop: opts.loop ?? def.loop, opts, fired: new Set() });
    if (def.sound) this.emit('sound', def.sound);
  }
  tickle() { this.play('tickle', { dur: (TICKLE[this.cfg.id] || TICKLE.cat).dur }); }
  stop(name) { this.actions = this.actions.filter(a => a.name !== name); }
  has(name) { return this.actions.some(a => a.name === name); }
  busy() { return this.actions.some(a => !ACTIONS[a.name].loop); }
  lookAt(x, y) { this.lookTarget = { x, y }; this.lookTimer = 1.2; }
  // scene-space points
  point(name) {
    const P = this.P, s = this.s;
    let [ax, ay] = this.anchors[name] || [0, 0];
    const hx = ax, hy = ay;
    if (name !== 'neck') { // head-attached
      const r = (P.headRot || 0) * Math.PI / 180, nx = this.anchors.neck[0], nY = this.anchors.neck[1];
      const dx = hx - nx, dy = hy - nY; ax = nx + dx * Math.cos(r) - dy * Math.sin(r) + (P.headX || 0); ay = nY + dx * Math.sin(r) + dy * Math.cos(r) + (P.headY || 0);
    }
    ay = ay * (P.sy || 1) + (P.y || 0); ax = ax * (P.sx || 1) + (P.x || 0);
    return { x: this.x + ax * s * this.face, y: this.y + ay * s };
  }
  walkTo(x, done, speed = 150) { this.walk = { x, done, speed }; this.face = x < this.x ? -1 : 1; }

  // ---- per-frame ----
  update(dt) {
    this.t += dt; const t = this.t;
    // base pose
    const P = this.P = { x: 0, y: 0, sx: 1, sy: 1, rot: 0, headRot: 0, headX: 0, headY: 0, armL: -14, armR: HAND[this.outfit?.hand] ? -66 : 14, earL: 0, earR: 0, tail: Math.sin(t * 1.6) * 6, footL: 0, footR: 0,
      eyeOpen: 1, eyeL: null, eyeR: null, eyeMode: 'open', pupil: 1, mouth: 'smile', browL: 0, browR: 0, browY: 0, blush: 0.55, tears: 0, sweat: 0, tint: null, tintA: 0, lookX: 0, lookY: 0, shadow: 1 };
    // breathing
    const br = Math.sin(t * 2.4); P.sy = 1 + br * 0.012; P.sx = 1 - br * 0.008; P.headY = br * 1.5;
    this.mood && MOOD_POSE[this.mood]?.(P, t);
    if (this.need === 'hungry') { P.mouth = 'o'; P.browL = P.browR = -10; P.earL = P.earR = 10; }
    if (this.need === 'dirty') { P.mouth = 'wavy'; P.browL = P.browR = -8; }
    if (this.need === 'sleepy') { P.eyeOpen = 0.55; P.mouth = 'flat'; }
    // tail per type
    if (this.cfg.tail === 'dog') P.tail = Math.sin(t * 9) * 16;
    // ear twitch idle
    this.earT -= dt; if (this.earT < 0) { this.earT = 2 + Math.random() * 5; this._twitch = { side: Math.random() < 0.5 ? 'earL' : 'earR', t: 0 }; }
    if (this._twitch) { this._twitch.t += dt; const k = this._twitch.t / 0.3; if (k > 1) this._twitch = null; else P[this._twitch.side] += bump(k) * 14; }
    // walking
    if (this.walk) {
      const w = this.walk, d = w.x - this.x, step = Math.sign(d) * Math.min(Math.abs(d), w.speed * dt);
      this.x += step; this.face = d < 0 ? -1 : 1;
      const ph = t * 12; P.y -= Math.abs(Math.sin(ph)) * 14; P.rot += Math.sin(ph) * 4; P.footL = Math.max(0, Math.sin(ph)) * 16; P.footR = Math.max(0, -Math.sin(ph)) * 16; P.armL = -14 + Math.sin(ph) * 22; P.armR = 14 + Math.sin(ph) * 22; P.mouth = 'smileOpen';
      if (Math.abs(d) < 1) { this.walk = null; this.face = 1; w.done && w.done(); }
    }
    // actions
    for (const a of [...this.actions]) {
      a.t += dt; const def = ACTIONS[a.name]; let k = a.t / a.dur;
      if (k >= 1) { if (a.loop) { a.t -= a.dur; k = a.t / a.dur; a.fired.clear(); } else { this.actions = this.actions.filter(x => x !== a); def.end && def.end(this); continue; } }
      def.f(P, k, a.t, this, a);
      if (def.at) for (const [kk, ev] of def.at) if (k >= kk && !a.fired.has(kk)) { a.fired.add(kk); typeof ev === 'function' ? ev(this) : this.emit(ev.startsWith('fx:') ? 'fx' : 'sound', ev.replace(/^fx:/, '')); }
    }
    // blink
    this.blinkT -= dt; if (this.blinkT < 0) { this.blinkT = 1.8 + Math.random() * 3.5; this.blinkK = 0.16; if (Math.random() < 0.15) this.blinkT = 0.25; }
    if (this.blinkK > 0) { this.blinkK -= dt; const b = 1 - bump(1 - this.blinkK / 0.16); if (P.eyeMode === 'open') P.eyeOpen *= Math.max(0.05, b); }
    // look
    this.lookTimer -= dt; this.saccade.t -= dt;
    if (this.saccade.t < 0) { this.saccade = { x: (Math.random() - 0.5) * 0.7, y: (Math.random() - 0.5) * 0.4, t: 1 + Math.random() * 2.5 }; }
    let lx = this.saccade.x, ly = this.saccade.y;
    if (this.lookTarget && this.lookTimer > 0) { const h = this.point('head'); lx = clamp((this.lookTarget.x - h.x) / 120, -1, 1) * this.face; ly = clamp((this.lookTarget.y - h.y) / 120, -1, 1); }
    if (P.lookX || P.lookY) { lx = P.lookX; ly = P.lookY; }
    this.look.x = lerp(this.look.x, lx, Math.min(1, dt * 10)); this.look.y = lerp(this.look.y, ly, Math.min(1, dt * 10));
    if (this.wet > 0) { P.sx *= 1 - this.wet * 0.04; P.earL += this.wet * 20; P.earR += this.wet * 20; }
    this.setPose();
  }

  setPose() {
    const P = this.P, E = this.el; if (!E) return;
    const tr = (el, v) => el.setAttribute('transform', v);
    tr(this.root, `translate(${this.x.toFixed(1)} ${this.y.toFixed(1)}) scale(${(this.s * this.face).toFixed(3)} ${this.s.toFixed(3)})`);
    this.root.style.display = this.visible ? '' : 'none';
    const jump = Math.max(0, -(P.y || 0));
    tr(E.shadow, `scale(${(1 - Math.min(0.5, jump / 260)) * (P.shadow ?? 1)} 1)`);
    tr(E.body, `translate(${(P.x || 0).toFixed(1)} ${(P.y || 0).toFixed(1)}) rotate(${(P.rot || 0).toFixed(2)} 0 -10) scale(${(P.sx || 1).toFixed(3)} ${(P.sy || 1).toFixed(3)})`);
    const [nx, ny] = this.anchors.neck;
    tr(E.head, `translate(${(P.headX || 0).toFixed(1)} ${(P.headY || 0).toFixed(1)}) rotate(${(P.headRot || 0).toFixed(2)} ${nx} ${ny})`);
    tr(E.armL, `translate(${this.isChick ? -84 : -66} -132) rotate(${(P.armL || 0).toFixed(1)})`);
    tr(E.armR, `translate(${this.isChick ? 84 : 66} -132) rotate(${(P.armR || 0).toFixed(1)})`);
    if (HAND[this.outfit?.hand]) { const a = (P.armR || 0) * Math.PI / 180, L = 46; tr(E.hold, `translate(${((this.isChick ? 84 : 66) - Math.sin(a) * L).toFixed(1)} ${(-132 + Math.cos(a) * L).toFixed(1)}) rotate(${clampA(20 - (P.armR + 66) * 0.5)}) scale(.86)`); }
    tr(E.tail, `translate(${this.cfg.tail === 'fox' ? -60 : -70} -46) rotate(${(P.tail || 0).toFixed(1)})`);
    const fy = this.isChick ? -16 : -28;
    tr(E.footL, `translate(-50 ${(fy - (P.footL || 0)).toFixed(1)})`);
    E.feet.style.display = P.sit ? 'none' : ''; E.soles.style.display = P.sit ? '' : 'none'; E.trem.style.display = P.trem ? '' : 'none';
    tr(E.footR, `translate(50 ${(fy - (P.footR || 0)).toFixed(1)})`);
    const [ex0, ey0, er] = this.earPos;
    tr(E.earL, `translate(${ex0} ${ey0}) rotate(${(er * 57.3 - (P.earL || 0)).toFixed(1)})`);
    tr(E.earR, `translate(${-ex0} ${ey0}) rotate(${(-er * 57.3 + (P.earR || 0) + (this.cfg.ears === 'bunny' ? 38 + Math.sin(this.t * 2) * 3 : 0)).toFixed(1)})`);
    // eyes
    const [ex, ey] = this.anchors.eyes;
    const mode = P.eyeMode;
    for (const [k, side] of [['eyeL', -1], ['eyeR', 1]]) {
      const open = clamp(P[k] ?? P.eyeOpen, 0, 1.15);
      tr(E[k], `translate(${side * ex} ${ey})`);
      const showOpen = mode === 'open' && open > 0.12;
      E[k + 'o'].style.display = showOpen ? '' : 'none';
      if (showOpen) { tr(E[k + 'o'], `scale(1 ${open.toFixed(3)})`); tr(E[k + 'p'], `translate(${(this.look.x * 7).toFixed(1)} ${(this.look.y * 5).toFixed(1)}) scale(${(1 + (P.pupil - 1) * 0.6).toFixed(2)})`); }
      const cm = showOpen ? '' : (mode === 'open' ? 'closed' : mode);
      if (E[k + 'c']._m !== cm) { E[k + 'c']._m = cm; E[k + 'c'].innerHTML = '<g transform="scale(.78)">' + closedEye(cm, side, this.cfg.patch ? '#ffffff' : '#2b1a1a') + '</g>'; }
    }
    // brows
    const by = ey - 42 + (P.browY || 0);
    // brows only show when they say something
    const bo = Math.min(1, Math.max(Math.abs(P.browL || 0), Math.abs(P.browR || 0)) / 8);
    E.browL.setAttribute('opacity', bo.toFixed(2)); E.browR.setAttribute('opacity', bo.toFixed(2));
    tr(E.browL, `translate(${-ex} ${by}) rotate(${(P.browL || 0).toFixed(1)})`);
    tr(E.browR, `translate(${ex} ${by}) rotate(${(-(P.browR || 0)).toFixed(1)})`);
    // mouth
    if (this._mouth !== P.mouth) { this._mouth = P.mouth; E.mouth.innerHTML = this.isChick ? beakSvg(P.mouth) : mouthSvg(P.mouth, this.col); }
    E.blushL.setAttribute('opacity', P.blush.toFixed(2)); E.blushR.setAttribute('opacity', P.blush.toFixed(2));
    E.tears.setAttribute('opacity', P.tears.toFixed(2)); E.tears.style.display = P.tears > 0.02 ? '' : 'none';
    E.sweat.setAttribute('opacity', P.sweat.toFixed(2));
    if (P.tint) { E.tint.setAttribute('fill', P.tint); E.tint.setAttribute('opacity', P.tintA.toFixed(2)); } else E.tint.setAttribute('opacity', 0);
    E.wet.setAttribute('opacity', (this.wet * 0.95).toFixed(2));
    E.dirtB.style.display = E.dirtH.style.display = this.dirty > 0.5 ? '' : 'none'; E.grime.setAttribute('opacity', (this.dirty * 0.95).toFixed(2));
  }
  addFoam(x, y) { // scene coords -> local foam blob, returns zone
    const toLocal = g => { const m = g.getScreenCTM().inverse(); const svg = this.root.ownerSVGElement; const p = svg.createSVGPoint(); const sm = svg.getScreenCTM(); p.x = x; p.y = y; const sp = p.matrixTransform(sm); return sp.matrixTransform(m); };
    const h = this.point('head'); const onHead = Math.hypot(x - h.x, y - h.y) < 95 * this.s / 0.62;
    const g = onHead ? this.el.foamH : this.el.foamB; const lp = toLocal(g);
    const r = 12 + Math.random() * 16;
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', lp.x.toFixed(1)); c.setAttribute('cy', lp.y.toFixed(1)); c.setAttribute('r', r.toFixed(1)); c.setAttribute('fill', `url(#p${this.id}w)`); c.setAttribute('stroke', '#bfe0f2'); c.setAttribute('stroke-width', '2');
    g.appendChild(c); return onHead ? 'head' : 'body';
  }
  foamCount() { return this.el.foamH.childElementCount + this.el.foamB.childElementCount; }
  rinseFoam(x, w) { // remove foam blobs near scene x
    let n = 0; for (const g of [this.el.foamH, this.el.foamB]) for (const c of [...g.children]) { const b = c.getBoundingClientRect(); const svg = this.root.ownerSVGElement.getBoundingClientRect(); const vb = this.root.ownerSVGElement.viewBox.baseVal; const sc = vb.width / svg.width; const cx = (b.left + b.width / 2 - svg.left) * sc + vb.x; if (Math.abs(cx - x) < w) { const r = +c.getAttribute('r') * 0.86; if (r < 5) { c.remove(); n++; } else c.setAttribute('r', r.toFixed(1)); } } return n;
  }
  clearFoam() { this.el.foamH.innerHTML = ''; this.el.foamB.innerHTML = ''; }
  destroy() { this.root.remove(); }
}

function closedEye(mode, side, L = '#1d1218') {
  switch (mode) {
    case 'happy': return `<path d="M-30 8 Q0 -26 30 8" stroke="${L}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    case 'closed': return `<path d="M-30 -2 Q0 22 30 -2" stroke="${L}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${side * 30} -2 l${side * 10} -6" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`;
    case 'squeeze': return `<path d="M${26 * side} -20 L${-22 * side} 0 L${26 * side} 20" stroke="${L}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'xx': return `<path d="M-18 -18 L18 18 M18 -18 L-18 18" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`;
    case 'heart': return `<path d="M0 30 C-64 -8 -46 -60 0 -32 C46 -60 64 -8 0 30 Z" fill="#ff4f7b" stroke="#c22a55" stroke-width="4"/><ellipse cx="-16" cy="-22" rx="9" ry="7" fill="#fff" opacity=".8"/>`;
    case 'star': return `<path d="M0 -36 L10 -10 L38 -10 L16 6 L24 34 L0 18 L-24 34 L-16 6 L-38 -10 L-10 -10 Z" fill="#ffd23f" stroke="#e09a00" stroke-width="4" stroke-linejoin="round"/>`;
    case 'cry': return `<path d="M-30 -6 Q0 14 30 -6" stroke="${L}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-26 6 l-6 8 M0 10 v10 M26 6 l6 8" stroke="${L}" stroke-width="4" stroke-linecap="round"/>`;
    case 'dizzy': return `<path d="M0 0 m-4 0 a4 4 0 1 1 8 0 a10 10 0 1 1 -20 0 a16 16 0 1 1 32 0 a22 22 0 1 1 -44 0" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'sleep': return `<path d="M-28 0 Q0 16 28 0" stroke="${L}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case 'wide': return '';
    default: return '';
  }
}

// ---------- mood base poses ----------
const MOOD_POSE = {
  happy: P => { P.mouth = 'smile'; },
  excited: (P, t) => { P.mouth = 'smileOpen'; P.pupil = 1.15; P.earL -= 6; P.earR -= 6; P.y -= Math.abs(Math.sin(t * 5)) * 4; },
  love: (P, t) => { P.mouth = 'smile'; P.blush = 1; P.pupil = 1.2; P.headRot = Math.sin(t * 1.5) * 4; },
  sad: P => { P.mouth = 'sad'; P.browL = P.browR = -16; P.browY = 4; P.earL = P.earR = 22; P.lookY = 0.5; P.blush = 0.3; P.headY += 6; },
  tired: P => { P.eyeOpen = 0.5; P.mouth = 'flat'; P.earL = P.earR = 16; P.headY += 4; },
  sleepy: (P, t) => { P.eyeOpen = 0.4 + Math.sin(t) * 0.1; P.mouth = 'sleep'; P.headRot = Math.sin(t * 0.7) * 5; P.earL = P.earR = 14; },
  angry: P => { P.mouth = 'angry'; P.browL = P.browR = 22; P.browY = 6; P.tint = '#ff3b30'; P.tintA = 0.12; P.earL = P.earR = -10; },
  missing: (P, t) => { P.mouth = 'sad'; P.browL = P.browR = -12; P.lookX = -0.6; P.lookY = -0.4; P.headRot = -6 + Math.sin(t) * 2; },
  lonely: P => { P.mouth = 'sad'; P.browL = P.browR = -14; P.lookY = 0.6; P.earL = P.earR = 20; P.blush = 0.2; },
  bored: (P, t) => { P.eyeOpen = 0.6; P.mouth = 'flat'; P.lookX = Math.sin(t * 0.6) * 0.8; P.headRot = 8; },
  shy: P => { P.mouth = 'smile'; P.blush = 1; P.lookX = 0.7; P.lookY = 0.5; P.headRot = 8; P.armL = 30; P.armR = -30; },
  worried: (P, t) => { P.mouth = 'wavy'; P.browL = P.browR = -14; P.sweat = 1; P.lookX = Math.sin(t * 3) * 0.5; },
};

// ---------- actions ----------
// f(P, k 0..1, seconds, pet, action)
const ACTIONS = {
  wave: { dur: 1.4, sound: 'meow', f: (P, k) => { const w = env(k, 0.15, 0.2); P.armR = lerp(P.armR, -150 + Math.sin(k * 30) * 18, w); P.mouth = 'smileOpen'; P.headRot += 6 * w; P.eyeMode = k < 0.85 ? 'happy' : 'open'; } },
  happyTap: { dur: 0.8, sound: 'happy', f: (P, k) => { const j = bump(k, 0.15, 0.75); P.y -= j * 40; P.sy *= 1 - bump(k, 0, 0.18) * 0.12 + j * 0.06; P.sx *= 1 + bump(k, 0, 0.18) * 0.1; P.eyeMode = 'happy'; P.mouth = 'smileOpen'; P.earL -= 12 * j; P.earR -= 12 * j; P.armL = 40 * j + 8; P.armR = -40 * j - 8; }, at: [[0.3, 'fx:stars']] },
  jump: { dur: 0.9, sound: 'jump', f: (P, k) => { const c = bump(k, 0, 0.25), j = bump(k, 0.2, 0.85); P.y -= j * 90; P.sy *= 1 - c * 0.18 + j * 0.1; P.sx *= 1 + c * 0.14 - j * 0.05; P.armL = 8 + j * 140; P.armR = -8 - j * 140; P.mouth = j > 0.2 ? 'laugh' : 'smile'; P.eyeMode = j > 0.2 ? 'happy' : 'open'; P.footL = P.footR = j * 10; } },
  laugh: { dur: 1.8, sound: 'laugh', f: (P, k, t) => { const w = env(k, 0.1, 0.2); P.eyeMode = 'happy'; P.mouth = 'laugh'; P.rot += Math.sin(t * 22) * 3 * w; P.y -= Math.abs(Math.sin(t * 11)) * 8 * w; P.armL = lerp(P.armL, 50, w); P.armR = lerp(P.armR, -50, w); P.blush = 1; P.headRot += Math.sin(t * 11) * 4 * w; } },
  earTwitch: { dur: 0.5, f: (P, k) => { P.earL += bump(k) * 26; P.earR += bump(k, 0.2, 1) * 20; P.eyeL = 1 - bump(k) * 0.6; } },
  sneeze: { dur: 1.4, f: (P, k) => { const b = bump(k, 0, 0.55), s = bump(k, 0.55, 0.8); P.headRot -= b * 10; P.headY -= b * 10; P.eyeOpen = 1 - b * 0.7; P.mouth = k < 0.55 ? 'o' : k < 0.8 ? 'bigopen' : 'smile'; if (k > 0.55 && k < 0.8) { P.eyeMode = 'squeeze'; P.headRot += s * 16; P.headY += s * 14; P.sy *= 1 - s * 0.08; } }, at: [[0.58, 'sneeze'], [0.6, 'fx:sneeze']] },
  hug: { dur: 1.8, sound: 'love', f: (P, k, t) => { const w = env(k, 0.15, 0.2); P.armL = lerp(P.armL, 100, w); P.armR = lerp(P.armR, -100, w); P.eyeMode = 'happy'; P.mouth = 'smile'; P.blush = 1; P.rot += Math.sin(t * 4) * 4 * w; P.sy *= 1 + 0.03 * w; P.headRot += Math.sin(t * 4) * 5 * w; }, at: [[0.2, 'fx:hearts']] },
  annoyed: { dur: 1.5, sound: 'annoyed', f: (P, k) => { const w = env(k, 0.12, 0.2); P.browL = P.browR = 24 * w; P.browY = 6; P.mouth = 'angry'; P.armL = lerp(P.armL, 64, w); P.armR = lerp(P.armR, -64, w); P.headRot -= 10 * w; P.lookX = 0.9; P.eyeOpen = 0.75; P.earL = P.earR = -16 * w; P.tint = '#ff3b30'; P.tintA = 0.14 * w; }, at: [[0.15, 'fx:anger']] },
  dance: { dur: 0.9, loop: true, f: (P, k) => { const s = Math.sin(k * Math.PI * 2); P.rot += s * 10; P.y -= Math.abs(Math.sin(k * Math.PI * 2)) * 22; P.armL = 40 + Math.max(0, s) * 110; P.armR = -40 - Math.max(0, -s) * 110; P.eyeMode = 'happy'; P.mouth = 'smileOpen'; P.headRot -= s * 8; P.footL = Math.max(0, s) * 14; P.footR = Math.max(0, -s) * 14; } },
  celebrate: { dur: 1.4, sound: 'yay', f: (P, k) => { const j = bump(k, 0.05, 0.55) + bump(k, 0.55, 1) * 0.6; P.y -= j * 70; P.armL = 150 * env(k, 0.1, 0.2); P.armR = -150 * env(k, 0.1, 0.2); P.eyeMode = k < 0.5 ? 'star' : 'happy'; P.mouth = 'laugh'; P.sy *= 1 + j * 0.06; }, at: [[0.15, 'fx:confetti']] },
  yawn: { dur: 2.4, sound: 'yawn', f: (P, k) => { const w = bump(k, 0.05, 0.95); P.mouth = w > 0.4 ? 'bigopen' : 'o'; P.eyeMode = w > 0.5 ? 'closed' : 'open'; P.eyeOpen = 1 - w * 0.6; P.armL = lerp(P.armL, 160, w); P.armR = lerp(P.armR, -160, w); P.sy *= 1 + w * 0.06; P.headRot -= w * 8; P.headY -= w * 6; P.earL -= w * 10; P.earR -= w * 10; } },
  rubEyes: { dur: 1.4, f: (P, k, t) => { const w = env(k, 0.2, 0.2); P.armL = lerp(P.armL, 150, w) + Math.sin(t * 16) * 8 * w; P.armR = lerp(P.armR, -150, w) - Math.sin(t * 16) * 8 * w; P.eyeMode = 'closed'; P.mouth = 'wavy'; } },
  cry: { dur: 2.6, sound: 'cry', f: (P, k, t) => { const w = env(k, 0.1, 0.15); P.eyeMode = 'cry'; P.mouth = 'cry'; P.tears = w; P.browL = P.browR = -18; P.sy *= 1 + Math.sin(t * 14) * 0.02 * w; P.headRot += Math.sin(t * 7) * 3 * w; P.earL = P.earR = 26 * w; P.armL = lerp(P.armL, 140, w * 0.8); P.armR = lerp(P.armR, -140, w * 0.8); } },
  eatOpen: { dur: 0.4, loop: true, f: (P, k, t) => { P.mouth = 'bigopen'; P.pupil = 1.25; P.eyeOpen = 1.08; P.headY += 4; P.earL -= 8; P.earR -= 8; P.armL = 60; P.armR = -60; P.y -= Math.abs(Math.sin(t * 8)) * 3; } },
  chew: { dur: 1.3, sound: 'chew', f: (P, k, t) => { P.mouth = Math.sin(t * 16) > 0 ? 'chew1' : 'chew2'; P.eyeMode = 'happy'; P.headY += Math.sin(t * 16) * 3; P.blush = 0.9; P.sx *= 1 + 0.02 * Math.sin(t * 16); } },
  swallow: { dur: 0.7, sound: 'gulp', f: (P, k) => { P.mouth = 'smile'; P.headY -= bump(k) * 8; P.eyeOpen = 1 - bump(k) * 0.4; } },
  drink: { dur: 1.4, sound: 'drink', f: (P, k) => { const w = env(k, 0.15, 0.2); P.mouth = 'o'; P.headRot -= 12 * w; P.eyeMode = 'closed'; P.armL = lerp(P.armL, 80, w); P.armR = lerp(P.armR, -80, w); } },
  reactYum: { dur: 1.6, sound: 'yum', f: (P, k, t) => { const w = env(k, 0.1, 0.2); P.eyeMode = 'happy'; P.mouth = k < 0.5 ? 'lick' : 'smileOpen'; P.rot += Math.sin(t * 9) * 4 * w; P.blush = 1; P.armL = lerp(P.armL, 40, w); P.armR = lerp(P.armR, -40, w); }, at: [[0.2, 'fx:yum']] },
  reactLove: { dur: 2, sound: 'love', f: (P, k, t) => { const w = env(k, 0.1, 0.2); P.eyeMode = 'heart'; P.mouth = 'smileOpen'; P.blush = 1; P.y -= Math.abs(Math.sin(t * 6)) * 12 * w; P.armL = lerp(P.armL, 110, w); P.armR = lerp(P.armR, -110, w); P.headRot += Math.sin(t * 6) * 6 * w; }, at: [[0.1, 'fx:hearts']] },
  reactSour: { dur: 1.8, sound: 'sour', f: (P, k, t) => { const w = env(k, 0.08, 0.25); P.eyeMode = 'squeeze'; P.mouth = 'sour'; P.sy *= 1 - 0.05 * w; P.rot += Math.sin(t * 40) * 2 * w; P.tint = '#7ad04a'; P.tintA = 0.22 * w; P.earL = P.earR = -18 * w; P.browL = P.browR = 18 * w; } },
  reactSpicy: { dur: 2.2, sound: 'spicy', f: (P, k, t) => { const w = env(k, 0.08, 0.25); P.mouth = 'tongue'; P.eyeMode = k < 0.6 ? 'squeeze' : 'open'; P.tint = '#ff2a1a'; P.tintA = 0.32 * w; P.sweat = w; P.armL = 100 + Math.sin(t * 30) * 30; P.armR = -100 - Math.sin(t * 30) * 30; P.y -= Math.abs(Math.sin(t * 10)) * 18 * w; }, at: [[0.1, 'fx:fire'], [0.5, 'fx:fire']] },
  reactCold: { dur: 1.8, sound: 'brr', f: (P, k, t) => { const w = env(k, 0.08, 0.25); P.mouth = 'teeth'; P.x += Math.sin(t * 60) * 3 * w; P.tint = '#5ab4ff'; P.tintA = 0.25 * w; P.armL = lerp(P.armL, 70, w); P.armR = lerp(P.armR, -70, w); P.eyeOpen = 0.7; P.browL = P.browR = -10 * w; }, at: [[0.1, 'fx:snow']] },
  reactDrink: { dur: 1.2, sound: 'ahh', f: (P, k) => { P.eyeMode = 'happy'; P.mouth = 'smileOpen'; P.headRot -= bump(k) * 8; } },
  reactBig: { dur: 1.8, sound: 'burp', f: (P, k, t) => { const w = env(k, 0.1, 0.2); P.sx *= 1 + 0.08 * w; P.eyeMode = 'happy'; P.mouth = k < 0.3 ? 'o' : 'smile'; P.armL = lerp(P.armL, 55, w) + Math.sin(t * 10) * 10 * w; P.armR = lerp(P.armR, -55, w); P.blush = 1; } },
  reactVeg: { dur: 1.4, sound: 'yum', f: (P, k) => { P.mouth = k < 0.5 ? 'chew1' : 'smile'; P.eyeMode = k > 0.5 ? 'happy' : 'open'; P.headRot += bump(k) * 6; } },
  reactNo: { dur: 1.4, sound: 'annoyed', f: (P, k, t) => { const w = env(k, 0.1, 0.2); P.headRot += Math.sin(t * 18) * 12 * w; P.mouth = 'wavy'; P.browL = P.browR = -10; P.eyeMode = 'squeeze'; } },
  washGiggle: { dur: 0.9, sound: 'laugh', f: (P, k, t) => { P.eyeMode = 'happy'; P.mouth = 'laugh'; P.rot += Math.sin(t * 25) * 3; P.blush = 1; } },
  showerFace: { dur: 1.5, f: (P, k, t) => { P.eyeMode = 'squeeze'; P.mouth = 'wavy'; P.headRot += Math.sin(t * 14) * 5; P.earL = P.earR = 30; } },
  shake: { dur: 1.1, sound: 'shake', f: (P, k, t) => { const w = env(k, 0.1, 0.2); P.rot += Math.sin(t * 50) * 12 * w; P.headRot += Math.sin(t * 50 + 1) * 14 * w; P.eyeMode = 'squeeze'; P.mouth = 'wavy'; P.earL += Math.sin(t * 50) * 30 * w; P.earR -= Math.sin(t * 50) * 30 * w; }, at: [[0.1, 'fx:shake']] },
  sleep: { dur: 3, loop: true, f: (P, k, t) => { P.eyeMode = 'sleep'; P.mouth = 'sleep'; P.sy *= 1 + Math.sin(t * 1.6) * 0.03; P.headRot = Math.sin(t * 0.8) * 3; P.earL = P.earR = 18; P.blush = 0.7; } },
  peek: { dur: 1.6, f: (P, k) => { const w = env(k, 0.2, 0.25); P.eyeMode = 'open'; P.eyeL = 0.02; P.eyeR = 0.55 * w; P.browR = 16 * w; P.mouth = 'flat'; } },
  hideBlanket: { dur: 1.6, f: (P, k) => { P.headY += bump(k) * 60; P.eyeMode = 'squeeze'; P.mouth = 'wavy'; } },
  kick: { dur: 0.8, sound: 'kick', f: (P, k) => { const b = bump(k, 0.1, 0.6); P.footR = b * 50; P.rot -= b * 10; P.armL = 8 + b * 60; P.mouth = 'smileOpen'; P.eyeMode = b > 0.5 ? 'happy' : 'open'; } },
  watchTv: { dur: 4, loop: true, f: (P, k, t, pet) => { P.lookX = -0.9 * pet.face; P.lookY = -0.2; P.headRot -= 8; P.mouth = Math.sin(t * 0.7) > 0.6 ? 'smileOpen' : 'smile'; P.pupil = 1.15; } },
  scared: { dur: 1.4, sound: 'question', f: (P, k, t) => { const w = env(k, 0.05, 0.3); P.pupil = 0.55; P.eyeOpen = 1.12; P.mouth = 'surprised'; P.sweat = w; P.x += Math.sin(t * 50) * 2 * w; P.armL = lerp(P.armL, 120, w); P.armR = lerp(P.armR, -120, w); P.earL = P.earR = -20 * w; P.y -= bump(k, 0, 0.3) * 30; } },
  think: { dur: 2, f: (P, k, t) => { const w = env(k, 0.15, 0.2); P.lookX = 0.6; P.lookY = -0.8; P.armR = lerp(P.armR, -120, w); P.mouth = 'flat'; P.headRot += 8 * w + Math.sin(t * 2) * 2; }, at: [[0.1, 'fx:think']] },
  kiss: { dur: 1.4, sound: 'love', f: (P, k) => { P.eyeMode = 'closed'; P.mouth = 'kiss'; P.blush = 1; P.headRot += 8 * bump(k); }, at: [[0.4, 'fx:hearts']] },
  toilet: { dur: 3.6, f: (P, k, t) => { // sits facing us: strains, then sighs with relief
    P.sit = 1; P.shadow = 0; P.sy *= 0.95; P.armL = -46; P.armR = 46; if (k < 0.55) { const w = Math.sin(t * 34); P.x += w * 1.6; P.sy *= 1 - Math.abs(Math.sin(t * 5)) * 0.035; P.browL = P.browR = 24; P.browY = 7; P.eyeMode = k > 0.32 ? 'squeeze' : 'open'; P.mouth = k > 0.32 ? 'wavy' : 'angry'; P.sweat = 1; P.tint = '#ff6a5a'; P.tintA = 0.2 * Math.min(1, k * 3); } else { P.eyeMode = 'happy'; P.mouth = 'smile'; P.blush = 1; P.headRot = Math.sin(t * 2.4) * 4; } } },
  rub: { dur: 0.8, loop: true, f: (P, k, t) => { P.eyeMode = 'happy'; P.mouth = 'smile'; P.blush = 1; P.headRot += Math.sin(t * 6) * 7; P.earL += 14; P.earR += 14; P.sy *= 1 - 0.02; } },
  holdIt: { dur: 0.5, loop: true, f: (P, k, t) => { P.trem = 1; P.x += Math.sin(t * 38) * 2.2; P.armL = -44; P.armR = 44; P.eyeMode = 'squeeze'; P.mouth = 'sad'; P.sweat = 1; P.footL = Math.max(0, Math.sin(t * 9)) * 9; P.footR = Math.max(0, -Math.sin(t * 9)) * 9; } },
  speak: { dur: 0.26, loop: true, f: (P, k) => { P.mouth = k < 0.5 ? 'open' : 'smile'; P.headRot += Math.sin(k * Math.PI * 2) * 1.6; P.headY -= Math.abs(Math.sin(k * Math.PI)) * 3; } },
  stroll: { dur: 0.52, loop: true, f: (P, k) => { const q = Math.sin(k * Math.PI * 2); P.y -= Math.abs(q) * 10; P.rot += q * 3.5; P.footL = Math.max(0, q) * 14; P.footR = Math.max(0, -q) * 14; P.armL += q * 20; P.armR += q * 20; } },
  groom: { dur: 2.2, f: (P, k, t) => { const w = env(k, 0.15, 0.15); P.armR = lerp(P.armR, -128, w) + Math.sin(t * 14) * 10 * w; P.headRot += 10 * w; P.mouth = 'lick'; P.eyeMode = 'happy'; P.headY += 4 * w; } },
  hop: { dur: 1.4, sound: 'jump', f: (P, k) => { const n = 3, ph = (k * n) % 1; P.y -= Math.sin(ph * Math.PI) * 26; P.sy *= 1 - (ph < 0.12 || ph > 0.88 ? 0.08 : -0.04); P.mouth = 'smileOpen'; P.eyeMode = 'happy'; P.earL -= 8; P.earR -= 8; } },
  sniff: { dur: 1.6, f: (P, k, t) => { const w = env(k, 0.15, 0.15); P.headY += 14 * w; P.headRot += Math.sin(t * 9) * 4 * w; P.lookY = 0.8; P.mouth = 'o'; P.earL -= 10 * w; P.earR -= 10 * w; } },
  lookAround: { dur: 2.4, f: (P, k) => { P.lookX = Math.sin(k * Math.PI * 2) * 0.9; P.headRot += Math.sin(k * Math.PI * 2) * 8; P.mouth = 'flat'; } },
  stretch: { dur: 2, sound: 'yawn', f: (P, k) => { const w = bump(k, 0.05, 0.95); P.sy *= 1 + w * 0.1; P.sx *= 1 - w * 0.05; P.armL = lerp(P.armL, 170, w); P.armR = lerp(P.armR, -170, w); P.eyeMode = w > 0.4 ? 'squeeze' : 'open'; P.mouth = w > 0.4 ? 'bigopen' : 'o'; } },
  nap: { dur: 3, loop: true, f: (P, k, t) => { P.eyeMode = 'sleep'; P.mouth = 'sleep'; P.sy *= 0.86 + Math.sin(t * 1.4) * 0.02; P.sx *= 1.06; P.headY += 26; P.headRot = 12 + Math.sin(t * 0.7) * 2; P.armL = 40; P.armR = -40; P.earL = P.earR = 22; P.tail = 30; P.blush = 0.8; } },
  dangle: { dur: 0.8, loop: true, f: (P, k, t) => { P.armL = 150 + Math.sin(t * 8) * 10; P.armR = -150 - Math.sin(t * 8) * 10; P.footL = -12 + Math.sin(t * 9) * 10; P.footR = -12 - Math.sin(t * 9) * 10; P.mouth = 'laugh'; P.eyeMode = 'open'; P.pupil = 1.2; P.eyeOpen = 1.1; P.tail = Math.sin(t * 10) * 30; P.shadow = 0.4; P.rot += Math.sin(t * 4) * 5; } },
  land: { dur: 0.6, f: (P, k) => { const b = bump(k, 0, 0.5); P.sy *= 1 - b * 0.22; P.sx *= 1 + b * 0.16; P.eyeMode = k < 0.5 ? 'squeeze' : 'open'; P.mouth = 'surprised'; } },
  dizzy: { dur: 2, f: (P, k, t) => { P.eyeMode = 'dizzy'; P.mouth = 'wavy'; P.rot += Math.sin(t * 6) * 8; P.headRot += Math.sin(t * 6 + 1) * 10; } },
  chirp: { dur: 0.9, sound: 'happy', f: (P, k) => { P.mouth = bump(k) > 0.4 ? 'open' : 'smile'; P.headRot -= bump(k) * 12; P.eyeMode = 'happy'; } },
  mail: { dur: 2.2, sound: 'question', f: (P, k) => { const w = env(k, 0.15, 0.2); P.armR = lerp(P.armR, -150, w); P.armL = lerp(P.armL, 60, w); P.mouth = 'smileOpen'; P.pupil = 1.2; P.y -= bump(k, 0, 0.3) * 20; }, at: [[0.1, 'fx:mail']] },
  water: { dur: 1.2, f: (P, k) => { P.eyeMode = 'happy'; P.mouth = 'smileOpen'; P.y -= bump(k) * 16; } },
};
// ---------- tickling: every animal laughs in its own way ----------
// turn(): rolls the whole body round its belly, always touching the floor
const turn = (P, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), h = 140 - 68 * Math.sin(a) ** 2 + 92 * ((1 - c) / 2) ** 2; P.rot += deg; P.x -= 140 * Math.sin(a); P.y -= h - 140 * c; };
const ramp = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
// f(P, k, t, w, b, q): w fades in and out, b is the beat of its laugh 0..1, q the same as a wave -1..1. beat: seconds between two "ha", measured in the recording
export const TICKLE = {
  cat: { dur: 2.5, beat: 0.3, ha: 'hi-hi', f: (P, k, t, w, b, q) => { // falls on its side, curls up and boxes with all four paws
    turn(P, 78 * (k < 0.14 ? ramp(k / 0.14) : 1 - ramp((k - 0.84) / 0.16)) + q * 5 * w); P.armL = lerp(-14, 84 + Math.sin(t * 21) * 44, w); P.armR = lerp(14, -84 + Math.cos(t * 21) * 44, w); P.footL = Math.max(0, Math.sin(t * 24)) * 34 * w; P.footR = Math.max(0, -Math.sin(t * 24)) * 34 * w; P.tail = Math.sin(t * 15) * 34; P.eyeMode = 'squeeze'; P.headRot -= 12 * w; P.sy *= 1 - 0.06 * w; } },
  puppy: { dur: 2.5, beat: 0.2, ha: 'ha-ha', f: (P, k, t, w, b) => { // leans back, the hind leg drums by itself, tail like a fan, tongue out
    P.rot -= 15 * w; P.headRot -= 10 * w + Math.sin(t * 8) * 4; P.headY -= 6 * w; P.footR = Math.abs(Math.sin(t * 27)) * 58 * w; P.armL = lerp(-14, 74, w) + b * 12; P.armR = lerp(14, -74, w) - b * 12; P.tail = Math.sin(t * 30) * 40; P.earL += Math.sin(t * 27) * 16 * w; P.earR -= Math.sin(t * 27) * 16 * w; P.eyeMode = 'happy'; P.mouth = 'tongue'; P.y -= b * 5 * w; } },
  bunny: { dur: 2.5, beat: 0.13, ha: 'hi-hi', f: (P, k, t, w, b) => { // cannot stand still: three leaps with a twist, ears flying
    const n = k * 3, j = Math.min(2, Math.floor(n)), u = n - j, h = u > 0.14 && u < 0.86 ? Math.sin((u - 0.14) / 0.72 * Math.PI) : 0, side = j % 2 ? -1 : 1, c = u <= 0.14 ? bump(u, 0, 0.14) : bump(u, 0.86, 1); P.y -= h * 84; P.rot += side * Math.sin(h * Math.PI) * 24; P.headRot -= side * h * 16; P.sy *= 1 - c * 0.17 + h * 0.07; P.sx *= 1 + c * 0.13 - h * 0.04; P.earL -= h * 26 - c * 30; P.earR -= h * 26 - c * 30; P.footL = P.footR = h * 12; P.armL = lerp(-14, 62 + h * 60, w); P.armR = lerp(14, -62 - h * 60, w); P.eyeMode = h > 0.5 ? 'squeeze' : 'happy'; P.x += Math.sin(t * 40) * 1.6 * w; } },
  chick: { dur: 2.1, beat: 0.19, ha: 'chi-chi', f: (P, k, t, w, b) => { // a ball of fluff: wings whirr, tiny hops, one pirouette
    const s = ramp((k - 0.3) / 0.36) * Math.PI * 2, c = Math.cos(s); P.armL = lerp(-14, 92 + Math.sin(t * 46) * 46, w); P.armR = lerp(14, -92 - Math.sin(t * 46) * 46, w); P.y -= b * 30 * w + Math.sin(ramp((k - 0.3) / 0.36) * Math.PI) * 46; P.sx *= (1 + 0.1 * w) * (Math.abs(c) < 0.34 ? 0.34 * (c < 0 ? -1 : 1) : c); P.sy *= 1 + 0.05 * w - b * 0.05; P.footL = P.footR = b * 9 * w; P.eyeMode = 'happy'; } },
  fox: { dur: 2.4, beat: 0.17, ha: 'he-he', f: (P, k, t, w, b, q) => { // snickers bent over, one paw on its belly, slaps and stamps with the other, then winks
    P.armL = lerp(-14, -52, w); P.armR = lerp(14, -44 - b * 74, w); P.footR = b * 30 * w; P.headY += 9 * w - b * 7 * w; P.headRot += Math.sin(t * 5) * 9 * w; P.rot += Math.sin(t * 5 + 1) * 4 * w; P.sy *= 1 - b * 0.035 * w; P.tail = Math.sin(t * 9) * 42; P.earL += 10 * w; P.earR += 10 * w; if (k > 0.52 && k < 0.74) { P.eyeMode = 'open'; P.eyeL = 0.04; P.eyeR = 0.95; P.browR = 14; P.lookX = 0.7; } else P.eyeMode = k < 0.52 ? 'squeeze' : 'happy'; } },
  panda: { dur: 2.9, beat: 0.25, ha: 'hu-hu', f: (P, k, t, w, b) => { // rolls head over heels, lands on its bottom and rocks
    if (k < 0.5) { turn(P, 360 * ramp((k - 0.04) / 0.44)); P.armL = 60 * w; P.armR = -60 * w; P.footL = P.footR = 22 * bump(k, 0.04, 0.48); P.eyeMode = 'squeeze'; P.shadow = 1 - 0.3 * bump(k, 0.04, 0.48); } else { const u = (k - 0.5) / 0.5, e = Math.min(1, u * 9, (1 - u) * 9); P.sit = e > 0.5 ? 1 : 0; P.shadow = 1 - 0.1 * e; P.rot += Math.sin(t * 7) * 9 * e; P.armL = lerp(-14, 76 + Math.sin(t * 12) * 20, e); P.armR = lerp(14, -76 + Math.sin(t * 12) * 20, e); P.sy *= 1 - 0.05 * e - b * 0.03; P.eyeMode = 'happy'; } } },
  bear: { dur: 2.5, beat: 0.28, ha: 'ho-ho', f: (P, k, t, w, b) => { // sits down, holds its belly and booms till the tears come
    P.sit = k > 0.05 && k < 0.95 ? 1 : 0; P.armL = lerp(-14, -50, w); P.armR = lerp(14, 50, w); P.headRot += Math.sin(t * 3) * 8 * w; P.headY -= b * 12 * w; P.sx *= 1 + b * 0.075 * w; P.sy *= 1 - 0.04 * w - b * 0.045 * w; P.tears = Math.max(0, Math.min(1, (k - 0.35) * 5, (0.97 - k) * 8)); P.eyeMode = P.tears > 0.3 ? 'squeeze' : 'happy'; } },
  koala: { dur: 3.3, beat: 0.28, late: 0.27, ha: 'hm-hm', f: (P, k, t, w, b) => { // thinks about it first… then gets it, hugs itself and nearly falls asleep laughing
    if (k < 0.27) { P.mouth = k < 0.2 ? 'flat' : 'o'; P.eyeMode = 'open'; P.eyeOpen = k < 0.18 ? 0.5 : 1.08; P.lookX = k < 0.18 ? Math.sin(k * 26) * 0.8 : 0; P.blush = 0.55; P.earR += bump(k, 0.16, 0.26) * 30; return; }
    const u = (k - 0.27) / 0.73, e = Math.min(1, u * 7, (1 - u) * 7); P.armL = lerp(-14, -74, e); P.armR = lerp(14, 74, e); P.rot += Math.sin(t * 4.2) * 11 * e; P.headRot += Math.sin(t * 4.2 - 0.6) * 9 * e; P.y -= b * 9 * e; P.earL += b * 16 * e; P.earR += b * 16 * e; if (u > 0.8) { P.eyeMode = 'sleep'; P.mouth = 'sleep'; P.headY += 10 * bump(u, 0.8, 1); } else P.eyeMode = 'happy'; } },
};
// the pet laughs: P.mouth and the blush are common, the rest is its own
ACTIONS.tickle = { dur: 2.5, f: (P, k, t, pet, a) => { const T = TICKLE[pet.cfg.id] || TICKLE.cat, s = t - (T.late || 0) * a.dur, x = Math.PI * s / T.beat; P.mouth = 'laugh'; P.blush = 1; T.f(P, k, t, env(k, 0.1, 0.1), Math.abs(Math.sin(x)), Math.sin(x)); if (k >= (T.late || 0) && !a.fired.has('ha')) { a.fired.add('ha'); pet.emit('sound', 'tickle'); } } };
export const ACTION_NAMES = Object.keys(ACTIONS);
