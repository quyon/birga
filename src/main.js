// BIRGA — game logic, state, UI and interactions.
import * as THREE from 'three';
import { World, ROOMS, SPOTS, wallpaperTexture } from './world.js';
import { Pet } from './pet.js';
import { Sound } from './audio.js';
import { runGame } from './games.js';
import { FOODS, FOOD, FOOD_CATS, ANIMALS, MOODS, FURNITURE, DEFAULT_FURN, WALLPAPERS, WALL_COLORS, FLOORS, WARDROBE, PLANTS, GROW_MS, T, LINES } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const SAVE_KEY = 'birga.save.v1';
const store = { get() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { return null; } }, set(v) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(v)); } catch { /* storage unavailable */ } } };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const pick = a => a[Math.floor(Math.random() * a.length)];
const tg = window.Telegram?.WebApp;

// ---------- icons (custom line icons, no emoji) ----------
const I = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  kitchen: '<path d="M6 3v7a3 3 0 0 0 6 0V3M9 3v18M17 21V3c-3 2-3 7-3 9h3"/>',
  bath: '<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2"/>',
  bed: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  garden: '<path d="M12 21v-8M12 13c-4 0-6-3-6-6 4 0 6 2 6 6zM12 13c0-5 3-8 7-8 0 4-3 8-7 8z"/>',
  sofa: '<path d="M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2zM5 18v2M19 18v2"/>',
  shirt: '<path d="M8 3l4 3 4-3 5 4-3 4-2-1v11H8V10l-2 1-3-4z"/>',
  game: '<path d="M6 8h12a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.5L14 14h-4l-1 1.5A4 4 0 0 1 2 13v-1a4 4 0 0 1 4-4zM7 11v3M5.5 12.5h3M16 11.5h.01M18 13.5h.01"/>',
  gift: '<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14c2 3 6 3 8 0M9 9.5h.01M15 9.5h.01"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  camera: '<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  fridge: '<path d="M6 2h12a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM5 10h14M9 5v2M9 13v3"/>',
  cart: '<path d="M3 4h2l2.5 11h11L21 7H7M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"/>',
  soap: '<path d="M5 11h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zM8 8a2 2 0 1 0 0-.1M14 6a1.5 1.5 0 1 0 0-.1M17 9a1 1 0 1 0 0-.1"/>',
  shower: '<path d="M4 20V8a5 5 0 0 1 10 0M10 8h8l-1 3h-6zM12 14v1M15 14v1M18 14v1M13 17v1M16 17v1"/>',
  towel: '<path d="M6 3h12v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM6 7h12M9 11h6M9 15h6"/>',
  toilet: '<path d="M7 3h6v6H7zM4 10h14a4 4 0 0 1-4 5l1 6H8l1-6a5 5 0 0 1-5-5z"/>',
  lamp: '<path d="M8 3h8l3 8H5zM12 11v7M8 21h8M12 18v3"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M3.5 9c4 2 13 2 17 0M3.5 15c4-2 13-2 17 0M12 3c-3 4-3 14 0 18"/>',
  music: '<path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z"/>',
  tv: '<path d="M3 7h18v11H3zM8 3l4 4 4-4M7 21h10"/>',
  can: '<path d="M5 9h9v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zM14 11l5-4 1 2M7 9V6a2 2 0 0 1 4 0v3M19 8l1.5-1M20 9.5l1.6.5"/>',
  seed: '<path d="M12 21c-4 0-7-3-7-7 0-5 7-11 7-11s7 6 7 11c0 4-3 7-7 7zM12 10v8"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', l: '<path d="M15 5l-7 7 7 7"/>', r: '<path d="M9 5l7 7-7 7"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  sleep: '<path d="M4 18h16M4 18v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6M7 10V7M9 4h4l-4 4h4"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  drop: '<path d="M12 3s7 7 7 12a7 7 0 0 1-14 0c0-5 7-12 7-12z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', check: '<path d="M5 12l5 5 9-10"/>', dance: '<circle cx="12" cy="5" r="2"/><path d="M12 7v6l-4 7M12 13l4 7M6 10l6-2 6 2"/>',
  hand: '<path d="M8 13V6a1.5 1.5 0 0 1 3 0v5M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7c-3 0-4.5-1.5-6-4l-2-3.5a1.5 1.5 0 0 1 2.5-1.5L8 15"/>',
};
const icon = (k, extra = '') => `<svg viewBox="0 0 24 24" ${extra}>${I[k] || ''}</svg>`;

// ---------- state ----------
const fresh = () => ({
  v: 1, created: Date.now(), lang: 'uz', animal: null, petName: '', coins: 300, xp: 0, level: 1,
  needs: { hunger: 72, happy: 80, hygiene: 70, energy: 85 }, last: Date.now(), bladder: 0,
  fridge: { apple: 3, banana: 2, milk: 2, non: 2, osh: 1, carrot: 2, cookie: 2, water: 3, icecream: 1 },
  owned: { furn: [], wear: [] }, furn: structuredClone(DEFAULT_FURN), outfit: { hat: 'none', glasses: 'none', shirt: 'none', neck: 'none' },
  mood: 'happy', daily: { last: 0, streak: 0 }, sleeping: null, lampOn: true,
  plots: [{ kind: null, stage: -1 }, { kind: null, stage: -1 }, { kind: null, stage: -1 }],
  best: { catch: 0, bubble: 0, memory: 0 }, settings: { sound: true, music: true, quality: 'auto' }, plates: [], fed: 0,
});
let S = Object.assign(fresh(), store.get() || {});
S.needs = Object.assign(fresh().needs, S.needs); S.settings = Object.assign(fresh().settings, S.settings);
const CLOUD = tg?.CloudStorage && tg.isVersionAtLeast?.('6.9') ? tg.CloudStorage : null;
let cloudTimer;
const save = () => { S.last = Date.now(); store.set(S); if (CLOUD) { clearTimeout(cloudTimer); cloudTimer = setTimeout(cloudSave, 1500); } };
// Telegram CloudStorage: values max 4096 chars -> split into chunks
function cloudSave() {
  try { const str = JSON.stringify(S); const parts = str.match(/[\s\S]{1,4000}/g) || ['']; parts.forEach((p, i) => CLOUD.setItem('birga_' + i, p)); CLOUD.setItem('birga_n', String(parts.length)); } catch { /* cloud unavailable */ }
}
function cloudLoad() {
  return new Promise(res => {
    if (!CLOUD) return res(null);
    const to = setTimeout(() => res(null), 2500);
    CLOUD.getItem('birga_n', (e, n) => {
      if (e || !n) { clearTimeout(to); return res(null); }
      const keys = Array.from({ length: +n }, (_, i) => 'birga_' + i);
      CLOUD.getItems(keys, (e2, vals) => { clearTimeout(to); if (e2 || !vals) return res(null); try { res(JSON.parse(keys.map(k => vals[k] || '').join(''))); } catch { res(null); } });
    });
  });
}
const t = k => T[S.lang]?.[k] ?? T.uz[k] ?? k;
const nm = o => o?.[S.lang] || o?.uz || '';
const lvlXp = l => 60 * (l - 1) * l; // cumulative xp for level l
const levelOf = xp => { let l = 1; while (xp >= lvlXp(l + 1)) l++; return l; };

// apply time passed (decay + sleep recovery), no punishment below floors
function applyElapsed(now = Date.now()) {
  const h = clamp((now - (S.last || now)) / 3600000, 0, 72);
  if (h <= 0) return;
  const N = S.needs;
  N.hunger = Math.max(12, N.hunger - 6 * h);
  N.happy = Math.max(15, N.happy - 4 * h);
  N.hygiene = Math.max(12, N.hygiene - 3.5 * h);
  if (S.sleeping) N.energy = Math.min(100, N.energy + (S.lampOn ? 8 : 30) * h);
  else N.energy = Math.max(10, N.energy - 4 * h);
  S.last = now;
}

// ---------- globals ----------
const app = $('#app'), hud = $('#hud'), stage = $('#stage');
const sound = new Sound(); sound.sfx = S.settings.sound; sound.music = S.settings.music;
let quality = S.settings.quality === 'auto' ? autoQuality() : S.settings.quality;
let world, pet, room = 'home', foods = [], dragging = null, tool = null, foam = [], showerOn = false, hintTimer, bubbleTimer, idleT = 0, lastTap = [], musicOn = false, tvOn = false;
const ndc = new THREE.Vector2();
function autoQuality() { const lowEnd = (navigator.hardwareConcurrency || 4) <= 4 || /Android [4-8]/.test(navigator.userAgent); return lowEnd ? 'medium' : 'high'; }

// ---------- boot ----------
async function boot() {
  if (tg) {
    try {
      tg.ready(); tg.expand();
      if (/android|ios/.test(tg.platform) && tg.isVersionAtLeast?.('8.0')) tg.requestFullscreen();
      if (tg.isVersionAtLeast?.('7.7')) tg.disableVerticalSwipes();
      tg.setHeaderColor?.('#ffb347'); tg.setBackgroundColor?.('#f6e7d4');
      tg.BackButton.onClick(() => { const mg = document.querySelector('.mg-x'); if (mg) mg.click(); else if ($('#sheet')?.classList.contains('on')) closeSheet(); });
    } catch { /* older Telegram clients */ }
    const u = tg.initDataUnsafe?.user; if (u) { S.tgName = u.first_name; if (!store.get() && u.language_code) S.lang = /^ru/.test(u.language_code) ? 'ru' : /^uz/.test(u.language_code) ? 'uz' : S.lang; }
    const cloud = await cloudLoad();
    if (cloud && (cloud.last || 0) > (S.last || 0)) { S = Object.assign(fresh(), cloud); S.needs = Object.assign(fresh().needs, S.needs); S.settings = Object.assign(fresh().settings, S.settings); }
  }
  applyElapsed();
  if (!S.lang && /^ru/.test(navigator.language)) S.lang = 'ru';
  world = new World(stage, { quality });
  const bar = $('#lbar'); let prog = 0.1; const tick = setInterval(() => { prog = Math.min(0.9, prog + 0.07); bar.style.width = prog * 100 + '%'; }, 150);
  world.lampOn = S.lampOn;
  const qh = new URLSearchParams(location.search).get('hour'); if (qh !== null) world.forceHour = +qh;
  await world.build(S.furn);
  clearInterval(tick); bar.style.width = '100%';
  resize(); addEventListener('resize', resize);
  makePet(S.animal || 'cat');
  world.setRoom('home', true);
  for (let i = 0; i < 3; i++) await world.setPlot(i, S.plots[i].kind, S.plots[i].stage, PLANTS);
  buildHud();
  bindInput();
  setTimeout(() => { $('#loading').style.opacity = 0; setTimeout(() => $('#loading').remove(), 400); }, 200);
  if (!S.animal) onboarding(); else { greet(); if (S.sleeping) { goRoom('bed', true); layInBed(true); } }
  let last = performance.now();
  const loop = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; frame(dt); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  setInterval(() => { applyElapsed(); updateMeters(); updateNeeds(); growPlots(); save(); }, 10000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else { applyElapsed(); updateMeters(); } });
}
function resize() { const r = app.getBoundingClientRect(); world.resize(r.width, r.height); }

function makePet(animalId) {
  if (pet) world.scene.remove(pet.root);
  const cfg = { ...ANIMALS.find(a => a.id === animalId) };
  pet = new Pet(cfg, { quality });
  pet.lang = S.lang; pet.mood = S.mood;
  const def = { hat: 'none', glasses: 'none', shirt: 'none', neck: 'none' };
  pet.setOutfit({ ...def, ...S.outfit }, WARDROBE.find(w => w.slot === 'shirt').items);
  world.scene.add(pet.root);
  placePet(room);
  pet.on('sound', n => soundFor(n));
  pet.on('fx', k => petFx(k));
  pet.on('say', k => say(k));
}
function soundFor(n) { if (['happy', 'meow', 'love', 'laugh', 'annoyed', 'sad', 'yum', 'yay', 'cry', 'yawn', 'sour', 'spicy', 'ahh'].includes(n)) { sound.voice = pet.cfg.voice; } sound.play(n); }
function placePet(r) {
  const o = world.roomOrigin(r), sp = SPOTS[r];
  pet.walk = null; pet.root.position.set(o.x + sp.x, 0, sp.z); pet.root.rotation.set(0, 0, 0); pet.facingTarget = 0;
  pet.posture = r === 'bath' ? 'stand' : 'sit';
  setBlanket(false);
}
function petHeadWorld(y = 0.45, z = 0) { const v = new THREE.Vector3(0, y, z); pet.neck.localToWorld(v); return v; }
function mouthWorld() { return petHeadWorld(0.24, 0.5); }

// ---------- HUD ----------
function buildHud() {
  hud.innerHTML = `
  <div class="top">
    <div class="lvl" id="lvl"><svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="24" stroke="rgba(255,255,255,.35)" stroke-width="5"/><circle id="xpring" cx="27" cy="27" r="24" stroke="#fff" stroke-width="5" stroke-dasharray="151" stroke-dashoffset="151"/></svg><span id="lvln">1</span><small>${t('level')}</small></div>
    <div class="namebox" id="namebox"><span id="petname"></span><small id="moodlbl"></small></div>
    <div class="spacer"></div>
    <button class="coins" id="coinbtn" aria-label="${t('coins')}"><span class="coin"></span><span id="coinn">0</span><span class="plus">${icon('plus')}</span></button>
  </div>
  <div class="side l">
    <button class="round" data-a="mood" aria-label="${t('mood')}">${icon('smile')}<span class="lab">${t('mood')}</span></button>
    <button class="round" data-a="hug" aria-label="hug">${icon('heart')}<span class="lab">${S.lang === 'ru' ? 'Обнять' : S.lang === 'en' ? 'Hug' : 'Quchoq'}</span></button>
    <button class="round" data-a="photo" aria-label="${t('photo')}">${icon('camera')}<span class="lab">${t('photo')}</span></button>
  </div>
  <div class="side r">
    <button class="round" data-a="furn" aria-label="${t('furniture')}">${icon('sofa')}<span class="lab">${t('furniture')}</span></button>
    <button class="round" data-a="wear" aria-label="${t('wardrobe')}">${icon('shirt')}<span class="lab">${t('wardrobe')}</span></button>
    <button class="round" data-a="games" aria-label="${t('games')}">${icon('game')}<span class="lab">${t('games')}</span></button>
    <button class="round" data-a="gift" aria-label="${t('gift')}" id="giftbtn">${icon('gift')}<span class="lab">${t('gift')}</span></button>
    <button class="round small" data-a="settings" aria-label="${t('settings')}">${icon('gear')}</button>
  </div>
  <div class="hint" id="hint" style="opacity:0"></div>
  <div class="tools" id="tools"></div>
  <div class="nav" id="nav"></div>
  <div class="bubble" id="bubble"></div>
  <div id="marks"></div>
  <div class="sheet" id="sheet"><div class="card" id="card"></div></div>`;
  app.addEventListener('pointerdown', () => sound.unlock(), { once: false });
  hud.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { sound.play('click'); haptic('light'); sideAction(b.dataset.a); }));
  $('#coinbtn').onclick = () => { sound.play('click'); openGames(); };
  $('#namebox').onclick = () => openMood();
  const navColors = { home: '#ff9f2e', kitchen: '#5ccf6b', bath: '#4aa8ff', bed: '#9b7be6', garden: '#3fb951' };
  $('#nav').innerHTML = ROOMS.map(r => `<button class="navb" data-r="${r}" aria-label="${t(r)}"><span class="fill"><i></i></span>${icon(r)}<b>${t(r)}</b><span class="pct"></span></button>`).join('');
  $('#nav').querySelectorAll('.navb').forEach(b => {
    b.style.setProperty('--c', navColors[b.dataset.r]);
    b.addEventListener('click', () => { goRoom(b.dataset.r); });
    let pt; b.addEventListener('pointerdown', () => { pt = setTimeout(() => b.classList.add('show'), 350); });
    ['pointerup', 'pointerleave'].forEach(e => b.addEventListener(e, () => { clearTimeout(pt); setTimeout(() => b.classList.remove('show'), 1200); }));
  });
  refreshHud(); updateMeters(); renderTools();
}
function refreshHud() {
  $('#coinn').textContent = S.coins;
  const L = levelOf(S.xp); $('#lvln').textContent = L;
  const a = lvlXp(L), b = lvlXp(L + 1); $('#xpring').setAttribute('stroke-dashoffset', 151 * (1 - (S.xp - a) / (b - a)));
  $('#petname').textContent = S.petName || ANIMALS.find(x => x.id === (S.animal || 'cat')).name;
  const m = MOODS.find(m => m.id === S.mood); $('#moodlbl').textContent = nm(m);
  const gb = $('#giftbtn'); gb.querySelector('.badge')?.remove(); if (dailyReady()) gb.insertAdjacentHTML('beforeend', '<span class="badge">1</span>');
}
function meterVal(r) { const N = S.needs; return r === 'home' ? N.happy : r === 'kitchen' ? N.hunger : r === 'bath' ? N.hygiene : r === 'bed' ? N.energy : gardenMeter(); }
function gardenMeter() { const p = S.plots.filter(p => p.kind); if (!p.length) return 100; return 100 * p.filter(x => !x.needsWater).length / p.length; }
function meterColor(v) { return v >= 60 ? '#4cc764' : v >= 40 ? '#f5c542' : v >= 20 ? '#ff9a2e' : '#ff4a4a'; }
function updateMeters() {
  if (!$('#nav')) return;
  $('#nav').querySelectorAll('.navb').forEach(b => { const v = meterVal(b.dataset.r); const i = b.querySelector('.fill i'); i.style.height = clamp(v, 4, 100) + '%'; b.querySelector('.fill').style.setProperty('--c', meterColor(v)); i.style.background = meterColor(v); b.querySelector('.pct').textContent = Math.round(v) + '%'; b.classList.toggle('on', b.dataset.r === room); });
}
function hint(text, ms = 3500) { const h = $('#hint'); if (!h) return; h.textContent = text; h.style.opacity = 1; clearTimeout(hintTimer); hintTimer = setTimeout(() => h.style.opacity = 0, ms); }
function toast(html, ms = 2200) { const el = $('#toast'); el.innerHTML = html; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), ms); }
function haptic(k = 'light') { try { if (tg?.HapticFeedback) k === 'success' ? tg.HapticFeedback.notificationOccurred('success') : tg.HapticFeedback.impactOccurred(k); else navigator.vibrate?.(k === 'heavy' ? 30 : 10); } catch { /* no haptics */ } }

function say(key, ms = 2600) {
  const lines = LINES[key]; const text = lines ? pick(lines[S.lang] || lines.uz) : key;
  const b = $('#bubble'); if (!b) return; b.textContent = text; b.classList.add('on'); b._until = performance.now() + ms;
  clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => b.classList.remove('on'), ms);
}
function positionOverlays() {
  const b = $('#bubble'); if (!b || !pet) return;
  const p = petHeadWorld(1.05, 0).project(world.camera);
  b.style.left = clamp((p.x * 0.5 + 0.5) * world.w, 120, world.w - 120) + 'px'; b.style.top = clamp((-p.y * 0.5 + 0.5) * world.h, 140, world.h) + 'px';
  const marks = $('#marks'); if (room !== 'garden') { marks.innerHTML = ''; return; }
  const now = Date.now();
  marks.innerHTML = S.plots.map((pl, i) => {
    if (!pl.kind) return '';
    const v = new THREE.Vector3(); world.rooms.garden.plots[i].g.getWorldPosition(v); v.y += 1.0; v.project(world.camera);
    const x = (v.x * 0.5 + 0.5) * world.w, y = (-v.y * 0.5 + 0.5) * world.h;
    let ic = 'drop', cls = '', sub = '';
    if (pl.stage >= 6) { ic = 'check'; cls = 'ready'; sub = t('ready'); }
    else if (!pl.needsWater) { ic = 'clock'; sub = Math.max(0, Math.ceil((pl.wateredAt + GROW_MS - now) / 1000)) + 's'; }
    return `<div class="plotmark ${cls}" style="left:${x}px;top:${y}px">${icon(ic)}<small>${sub}</small></div>`;
  }).join('');
}

// ---------- rewards ----------
function addCoins(n, from) {
  if (!n) return;
  S.coins += n; save();
  const target = $('#coinbtn').getBoundingClientRect(), ar = app.getBoundingClientRect();
  const sx = from?.x ?? ar.width / 2, sy = from?.y ?? ar.height / 2;
  for (let i = 0; i < Math.min(8, Math.ceil(n / 5)); i++) {
    const c = document.createElement('span'); c.className = 'coin fly'; c.style.left = sx + (Math.random() - 0.5) * 60 + 'px'; c.style.top = sy + (Math.random() - 0.5) * 60 + 'px'; app.appendChild(c);
    setTimeout(() => { c.style.left = target.left - ar.left + 8 + 'px'; c.style.top = target.top - ar.top + 6 + 'px'; c.style.transform = 'scale(.6)'; }, 30 + i * 60);
    setTimeout(() => { c.remove(); sound.play('coin'); }, 900 + i * 60);
  }
  setTimeout(refreshHud, 900);
}
function addXp(n) {
  const before = levelOf(S.xp); S.xp += n; const after = levelOf(S.xp); save(); refreshHud();
  if (after > before) { sound.play('levelup'); haptic('success'); pet.play('celebrate'); world.emit('star', petHeadWorld(1.1), 16, { spread: 1.2, size: 0.25 }); toast(`<div style="font-size:22px">${t('levelUp')} ${after}</div><div class="price" style="justify-content:center"><span class="coin"></span>+100</div>`, 3000); addCoins(100); }
}
function need(k, d) { S.needs[k] = clamp(S.needs[k] + d, 0, 100); updateMeters(); save(); }

// ---------- rooms ----------
function goRoom(r, instant) {
  if (r === room && !instant) return;
  sound.play('tab'); haptic('light');
  stopMusic(); tvOn = false; if (world.rooms.home.tvScreen) world.rooms.home.tvScreen.visible = false;
  tool = null; showerOn = false; clearFoods(); clearFoam(false);
  const f = $('#fade'); f.classList.add('on');
  setTimeout(() => {
    room = r; world.setRoom(r, instant);
    if (S.sleeping && r === 'bed') layInBed(true); else { if (S.sleeping && r !== 'bed') { /* pet stays asleep in bed */ } placePet(r); }
    pet.root.visible = !(S.sleeping && r !== 'bed');
    if (r === 'kitchen') setupPlates();
    renderTools(); updateMeters();
    f.classList.remove('on');
    if (!S.sleeping) { pet.play(pick(['wave', 'happyTap'])); }
    roomHint();
  }, instant ? 0 : 180);
}
function roomHint() {
  const h = { kitchen: t('tapFood'), bath: t('dragSponge'), bed: S.sleeping ? (S.lampOn ? t('lightsOff') : t('sleeping')) : '', garden: S.plots.some(p => p.kind) ? t('dragCan') : t('plantHere') }[room];
  if (h) hint(h);
}
function renderTools() {
  const el = $('#tools'); if (!el) return;
  const b = (id, ic, label, on, badge) => `<button class="tool ${on ? 'on' : ''}" data-t="${id}">${icon(ic)}<b>${label}</b>${badge ? `<span class="badge">${badge}</span>` : ''}</button>`;
  let h = '';
  if (room === 'home') h = b('ball', 'ball', t('ball')) + b('music', 'music', t('music'), musicOn) + b('tv', 'tv', t('tv'), tvOn);
  if (room === 'kitchen') { const n = Object.values(S.fridge).reduce((a, x) => a + x, 0); h = b('fridge', 'fridge', t('fridge'), false, n || '') + b('shop', 'cart', t('shop')); }
  if (room === 'bath') h = b('sponge', 'soap', t('soap'), tool === 'sponge') + b('shower', 'shower', t('shower'), tool === 'shower') + b('towel', 'towel', t('towel'), tool === 'towel') + b('toilet', 'toilet', t('toilet'), false, S.bladder > 60 ? '!' : '');
  if (room === 'bed') h = S.sleeping ? b('wake', 'sun', t('wake')) + b('lamp', 'lamp', t('lamp'), S.lampOn) : b('sleep', 'sleep', t('sleep')) + b('lamp', 'lamp', t('lamp'), S.lampOn);
  if (room === 'garden') h = b('seeds', 'seed', t('seeds')) + b('can', 'can', t('water'), tool === 'can');
  el.innerHTML = h;
  el.querySelectorAll('.tool').forEach(x => x.addEventListener('click', () => { sound.play('click'); haptic('light'); toolAction(x.dataset.t); }));
}
function toolAction(id) {
  switch (id) {
    case 'ball': kickBall(); break;
    case 'music': musicOn = !musicOn; if (musicOn) { sound.startMusic('dance'); pet.play('dance'); } else stopMusic(); renderTools(); break;
    case 'tv': tvOn = !tvOn; world.rooms.home.tvScreen.visible = tvOn; if (tvOn) { pet.facingTarget = 0.35; pet.play('watchTv'); } else { pet.stop('watchTv'); pet.facingTarget = 0; } renderTools(); break;
    case 'fridge': openFridge(); break;
    case 'shop': openFoodShop(); break;
    case 'sponge': case 'shower': case 'towel': case 'can': tool = tool === id ? null : id; renderTools(); hint({ sponge: t('dragSponge'), shower: t('dragShower'), towel: t('dragTowel'), can: t('dragCan') }[id]); break;
    case 'toilet': goToilet(); break;
    case 'sleep': startSleep(); break;
    case 'wake': wakeUp(); break;
    case 'lamp': toggleLamp(); break;
    case 'seeds': openSeeds(); break;
  }
}
function sideAction(a) {
  if (a === 'mood') openMood();
  if (a === 'hug') { if (S.sleeping) return; pet.play('hug'); say('hug'); world.emit('heart', petHeadWorld(0.9), 8, { spread: 0.8 }); need('happy', 6); addXp(2); haptic('medium'); }
  if (a === 'photo') takePhoto();
  if (a === 'furn') openFurniture();
  if (a === 'wear') openWardrobe();
  if (a === 'games') openGames();
  if (a === 'gift') openDaily();
  if (a === 'settings') openSettings();
}
function stopMusic() { if (musicOn) { musicOn = false; sound.stopMusic(); pet?.stop('dance'); renderTools(); } }

// ---------- greetings & needs ----------
function greet() { setTimeout(() => { if (S.sleeping) return; pet.play('wave'); if (S.tgName) say((S.lang === 'ru' ? 'Привет, ' : S.lang === 'en' ? 'Hi, ' : 'Salom, ') + S.tgName + '!'); else say('hello'); }, 900); }
function updateNeeds() {
  if (!pet || S.sleeping) return;
  const N = S.needs;
  pet.need = N.hunger < 35 ? 'hungry' : N.hygiene < 35 ? 'dirty' : null;
  if (N.energy < 25 && pet.mood !== 'sleepy' && Math.random() < 0.3) { pet.play('yawn'); say('sleepy'); }
  else if (N.hunger < 30 && Math.random() < 0.3) say('hungry');
  else if (N.hygiene < 30 && Math.random() < 0.3) say('dirty');
  else if (N.happy < 30 && Math.random() < 0.3) say('bored');
}

// ---------- input ----------
let down = null;
function setNdc(e) { const r = world.canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function bindInput() {
  const c = world.canvas;
  c.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
}
function hitPet() { const h = world.pick(ndc, pet.parts); return h[0]; }
function hitHot() { const r = world.rooms[room]; return world.pick(ndc, r.hot)[0]; }
function onDown(e) {
  sound.unlock();
  const p = setNdc(e);
  down = { x: p.x, y: p.y, t: performance.now(), moved: 0, hold: null };
  // tools first
  if (room === 'bath' && tool) { dragging = { kind: tool }; toolDrag(); return; }
  if (room === 'garden' && tool === 'can') { dragging = { kind: 'can' }; toolDrag(); return; }
  // foods
  if (room === 'kitchen' && foods.length) { const h = world.pick(ndc, foods.map(f => f.obj))[0]; if (h) { let o = h.object; while (o && !o.userData.foodId) o = o.parent; const f = foods.find(f => f.obj === o); if (f && !f.eating) { dragging = { kind: 'food', f }; pet.lookAt(f.obj.getWorldPosition(new THREE.Vector3())); return; } } }
  const hot = hitHot(); const hp = hitPet();
  if (hot && (!hp || hot.distance < hp.distance)) {
    const k = hot.object.userData.hot;
    if (k === 'showerHead') { dragging = { kind: 'shower' }; tool = 'shower'; renderTools(); return; }
    if (k === 'can') { dragging = { kind: 'can' }; tool = 'can'; renderTools(); return; }
    if (k === 'ball') { dragging = { kind: 'ball', start: p }; return; }
    down.hot = k; return;
  }
  if (hp) { down.part = hp.object.userData.part; down.hold = setTimeout(() => { if (down && down.moved < 12 && !S.sleeping) { pet.play('hug'); say('hug'); world.emit('heart', petHeadWorld(0.9), 10, { spread: 0.9 }); need('happy', 5); haptic('medium'); down.held = true; } }, 650); }
}
function onMove(e) {
  if (!world) return;
  const p = setNdc(e);
  if (pet && !S.sleeping) { const v = new THREE.Vector3(ndc.x, ndc.y, 0.5).unproject(world.camera); const dir = v.sub(world.camera.position).normalize(); const look = world.camera.position.clone().add(dir.multiplyScalar(world.camera.position.distanceTo(pet.root.position))); if (down || dragging) pet.lookAt(look); }
  if (!down) return;
  down.moved = Math.max(down.moved, Math.hypot(p.x - down.x, p.y - down.y));
  if (dragging) {
    if (dragging.kind === 'food') moveFood(dragging.f);
    else if (dragging.kind === 'ball') { /* flick on release */ }
    else toolDrag();
    return;
  }
  if (down.part === 'head' && down.moved > 25 && !S.sleeping) { if (!pet.has('rub')) { pet.play('rub'); need('happy', 2); } clearTimeout(down.hold); world.emit('heart', petHeadWorld(1), 1, { spread: 0.5, size: 0.12 }); }
}
function onUp(e) {
  if (!down) return;
  const p = setNdc(e); const dt = performance.now() - down.t;
  clearTimeout(down.hold);
  pet?.stop('rub');
  if (dragging) {
    if (dragging.kind === 'food') releaseFood(dragging.f);
    if (dragging.kind === 'ball') { const dx = p.x - dragging.start.x, dy = p.y - dragging.start.y; if (Math.hypot(dx, dy) > 20) kickBall(dx / 60, -dy / 40); else kickBall(); }
    if (dragging.kind === 'shower') { showerOn = false; }
    dragging = null; down = null; return;
  }
  const tap = dt < 350 && down.moved < 14;
  if (tap && down.hot) hotTap(down.hot);
  else if (tap && down.part && !down.held) petTap(down.part);
  else if (tap && room === 'kitchen') { /* empty tap */ }
  down = null;
}
function petTap(part) {
  if (S.sleeping) { pet.play('peek'); say('light'); sound.play('annoyed'); return; }
  const now = performance.now(); lastTap = lastTap.filter(x => now - x < 3000); lastTap.push(now);
  if (lastTap.length >= 6) { lastTap = []; pet.play('annoyed'); say('annoyed'); return; }
  haptic('light');
  switch (part) {
    case 'head': pet.play(pick(['happyTap', 'happyTap', 'jump'])); world.emit('star', petHeadWorld(1.1), 4, { spread: 0.5, size: 0.14 }); need('happy', 2); break;
    case 'ear': pet.play('earTwitch'); sound.play('meow'); break;
    case 'nose': case 'muzzle': pet.play('sneeze'); break;
    case 'belly': case 'body': pet.play('laugh'); say('tickle'); need('happy', 3); break;
    case 'foot': pet.play('jump'); break;
    case 'tail': pet.play('annoyed'); say('annoyed'); break;
    case 'hand': pet.play('wave'); break;
    default: pet.play('happyTap');
  }
  addXp(1);
}
function hotTap(k) {
  if (k === 'fridge') openFridge();
  else if (k === 'toilet') goToilet();
  else if (k === 'lamp') toggleLamp();
  else if (k === 'bed') { if (!S.sleeping) startSleep(); }
  else if (k === 'duck') { sound.play('pop'); world.rooms.bath.duck.rotation.z = 0.4; setTimeout(() => world.rooms.bath.duck.rotation.z = 0, 200); pet.play('laugh'); }
  else if (k?.startsWith('plot')) plotTap(+k.slice(4));
}
function petFx(k) {
  if (k === 'sneeze') { world.emit('puff', mouthWorld(), 8, { spread: 0.2, vel: new THREE.Vector3(0, 0.3, 1.5), size: 0.2, life: 0.6 }); }
  if (k === 'fire') { world.emit('fire', mouthWorld(), 12, { spread: 0.1, vel: new THREE.Vector3(0, 0.6, 1.2), size: 0.22, life: 0.7 }); }
  if (k === 'hearts') world.emit('heart', petHeadWorld(1), 8, { spread: 0.8 });
}

// ---------- living room ----------
function kickBall(vx, vy) {
  const r = world.rooms.home, b = r.ball;
  const o = world.roomOrigin('home');
  pet.walkTo(b.position.x + o.x - 0.5, b.position.z + 0.2, () => { pet.facingTarget = 0.9; pet.play('kick'); setTimeout(() => { r.ballVel.set(vx ?? (Math.random() - 0.5) * 3, 4 + Math.random() * 2, vy !== undefined ? -Math.abs(vy) : -2); sound.play('kick'); need('happy', 4); addXp(2); setTimeout(() => { pet.posture = 'sit'; pet.walkTo(o.x + SPOTS.home.x, SPOTS.home.z, () => { pet.facingTarget = 0; pet.play('happyTap'); }); }, 1200); }, 250); }, 2.2);
  pet.posture = 'stand';
}

// ---------- kitchen & food ----------
function fridgeList() { return Object.entries(S.fridge).filter(([, n]) => n > 0).map(([id]) => id).filter(id => FOOD[id]); }
function setupPlates() {
  const list = fridgeList();
  S.plates = (S.plates || []).filter(id => S.fridge[id] > 0);
  for (const id of list) { if (S.plates.length >= 3) break; if (!S.plates.includes(id)) S.plates.push(id); }
  clearFoods();
  const r = world.rooms.kitchen;
  S.plates.forEach(async (id, i) => {
    const obj = await world.food(id, 0.42);
    const p = r.plates[i]; const pos = p.position.clone(); pos.y += 0.04;
    obj.position.copy(pos); obj.userData.home = pos.clone(); r.group.add(obj);
    foods.push({ id, obj, slot: i });
  });
  if (!list.length) { hint(t('fridgeEmpty'), 4000); }
}
function clearFoods() { const r = world?.rooms.kitchen; foods.forEach(f => r.group.remove(f.obj)); foods = []; }
function moveFood(f) {
  const r = world.rooms.kitchen; const cam = world.camera;
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -(r.group.position.z + 0.75));
  const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, cam);
  const hit = new THREE.Vector3(); if (!rc.ray.intersectPlane(plane, hit)) return;
  hit.y = Math.max(hit.y, 1.0); const local = r.group.worldToLocal(hit.clone());
  f.obj.position.lerp(local, 0.6);
  const wp = f.obj.getWorldPosition(new THREE.Vector3());
  pet.lookAt(wp);
  const near = wp.distanceTo(mouthWorld()) < 0.75;
  if (near && !pet.has('eatOpen')) pet.play('eatOpen'); else if (!near) pet.stop('eatOpen');
}
function releaseFood(f) {
  const wp = f.obj.getWorldPosition(new THREE.Vector3());
  pet.stop('eatOpen');
  if (wp.distanceTo(mouthWorld()) < 0.75 || down.moved < 14) eat(f);
  else { const h = f.obj.userData.home; animateTo(f.obj, h, 0.25); }
}
function animateTo(obj, target, dur, onDone) { const from = obj.position.clone(); let tt = 0; const step = () => { tt += 1 / 60; const k = Math.min(1, tt / dur), e = 1 - Math.pow(1 - k, 3); obj.position.lerpVectors(from, target, e); if (k < 1) requestAnimationFrame(step); else onDone && onDone(); }; step(); }
function eat(f) {
  if (S.needs.hunger >= 98) { pet.play('annoyed'); say('full'); animateTo(f.obj, f.obj.userData.home, 0.25); return; }
  f.eating = true; const def = FOOD[f.id]; const r = world.rooms.kitchen;
  const m = r.group.worldToLocal(mouthWorld()); m.z += 0.12; m.y -= 0.05;
  pet.play('eatOpen');
  animateTo(f.obj, m, 0.22, () => {
    pet.stop('eatOpen');
    const isDrink = def.cat === 'drink';
    pet.play(isDrink ? 'drink' : 'chew');
    let bites = 0; const bite = () => { bites++; f.obj.scale.multiplyScalar(0.62); if (!isDrink) world.emit('crumb', mouthWorld(), 4, { spread: 0.15, gravity: 6, size: 0.05, life: 0.8, color: '#e8b06a' }); if (bites < 3) setTimeout(bite, 420); else done(); };
    setTimeout(bite, 300);
    const done = () => {
      r.group.remove(f.obj); foods = foods.filter(x => x !== f);
      pet.play('swallow');
      S.fridge[f.id] = Math.max(0, (S.fridge[f.id] || 0) - 1);
      need('hunger', def.food); S.bladder = clamp(S.bladder + (isDrink ? 18 : 10), 0, 100); S.fed++;
      const react = { sour: 'reactSour', spicy: 'reactSpicy', cold: 'reactCold', drink: 'reactDrink', big: 'reactBig', veg: 'reactVeg', sweet: 'reactLove', yum: 'reactYum' }[def.react] || 'reactYum';
      setTimeout(() => { pet.play(react); say({ sour: 'sour', spicy: 'spicy', cold: 'cold', big: S.needs.hunger > 90 ? 'full' : 'yum' }[def.react] || 'yum'); }, 450);
      if (S.needs.hunger > 95) setTimeout(() => say('full'), 2400);
      addXp(4); if (pet.need === 'hungry') { addCoins(8); pet.need = null; }
      if (S.bladder > 60) setTimeout(() => say('wantsToilet'.length ? t('wantsToilet') : ''), 3500);
      save(); renderTools();
      setTimeout(() => { if (room === 'kitchen') { S.plates = S.plates.filter(id => S.fridge[id] > 0); setupPlates(); } }, 1400);
    };
  });
}

// ---------- bath ----------
function toolDrag() {
  const r = world.rooms.bath;
  if (dragging.kind === 'sponge' || dragging.kind === 'towel') {
    const h = hitPet(); if (!h) return;
    if (dragging.kind === 'sponge') {
      if (foam.length < 150 && Math.random() < 0.85) {
        const part = h.object.userData.part; const parent = part === 'head' || part === 'ear' || part === 'muzzle' || part === 'nose' ? pet.neck : pet.torso;
        const m = new THREE.Mesh(foamGeo, foamMat); const lp = parent.worldToLocal(h.point.clone()); m.position.copy(lp); m.scale.setScalar(0.5 + Math.random() * 0.9); parent.add(m); foam.push({ m, part, parent });
        if (Math.random() < 0.15) { sound.play('scrub'); if (!pet.busy()) pet.play('washGiggle'); }
        if (Math.random() < 0.05) world.emit('bubble', h.point, 1, { size: 0.15, vel: new THREE.Vector3(0, 0.5, 0.2), life: 2 });
      }
    } else {
      if (pet.wet > 0) { pet.setWet(Math.max(0, pet.wet - 0.02)); if (Math.random() < 0.1) sound.play('scrub'); if (pet.wet <= 0) { pet.play('shake'); world.emit('sparkle', petHeadWorld(0.6), 12, { spread: 1.2, size: 0.2 }); setTimeout(() => { pet.play('celebrate'); say(t('clean')); addCoins(10); addXp(8); }, 1200); tool = null; renderTools(); } }
    }
  }
  if (dragging.kind === 'shower') {
    showerOn = true;
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.2);
    const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, world.camera); const hp = new THREE.Vector3(); if (!rc.ray.intersectPlane(plane, hp)) return;
    const lx = clamp(hp.x - r.group.position.x, -1.6, 1.6); r.showerHead.position.x += (lx - r.showerHead.position.x) * 0.5;
    r.showerHead.position.y = clamp(hp.y + 0.6, 2.4, 3.1);
  }
  if (dragging.kind === 'can') {
    const g = world.rooms.garden; const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.6);
    const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, world.camera); const hp = new THREE.Vector3(); if (!rc.ray.intersectPlane(plane, hp)) return;
    g.can.position.set(clamp(hp.x - g.group.position.x, -2.2, 2.4), clamp(hp.y, 0.6, 2.2), 1.6);
  }
}
const foamGeo = new THREE.SphereGeometry(0.06, 10, 8), foamMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.3, transmission: 0.2, clearcoat: 1, transparent: true, opacity: 0.95 });
function clearFoam(reward) { foam.forEach(f => f.parent.remove(f.m)); foam = []; void reward; }
function showerTick(dt) {
  const r = world.rooms.bath; if (!showerOn || room !== 'bath') return;
  const head = r.showerHead.getWorldPosition(new THREE.Vector3()); head.y -= 0.1;
  if (Math.random() < 0.9) world.emit('drop', head, 3, { spread: 0.3, vel: new THREE.Vector3(0, -3.5, 0), jitter: 0.4, gravity: 6, size: 0.07, life: 0.9, floor: 0.05, grow: 0 });
  if (Math.random() < 0.08) sound.play('water');
  const hx = head.x; let rinsed = 0;
  foam = foam.filter(f => { const p = f.m.getWorldPosition(new THREE.Vector3()); if (Math.abs(p.x - hx) < 0.45) { f.m.scale.multiplyScalar(0.9); if (f.m.scale.x < 0.12) { f.parent.remove(f.m); rinsed++; return false; } } return true; });
  const petX = pet.root.position.x; if (Math.abs(petX - hx) < 0.6) { pet.setWet(Math.min(1, pet.wet + dt * 0.8)); if (!pet.has('showerFace')) { pet.play('showerFace'); if (Math.random() < 0.3) say('water'); } }
  if (rinsed && !foam.length && dragging?.zones !== 'done') finishWash();
}
let soaped = new Set();
function finishWash() {
  const zones = new Set(); soaped.forEach(z => zones.add(z));
  need('hygiene', 25 + zones.size * 8); addXp(10); addCoins(10 + zones.size * 2);
  pet.play('celebrate'); world.emit('sparkle', petHeadWorld(0.6), 10, { spread: 1, size: 0.2 }); hint(t('dragTowel')); tool = 'towel'; renderTools(); soaped.clear();
}
function goToilet() {
  if (S.sleeping || pet.walk) return;
  const o = world.roomOrigin('bath'); pet.posture = 'stand';
  pet.walkTo(o.x - 1.35, -0.75, () => {
    pet.facingTarget = 0; pet.posture = 'sit';
    const scr = privacyScreen(); world.rooms.bath.group.add(scr);
    pet.play('toilet');
    setTimeout(() => { sound.play('flush'); world.emit('bubble', new THREE.Vector3(o.x - 1.8, 1.0, -1.4), 8, { spread: 0.4, size: 0.14 }); }, 2000);
    setTimeout(() => { world.rooms.bath.group.remove(scr); S.bladder = 0; need('hygiene', 5); addXp(4); addCoins(5); pet.posture = 'stand'; pet.walkTo(o.x + SPOTS.bath.x, SPOTS.bath.z, () => { pet.facingTarget = 0; pet.play('happyTap'); }); renderTools(); }, 2800);
  }, 1.4);
}
function privacyScreen() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#ffb3c9'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ff8fb0'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 14, 256);
  g.fillStyle = '#fff'; g.font = '900 64px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('...', 128, 140);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.5), new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: 0.9 })); m.position.set(-1.35, 0.75, -0.2); return m;
}

// ---------- bedroom ----------
function setBlanket(on) {
  const r = world.rooms.bed; if (!r?.blanket) return; r.blanket.visible = on;
  pet.legs.forEach(l => l.visible = !on); pet.body.visible = !on; if (pet.tailRoot) pet.tailRoot.visible = !on; pet.shirtG.visible = !on;
}
function startSleep() {
  if (S.sleeping) return;
  if (room !== 'bed') goRoom('bed');
  const o = world.roomOrigin('bed'); pet.posture = 'stand';
  pet.play('yawn'); sound.play('yawn');
  setTimeout(() => pet.walkTo(o.x - 1.15, 0.2, () => {
    pet.play('jump');
    const from = pet.root.position.clone(), to = new THREE.Vector3(o.x, 0.95, -0.6); let k = 0;
    const step = () => { k += 1 / 40; const e = Math.min(1, k); pet.root.position.lerpVectors(from, to, e); pet.root.position.y += Math.sin(e * Math.PI) * 0.8; if (e < 1) requestAnimationFrame(step); else { S.sleeping = Date.now(); save(); layInBed(false); } };
    step();
  }, 1.3), 900);
}
function layInBed(instant) {
  const o = world.roomOrigin('bed'); const r = world.rooms.bed;
  pet.walk = null; pet.facingTarget = undefined;
  pet.root.position.set(o.x, 0.98, -0.55); pet.root.rotation.set(-1.3, 0, 0);
  pet.posture = 'stand';
  r.blanket.position.set(0, 1.12, -0.6); r.blanket.scale.set(1, 1, instant ? 1 : 0.2); setBlanket(true);
  if (!instant) { let k = 0; const step = () => { k += 1 / 30; r.blanket.scale.z = Math.min(1, 0.2 + k * 0.8); r.blanket.position.z = -0.6 + (1 - Math.min(1, 0.2 + k * 0.8)) * 0.7; if (k < 1) requestAnimationFrame(step); }; step(); }
  pet.arms.forEach(a => a.visible = true);
  pet.play('sleep');
  renderTools();
  if (S.lampOn) { setTimeout(() => { if (S.sleeping && S.lampOn) { pet.play('peek'); say('light'); hint(t('lightsOff')); } }, instant ? 400 : 1600); }
}
function wakeUp() {
  if (!S.sleeping) return;
  const slept = (Date.now() - S.sleeping) / 60000; S.sleeping = null;
  setBlanket(false); pet.stop('sleep');
  const o = world.roomOrigin('bed');
  pet.root.rotation.set(0, 0, 0); pet.root.position.set(o.x - 1.15, 0, 0.3);
  pet.play('yawn'); placePet('bed');
  if (slept > 1) { addXp(10); toast(`${t('energy')}: ${Math.round(S.needs.energy)}%`); }
  if (!S.lampOn) toggleLamp(true);
  save(); renderTools(); hint('');
}
function toggleLamp(silent) {
  S.lampOn = !S.lampOn; world.setLamp(S.lampOn); sound.play('lamp'); haptic('light'); save(); renderTools();
  if (silent === true) return;
  if (S.sleeping) {
    if (S.lampOn) { pet.play(pick(['peek', 'hideBlanket', 'annoyed'])); say('light'); }
    else { pet.play('sleep'); setTimeout(() => sound.play('snore'), 800); hint(t('sleeping')); }
  }
}

// ---------- garden ----------
function plotTap(i) {
  const p = S.plots[i];
  if (!p.kind) return openSeeds(i);
  if (p.stage >= 6) return harvest(i);
  hint(p.needsWater ? t('needsWater') : t('growing'));
}
async function plantSeed(i, kind) {
  const def = PLANTS.find(x => x.id === kind);
  if (S.coins < def.price) { sound.play('error'); toast(t('notEnough')); return; }
  S.coins -= def.price; S.plots[i] = { kind, stage: 0, needsWater: true, wateredAt: 0 }; save(); refreshHud();
  await world.setPlot(i, kind, 0, PLANTS); sound.play('grow'); world.emit('sparkle', plotPos(i), 6, { spread: 0.5 }); hint(t('dragCan')); updateMeters();
}
function plotPos(i) { const v = new THREE.Vector3(); world.rooms.garden.plots[i].g.getWorldPosition(v); v.y += 0.4; return v; }
function waterTick() {
  if (room !== 'garden' || dragging?.kind !== 'can') return;
  const g = world.rooms.garden; const can = g.can; const tip = new THREE.Vector3(0.45, 0.22, 0); can.localToWorld(tip);
  world.emit('drop', tip, 2, { spread: 0.08, vel: new THREE.Vector3(0.6, -1, 0), jitter: 0.3, gravity: 7, size: 0.06, life: 0.6, grow: 0 });
  S.plots.forEach((p, i) => { if (!p.kind || !p.needsWater) return; const pp = plotPos(i); if (Math.abs(pp.x - tip.x) < 0.6 && tip.y < 2.4) { p.water = (p.water || 0) + 1; if (p.water > 30) { p.water = 0; p.needsWater = false; p.wateredAt = Date.now(); need('happy', 2); addXp(3); sound.play('grow'); world.emit('sparkle', pp, 6, { spread: 0.4 }); pet.play('celebrate'); save(); updateMeters(); } } });
}
function growPlots() {
  const now = Date.now(); let changed = false;
  S.plots.forEach((p, i) => { if (p.kind && !p.needsWater && p.stage < 6 && now - p.wateredAt >= GROW_MS) { p.stage++; p.needsWater = p.stage < 6; changed = true; world.setPlot(i, p.kind, p.stage, PLANTS); if (p.stage === 6 && room === 'garden') { say('flower'); pet.play('celebrate'); } } });
  if (changed) { save(); updateMeters(); }
}
function harvest(i) {
  const p = S.plots[i], def = PLANTS.find(x => x.id === p.kind);
  addCoins(def.reward, null); addXp(10);
  if (def.food) { S.fridge[def.food] = (S.fridge[def.food] || 0) + def.yield; toast(`+${def.yield} ${nm(FOOD[def.food].name)}`); }
  world.emit('sparkle', plotPos(i), 12, { spread: 0.6 }); world.emit('heart', plotPos(i), 4); pet.play('celebrate');
  S.plots[i] = { kind: null, stage: -1 }; world.setPlot(i, null, -1, PLANTS); save(); updateMeters();
}

// ---------- panels ----------
function sheet(title, body, onClose, short) {
  const sh = $('#sheet'), card = $('#card');
  card.classList.toggle('short', !!short); sh.classList.toggle('clear', !!short);
  card.innerHTML = `<h2>${title}<button class="x" aria-label="${t('close')}">${icon('x')}</button></h2>${body}`;
  sh.classList.add('on'); sh._close = onClose; try { tg?.BackButton.show(); } catch { /* no back button */ }
  card.querySelector('.x').onclick = closeSheet;
  sh.onclick = e => { if (e.target === sh) closeSheet(); };
  return card;
}
function closeSheet() { const sh = $('#sheet'); sh.classList.remove('on'); try { tg?.BackButton.hide(); } catch { /* no back button */ } const c = sh._close; sh._close = null; c && c(); sound.play('click'); }
const coinTag = n => n ? `<span class="price"><span class="coin"></span>${n}</span>` : `<span class="price own">${t('free')}</span>`;

let shopCat = 'fruit', shopPage = 0;
function openFoodShop() {
  const cat = FOOD_CATS.find(c => c.id === shopCat); const items = FOODS.filter(f => f.cat === shopCat); const pages = Math.ceil(items.length / 9); shopPage = clamp(shopPage, 0, pages - 1);
  const page = items.slice(shopPage * 9, shopPage * 9 + 9);
  const rows = [0, 1, 2].map(r => `<div class="row">${page.slice(r * 3, r * 3 + 3).map(f => `<button class="item" data-f="${f.id}">${S.fridge[f.id] ? `<span class="cnt">${S.fridge[f.id]}</span>` : ''}<img alt="" data-th="${f.id}"><span class="nm">${esc(nm(f.name))}</span>${coinTag(f.price)}</button>`).join('')}</div>`).join('');
  const card = sheet(`${icon('cart', 'style="width:26px;height:26px;color:var(--orange2)"')} ${t('shop')}`,
    `<div class="tabs">${FOOD_CATS.map(c => `<button data-c="${c.id}" class="${c.id === shopCat ? 'on' : ''}" style="--c:${c.color}">${nm(c.name)}</button>`).join('')}</div>
     <div class="scroll"><div class="shelf" style="--c:${cat.color}">${rows}</div></div>
     <div class="pager"><button data-p="-1" aria-label="prev">${icon('l')}</button><span>${shopPage + 1} / ${pages}</span><button data-p="1" aria-label="next">${icon('r')}</button></div>`, () => { if (room === 'kitchen') setupPlates(); renderTools(); });
  card.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { shopCat = b.dataset.c; shopPage = 0; sound.play('tab'); openFoodShop(); });
  card.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { shopPage = (shopPage + +b.dataset.p + pages) % pages; sound.play('tab'); openFoodShop(); });
  card.querySelectorAll('[data-f]').forEach(b => b.onclick = () => buyFood(b.dataset.f, b));
  loadThumbs(card);
}
function loadThumbs(card) { card.querySelectorAll('img[data-th]').forEach(async img => { img.src = await world.thumb(img.dataset.th); }); }
function buyFood(id, el) {
  const f = FOOD[id];
  if (S.coins < f.price) { sound.play('error'); haptic('heavy'); toast(t('notEnough')); return; }
  S.coins -= f.price; S.fridge[id] = (S.fridge[id] || 0) + 1; save(); refreshHud(); sound.play('buy'); haptic('light');
  let c = el.querySelector('.cnt'); if (!c) { c = document.createElement('span'); c.className = 'cnt'; el.prepend(c); } c.textContent = S.fridge[id];
  el.animate([{ transform: 'scale(1)' }, { transform: 'scale(.9)' }, { transform: 'scale(1)' }], { duration: 200 });
}
function openFridge() {
  const list = fridgeList();
  const card = sheet(`${icon('fridge', 'style="width:26px;height:26px;color:var(--teal)"')} ${t('fridge')}`,
    list.length ? `<div class="scroll"><div class="grid">${list.map(id => `<button class="item ${S.plates.includes(id) ? 'sel' : ''}" data-f="${id}"><span class="cnt">${S.fridge[id]}</span><img alt="" data-th="${id}"><span class="nm">${esc(nm(FOOD[id].name))}</span></button>`).join('')}</div></div>` : `<p style="font-weight:900;text-align:center">${t('fridgeEmpty')}</p>`
    + '') ;
  card.insertAdjacentHTML('beforeend', `<div class="cta"><button class="btn" id="toshop">${icon('cart', 'style="width:22px;height:22px;color:#fff"')} ${t('shop')}</button></div>`);
  card.querySelector('#toshop').onclick = () => { openFoodShop(); };
  card.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const id = b.dataset.f; S.plates = [id, ...S.plates.filter(x => x !== id)].slice(0, 3); save(); sound.play('pop'); closeSheet(); if (room !== 'kitchen') goRoom('kitchen'); else setupPlates(); });
  loadThumbs(card);
}

let furnRoom = 'home', furnSlot = null, furnPreview = null;
function openFurniture() {
  furnRoom = room; const slots = FURNITURE[furnRoom]; furnSlot = furnSlot && slots.find(s => s.slot === furnSlot) ? furnSlot : slots[0].slot;
  renderFurn();
}
function furnOptions(def) {
  if (def.kind === 'wall') return WALLPAPERS.flatMap(w => WALL_COLORS.slice(0, 4).map((c, i) => ({ id: `${w.id}|${c}`, price: w.price + (i ? 40 : 0), swatch: { pattern: w.id, color: c } }))).concat(furnRoom === 'bath' ? WALL_COLORS.map(c => ({ id: `tiles|${c}`, price: 120, swatch: { pattern: 'tiles', color: c } })) : []);
  if (def.kind === 'floor') return FLOORS.map(f => ({ id: f.id, price: f.price, floor: f.id }));
  if (def.kind === 'color') return def.colors.map((c, i) => ({ id: c, price: i ? def.price : 0, color: c }));
  return def.items;
}
const ownedFurn = id => S.owned.furn.includes(id);
function renderFurn() {
  const slots = FURNITURE[furnRoom]; const def = slots.find(s => s.slot === furnSlot); const opts = furnOptions(def);
  const cur = S.furn[furnRoom][furnSlot]; const sel = furnPreview ?? cur;
  const card = sheet(`${icon('sofa', 'style="width:26px;height:26px;color:var(--orange2)"')} ${t('furniture')} · ${t(furnRoom)}`,
    `<div class="tabs">${slots.map(s => `<button data-s="${s.slot}" class="${s.slot === furnSlot ? 'on' : ''}">${nm(s.label)}</button>`).join('')}</div>
     <div class="scroll"><div class="grid">${opts.map(o => { const own = !o.price || ownedFurn(furnRoom + ':' + o.id); return `<button class="item ${o.id === sel ? 'sel' : ''}" data-o="${esc(o.id)}">${furnSwatch(o)}<span class="nm">${o.id === cur ? t('equipped') : ''}</span>${own ? `<span class="price own">${o.id === cur ? '' : t('owned')}</span>` : coinTag(o.price)}</button>`; }).join('')}</div></div>
     <div class="cta"><button class="btn gray" id="fundo">${t('undo')}</button><button class="btn green" id="fbuy"></button></div>`, () => { if (furnPreview && furnPreview !== S.furn[furnRoom][furnSlot]) world.applyFurn(furnRoom, furnSlot, S.furn[furnRoom][furnSlot]); furnPreview = null; }, true);
  const o = opts.find(x => x.id === sel); const own = !o?.price || ownedFurn(furnRoom + ':' + sel);
  const btn = card.querySelector('#fbuy'); btn.innerHTML = sel === cur ? t('equipped') : own ? t('apply') : `${t('buy')} <span class="coin"></span>${o.price}`; btn.disabled = sel === cur;
  btn.onclick = () => {
    if (!own) { if (S.coins < o.price) { sound.play('error'); toast(t('notEnough')); return; } S.coins -= o.price; S.owned.furn.push(furnRoom + ':' + sel); sound.play('buy'); toast(t('bought')); }
    S.prevFurn = { room: furnRoom, slot: furnSlot, id: cur };
    S.furn[furnRoom][furnSlot] = sel; furnPreview = null; save(); refreshHud(); addXp(5); renderFurn(); pet.play('celebrate');
  };
  card.querySelector('#fundo').onclick = () => { const p = S.prevFurn; if (furnPreview) { furnPreview = null; world.applyFurn(furnRoom, furnSlot, cur); renderFurn(); return; } if (p && p.room === furnRoom) { S.furn[p.room][p.slot] = p.id; world.applyFurn(p.room, p.slot, p.id); S.prevFurn = null; save(); renderFurn(); } };
  card.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { if (furnPreview) world.applyFurn(furnRoom, furnSlot, S.furn[furnRoom][furnSlot]); furnPreview = null; furnSlot = b.dataset.s; sound.play('tab'); renderFurn(); });
  card.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { furnPreview = b.dataset.o; world.applyFurn(furnRoom, furnSlot, furnPreview); sound.play('click'); renderFurn(); });
  card.querySelectorAll('[data-fth]').forEach(async el => { el.src = await furnThumb(el.dataset.fth, el.dataset.tint, el.dataset.tintall, el.dataset.kind); });
}
function furnSwatch(o) {
  if (o.swatch) { const tx = wallpaperTexture(o.swatch.pattern, o.swatch.color); return `<img class="sw" alt="" src="${tx.image.toDataURL()}">`; }
  if (o.floor) { const c = { wood: '#d9a46a', darkwood: '#7a4a2c', tiles: '#efe7da', carpet: '#c99ad1', herring: '#cf9a60' }[o.floor]; return `<span class="sw" style="display:block;background:${c};border:3px solid #fff;box-shadow:inset 0 0 0 2px rgba(0,0,0,.08)"></span>`; }
  if (o.color) return `<span class="sw" style="display:block;background:repeating-linear-gradient(0deg,#fff 0 8px,${o.color} 8px 16px),${o.color};border-radius:12px"></span>`;
  return `<img alt="" data-fth="${o.model}" data-tint="${o.tint || ''}" data-tintall="${o.tintAll || ''}" data-kind="${furnRoom === 'garden' ? 'nature' : 'furn'}">`;
}
const furnThumbCache = {};
async function furnThumb(model, tint, tintAll, kind) {
  const key = [model, tint, tintAll].join('|'); if (furnThumbCache[key]) return furnThumbCache[key];
  return furnThumbCache[key] = (async () => {
    if (!world.tr) await world.thumb('apple');
    const o = await world.furniture(model, 1, { tint: tint || undefined, tintAll: tintAll || undefined, kind }); o.rotation.y = -0.5;
    world.ts.add(o); const b = new THREE.Box3().setFromObject(o), s = b.getBoundingSphere(new THREE.Sphere());
    const d = s.radius / Math.sin(THREE.MathUtils.degToRad(15)) * 0.9; world.tc.position.set(s.center.x, s.center.y + d * 0.45, s.center.z + d * 0.89); world.tc.lookAt(s.center);
    world.tr.render(world.ts, world.tc); const url = world.tr.domElement.toDataURL(); world.ts.remove(o); return url;
  })();
}

let wearSlot = 'hat', wearPreview = null;
function openWardrobe() {
  const def = WARDROBE.find(w => w.slot === wearSlot); const cur = S.outfit[wearSlot]; const sel = wearPreview ?? cur;
  const card = sheet(`${icon('shirt', 'style="width:26px;height:26px;color:var(--pink)"')} ${t('wardrobe')}`,
    `<div class="tabs">${WARDROBE.map(w => `<button data-s="${w.slot}" class="${w.slot === wearSlot ? 'on' : ''}" style="--c:var(--pink)">${nm(w.label)}</button>`).join('')}</div>
     <div class="scroll"><div class="grid">${def.items.map(it => { const own = !it.price || S.owned.wear.includes(wearSlot + ':' + it.id) || defaultWear(wearSlot, it.id); return `<button class="item ${it.id === sel ? 'sel' : ''}" data-o="${it.id}">${wearIcon(wearSlot, it)}<span class="nm">${it.id === 'none' ? (S.lang === 'ru' ? 'Без' : S.lang === 'en' ? 'None' : 'Yo‘q') : esc(nm(it.name))}</span>${own ? `<span class="price own">${it.id === cur ? t('equipped') : t('owned')}</span>` : coinTag(it.price)}</button>`; }).join('')}</div></div>
     <div class="cta"><button class="btn green" id="wbuy"></button></div>`, () => { if (wearPreview !== null) { pet.setOutfit(S.outfit, WARDROBE.find(w => w.slot === 'shirt').items); wearPreview = null; } }, true);
  const it = def.items.find(x => x.id === sel); const own = !it.price || S.owned.wear.includes(wearSlot + ':' + sel) || defaultWear(wearSlot, sel);
  const btn = card.querySelector('#wbuy'); btn.innerHTML = sel === cur ? t('equipped') : own ? t('apply') : `${t('buy')} <span class="coin"></span>${it.price}`; btn.disabled = sel === cur;
  btn.onclick = () => { if (!own) { if (S.coins < it.price) { sound.play('error'); toast(t('notEnough')); return; } S.coins -= it.price; S.owned.wear.push(wearSlot + ':' + sel); sound.play('buy'); } S.outfit[wearSlot] = sel; wearPreview = null; save(); refreshHud(); pet.play('celebrate'); say('happy'); openWardrobe(); };
  card.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { if (wearPreview !== null) pet.setOutfit(S.outfit, WARDROBE.find(w => w.slot === 'shirt').items); wearPreview = null; wearSlot = b.dataset.s; sound.play('tab'); openWardrobe(); });
  card.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { wearPreview = b.dataset.o; pet.setOutfit({ ...S.outfit, [wearSlot]: wearPreview }, WARDROBE.find(w => w.slot === 'shirt').items); pet.play('happyTap'); sound.play('click'); openWardrobe(); });
}
const defaultWear = (slot, id) => (ANIMALS.find(a => a.id === S.animal)?.outfit || {})[slot] === id;
function wearIcon(slot, it) {
  const col = it.color || { doppi: '#222', party: '#ff5f86', crown: '#ffc928', beanie: '#e85a6a', flower: '#ff8fb5', cap: '#3d7be0', leaf: '#6cc93a', round: '#7a4a6b', heart: '#ff4f7b', sun: '#222', bow: '#e8414f', scarf: '#ffb02e', bell: '#ffc928', bigbow: '#ff9ab8', bandana: '#7cc93a' }[it.id] || '#ccc';
  const ic = slot === 'hat' ? 'gift' : slot === 'glasses' ? 'smile' : slot === 'shirt' ? 'shirt' : 'heart';
  return `<span class="sw" style="display:grid;place-items:center;background:${it.id === 'none' ? '#f1e6da' : col}22;border-radius:50%">${it.id === 'none' ? icon('x', 'style="width:34px;height:34px;color:#c9b9a8"') : icon(ic, `style="width:42px;height:42px;color:${col};stroke-width:2.6"`)}</span>`;
}

function openGames() {
  const games = [['catch', '#ff9f2e', 'garden'], ['bubble', '#4aa8ff', 'drop'], ['memory', '#ff6f91', 'heart']];
  const card = sheet(`${icon('game', 'style="width:26px;height:26px;color:var(--orange2)"')} ${t('games')}`,
    `<div class="scroll"><div class="games">${games.map(([id, c, ic]) => `<button class="gcard" data-g="${id}"><span class="ic" style="background:${c}">${icon(ic)}</span><span><h3>${t('g_' + id)}</h3><p>${t('g_' + id + '_d')}</p><span class="best">${t('best')}: ${S.best[id] || 0}</span></span></button>`).join('')}</div></div>`);
  card.querySelectorAll('[data-g]').forEach(b => b.onclick = () => startGame(b.dataset.g));
}
async function startGame(id) {
  closeSheet(); sound.play('tab');
  const pool = ['apple', 'banana', 'strawberry', 'orange', 'grapes', 'cherries', 'pear', 'watermelon', 'pineapple', 'lemon', 'carrot', 'cupcake', 'donut', 'burger', 'osh', 'somsa'];
  const ids = id === 'memory' ? pool.sort(() => Math.random() - 0.5).slice(0, 8) : pool.slice(0, 10);
  const thumbs = await Promise.all(ids.map(x => world.thumb(x)));
  try { tg?.BackButton.show(); } catch { /* no back button */ }
  runGame(id, app, { thumbs, sound, pet, lang: S.lang, onEnd: score => {
    const mult = { catch: 2, bubble: 1, memory: 2 }[id]; const coins = Math.max(2, score * mult);
    const best = score > (S.best[id] || 0); if (best) S.best[id] = score;
    need('happy', 12); need('energy', -6); addXp(8);
    const card = sheet(t('g_' + id), `<div class="result"><div>${t('score')}</div><div class="big">${score}</div>${best ? `<div class="own" style="font-weight:900">${t('best')}!</div>` : ''}<div class="price" style="justify-content:center;font-size:22px;margin:10px 0"><span class="coin" style="width:28px;height:28px"></span>+${coins}</div></div><div class="cta"><button class="btn gray" id="gclose">${t('close')}</button><button class="btn" id="gagain">${t('again')}</button></div>`);
    card.querySelector('#gclose').onclick = closeSheet; card.querySelector('#gagain').onclick = () => startGame(id);
    addCoins(coins); pet.play(score > 5 ? 'celebrate' : 'happyTap'); save();
  } });
}
function dailyReady() { const d = new Date(), last = new Date(S.daily.last || 0); return d.toDateString() !== last.toDateString(); }
function openDaily() {
  const ready = dailyReady(); const y = new Date(Date.now() - 86400000).toDateString();
  const streak = ready ? (new Date(S.daily.last || 0).toDateString() === y ? S.daily.streak + 1 : 1) : S.daily.streak;
  const amount = Math.min(150, 40 + streak * 15);
  const card = sheet(`${icon('gift', 'style="width:26px;height:26px;color:var(--pink)"')} ${t('daily')}`, `<div class="result"><div class="big">${streak}</div><div style="font-weight:900">${t('streak')}</div><div class="price" style="justify-content:center;font-size:24px;margin:12px 0"><span class="coin" style="width:30px;height:30px"></span>+${amount}</div></div><div class="cta"><button class="btn green" id="dtake" ${ready ? '' : 'disabled'}>${ready ? t('dailyTake') : t('dailyDone')}</button></div>`);
  card.querySelector('#dtake').onclick = () => { if (!dailyReady()) return; S.daily = { last: Date.now(), streak }; sound.play('gift'); haptic('success'); closeSheet(); addCoins(amount); addXp(5); pet.play('celebrate'); say('happy'); refreshHud(); };
}
const moodFace = { happy: 'M8 14c2 3 6 3 8 0', sad: 'M8 16c2-3 6-3 8 0', tired: 'M8 15h8', angry: 'M8 16c2-2 6-2 8 0M7 8l3 1.5M17 8l-3 1.5', missing: 'M8 14c2 2 6 2 8 0', sleepy: 'M9 15h6', lonely: 'M9 15.5c1.5-1 4.5-1 6 0', excited: 'M7 13c2 4 8 4 10 0z', love: 'M8 14c2 3 6 3 8 0', bored: 'M9 15h6M14 15l2-1', shy: 'M9 14c1.5 1.5 4.5 1.5 6 0', worried: 'M8 16q2-2 4 0t4 0' };
function openMood() {
  const card = sheet(`${icon('smile', 'style="width:26px;height:26px;color:var(--orange2)"')} ${t('mood')}`, `<div class="scroll"><div class="moods">${MOODS.map(m => `<button class="mood ${m.id === S.mood ? 'sel' : ''}" style="--c:${m.c}" data-m="${m.id}"><i><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="${moodFace[m.id]}"/><path d="M9 9.5h.01M15 9.5h.01"/></svg></i>${esc(nm(m))}</button>`).join('')}</div></div>`);
  card.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { S.mood = b.dataset.m; pet.mood = S.mood; save(); refreshHud(); sound.play(['sad', 'lonely', 'worried', 'tired'].includes(S.mood) ? 'sad' : S.mood === 'angry' ? 'annoyed' : 'happy'); if (S.mood === 'love') petFx('hearts'); if (S.mood === 'sad') pet.play('cry'); if (S.mood === 'sleepy' || S.mood === 'tired') pet.play('yawn'); closeSheet(); });
}
function openSettings() {
  const q = S.settings.quality;
  const card = sheet(`${icon('gear', 'style="width:26px;height:26px;color:var(--orange2)"')} ${t('settings')}`, `<div class="scroll">
    <div class="row2">${t('language')}<span class="seg">${['uz', 'ru', 'en'].map(l => `<button data-l="${l}" class="${S.lang === l ? 'on' : ''}">${l.toUpperCase()}</button>`).join('')}</span></div>
    <div class="row2">${t('sound')}<span class="seg"><button data-snd="1" class="${S.settings.sound ? 'on' : ''}">ON</button><button data-snd="0" class="${!S.settings.sound ? 'on' : ''}">OFF</button></span></div>
    <div class="row2">${t('music2')}<span class="seg"><button data-mus="1" class="${S.settings.music ? 'on' : ''}">ON</button><button data-mus="0" class="${!S.settings.music ? 'on' : ''}">OFF</button></span></div>
    <div class="row2">${t('quality')}<span class="seg">${['auto', 'low', 'medium', 'high'].map(x => `<button data-q="${x}" class="${q === x ? 'on' : ''}">${t(x)}</button>`).join('')}</span></div>
    <div class="cta"><button class="btn" id="chpet">${t('changePet')}</button></div>
    <div class="cta"><button class="btn red" id="reset">${t('resetGame')}</button></div>
    <p style="font-size:11px;color:#9a7a64;font-weight:700;text-align:center;margin-top:14px">3D: Kenney (CC0) · three.js · BIRGA v1</p></div>`);
  card.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { S.lang = b.dataset.l; pet.lang = S.lang; document.documentElement.lang = S.lang; save(); buildHud(); openSettings(); });
  card.querySelectorAll('[data-snd]').forEach(b => b.onclick = () => { S.settings.sound = b.dataset.snd === '1'; sound.sfx = S.settings.sound; save(); openSettings(); });
  card.querySelectorAll('[data-mus]').forEach(b => b.onclick = () => { S.settings.music = b.dataset.mus === '1'; sound.music = S.settings.music; if (!sound.music) stopMusic(); save(); openSettings(); });
  card.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { S.settings.quality = b.dataset.q; save(); location.reload(); });
  card.querySelector('#chpet').onclick = () => { closeSheet(); onboarding(true); };
  const rb = card.querySelector('#reset'); rb.onclick = () => { if (rb.dataset.sure) { try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ } location.reload(); } else { rb.dataset.sure = 1; rb.textContent = t('confirmReset'); } };
}
function takePhoto() {
  sound.play('click'); const f = $('#fade'); f.style.background = '#fff'; f.classList.add('on'); setTimeout(() => { f.classList.remove('on'); f.style.background = ''; }, 120);
  hud.style.visibility = 'hidden'; world.render(); const url = world.canvas.toDataURL('image/jpeg', 0.9); hud.style.visibility = '';
  const card = sheet(t('photo'), `<div class="scroll photo"><img alt="" src="${url}"></div><p style="text-align:center;font-weight:700;color:#8a6a54;margin:8px 0 0">${S.lang === 'ru' ? 'Нажмите и удерживайте фото, чтобы сохранить' : S.lang === 'en' ? 'Press and hold the photo to save it' : 'Saqlash uchun suratni bosib turing'}</p>`);
  void card; pet.play('wave');
}
function openSeeds(i) {
  const empty = i ?? S.plots.findIndex(p => !p.kind);
  if (empty < 0) { hint(t('dragCan')); return; }
  const card = sheet(`${icon('seed', 'style="width:26px;height:26px;color:#3fb951"')} ${t('seedsShop')}`, `<div class="scroll"><div class="grid">${PLANTS.map(p => `<button class="item" data-p="${p.id}"><span class="sw" style="display:grid;place-items:center;background:#e9f8e4;border-radius:50%">${icon(p.food ? 'garden' : 'heart', 'style="width:40px;height:40px;color:#3fb951"')}</span><span class="nm">${esc(nm(p.name))}</span>${coinTag(p.price)}</button>`).join('')}</div></div>`);
  card.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { closeSheet(); plantSeed(empty, b.dataset.p); });
}

// ---------- onboarding (choose animal) ----------
function onboarding(change) {
  let idx = Math.max(0, ANIMALS.findIndex(a => a.id === (S.animal || 'cat')));
  hud.style.display = 'none';
  const el = document.createElement('div'); el.className = 'onb'; app.appendChild(el);
  if (room !== 'home') { room = 'home'; world.setRoom('home', true); }
  const render = () => {
    const a = ANIMALS[idx];
    el.innerHTML = `<div class="head"><h1>BIRGA</h1><p>${t('tagline')}</p></div>
    <div class="foot"><div style="font-weight:900;text-align:center;margin-bottom:6px">${t('chooseAnimal')}</div>
      <div class="pickrow"><button class="round" data-d="-1" aria-label="prev">${icon('l')}</button><div class="who"><b>${esc(nm(a.label))}</b><small>${esc(nm(a.personality))}</small></div><button class="round" data-d="1" aria-label="next">${icon('r')}</button></div>
      <div class="dots">${ANIMALS.map((_, i) => `<i class="${i === idx ? 'on' : ''}"></i>`).join('')}</div>
      <input class="name" maxlength="16" placeholder="${t('petName')}" value="${esc(change && S.animal === a.id ? S.petName : a.name)}">
      <button class="btn" id="go" style="width:100%">${t('start')}</button></div>`;
    el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { idx = (idx + +b.dataset.d + ANIMALS.length) % ANIMALS.length; sound.play('tab'); makePet(ANIMALS[idx].id); pet.mood = 'happy'; pet.play('wave'); render(); });
    el.querySelector('#go').onclick = () => {
      const name = el.querySelector('input').value.trim().slice(0, 16) || a.name;
      const changed = S.animal !== a.id; S.animal = a.id; S.petName = name; S.mood = 'happy';
      if (changed) S.outfit = { hat: 'none', glasses: 'none', shirt: 'none', neck: 'none', ...(a.outfit || {}) };
      save(); makePet(a.id); el.remove(); hud.style.display = ''; buildHud(); greet(); sound.play('yay');
    };
  };
  if (!pet || pet.cfg.id !== ANIMALS[idx].id) makePet(ANIMALS[idx].id);
  render();
}

// ---------- frame ----------
function frame(dt) {
  idleT += dt;
  pet.update(dt, world.camera);
  // light sync for fur shells (view space)
  const ld = world.sun.position.clone().sub(world.sun.target.position).normalize().transformDirection(world.camera.matrixWorldInverse);
  pet.syncLights(ld, world.sun.color.clone().multiplyScalar(world.sun.intensity / 2.4), world.hemi.color.clone().multiplyScalar(world.hemi.intensity / 1.15), world.hemi.groundColor.clone().multiplyScalar(world.hemi.intensity / 1.15));
  world.update(dt, { canTilt: dragging?.kind === 'can' ? -0.7 : 0, onBounce: () => sound.play('bounce') });
  showerTick(dt); waterTick();
  if (room === 'bath') { foam.forEach(f => soaped.add(f.part)); }
  if (S.sleeping && room === 'bed') { if (!S.lampOn && Math.random() < dt * 0.8) world.emit('z', petHeadWorld(1.0), 1, { spread: 0.2, vel: new THREE.Vector3(0.2, 0.5, 0), size: 0.16, life: 2.2, grow: 0.6 }); if (!S.lampOn) { S.needs.energy = Math.min(100, S.needs.energy + dt * 0.5); } }
  if (musicOn && Math.random() < dt * 2) world.emit('note', petHeadWorld(1.1), 1, { spread: 1, size: 0.18, life: 1.6 });
  if (tvOn) need('happy', dt * 0.05);
  if (pet.need === 'dirty' && Math.random() < dt * 1.2) world.emit('dust', pet.root.position.clone().add(new THREE.Vector3(0, 0.5, 0.2)), 1, { spread: 0.8, size: 0.06, vel: new THREE.Vector3(0, 0.15, 0), life: 1.5 });
  if (pet.mood === 'love' && Math.random() < dt * 0.6) world.emit('heart', petHeadWorld(1.1), 1, { spread: 0.6, size: 0.14 });
  // idle variation
  if (idleT > 9 && !S.sleeping && !pet.actions.length && !pet.walk && !down) { idleT = 0; const r = Math.random(); if (r < 0.25) pet.play('wave'); else if (r < 0.45) pet.play('earTwitch'); else if (r < 0.6 && S.needs.energy < 50) pet.play('yawn'); else if (r < 0.7) pet.play('happyTap'); }
  world.render();
  positionOverlays();
}

boot().catch(e => { console.error(e); const l = $('#loading'); if (l) l.querySelector('p').textContent = 'Xatolik: ' + e.message; });
