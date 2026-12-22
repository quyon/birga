// BIRGA — 2D layered pet rig (SVG). Built like a Duolingo-style puppet:
// separate eyes, brows, mouth, ears, arms, tail driven by a pose state, so a
// few reusable pieces combine into many expressions and actions.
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
  const L = c.line, IN = '#7a2436', T = '#ff8a9a';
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
export class Pet {
  constructor(cfg, layer) {
    this.cfg = cfg; this.id = ++UID; this.layer = layer;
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
    const fur = c.fur, fur2 = c.fur2 || light(fur, 0.8), line = c.line || dark(fur, 0.42);
    const lim = c.limbs || fur, limLine = c.limbs ? dark(c.limbs, 0.2) : line;
    this.col = { fur, fur2, line, lim, limLine, inner: c.inner || '#ffb3c2', iris: c.iris || '#2a8a5a', nose: c.nose || '#ff8fa3' };
    const C = this.col;
    const defs = `<defs>
      <radialGradient id="${u}f" cx="42%" cy="30%" r="75%"><stop offset="0" stop-color="${light(fur, 0.28)}"/><stop offset=".6" stop-color="${fur}"/><stop offset="1" stop-color="${dark(fur, 0.12)}"/></radialGradient>
      <radialGradient id="${u}l" cx="42%" cy="30%" r="75%"><stop offset="0" stop-color="${light(lim, 0.25)}"/><stop offset=".65" stop-color="${lim}"/><stop offset="1" stop-color="${dark(lim, 0.12)}"/></radialGradient>
      <radialGradient id="${u}c" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="${light(fur2, 0.5)}"/><stop offset="1" stop-color="${fur2}"/></radialGradient>
      <radialGradient id="${u}i" cx="50%" cy="68%" r="62%"><stop offset="0" stop-color="${light(C.iris, 0.55)}"/><stop offset=".55" stop-color="${C.iris}"/><stop offset="1" stop-color="${dark(C.iris, 0.55)}"/></radialGradient>
      <radialGradient id="${u}b" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff6f93" stop-opacity=".7"/><stop offset="1" stop-color="#ff6f93" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}w" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#f4fbff"/><stop offset="1" stop-color="#cfe8f7"/></radialGradient>
    </defs>`;
    const F = `url(#${u}f)`, FL = `url(#${u}l)`, CR = `url(#${u}c)`;
    const st = `stroke="${line}" stroke-width="3.2" stroke-linejoin="round"`;
    const stl = `stroke="${limLine}" stroke-width="3.2" stroke-linejoin="round"`;
    const isChick = c.id === 'chick';

    // body
    const body = isChick
      ? `<path d="M-92 -150 C-112 -80 -96 -10 0 -8 C96 -10 112 -80 92 -150 Z" fill="${F}" ${st}/><path d="M-50 -120 C-60 -70 -48 -22 0 -20 C48 -22 60 -70 50 -120 Z" fill="${CR}"/>`
      : `<path d="M-86 -170 C-108 -96 -104 -12 0 -10 C104 -12 108 -96 86 -170 Z" fill="${F}" ${st}/>` +
        (c.id === 'panda' ? `<path d="M-82 -168 C-86 -140 -84 -128 -82 -118 L82 -118 C84 -128 86 -140 82 -168 Z" fill="${FL}"/>` : '') +
        `<path d="M-52 -150 C-66 -92 -60 -22 0 -20 C60 -22 66 -92 52 -150 Z" fill="${CR}" opacity="${c.id === 'panda' || c.id === 'bunny' ? 0.6 : 1}"/>`;
    // feet
    const foot = (x) => isChick
      ? `<g transform="translate(${x} -16)"><path d="M-26 6 l-14 12 M0 8 v18 M26 6 l14 12" stroke="#e8851c" stroke-width="9" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="30" ry="14" fill="#ffa21f" stroke="#d9701a" stroke-width="3"/></g>`
      : `<g transform="translate(${x} -28)"><ellipse rx="44" ry="29" fill="${c.id === 'panda' || c.id === 'fox' ? FL : light(fur2, 0.3)}" ${c.id === 'panda' || c.id === 'fox' ? stl : st}/>
          <g fill="${c.pads || '#ff9fb3'}"><ellipse cx="0" cy="7" rx="15" ry="11"/><circle cx="-21" cy="-8" r="6"/><circle cx="-7" cy="-15" r="6"/><circle cx="8" cy="-15" r="6"/><circle cx="21" cy="-8" r="6"/></g></g>`;
    // arm (local: shoulder at 0,0 hanging down)
    const arm = isChick
      ? `<path d="M-6 -6 C-40 10 -46 50 -18 62 C2 70 10 30 8 0 Z" fill="${F}" ${st}/>`
      : `<path d="M-20 -6 C-26 24 -22 50 0 54 C22 50 26 24 20 -6 Z" fill="${FL}" ${stl}/><ellipse cx="0" cy="43" rx="10" ry="7.5" fill="${c.pads || '#ff9fb3'}" opacity=".9"/>`;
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
      cat: `<path d="M-30 14 L-22 -88 L46 -16 Z" fill="${F}" ${st}/><path d="M-18 4 L-14 -60 L28 -14 Z" fill="${IN}"/><path d="M-10 -10 l10 8 M-14 -24 l12 10" stroke="${light(fur, 0.7)}" stroke-width="4" stroke-linecap="round"/>`,
      fox: `<path d="M-34 16 L-26 -98 L50 -14 Z" fill="${F}" ${st}/><path d="M-30 -70 L-26 -98 L-6 -76 Z" fill="#3a2a2a"/><path d="M-20 4 L-16 -62 L30 -12 Z" fill="${light(fur2, 0.1)}"/>`,
      bunny: `<path d="M-22 8 C-36 -70 -28 -150 0 -158 C28 -150 36 -70 22 8 Z" fill="${F}" ${st}/><path d="M-11 -6 C-20 -66 -14 -126 0 -132 C14 -126 20 -66 11 -6 Z" fill="${IN}"/>`,
      round: `<circle cx="0" cy="-10" r="34" fill="${c.earColor ? FL : F}" ${c.earColor ? stl : st}/><circle cx="2" cy="-8" r="18" fill="${c.id === 'panda' ? dark(c.earColor, -0.1) : IN}" opacity="${c.id === 'panda' ? 0.5 : 1}"/>`,
      floppy: `<path d="M-6 -16 C-40 -26 -62 10 -56 60 C-52 86 -26 88 -20 62 C-14 34 -6 12 14 0 Z" fill="${c.earColor || dark(fur, 0.2)}" stroke="${dark(c.earColor || fur, 0.35)}" stroke-width="3.2" stroke-linejoin="round"/>`,
      koala: `<circle cx="-6" cy="-6" r="56" fill="${F}" ${st}/><circle cx="-2" cy="-4" r="36" fill="${light(fur2, 0.3)}"/><path d="M-30 -20 l-14 -6 M-26 6 l-16 2 M-14 -36 l-8 -12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
      none: '',
    };
    const earPos = { cat: [-96, -330, -0.25], fox: [-98, -330, -0.25], bunny: [-48, -352, -0.12], round: [-104, -338, 0], floppy: [-118, -318, 0], koala: [-128, -300, 0], none: [0, 0, 0] }[c.ears];
    // head
    const headPath = c.id === 'koala' ? 'M0 -366 C112 -366 156 -310 152 -242 C150 -172 92 -140 0 -140 C-92 -140 -150 -172 -152 -242 C-156 -310 -112 -366 0 -366 Z'
      : isChick ? 'M0 -380 C100 -380 142 -320 140 -250 C138 -190 90 -150 0 -150 C-90 -150 -138 -190 -140 -250 C-142 -320 -100 -380 0 -380 Z'
      : 'M0 -368 C100 -368 145 -310 142 -245 C140 -175 85 -142 0 -142 C-85 -142 -140 -175 -142 -245 C-145 -310 -100 -368 0 -368 Z';
    let marks = '';
    if (c.id === 'cat') marks = `<g fill="${c.stripe}"><path d="M-10 -364 q10 30 0 52 q-6 -26 0 -52z" transform="translate(10 0)"/><path d="M-32 -360 q4 24 -6 40 q-2 -22 6 -40z"/><path d="M32 -360 q-4 24 6 40 q2 -22 -6 -40z"/><path d="M-138 -260 q22 0 34 8 q-20 4 -34 -8z"/><path d="M-136 -236 q20 -2 30 6 q-18 4 -30 -6z"/><path d="M138 -260 q-22 0 -34 8 q20 4 34 -8z"/><path d="M136 -236 q-20 -2 -30 6 q18 4 30 -6z"/></g>`;
    if (c.id === 'panda') marks = `<g fill="${c.patch}"><ellipse cx="-58" cy="-250" rx="46" ry="56" transform="rotate(28 -58 -250)"/><ellipse cx="58" cy="-250" rx="46" ry="56" transform="rotate(-28 58 -250)"/></g>`;
    if (c.id === 'puppy') marks = `<path d="M22 -312 C70 -330 112 -300 104 -248 C98 -214 66 -206 40 -220 C18 -236 6 -290 22 -312 Z" fill="${c.earColor}" opacity=".9"/>`;
    if (c.id === 'fox') marks = `<path d="M-142 -236 C-112 -206 -60 -214 0 -184 C60 -214 112 -206 142 -236 C138 -172 84 -142 0 -142 C-84 -142 -138 -172 -142 -236 Z" fill="#fff"/><path d="M-6 -366 q6 40 0 66 q-4 -36 0 -66" fill="${dark(fur, 0.15)}" opacity=".5"/>`;
    if (c.id === 'bear') marks = `<ellipse cx="0" cy="-330" rx="26" ry="14" fill="${light(fur, 0.15)}" opacity=".5"/>`;
    const tuft = c.tuft ? `<g transform="translate(0 -376)"><path d="M0 0 C-14 -30 -4 -44 4 -38 C10 -32 6 -14 0 0Z M2 0 C12 -26 30 -30 30 -20 C28 -10 14 -4 2 0Z M-2 0 C-16 -18 -30 -16 -28 -8 C-24 0 -12 2 -2 0Z" fill="${F}" ${st}/></g>` : '';
    const cheeks = ['cat', 'fox', 'koala', 'bunny'].includes(c.id) ? `<path d="M-140 -228 l-18 8 l20 6 l-14 12 l22 0" fill="${c.id === 'fox' ? '#fff' : F}" ${st}/><path d="M140 -228 l18 8 l-20 6 l14 12 l-22 0" fill="${c.id === 'fox' ? '#fff' : F}" ${st}/>` : '';
    const muzzle = isChick || c.id === 'koala' ? (c.id === 'koala' ? `<ellipse cx="0" cy="-196" rx="44" ry="28" fill="${light(fur2, 0.2)}" opacity=".9"/>` : '')
      : `<ellipse cx="0" cy="-198" rx="${c.id === 'bear' || c.id === 'puppy' ? 66 : 60}" ry="${c.id === 'bear' ? 46 : 40}" fill="${CR}"/>`;
    const nose = isChick ? '' : c.bigNose ? `<path d="M-24 -236 C-24 -258 24 -258 24 -236 C24 -206 12 -194 0 -194 C-12 -194 -24 -206 -24 -236 Z" fill="${C.nose}"/><ellipse cx="-8" cy="-242" rx="7" ry="5" fill="#fff" opacity=".45"/>`
      : `<path d="M-14 -224 q14 -9 28 0 q-5 14 -14 16 q-9 -2 -14 -16z" fill="${C.nose}"/><ellipse cx="-4" cy="-222" rx="5" ry="3" fill="#fff" opacity=".5"/>`;
    const whiskers = c.whiskers ? `<g stroke="${c.id === 'bunny' ? '#d9cfd6' : '#fff'}" stroke-width="3" stroke-linecap="round" opacity=".95"><path d="M-62 -206 l-46 -8 M-62 -194 l-46 6 M62 -206 l46 -8 M62 -194 l46 6"/></g>` : '';
    const lash = c.lashes ? `<path d="M-36 -26 l-14 -10 M-30 -34 l-10 -14" stroke="#2a1a22" stroke-width="5" stroke-linecap="round"/>` : '';
    const eye = (side) => `<g class="eye" data-part="eye">
        <g class="eo">
          <ellipse rx="38" ry="43" fill="#1d1218"/>
          <ellipse cy="3" rx="32" ry="37" fill="url(#${u}i)"/>
          <g class="pu"><ellipse cy="6" rx="14" ry="17" fill="#120a10"/></g>
          <ellipse cx="12" cy="-16" rx="12" ry="11" fill="#fff"/><circle cx="-13" cy="20" r="5.5" fill="#fff"/>
          <path d="M-36 -14 Q0 -48 36 -14" fill="none" stroke="#1d1218" stroke-width="6" stroke-linecap="round"/>
          <g transform="scale(${side} 1)">${lash}</g>
        </g>
        <g class="ec"></g>
      </g>`;
    const neckY = isChick ? -170 : -158; this.wearY = isChick ? -150 : -136;
    this.anchors = { neck: [0, neckY], head: [0, -255], mouth: [0, isChick ? -200 : -206], top: [0, -372], eyes: [isChick ? 52 : 57, -258] };
    const html = `${defs}
      <ellipse class="shadow" cx="0" cy="0" rx="118" ry="18" fill="rgba(70,40,30,.22)"/>
      <g class="bodyG">
        <g class="tail" transform="translate(${c.tail === 'fox' ? -60 : -70} -46)">${tails[c.tail] || ''}</g>
        <g class="feet">${foot(-50)}${foot(50)}</g>
        <g data-part="belly">${body}</g>
        <g class="dirtB"></g>
        <g class="shirt"></g>
        <g class="armL" data-part="hand">${arm}</g>
        <g class="armR" data-part="hand"><g transform="scale(-1 1)">${arm}</g></g>
        <g class="neckwear"></g>
        <g class="foamB"></g>
        <g class="headG" data-part="head">
          <g class="earL" data-part="ear">${ears[c.ears]}</g>
          <g class="earR" data-part="ear"><g transform="scale(-1 1)">${ears[c.ears]}</g></g>
          <path d="${headPath}" fill="${F}" ${st} data-part="head"/>
          <g data-part="head">${marks}${cheeks}${tuft}</g>
          <path class="tint" d="${headPath}" fill="#ff3b30" opacity="0" pointer-events="none"/>
          <g data-part="muzzle">${muzzle}</g>
          <ellipse class="blushL" cx="-84" cy="-206" rx="30" ry="18" fill="url(#${u}b)"/><ellipse class="blushR" cx="84" cy="-206" rx="30" ry="18" fill="url(#${u}b)"/>
          <g class="eyeL">${eye(1)}</g><g class="eyeR">${eye(-1)}</g>
          <path class="browL" d="M-18 4 Q0 -6 18 4" stroke="${c.brow || dark(fur, 0.45)}" stroke-width="6" fill="none" stroke-linecap="round"/>
          <path class="browR" d="M-18 4 Q0 -6 18 4" stroke="${c.brow || dark(fur, 0.45)}" stroke-width="6" fill="none" stroke-linecap="round"/>
          <g data-part="nose">${nose}${whiskers}</g>
          <g class="mouth" transform="translate(${this.anchors.mouth[0]} ${this.anchors.mouth[1]})"></g>
          <g class="tears"></g>
          <g class="dirtH"></g>
          <g class="foamH"></g>
          <g class="glasses"></g>
          <g class="hat"></g>
          <g class="sweat" opacity="0"><path d="M118 -320 C110 -300 112 -286 122 -286 C132 -286 134 -300 118 -320 Z" fill="#9fdcff" stroke="#4aa8e8" stroke-width="2.5"/></g>
        </g>
        <g class="wet" opacity="0"></g>
      </g>`;
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'pet'); g.innerHTML = html; this.root = g; this.layer.appendChild(g);
    const q = s => g.querySelector(s);
    this.el = { shadow: q('.shadow'), body: q('.bodyG'), head: q('.headG'), tail: q('.tail'), armL: q('.armL'), armR: q('.armR'), earL: q('.earL'), earR: q('.earR'), feet: q('.feet'), footL: q('.feet').children[0], footR: q('.feet').children[1],
      eyeL: q('.eyeL'), eyeR: q('.eyeR'), browL: q('.browL'), browR: q('.browR'), mouth: q('.mouth'), tint: q('.tint'), blushL: q('.blushL'), blushR: q('.blushR'), tears: q('.tears'), sweat: q('.sweat'),
      shirt: q('.shirt'), neck: q('.neckwear'), glasses: q('.glasses'), hat: q('.hat'), foamB: q('.foamB'), foamH: q('.foamH'), dirtB: q('.dirtB'), dirtH: q('.dirtH'), wet: q('.wet') };
    for (const k of ['eyeL', 'eyeR']) { const e = this.el[k]; this.el[k + 'o'] = e.querySelector('.eo'); this.el[k + 'c'] = e.querySelector('.ec'); this.el[k + 'p'] = e.querySelector('.pu'); }
    this.earPos = earPos; this.isChick = isChick;
    this.el.footL.dataset.part = 'foot'; this.el.footR.dataset.part = 'foot'; this.el.tail.dataset.part = 'tail';
    // tears streams
    this.el.tears.innerHTML = [-1, 1].map(s => `<path d="M${s * 58 - 10} -222 C${s * 58 - 14} -180 ${s * 58 - 10} -150 ${s * 58} -140 C${s * 58 + 10} -150 ${s * 58 + 14} -180 ${s * 58 + 10} -222 Z" fill="#8fd4ff" stroke="#4aa8e8" stroke-width="2.5" opacity=".9"/>`).join('');
    this.el.wet.innerHTML = [[-60, -300], [70, -330], [-90, -200], [100, -220], [-40, -120], [60, -90], [0, -360]].map(([x, y]) => `<path d="M${x} ${y} C${x - 6} ${y + 12} ${x - 5} ${y + 20} ${x} ${y + 20} C${x + 5} ${y + 20} ${x + 6} ${y + 12} ${x} ${y} Z" fill="#9fdcff" stroke="#4aa8e8" stroke-width="2"/>`).join('');
    this.el.dirtB.innerHTML = `<g fill="#7a5a3a" opacity=".35"><ellipse cx="-40" cy="-80" rx="16" ry="10"/><ellipse cx="34" cy="-120" rx="12" ry="8"/><ellipse cx="50" cy="-50" rx="10" ry="7"/></g>`;
    this.el.dirtH.innerHTML = `<g fill="#7a5a3a" opacity=".35"><ellipse cx="96" cy="-300" rx="14" ry="9"/><ellipse cx="-100" cy="-180" rx="12" ry="8"/><ellipse cx="-30" cy="-340" rx="10" ry="6"/></g>`;
    this.update(0);
  }

  // ---- outfit ----
  setOutfit(o, shirts = []) {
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
    })[o.neck] || '';
    // shirt
    const sh = shirts.find(s => s.id === o.shirt);
    if (sh && sh.id !== 'none' && !isChick) {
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
    })[o.glasses] || '';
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
    })[o.hat] || '';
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
    const P = this.P = { x: 0, y: 0, sx: 1, sy: 1, rot: 0, headRot: 0, headX: 0, headY: 0, armL: -14, armR: 14, earL: 0, earR: 0, tail: Math.sin(t * 1.6) * 6, footL: 0, footR: 0,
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
    tr(E.tail, `translate(${this.cfg.tail === 'fox' ? -60 : -70} -46) rotate(${(P.tail || 0).toFixed(1)})`);
    const fy = this.isChick ? -16 : -28;
    tr(E.footL, `translate(-50 ${(fy - (P.footL || 0)).toFixed(1)})`);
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
      if (showOpen) { tr(E[k + 'o'], `scale(1 ${open.toFixed(3)})`); tr(E[k + 'p'], `translate(${(this.look.x * 9).toFixed(1)} ${(this.look.y * 7).toFixed(1)}) scale(${P.pupil.toFixed(2)})`); }
      const cm = showOpen ? '' : (mode === 'open' ? 'closed' : mode);
      if (E[k + 'c']._m !== cm) { E[k + 'c']._m = cm; E[k + 'c'].innerHTML = closedEye(cm, side, this.cfg.patch ? '#ffffff' : '#1d1218'); }
    }
    // brows
    const by = ey - 62 + (P.browY || 0);
    tr(E.browL, `translate(${-ex} ${by}) rotate(${(P.browL || 0).toFixed(1)})`);
    tr(E.browR, `translate(${ex} ${by}) rotate(${(-(P.browR || 0)).toFixed(1)})`);
    // mouth
    if (this._mouth !== P.mouth) { this._mouth = P.mouth; E.mouth.innerHTML = this.isChick ? beakSvg(P.mouth) : mouthSvg(P.mouth, this.col); }
    E.blushL.setAttribute('opacity', P.blush.toFixed(2)); E.blushR.setAttribute('opacity', P.blush.toFixed(2));
    E.tears.setAttribute('opacity', P.tears.toFixed(2)); E.tears.style.display = P.tears > 0.02 ? '' : 'none';
    E.sweat.setAttribute('opacity', P.sweat.toFixed(2));
    if (P.tint) { E.tint.setAttribute('fill', P.tint); E.tint.setAttribute('opacity', P.tintA.toFixed(2)); } else E.tint.setAttribute('opacity', 0);
    E.wet.setAttribute('opacity', (this.wet * 0.95).toFixed(2));
    E.dirtB.style.display = E.dirtH.style.display = this.dirty > 0.5 ? '' : 'none';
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
    case 'happy': return `<path d="M-30 8 Q0 -26 30 8" stroke="${L}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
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
  toilet: { dur: 2.4, f: (P, k) => { P.eyeMode = k < 0.6 ? 'squeeze' : 'happy'; P.mouth = k < 0.6 ? 'wavy' : 'smile'; P.sweat = k < 0.6 ? 1 : 0; } },
  rub: { dur: 0.8, loop: true, f: (P, k, t) => { P.eyeMode = 'happy'; P.mouth = 'smile'; P.blush = 1; P.headRot += Math.sin(t * 6) * 7; P.earL += 14; P.earR += 14; P.sy *= 1 - 0.02; } },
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
export const ACTION_NAMES = Object.keys(ACTIONS);
