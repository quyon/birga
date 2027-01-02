// BIRGA — game logic, state, UI and interactions (2D edition).
import { Scene, ROOMS, SPOTS, TV_CHANNELS, TvRender } from './scene.js?v=30';
import { Pet } from './pet.js?v=30';
import { Sound } from './audio.js?v=30';
import { PUZZLES, ICON, runPuzzle } from './puzzles.js?v=30';
import { runGame } from './games.js?v=30';
import { createNet, decayNeeds, NEED_KEYS } from './net.js?v=30';
import { NET_CONFIG } from './config.js?v=30';
import { Chat } from './chat.js?v=30';
import { Brain } from './brain.js?v=30';
import { Hub } from './hub.js?v=30';
import { Decor } from './decor.js?v=30';
import { Us } from './us.js?v=30';
import { First } from './first.js?v=30';
import { sticker } from './art.js?v=30';
import { Dress } from './dress.js?v=30';
import { House } from './house.js?v=30';
import { Rooms } from './rooms.js?v=30';
import { Pay } from './pay.js?v=30';
import { Duels } from './duels.js?v=30';
import { BED_PRICE, TREE_MS, HIVE_MS } from './garden.js?v=30';
import { okPic } from './face.js?v=30';
import { furnOptions, FOODS, FOOD, FOOD_CATS, foodImg, ANIMALS, MOODS, FURNITURE, DEFAULT_FURN, WALLPAPERS, WALL_COLORS, FLOORS, WARDROBE, THEMES, PLANTS, GROW_MS, T, LINES } from './data.js?v=30';

const $ = (s, r = document) => r.querySelector(s);
const QS = new URLSearchParams(location.search);
// ?profile=b keeps a separate save (two players in one browser while testing ?net=local)
const ME = window.Telegram?.WebApp?.initData && window.Telegram.WebApp.initDataUnsafe?.user?.id ? window.Telegram.WebApp.initDataUnsafe.user : null; // who opened the app in Telegram
const SAVE_KEY = 'birga.save.v1' + (ME ? '.tg' + ME.id : '') + (/^\w{1,12}$/.test(QS.get('profile') || '') ? '.' + QS.get('profile') : '');
const store = { get() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { return null; } }, set(v) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(v)); } catch { /* storage unavailable */ } } };
// A save from the time when a phone, not a person, had the account: it goes to the Telegram user who played it last, and to nobody else.
const OLD = { save: 'birga.save.v1', auth: 'birga.auth', claim: ME ? 'birga.claim.' + ME.id : '' };
if (ME) try { const o = localStorage.getItem(OLD.save); if (o && !localStorage.getItem(SAVE_KEY)) { const n = JSON.parse(o).tgName; if (!n || n === ME.first_name) { localStorage.setItem(SAVE_KEY, o); localStorage.removeItem(OLD.save); localStorage.setItem(OLD.claim, '1'); } } } catch { /* storage unavailable */ }
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const pick = a => a[Math.floor(Math.random() * a.length)];
const tg = window.Telegram?.WebApp;
const NS = 'http://www.w3.org/2000/svg';
const FX = n => `assets/fx/${n}.webp`;

// ---------- icons ----------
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
  pencil: '<path d="M4 20l1.2-4.8L16.5 4l3.5 3.5L8.8 18.8z"/><path d="M14 6.5l3.5 3.5"/>',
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
  ch: '<path d="M3 7h18v11H3zM10 10l4 2.5-4 2.5z"/>',
  big: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  can: '<path d="M5 9h9v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zM14 11l5-4 1 2M7 9V6a2 2 0 0 1 4 0v3M19 8l1.5-1M20 9.5l1.6.5"/>',
  seed: '<path d="M12 21c-4 0-7-3-7-7 0-5 7-11 7-11s7 6 7 11c0 4-3 7-7 7zM12 10v8"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', l: '<path d="M15 5l-7 7 7 7"/>', r: '<path d="M9 5l7 7-7 7"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  sleep: '<path d="M4 18h16M4 18v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6M7 10V7M9 4h4l-4 4h4"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="4"/>',
  chat: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-9l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/>',
  drop: '<path d="M12 3s7 7 7 12a7 7 0 0 1-14 0c0-5 7-12 7-12z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', check: '<path d="M5 12l5 5 9-10"/>',
};
const icon = (k, extra = '') => `<svg viewBox="0 0 24 24" ${extra}>${I[k] || ''}</svg>`;

// ---------- state ----------
const fresh = () => ({
  v: 2, created: Date.now(), lang: 'uz', animal: null, petName: '', coins: 300, xp: 0, level: 1,
  needs: { hunger: 72, happy: 80, hygiene: 70, energy: 85 }, last: Date.now(), bladder: 0,
  fridge: { apple: 3, banana: 2, milk: 2, non: 2, osh: 1, carrot: 2, cookie: 2, water: 3, icecream: 1 },
  owned: { furn: [], wear: [] }, furn: structuredClone(DEFAULT_FURN), outfit: { hat: 'none', glasses: 'none', shirt: 'none', neck: 'none', back: 'none' },
  mood: 'happy', daily: { last: 0, streak: 0 }, sleeping: null, lampOn: true,
  plots: [{ kind: null, stage: -1 }, { kind: null, stage: -1 }, { kind: null, stage: -1 }],
  beds: 3, tree: 0, hive: 0,
  best: { catch: 0, bubble: 0, memory: 0 }, lv: {}, settings: { sound: true, music: true }, plates: [], fed: 0,
});
function normalize(s) {
  const f = fresh(); s = Object.assign(f, s || {});
  s.needs = Object.assign(fresh().needs, s.needs); s.settings = Object.assign(fresh().settings, s.settings);
  // v1 (3D) -> v2 (2D): drop foods and furniture that no longer exist
  s.fridge = Object.fromEntries(Object.entries(s.fridge || {}).filter(([id, n]) => FOOD[id] && n > 0));
  s.plates = (s.plates || []).filter(id => FOOD[id]);
  for (const r of ROOMS) { s.furn[r] = { ...DEFAULT_FURN[r], ...(s.furn?.[r] || {}) }; for (const def of FURNITURE[r]) { const v = s.furn[r][def.slot]; const ok = def.items ? def.items.some(i => i.id === v) : def.kind === 'color' ? def.colors.includes(v) : def.kind === 'floor' ? FLOORS.some(f => f.id === v) : /\|/.test(v || ''); if (!ok) s.furn[r][def.slot] = DEFAULT_FURN[r][def.slot]; } }
  s.plots = (s.plots || []).map(p => p.kind && PLANTS.some(x => x.id === p.kind) ? p : { kind: null, stage: -1 });
  while (s.plots.length < 9) s.plots.push({ kind: null, stage: -1 });
  if (!s.look4) { s.look4 = 1; const h = s.furn.home; if (h.wall === 'paws|#7fd0c8') h.wall = DEFAULT_FURN.home.wall; if (h.rug === '#ffb347') h.rug = DEFAULT_FURN.home.rug; if (h.sofa === 'sofa-orange') h.sofa = DEFAULT_FURN.home.sofa; }
  s.outfit = { back: 'none', ...s.outfit }; s.v = 2; return s;
}
let S = normalize(store.get());
const CLOUD = tg?.CloudStorage && tg.isVersionAtLeast?.('6.9') ? tg.CloudStorage : null;
let cloudTimer = 0; const cloudSent = [];
let restarting = false; // the page is about to start again in another room: nothing may write the old state back
const save = () => { if (restarting) return; S.last = Date.now(); store.set(S); if (CLOUD && !cloudTimer) cloudTimer = setTimeout(cloudSave, 20000); };
// Telegram's cloud gets only the pieces that changed, at most every 20 s, and at once when the app is put away
function cloudSave() { clearTimeout(cloudTimer); cloudTimer = 0; try { const parts = JSON.stringify(S).match(/[\s\S]{1,4000}/g) || [''], put = (i, k, v) => { if (cloudSent[i] === v) return; cloudSent[i] = v; CLOUD.setItem(k, v, e => { if (e) cloudSent[i] = null; }); }; parts.forEach((p, i) => put(i + 1, 'birga_' + i, p)); put(0, 'birga_n', String(parts.length)); } catch { /* cloud unavailable */ } }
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
const lvlXp = l => 60 * (l - 1) * l;
const levelOf = xp => { let l = 1; while (xp >= lvlXp(l + 1)) l++; return l; };
let awayHours = 0;
function applyElapsed(now = Date.now()) {
  if (shared.pet) { S.needs = sharedNeeds(); S.last = now; return; } // shared pet: computed from the pair row
  const h = clamp((now - (S.last || now)) / 3600000, 0, 72);
  if (h <= 0) return;
  S.needs = decayNeeds(S.needs, h, S.sleeping, S.lampOn);
  S.last = now;
}

// ---------- globals ----------
const app = $('#app'), hud = $('#hud'), stage = $('#stage');
const sound = new Sound(); sound.sfx = S.settings.sound; sound.music = S.settings.music;
let onbOpen = false, brain = null, falling = null;
let net = null, chat = null, hub = null, house = null, rooms = null, pay = null, netError = '', unreadN = 0, startCode = null, first = null, us = null, duels = null;
// shared pet state: server snapshot + local deltas not yet confirmed
const shared = { on: false, pet: null, at: 0, skew: 0, pending: {}, inflight: null, set: null, init: null, timer: 0, initTimer: 0 };
let scene, pet, room = 'home', foods = [], dragging = null, tool = null, showerOn = false, hintTimer, bubbleTimer, idleT = 0, lastTap = [], musicOn = false, tvOn = false, previewFurn = null, cursor = null;

// ---------- boot ----------
async function boot() {
  if (tg) {
    try {
      tg.ready(); tg.expand();
      if (/android|ios/.test(tg.platform) && tg.isVersionAtLeast?.('8.0')) tg.requestFullscreen();
      if (tg.isVersionAtLeast?.('7.7')) tg.disableVerticalSwipes();
      tg.setHeaderColor?.('#ffb347'); tg.setBackgroundColor?.('#f6e7d4');
      tg.BackButton.onClick(() => { const mg = document.querySelector('.mg-x'); if (mg && !($('#sheet')?.classList.contains('on') && mg.closest('.duo'))) mg.click(); else if ($('#sheet')?.classList.contains('on')) closeSheet(); else if (chat?.open) chat.hide(); else if (hub && !hub.open && !onbOpen) goHub(); });
    } catch { /* older Telegram clients */ }
    const u = tg.initDataUnsafe?.user; if (u) { S.tgName = u.first_name; if (!store.get() && u.language_code) S.lang = /^ru/.test(u.language_code) ? 'ru' : /^uz/.test(u.language_code) ? 'uz' : S.lang; }
    const cloud = await cloudLoad();
    if (cloud && (!store.get()?.animal || (cloud.last || 0) > (S.last || 0))) { const l = cloud.lang; S = normalize(cloud); if (l) S.lang = l; } // a new phone (or a cleaned one) has no game of its own: the cloud's is the right one, however old
  }
  startCode = readStartCode();
  awayHours = (Date.now() - (S.last || Date.now())) / 3600000;
  applyElapsed();
  window.splash?.go(0.45);
  scene = new Scene(stage);
  scene.lampOn = S.lampOn; scene.tvInfo = tvInfo; scene.onBounce = () => sound.play('bounce');
  const qh = new URLSearchParams(location.search).get('hour'); if (qh !== null) scene.forceHour = +qh;
  const qm = +QS.get('month'); if (qm >= 1 && qm <= 12) scene.forceMonth = qm; // ?month=1 shows winter
  await preload(); window.splash?.go(0.8);
  scene.setRoom('home', S.furn, S.plots);
  makePet(S.animal || 'cat');
  buildHud(); bindInput(); setupNet();
  brain = new Brain({ pet: () => pet, S: () => S, room: () => room, canAct, say, ballIdle: () => !!scene.ball && Math.abs(scene.ball.vx) < 1 && scene.ball.vy === 0, playBall: () => kickBall(true) });
  let seen = false; try { seen = !!sessionStorage.getItem('birga.seen'); sessionStorage.setItem('birga.seen', '1'); } catch { /* private window */ } window.splash?.done((seen || navigator.webdriver) && !QS.has('splash')); // the whole scene once a visit, not after every change of room
  if (!S.animal && startCode && net?.peek) first.accept(startCode, ok => (ok ? enterHome() : onboarding())); else if (!S.animal) onboarding(); else { if (QS.get('view') === 'pet') greet(); else goPet(); if (S.sleeping) goRoom('bed', true); }
  let last = performance.now();
  const loop = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; frame(dt); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  setInterval(() => { applyElapsed(); updateMeters(); updateNeeds(); growPlots(); if (hub?.open && !hub.busyDom?.()) hub.render(); save(); if (scene.stale() && canAct()) { scene.setRoom(room, S.furn, S.plots); afterBuild(); } }, 10000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); if (net?.pair && !net.pair.b && S.animal) net.card?.(petSnapshot()); if (CLOUD && !restarting) cloudSave(); } else { applyElapsed(); updateMeters(); } });
}
// warm the image cache so rooms appear complete
function preload() {
  const list = ['ball', 'sun', 'moon', 'cloud', 'heart', 'star', 'bell', 'ribbon', 'leaf', 'blossom', 'toilet', 'duck', 'bubbles', 'window', 'seedling', 'herb', 'drop', 'zzz'].map(FX)
    .concat(['1f4fa', '1f6cb-fe0f', '1fab4', '1f5bc-fe0f', '1f9f8', '1fa9e', '1f333'].map(c => `assets/furn/${c}.webp`)).concat(Object.keys(S.fridge).map(foodImg));
  return Promise.race([Promise.all(list.map(src => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = src; }))), new Promise(r => setTimeout(r, 4000))]);
}

function makePet(animalId) {
  if (pet) pet.destroy();
  const cfg = { ...ANIMALS.find(a => a.id === animalId) };
  pet = new Pet(cfg, scene.petLayer); sound.pet(cfg.id);
  pet.lang = S.lang; pet.mood = S.mood;
  pet.setOutfit({ hat: 'none', glasses: 'none', shirt: 'none', neck: 'none', back: 'none', ...S.outfit }, WARDROBE.find(w => w.slot === 'shirt').items);
  placePet(room);
  pet.on('sound', n => soundFor(n));
  pet.on('fx', k => petFx(k));
  if (S.sleeping && room === 'bed') layInBed(true);
}
function soundFor(n) { sound.pet(pet.cfg.id); sound.play(n); }
function placePet(r) {
  const sp = SPOTS[r]; pet.walk = null; pet.x = sp.x; pet.y = sp.y; pet.s = sp.s; pet.face = 1;
  pet.visible = !(S.sleeping && r !== 'bed');
}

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
    <button class="round" data-a="hub" aria-label="${t('us')}">${icon('l')}<span class="lab">${t('us')}</span></button>
    <button class="round" data-a="chat" id="chatbtn" aria-label="${t('chat')}">${icon('chat')}<span class="lab">${t('chat')}</span></button>
  </div>
  <div class="side r">
    <button class="round" data-a="furn" aria-label="${t('furniture')}">${icon('sofa')}<span class="lab">${t('furniture')}</span></button>
    <button class="round" data-a="wear" aria-label="${t('wardrobe')}">${icon('shirt')}<span class="lab">${t('wardrobe')}</span></button>
    <button class="round" data-a="games" aria-label="${t('games')}">${icon('game')}<span class="lab">${t('games')}</span></button>
    <button class="round" data-a="more" aria-label="${t('more')}" id="morebtn">${icon('more')}<span class="lab">${t('more')}</span></button>
  </div>
  <div class="hint" id="hint" style="opacity:0"></div>
  <div class="tools" id="tools"></div>
  <div class="nav" id="nav"></div>
  <div class="bubble" id="bubble"></div>
  <div id="marks"></div>
  <div class="sheet" id="sheet"><div class="card" id="card"></div></div>`;
  hud.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { sound.play('click'); haptic('light'); sideAction(b.dataset.a); }));
  $('#coinbtn').onclick = () => { sound.play('click'); openGames(); };
  $('#namebox').onclick = () => openMood();
  const navColors = { home: '#ff9f2e', kitchen: '#5ccf6b', bath: '#4aa8ff', bed: '#9b7be6', garden: '#3fb951' };
  $('#nav').innerHTML = ROOMS.map(r => `<button class="navb" data-r="${r}" aria-label="${t(r)}"><span class="fill"><i></i></span>${icon(r)}<b>${t(r)}</b><span class="pct"></span></button>`).join('');
  $('#nav').querySelectorAll('.navb').forEach(b => {
    b.style.setProperty('--c', navColors[b.dataset.r]);
    b.addEventListener('click', () => goRoom(b.dataset.r));
    let pt; b.addEventListener('pointerdown', () => { pt = setTimeout(() => b.classList.add('show'), 350); });
    ['pointerup', 'pointerleave'].forEach(e => b.addEventListener(e, () => { clearTimeout(pt); setTimeout(() => b.classList.remove('show'), 1200); }));
  });
  refreshHud(); updateMeters(); renderTools(); refreshBadge(unreadN);
}
function refreshHud() {
  if (!$('#coinn')) return;
  $('#coinn').textContent = S.coins;
  const L = levelOf(S.xp); $('#lvln').textContent = L;
  const a = lvlXp(L), b = lvlXp(L + 1); $('#xpring').setAttribute('stroke-dashoffset', 151 * (1 - (S.xp - a) / (b - a)));
  $('#petname').textContent = S.petName || ANIMALS.find(x => x.id === (S.animal || 'cat')).name;
  const m = MOODS.find(m => m.id === S.mood); $('#moodlbl').textContent = nm(m);
  const gb = $('#morebtn'); gb.querySelector('.badge')?.remove(); if (dailyReady()) gb.insertAdjacentHTML('beforeend', '<span class="badge">1</span>');
}
function meterVal(r) { const N = S.needs; return r === 'home' ? N.happy : r === 'kitchen' ? N.hunger : r === 'bath' ? N.hygiene : r === 'bed' ? N.energy : gardenMeter(); }
function gardenMeter() { const p = S.plots.filter(p => p.kind); if (!p.length) return 100; return 100 * p.filter(x => !x.needsWater).length / p.length; }
function meterColor(v) { return v >= 60 ? '#4cc764' : v >= 40 ? '#f5c542' : v >= 20 ? '#ff9a2e' : '#ff4a4a'; }
function updateMeters() {
  if (!$('#nav')) return;
  $('#nav').querySelectorAll('.navb').forEach(b => { const v = meterVal(b.dataset.r); const i = b.querySelector('.fill i'); i.style.height = clamp(v, 4, 100) + '%'; i.style.background = meterColor(v); b.querySelector('.pct').textContent = Math.round(v) + '%'; b.classList.toggle('on', b.dataset.r === room); b.classList.toggle('low', v < 30); });
}
function hint(text, ms = 3500) { const h = $('#hint'); if (!h) return; h.textContent = text; h.style.opacity = text ? 1 : 0; clearTimeout(hintTimer); hintTimer = setTimeout(() => h.style.opacity = 0, ms); }
function toast(html, ms = 2200) { const el = $('#toast'); el.innerHTML = html; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), ms); }
function haptic(k = 'light') { try { if (tg?.HapticFeedback) k === 'success' ? tg.HapticFeedback.notificationOccurred('success') : tg.HapticFeedback.impactOccurred(k); else navigator.vibrate?.(k === 'heavy' ? 30 : 10); } catch { /* no haptics */ } }

function say(key, ms = 2800, vars = {}) {
  const lines = LINES[key]; let text = lines ? pick(lines[S.lang] || lines.uz) : key;
  for (const k in vars) text = text.replace('{' + k + '}', vars[k]);
  const b = $('#bubble'); if (!b) return; b.textContent = text; b.classList.add('on');
  clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => b.classList.remove('on'), ms);
}
function positionOverlays() {
  const b = $('#bubble'); if (!b || !pet) return;
  const p = pet.point('top'); const s = scene.toScreen(p.x, p.y - 18); const ar = app.getBoundingClientRect();
  b.style.left = clamp(s.x, 120, ar.width - 120) + 'px'; b.style.top = clamp(s.y, 150, ar.height) + 'px';
  const marks = $('#marks'); if (room !== 'garden') { if (marks.innerHTML) marks.innerHTML = ''; return; }
  const now = Date.now();
  marks.innerHTML = S.plots.map((pl, i) => {
    if (!pl.kind) return '';
    const pp = scene.plotPos(i); const q = scene.toScreen(pp.x + 34, 500);
    let ic = 'drop', cls = '', sub = '';
    if (pl.stage >= 6) { ic = 'check'; cls = 'ready'; sub = t('ready'); }
    else if (!pl.needsWater) { ic = 'clock'; sub = Math.max(0, Math.ceil((pl.wateredAt + GROW_MS - now) / 1000)) + 's'; }
    return `<div class="plotmark ${cls}" style="left:${q.x}px;top:${q.y}px">${icon(ic)}<small>${sub}</small></div>`;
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
  if (after > before) { sound.play('levelup'); haptic('success'); pet.play('celebrate'); const h = pet.point('top'); scene.emit('star', h.x, h.y, 14, { spread: 80, size: 30 }); const g = []; if (house?.open) { const ids = Object.keys(FOOD); while (g.length < 2) { const id = pick(ids); if (!g.includes(id)) g.push(id); } for (const id of g) S.fridge[id] = (S.fridge[id] || 0) + 1; house.levelUp(after, g); } else toast(`<div style="font-size:22px">${t('levelUp')} ${after}</div><div class="price" style="justify-content:center"><span class="coin"></span>+100</div>`, 3000); addCoins(100); }
}
function need(k, d, quiet) {
  const before = S.needs[k]; S.needs[k] = clamp(before + d, 0, 100);
  if (shared.on) { shared.pending[k] = (shared.pending[k] || 0) + S.needs[k] - before; schedulePush(); }
  if (!quiet) { updateMeters(); save(); }
}

// ---------- rooms ----------
function goRoom(r, instant) {
  if (r === room && !instant) return;
  if (!instant) { sound.play('tab'); haptic('light'); }
  stopMusic(); tool = null; showerOn = false; clearCursor(); pet?.clearFoam?.();
  if (tvOn) { tvOn = false; pet?.stop('watchTv'); }
  const f = $('#fade'); f.classList.add('on');
  setTimeout(() => {
    room = r; scene.tvOn = false; scene.setRoom(r, S.furn, S.plots); afterBuild();
    placePet(r);
    if (S.sleeping && r === 'bed') layInBed(true);
    renderTools(); updateMeters(); trackPresence();
    f.classList.remove('on');
    if (!S.sleeping) pet.play(pick(['wave', 'happyTap']));
    roomHint();
    const mood = { winter: 'snowy', autumn: 'leafy' }[scene.season()];
    if (r === 'garden' && mood && !S.sleeping && Math.random() < 0.6) say(mood);
  }, instant ? 0 : 180);
}
// re-add per-room dynamic things after the scene was rebuilt
function afterBuild() {
  if (room === 'kitchen') setupPlates();
  if (room === 'bed') scene.setBlanket(!!S.sleeping);
  if (room === 'garden') scene.setPlots(S.plots);
}
function roomHint() {
  const h = { kitchen: t('tapFood'), bath: t('dragSponge'), bed: S.sleeping ? (S.lampOn ? t('lightsOff') : t('sleeping')) : '', garden: S.plots.some(p => p.kind) ? t('dragCan') : t('plantHere'), home: '' }[room];
  hint(h || '');
}
function renderTools() {
  const el = $('#tools'); if (!el) return;
  const b = (id, ic, label, on, badge) => `<button class="tool ${on ? 'on' : ''}" data-t="${id}">${icon(ic)}<b>${label}</b>${badge ? `<span class="badge">${badge}</span>` : ''}</button>`;
  let h = '';
  if (room === 'home') h = b('ball', 'ball', t('ball')) + b('music', 'music', t('music'), musicOn) + b('tv', 'tv', t('tv'), tvOn) + (tvOn ? b('ch', 'ch', t('channel')) + b('big', 'big', t('bigscreen')) : '');
  if (room === 'kitchen') { const n = Object.values(S.fridge).reduce((a, x) => a + x, 0); h = b('fridge', 'fridge', t('fridge'), false, n || '') + b('shop', 'cart', t('shop')); }
  if (room === 'bath') h = b('sponge', 'soap', t('soap'), tool === 'sponge') + b('shower', 'shower', t('shower'), tool === 'shower') + b('towel', 'towel', t('towel'), tool === 'towel') + b('toilet', 'toilet', t('toilet'), false, S.bladder > 60 ? '!' : '');
  if (room === 'bed') h = S.sleeping ? b('wake', 'sun', t('wake')) + b('lamp', 'lamp', t('lamp'), S.lampOn) : b('sleep', 'sleep', t('sleep')) + b('lamp', 'lamp', t('lamp'), S.lampOn);
  if (room === 'garden') h = b('seeds', 'seed', t('seeds')) + b('can', 'can', t('water'), tool === 'can');
  el.innerHTML = h;
  el.querySelectorAll('.tool').forEach(x => x.addEventListener('click', () => { sound.play('click'); haptic('light'); toolAction(x.dataset.t); }));
}
function toolAction(id) {
  brain?.interrupt();
  switch (id) {
    case 'ball': kickBall(); break;
    case 'music': musicOn = !musicOn; if (musicOn) { sound.startMusic('dance'); pet.play('dance'); } else stopMusic(); renderTools(); break;
    case 'tv': setTv(!tvOn); break;
    case 'ch': switchChannel(); break;
    case 'big': openBigTv(); break;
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
  brain?.interrupt();
  if (a === 'hub') return goHub();
  if (a === 'more') openMore();
  if (a === 'chat') chat?.show();
  if (a === 'mood') openMood();
  if (a === 'hug') { if (S.sleeping) return; pet.play('hug'); say('hug'); need('happy', 6); addXp(2); haptic('medium'); }
  if (a === 'photo') takePhoto();
  if (a === 'furn') openFurniture();
  if (a === 'wear') openWardrobe();
  if (a === 'games') openGames();
  if (a === 'gift') openDaily();
  if (a === 'settings') openSettings();
}
function openMore() {
  const L = [['hug', 'heart', { uz: 'Quchoq', ru: 'Обнять', en: 'Hug' }[S.lang]], ['mood', 'smile', t('mood')], ['photo', 'camera', t('photo')], ['gift', 'gift', t('gift')], ['settings', 'gear', t('settings')]];
  const card = sheet(t('more'), `<div class="more">${L.map(([a, ic, l]) => `<button data-m="${a}">${icon(ic)}<b>${l}</b>${a === 'gift' && dailyReady() ? '<span class="badge">1</span>' : ''}</button>`).join('')}</div>`);
  card.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { closeSheet(); sideAction(b.dataset.m); });
}
// ---------- "Biz" board and pet view ----------
function goHub(silent) { if (!hub || hub.open) return; house?.hide(); brain?.interrupt(); stopMusic(); if (tvOn) setTv(false); if (!silent) sound.play('tab'); hub.show(); backBtn(false); }
function goPet(cat) { if (!house || house.open) return; hub?.hide(); chat?.open && chat.hide(); sound.play('tab'); house.show(cat || undefined); backBtn(true); }
const line = k => pick(LINES[k]?.[S.lang] || LINES[k]?.uz || ['']);
function houseMenu(x) {
  if (x === 'us') us.show();
  if (x === 'rooms') rooms.show();
  if (x === 'gems') pay.show(); if (x === 'kgift') pay.present();
  if (x === 'talkwin') { addCoins(10); addXp(4); }
  if (x === 'coins' || x === 'games') openGames();
  if (x === 'shop') openFoodShop();
  if (x === 'gift') openDaily();
  if (x === 'wear') openWardrobe();
  if (x === 'furn') { room = 'home'; openFurniture(); }
  if (x === 'photo') takePhoto();
  if (x === 'invite') first?.offer();
}
function setAsleep(on) { // bedtime and waking from the house: same effects as in the old bedroom
  if (on === !!S.sleeping) return;
  if (on) { S.sleeping = Date.now(); S.lampOn = false; sharedSet({ sleeping: S.sleeping, lampOn: false }); sendAct('sleep', { img: FX('zzz') }); addXp(4); }
  else { const min = (Date.now() - S.sleeping) / 60000; S.sleeping = null; S.lampOn = true; sharedSet({ sleeping: null, lampOn: true }); sendAct('wake', { img: FX('sun') }); if (min > 1) addXp(10); }
  save(); trackPresence();
}
function waterPot(i) { const p = S.plots[i]; if (!p?.needsWater) return; p.needsWater = false; p.wateredAt = Date.now(); plotSync(i); need('happy', 2); addXp(3); sound.play('grow'); haptic('light'); save(); }
function backBtn(on) { try { on ? tg?.BackButton.show() : tg?.BackButton.hide(); } catch { /* old client */ } }
function stopMusic() { if (musicOn) { musicOn = false; sound.stopMusic(); pet?.stop('dance'); renderTools(); } }

// ---------- TV ----------
function setTv(on) {
  tvOn = on; scene.setTv(on); sound.play('lamp');
  if (on) { pet.play('watchTv'); hint(t('tvHint')); toast(`${t('channel')}: ${t('ch_' + TV_CHANNELS[scene.tvChannel])}`); }
  else pet.stop('watchTv');
  renderTools();
}
function switchChannel() { if (!tvOn) return setTv(true); const ch = scene.nextChannel(); sound.play('tab'); toast(`${t('channel')}: ${t('ch_' + ch)}`); if (Math.random() < 0.5) { pet.play('laugh'); say('tv'); } }
function tvInfo() {
  const d = new Date(); const days = Math.max(1, Math.ceil((Date.now() - (S.created || Date.now())) / 86400000));
  return { clock: d.toTimeString().slice(0, 5), line1: `${t('together')}: ${days} ${t('days')}`, line2: `${S.petName || ''} · ${nm(MOODS.find(m => m.id === S.mood))}` };
}
let bigTv = null;
function openBigTv() {
  const card = sheet(`${icon('tv', 'style="width:26px;height:26px;color:var(--orange2)"')} Birga TV`, `<div class="bigtv"><svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice"><g id="bigtvg"></g></svg></div>
    <div class="tabs chs">${TV_CHANNELS.map((c, i) => `<button data-c="${i}" class="${i === scene.tvChannel ? 'on' : ''}">${t('ch_' + c)}</button>`).join('')}</div>`, () => { bigTv = null; }, true);
  bigTv = new TvRender(card.querySelector('#bigtvg'), tvInfo); bigTv.set(TV_CHANNELS[scene.tvChannel]);
  card.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { scene.tvChannel = +b.dataset.c - 1; switchChannel(); openBigTv(); });
}

// ---------- greetings & needs ----------
function greet() {
  setTimeout(() => {
    if (S.sleeping) return; pet.play('wave');
    const h = scene.hour();
    if (awayHours > 3) say('missed', 3200, { h: Math.round(awayHours) });
    else if (S.tgName) say((S.lang === 'ru' ? 'Привет, ' : S.lang === 'en' ? 'Hi, ' : 'Salom, ') + S.tgName + '!');
    else if (h >= 5 && h < 11) say('morning'); else if (h >= 22 || h < 5) say('night'); else say('hello');
  }, 900);
}
function updateNeeds() {
  if (!pet || S.sleeping) return;
  const N = S.needs;
  pet.need = N.hunger < 35 ? 'hungry' : N.hygiene < 35 ? 'dirty' : N.energy < 25 ? 'sleepy' : null;
  pet.setDirty(N.hygiene < 35 ? 1 : 0);
  if (N.energy < 25 && Math.random() < 0.3) { pet.play('yawn'); say('sleepy'); }
  else if (N.hunger < 30 && Math.random() < 0.3) say('hungry');
  else if (N.hygiene < 30 && Math.random() < 0.3) say('dirty');
  else if (N.happy < 30 && Math.random() < 0.3) say('bored');
}

// ---------- input ----------
let down = null;
const HEAD_PARTS = ['head', 'eye', 'ear', 'nose', 'muzzle']; // stroking these is petting; dragging the body lifts the pet
function bindInput() {
  scene.svg.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
}
function partAt(e) { const el = document.elementFromPoint(e.clientX, e.clientY); if (!el || !el.closest('.pet')) return null; const p = el.closest('[data-part]'); return p ? p.dataset.part : 'body'; }
function setCursor(name, x, y, w = 64) {
  if (!cursor) { cursor = document.createElementNS(NS, 'image'); cursor.setAttribute('pointer-events', 'none'); scene.top.appendChild(cursor); }
  if (cursor._n !== name) { cursor._n = name; cursor.setAttribute('href', name === 'towel' ? '' : FX(name)); cursor.innerHTML = ''; }
  cursor.setAttribute('width', w); cursor.setAttribute('height', w); cursor.setAttribute('x', x - w / 2); cursor.setAttribute('y', y - w / 2);
  if (name === 'towel') { cursor.setAttribute('href', 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M8 12 h48 v40 q0 6 -6 6 h-36 q-6 0 -6 -6z" fill="#ff9ab8" stroke="#d9708e" stroke-width="3"/><path d="M8 24 h48 M8 44 h48" stroke="#fff" stroke-width="4"/></svg>')); }
}
function clearCursor() { cursor?.remove(); cursor = null; }
function onDown(e) {
  sound.unlock(); brain?.interrupt();
  if (falling) return;
  const p = scene.toScene(e.clientX, e.clientY);
  down = { x: e.clientX, y: e.clientY, sx: p.x, sy: p.y, t: performance.now(), moved: 0, hold: null };
  if (e.target.closest?.('[data-hot="showerHead"]')) { dragging = { kind: 'shower' }; tool = 'shower'; renderTools(); return; }
  if (room === 'bath' && tool && tool !== 'shower') { dragging = { kind: tool }; toolDrag(e, p); return; }
  if (room === 'bath' && tool === 'shower') { dragging = { kind: 'shower' }; toolDrag(e, p); return; }
  if (room === 'garden' && tool === 'can') { dragging = { kind: 'can' }; toolDrag(e, p); return; }
  const foodEl = e.target.closest?.('[data-food]');
  if (foodEl) { const f = foods.find(x => x.el === foodEl); if (f && !f.eating) { dragging = { kind: 'food', f }; pet.lookAt(p.x, p.y); return; } }
  const hotEl = e.target.closest?.('[data-hot]'); const part = e.target.closest?.('.pet') ? (e.target.closest('[data-part]')?.dataset.part || 'body') : null;
  if (part) { down.part = part; down.hold = setTimeout(() => { if (down && down.moved < 12 && !S.sleeping) { pet.play('hug'); say('hug'); need('happy', 5); haptic('medium'); down.held = true; } }, 650); return; }
  if (hotEl) {
    const k = hotEl.dataset.hot;
    if (k === 'showerHead') { dragging = { kind: 'shower' }; tool = 'shower'; renderTools(); return; }
    if (k === 'can') { dragging = { kind: 'can' }; tool = 'can'; renderTools(); toolDrag(e, p); return; }
    if (k === 'ball') { dragging = { kind: 'ball', start: p }; return; }
    down.hot = k;
  }
}
function onMove(e) {
  if (!scene) return;
  const p = scene.toScene(e.clientX, e.clientY);
  if (pet && !S.sleeping && (down || dragging)) pet.lookAt(p.x, p.y);
  if (!down) return;
  down.moved = Math.max(down.moved, Math.hypot(e.clientX - down.x, e.clientY - down.y));
  if (dragging) { if (dragging.kind === 'food') moveFood(dragging.f, p); else if (dragging.kind === 'pet') movePet(p); else if (dragging.kind !== 'ball') toolDrag(e, p); return; }
  if (down.part && !HEAD_PARTS.includes(down.part) && down.moved > 18 && !S.sleeping && !down.held) { startPickup(p); return; }
  if (HEAD_PARTS.includes(down.part) && down.moved > 25 && !S.sleeping) { if (!pet.has('rub')) { pet.play('rub'); sound.play('purr'); need('happy', 2); if (Math.random() < 0.3) say('rub'); } clearTimeout(down.hold); if (Math.random() < 0.15) scene.emit('heart', p.x, p.y - 20, 1, { size: 22, spread: 10 }); }
}
function onUp(e) {
  if (!down) return;
  const p = scene.toScene(e.clientX, e.clientY); const dt = performance.now() - down.t;
  clearTimeout(down.hold); pet?.stop('rub');
  if (dragging) {
    if (dragging.kind === 'pet') dropPet();
    if (dragging.kind === 'food') releaseFood(dragging.f, p);
    if (dragging.kind === 'ball') { const dx = p.x - dragging.start.x, dy = p.y - dragging.start.y; if (Math.hypot(dx, dy) > 15) flickBall(dx * 6, Math.min(-200, dy * 8)); else kickBall(); }
    if (dragging.kind === 'shower') showerOn = false;
    if (['sponge', 'towel', 'can'].includes(dragging.kind)) clearCursor();
    dragging = null; down = null; return;
  }
  const tap = dt < 350 && down.moved < 14;
  if (tap && down.part && !down.held) petTap(down.part);
  else if (tap && down.hot) hotTap(down.hot);
  down = null;
}
function petTap(part) {
  if (S.sleeping) { pet.play('peek'); say('light'); sound.play('annoyed'); return; }
  const now = performance.now(); lastTap = lastTap.filter(x => now - x < 3000); lastTap.push(now);
  if (lastTap.length >= 6) { lastTap = []; pet.play('annoyed'); say('annoyed'); return; }
  haptic('light');
  switch (part) {
    case 'head': case 'eye': pet.play(pick(['happyTap', 'happyTap', 'jump'])); need('happy', 2); break;
    case 'ear': pet.play('earTwitch'); sound.play('meow'); break;
    case 'nose': case 'muzzle': pet.play('sneeze'); break;
    case 'belly': case 'body': if (!pet.has('tickle')) { pet.tickle(); say('tickle'); } need('happy', 3); break;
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
  else if (k === 'tv') { if (tvOn) switchChannel(); else setTv(true); }
  else if (k === 'duck') { sound.play('pop'); const d = scene.svg.querySelector('#duck'); d?.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(0)' }], { duration: 300, transformOrigin: '330px 480px' }); pet.play('laugh'); }
  else if (k === 'toy' || k === 'plant' || k === 'decor' || k === 'tree') { sound.play('pop'); pet.play('happyTap'); pet.lookAt(down.sx, down.sy); }
  else if (k === 'snowman') { sound.play('pop'); scene.emit('snow', 340, 420, 6, { spread: 40, vy: -40, size: 22, life: 1.4 }); scene.svg.querySelector('#snowman')?.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0)' }], { duration: 500 }); pet.lookAt(340, 420); pet.play('laugh'); need('happy', 1); }
  else if (k === 'window') { pet.play('think'); }
  else if (k?.startsWith('plot')) plotTap(+k.slice(4));
}
function petFx(k) {
  const h = pet.point('head'), m = pet.point('mouth'), top = pet.point('top');
  if (k === 'stars') scene.emit('star', top.x, top.y, 4, { spread: 50, size: 24 });
  if (k === 'sneeze') scene.emit('puff', m.x + 30 * pet.face, m.y, 5, { vx: 120 * pet.face, vy: -20, size: 30, life: 0.7 });
  if (k === 'hearts') scene.emit('heart', top.x, top.y, 7, { spread: 60, size: 28 });
  if (k === 'yum') scene.emit('yum', top.x, top.y, 3, { spread: 40, size: 30 });
  if (k === 'anger') scene.emit('anger', h.x + 60 * pet.s / 0.6, h.y - 70, 1, { jitter: 0, vy: -10, size: 44, life: 1.2, spin: 0 });
  if (k === 'confetti') scene.emit('confetti', top.x, top.y - 20, 30, { spread: 60, vy: -260, jitter: 160, gravity: 500, life: 1.8 });
  if (k === 'fire') scene.emit('fire', m.x, m.y + 10, 6, { vx: 0, vy: -90, jitter: 50, size: 30, life: 0.8 });
  if (k === 'snow') scene.emit('snow', top.x, top.y, 6, { spread: 70, vy: 30, size: 22, life: 1.6 });
  if (k === 'shake') scene.emit('drop', h.x, h.y + 40, 24, { spread: 60, vy: -120, jitter: 220, gravity: 600, size: 10, life: 0.9 });
  if (k === 'mail') scene.emit('mail', top.x + 60, top.y, 1, { jitter: 0, vy: -30, size: 48, life: 1.6, spin: 0 });
  if (k === 'think') scene.emit('think', top.x + 50, top.y - 10, 1, { jitter: 0, vy: -10, size: 50, life: 1.8, spin: 0 });
}

// ---------- pick up and drop (Talking Tom style) ----------
function startPickup(p) {
  clearTimeout(down.hold); brain?.interrupt(); pet.walk = null; pet.stop('rub');
  dragging = { kind: 'pet', ox: pet.x - p.x, oy: pet.y - p.y, lt: performance.now(), vx: 0, vy: 0, shake: 0, sdir: 0 };
  pet.play('dangle'); sound.play('question'); haptic('light');
}
function movePet(p) {
  const d = dragging, now = performance.now(), dts = Math.max(0.008, (now - d.lt) / 1000), floor = SPOTS[room].y;
  const nx = clamp(p.x + d.ox, 40, 360), ny = clamp(p.y + d.oy, 70 + 372 * pet.s, floor);
  const vx = (nx - pet.x) / dts, vy = (ny - pet.y) / dts;
  if (Math.abs(vx) > 350) { const dir = Math.sign(vx); if (d.sdir && dir !== d.sdir) d.shake++; d.sdir = dir; }
  d.vx = d.vx * 0.4 + vx * 0.6; d.vy = d.vy * 0.4 + vy * 0.6; d.lt = now;
  pet.x = nx; pet.y = ny;
  if (d.shake >= 6 && !d.told) { d.told = true; pet.play('scared'); setTimeout(() => dragging?.kind === 'pet' && pet.play('dangle'), 500); say('annoyed'); }
}
function dropPet() {
  const d = dragging; pet.stop('dangle'); pet.stop('scared');
  falling = { vx: clamp(d.vx, -900, 900), vy: clamp(d.vy, -700, 700), shake: d.shake, h: SPOTS[room].y - pet.y };
  if (falling.h < 4 && Math.abs(falling.vy) < 50) land();
}
function fallTick(dt) {
  if (!falling) return; const f = falling, floor = SPOTS[room].y;
  f.vy += 2600 * dt; f.vx *= Math.pow(0.25, dt);
  pet.x += f.vx * dt; if (pet.x < 40 || pet.x > 360) { pet.x = clamp(pet.x, 40, 360); f.vx *= -0.5; }
  pet.y += f.vy * dt; f.h = Math.max(f.h, floor - pet.y);
  if (pet.y >= floor) { pet.y = floor; land(); }
}
function land() {
  const f = falling; falling = null;
  pet.play('land'); sound.play('bounce'); haptic('medium');
  scene.emit('puff', pet.x, pet.y - 6, 4, { spread: 50, spreadY: 4, vy: -30, jitter: 40, size: 26, life: 0.6 });
  const rough = f.h > 260 || f.shake >= 6;
  setTimeout(() => { if (falling || dragging) return; if (rough) { pet.play('dizzy'); petFx('stars'); } else pet.play(pick(['happyTap', 'laugh'])); }, 560);
  need('happy', rough ? -2 : 2); addXp(1);
}
// the brain may act only when the player is not busy with the pet
function canAct() {
  if (dress?.open || decor?.open) return false;
  return !S.sleeping && !onbOpen && !down && !dragging && !falling && !tvOn && !musicOn && !bigTv && !document.hidden
    && !$('#sheet')?.classList.contains('on') && !chat?.open && !document.querySelector('.mg')
    && !(room === 'bath' && (tool || showerOn || pet.wet > 0 || pet.foamCount() > 0)) && !(room === 'garden' && tool)
    && !foods.some(f => f.eating);
}

// ---------- living room ----------
function kickBall(auto) { // auto: the pet's own idea, a touch cancels it
  const b = scene.ball; if (!b || pet.walk) return;
  const ep = brain?.epoch, ok = () => room === 'home' && !dragging && !falling && !S.sleeping && (!auto || brain.epoch === ep);
  const go = (x, done) => { pet.walkTo(x, done); pet.walk.auto = !!auto; };
  const side = b.x > pet.x ? -1 : 1;
  go(b.x + side * 70, () => {
    if (!ok()) return; pet.face = -side; pet.play('kick');
    setTimeout(() => {
      if (!ok()) return;
      flickBall(-side * (300 + Math.random() * 300), -420 - Math.random() * 200); sound.play('kick'); need('happy', 4); addXp(2);
      setTimeout(() => { if (ok() && !pet.walk) go(SPOTS.home.x, () => pet.play('happyTap')); }, 900);
    }, 250);
  });
}
function flickBall(vx, vy) { const b = scene.ball; if (!b) return; b.vx = vx; b.vy = vy; sound.play('kick'); pet.play('scared'); setTimeout(() => pet.play('laugh'), 600); need('happy', 3); }

// ---------- kitchen & food ----------
function fridgeList() { return Object.entries(S.fridge).filter(([, n]) => n > 0).map(([id]) => id).filter(id => FOOD[id]); }
function setupPlates() {
  const list = fridgeList();
  S.plates = (S.plates || []).filter(id => S.fridge[id] > 0);
  for (const id of list) { if (S.plates.length >= 3) break; if (!S.plates.includes(id)) S.plates.push(id); }
  clearFoods();
  S.plates.forEach((id, i) => {
    const pl = scene.plates[i]; const el = document.createElementNS(NS, 'image');
    el.setAttribute('href', foodImg(id)); el.setAttribute('width', 76); el.setAttribute('height', 76); el.dataset.food = id; el.style.cursor = 'grab';
    if (FOOD[id].filter) el.style.filter = FOOD[id].filter;
    scene.front.appendChild(el);
    const f = { id, el, home: { x: pl.x, y: pl.y }, x: pl.x, y: pl.y, sc: 1 }; placeFood(f); foods.push(f);
    if (pet.cfg.fav?.includes(id)) { const hrt = document.createElementNS(NS, 'image'); hrt.setAttribute('href', FX('heart')); hrt.setAttribute('width', 22); hrt.setAttribute('height', 22); hrt.setAttribute('x', pl.x + 18); hrt.setAttribute('y', pl.y - 40); hrt.setAttribute('pointer-events', 'none'); scene.front.appendChild(hrt); f.heart = hrt; }
  });
  if (!list.length) hint(t('fridgeEmpty'), 4000);
}
function placeFood(f) { const w = 66 * f.sc; f.el.setAttribute('x', (f.x - w / 2).toFixed(1)); f.el.setAttribute('y', (f.y - w / 2).toFixed(1)); f.el.setAttribute('width', w.toFixed(1)); f.el.setAttribute('height', w.toFixed(1)); }
function clearFoods() { foods.forEach(f => { f.el.remove(); f.heart?.remove(); }); foods = []; }
function nearMouth(x, y) { const m = pet.point('mouth'); return Math.hypot(x - m.x, y - m.y) < 70; }
function moveFood(f, p) {
  f.x += (p.x - f.x) * 0.7; f.y += (p.y - 20 - f.y) * 0.7; placeFood(f); f.heart?.remove(); f.heart = null;
  pet.lookAt(f.x, f.y);
  if (nearMouth(f.x, f.y) && !pet.has('eatOpen')) pet.play('eatOpen'); else if (!nearMouth(f.x, f.y)) pet.stop('eatOpen');
}
function releaseFood(f) {
  pet.stop('eatOpen');
  if (nearMouth(f.x, f.y) || down.moved < 14) eat(f);
  else animateFood(f, f.home.x, f.home.y, 1, 0.25);
}
function animateFood(f, x, y, sc, dur, done) { const fx0 = f.x, fy0 = f.y, s0 = f.sc; let tt = 0; const step = () => { tt += 1 / 60; const k = Math.min(1, tt / dur), e = 1 - Math.pow(1 - k, 3); f.x = fx0 + (x - fx0) * e; f.y = fy0 + (y - fy0) * e; f.sc = s0 + (sc - s0) * e; placeFood(f); if (k < 1) requestAnimationFrame(step); else done && done(); }; step(); }
function eat(f) {
  if (S.needs.hunger >= 98) { pet.play('reactNo'); say('full'); animateFood(f, f.home.x, f.home.y, 1, 0.25); return; }
  f.eating = true; const def = FOOD[f.id]; const isDrink = def.cat === 'drink' || def.react === 'drink';
  const m = pet.point('mouth'); pet.play('eatOpen');
  animateFood(f, m.x, m.y + 8, 0.8, 0.22, () => {
    pet.stop('eatOpen'); pet.play(isDrink ? 'drink' : 'chew');
    let bites = 0;
    const bite = () => { bites++; f.sc *= 0.62; placeFood(f); if (!isDrink) { const mm = pet.point('mouth'); scene.emit('crumb', mm.x, mm.y + 14, 4, { spread: 16, vy: 40, jitter: 60, gravity: 500, size: 7, life: 0.8, color: '#e8b06a' }); } if (bites < 3) setTimeout(bite, 420); else done(); };
    setTimeout(bite, 300);
    const done = () => {
      f.el.remove(); foods = foods.filter(x => x !== f);
      pet.play('swallow');
      S.fridge[f.id] = Math.max(0, (S.fridge[f.id] || 0) - 1);
      const fav = pet.cfg.fav?.includes(f.id);
      need('hunger', def.food); S.bladder = clamp(S.bladder + (isDrink ? 18 : 10), 0, 100); S.fed++;
      const react = fav ? 'reactLove' : ({ sour: 'reactSour', spicy: 'reactSpicy', cold: 'reactCold', drink: 'reactDrink', big: 'reactBig', veg: 'reactVeg', sweet: 'reactLove', yum: 'reactYum' }[def.react] || 'reactYum');
      setTimeout(() => { pet.play(react); say(fav ? 'fav' : ({ sour: 'sour', spicy: 'spicy', cold: 'cold', big: S.needs.hunger > 90 ? 'full' : 'yum' }[def.react] || 'yum')); }, 450);
      if (fav) { need('happy', 8); addCoins(6, scene.toScreen(m.x, m.y)); }
      if (S.needs.hunger > 95) setTimeout(() => say('full'), 2600);
      addXp(4); if (pet.need === 'hungry') { addCoins(8); pet.need = null; }
      sendAct('feed', { f: f.id, img: foodImg(f.id) });
      if (S.bladder > 60) setTimeout(() => say(t('wantsToilet')), 3600);
      save(); renderTools();
      setTimeout(() => { if (room === 'kitchen') { S.plates = S.plates.filter(id => S.fridge[id] > 0); setupPlates(); } }, 1400);
    };
  });
}

// ---------- bath ----------
let soaped = new Set();
function toolDrag(e, p) {
  if (dragging.kind === 'sponge') {
    setCursor('sponge', p.x, p.y, 70);
    const part = partAt(e);
    if (part && Math.random() < 0.8 && pet.foamCount() < 120) { soaped.add(pet.addFoam(p.x, p.y)); if (Math.random() < 0.15) { sound.play('scrub'); if (!pet.busy()) pet.play('washGiggle'); } if (Math.random() < 0.06) scene.emit('bubble', p.x, p.y, 1, { size: 20, vy: -40, life: 2 }); }
  } else if (dragging.kind === 'towel') {
    setCursor('towel', p.x, p.y, 74);
    if (partAt(e) && pet.wet > 0) { pet.setWet(pet.wet - 0.02); if (Math.random() < 0.1) sound.play('scrub'); if (pet.wet <= 0) { pet.play('shake'); const h = pet.point('head'); scene.emit('sparkle', h.x, h.y, 10, { spread: 90, size: 28 }); setTimeout(() => { pet.play('celebrate'); say(t('clean')); addCoins(10); addXp(8); }, 1200); tool = null; clearCursor(); renderTools(); } }
  } else if (dragging.kind === 'shower') {
    showerOn = true; scene.shower.x = clamp(p.x + 30, 80, 380); scene.shower.y = clamp(p.y - 40, 200, 400);
    scene.svg.querySelector('#showerHead')?.setAttribute('transform', `translate(${scene.shower.x} ${scene.shower.y})`);
  } else if (dragging.kind === 'can') {
    setCursor('can', p.x, p.y, 1); const can = scene.svg.querySelector('#can'); can?.setAttribute('transform', `translate(${clamp(p.x - 20, 20, 380)} ${clamp(p.y - 30, 380, 600)}) rotate(-25)`); dragging.cx = clamp(p.x - 20, 20, 380) + 40; dragging.cy = clamp(p.y - 30, 380, 600) - 18;
  }
}
function showerTick(dt) {
  if (!showerOn || room !== 'bath') return;
  const sx = scene.shower.x - 34, sy = scene.shower.y + 8;
  scene.emit('drop', sx, sy, 3, { spread: 26, spreadY: 2, vy: 380, jitter: 30, gravity: 400, size: 8, life: 0.8, floor: 600 });
  if (Math.random() < 0.08) sound.play('water');
  const rinsed = pet.rinseFoam(sx, 55);
  if (Math.abs(pet.x - sx) < 110) { pet.setWet(Math.min(1, pet.wet + dt * 0.8)); if (!pet.has('showerFace') && Math.random() < 0.02) { pet.play('showerFace'); if (Math.random() < 0.3) say('water'); } }
  if (rinsed && !pet.foamCount() && soaped.size) finishWash();
}
function finishWash() {
  need('hygiene', 25 + soaped.size * 12); addXp(10); addCoins(10 + soaped.size * 3); sendAct('wash', { img: FX('soap') });
  pet.play('celebrate'); const h = pet.point('head'); scene.emit('sparkle', h.x, h.y, 10, { spread: 90, size: 28 }); hint(t('dragTowel')); tool = 'towel'; renderTools(); soaped.clear(); pet.setDirty(0);
}
function goToilet() {
  if (S.sleeping || pet.walk) return;
  if (room !== 'bath') return goRoom('bath');
  pet.walkTo(70, () => {
    const scr = document.createElementNS(NS, 'g'); scr.innerHTML = `<path d="M-30 380 h200 v260 h-200z" fill="#ffb3c9"/><g fill="#ff8fb0">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${-30 + i * 34}" y="380" width="16" height="260"/>`).join('')}</g><path d="M-36 376 h212" stroke="#bfc9d4" stroke-width="8" stroke-linecap="round"/><text x="70" y="520" font-size="44" font-weight="900" text-anchor="middle" fill="#fff" font-family="Nunito,sans-serif">…</text>`; scene.top.appendChild(scr);
    pet.play('toilet');
    setTimeout(() => { sound.play('flush'); scene.emit('bubble', 60, 470, 8, { spread: 30, size: 22 }); }, 2000);
    setTimeout(() => { scr.remove(); S.bladder = 0; need('hygiene', 5); addXp(4); addCoins(5); pet.walkTo(SPOTS.bath.x, () => pet.play('happyTap')); renderTools(); }, 2800);
  });
}

// ---------- bedroom ----------
function startSleep() {
  if (S.sleeping) return;
  if (room !== 'bed') { goRoom('bed'); setTimeout(startSleep, 450); return; }
  pet.play('yawn'); sound.play('yawn');
  setTimeout(() => { pet.play('jump'); setTimeout(() => { S.sleeping = Date.now(); save(); layInBed(false); sharedSet({ sleeping: S.sleeping }); sendAct('sleep', { img: FX('zzz') }); }, 450); }, 1500);
}
function layInBed() {
  pet.walk = null; pet.x = 205; pet.s = 0.58; pet.y = 470 + 255 * pet.s; pet.face = 1; pet.visible = true;
  scene.setBlanket(true); pet.play('sleep'); renderTools();
  if (S.lampOn) setTimeout(() => { if (S.sleeping && S.lampOn) { pet.play('peek'); say('light'); hint(t('lightsOff')); } }, 1200);
}
function wakeUp() {
  if (!S.sleeping) return;
  const slept = (Date.now() - S.sleeping) / 60000; S.sleeping = null; sharedSet({ sleeping: null }); sendAct('wake', { img: FX('sun') });
  scene.setBlanket(false); pet.stop('sleep'); placePet('bed'); pet.play('yawn');
  if (slept > 1) { addXp(10); toast(`${t('energy')}: ${Math.round(S.needs.energy)}%`); }
  if (!S.lampOn) toggleLamp(true);
  save(); renderTools(); hint('');
}
function toggleLamp(silent) {
  S.lampOn = !S.lampOn; scene.setLamp(S.lampOn); sound.play('lamp'); haptic('light'); save(); renderTools(); sharedSet({ lampOn: S.lampOn });
  if (silent === true) return;
  if (S.sleeping) {
    if (S.lampOn) { pet.play(pick(['peek', 'hideBlanket', 'annoyed'])); say('light'); }
    else { pet.play('sleep'); setTimeout(() => sound.play('snore'), 800); hint(t('sleeping')); }
  }
}

// ---------- garden ----------
function plotTap(i) {
  const p = S.plots[i], price = i >= S.beds ? BED_PRICE[S.beds] : 0;
  if (price) { if (S.coins < price) { sound.play('error'); toast(t('notEnough')); return; } S.coins -= price; S.beds++; sound.play('buy'); toast(t('newBed')); addXp(6); save(); refreshHud(); return; }
  if (!p.kind) return openSeeds(i); if (p.stage >= 6) return harvest(i); if (p.needsWater) return waterPot(i);
  toast(t('growIn').replace('{n}', Math.max(1, Math.ceil((p.wateredAt + growMs(p) - Date.now()) / 60000)))); sound.play('pop');
}
const growMs = p => PLANTS.find(x => x.id === p.kind)?.ms || GROW_MS;
// the garden is shared: every change of a bed travels as a hidden row, the newest one wins
function plotSync(i) { const p = S.plots[i]; p.ut = Date.now(); if (net?.ready && net.pair?.b) net.send('act', JSON.stringify({ w: 'gp', i: 'g' + p.ut.toString(36) + i, s: i, k: p.kind || '', g: p.stage, n: p.needsWater ? 1 : 0, t: p.wateredAt || 0, u: p.ut })).catch(() => {}); }
function plotRow(m) {
  let e; try { e = JSON.parse(m.body); } catch { return false; } const i = e.s; if (e.w !== 'gp' || !Number.isInteger(i) || i < 0 || i > 8 || !(e.u > (S.plots[i].ut || 0)) || e.u > Date.now() + 6e5) return false;
  if (e.k && !PLANTS.some(x => x.id === e.k)) return false; S.plots[i] = e.k ? { kind: e.k, stage: clamp(e.g | 0, 0, 6), needsWater: !!e.n, wateredAt: +e.t || 0, ut: e.u } : { kind: null, stage: -1, ut: e.u }; S.beds = Math.max(S.beds, i + 1); return true;
}
function gardenGift(k) { // the apple tree gives an apple every 36 minutes, the hive honey every four hours
  const now = Date.now(); if (k === 'tree') { const n = Math.min(5, Math.floor((now - (S.tree || 0)) / (TREE_MS / 5))); if (!n) { toast(t('treeWait')); return 0; } S.tree = now; S.fridge.apple = (S.fridge.apple || 0) + n; toast(`+${n} ${nm(FOOD.apple.name)}`); }
  else { if (now - (S.hive || 0) < HIVE_MS) { toast(t('hiveWait')); sound.play('pop'); return 0; } S.hive = now; S.fridge.honey = (S.fridge.honey || 0) + 2; toast(`+2 ${nm(FOOD.honey.name)}`); }
  sound.play('gift'); addXp(5); save(); return 1;
}
function plantSeed(i, kind) {
  const def = PLANTS.find(x => x.id === kind);
  if (S.coins < def.price) { sound.play('error'); toast(t('notEnough')); return; }
  S.coins -= def.price; S.plots[i] = { kind, stage: 0, needsWater: true, wateredAt: 0 }; plotSync(i); save(); refreshHud();
  scene.setPlots(S.plots); sound.play('grow'); const pp = scene.plotPos(i); scene.emit('sparkle', pp.x, pp.y, 6, { spread: 40, size: 24 }); hint(t('dragCan')); updateMeters();
}
function waterTick() {
  if (room !== 'garden' || dragging?.kind !== 'can' || !dragging.cx) return;
  const x = dragging.cx, y = dragging.cy;
  scene.emit('drop', x, y, 2, { spread: 6, vx: 60, vy: 60, jitter: 30, gravity: 700, size: 8, life: 0.6, floor: 600 });
  S.plots.forEach((p, i) => { if (!p.kind || !p.needsWater) return; const pp = scene.plotPos(i); if (Math.abs(pp.x - (x + 30)) < 55) { p.water = (p.water || 0) + 1; if (p.water > 30) { p.water = 0; p.needsWater = false; p.wateredAt = Date.now(); need('happy', 2); addXp(3); sound.play('grow'); scene.emit('sparkle', pp.x, pp.y, 6, { spread: 40, size: 24 }); pet.play('water'); scene.setPlots(S.plots); save(); updateMeters(); } } });
}
function growPlots() {
  const now = Date.now(); let changed = false;
  S.plots.forEach(p => { if (p.kind && !p.needsWater && p.stage < 6 && now - p.wateredAt >= growMs(p)) { p.stage++; p.needsWater = p.stage < 6; changed = true; if (p.stage === 6 && room === 'garden') { say('flower'); pet.play('celebrate'); } } });
  if (changed) { scene.setPlots(S.plots); save(); updateMeters(); }
}
function harvest(i) {
  const p = S.plots[i], def = PLANTS.find(x => x.id === p.kind); const pp = scene.plotPos(i);
  addCoins(def.reward, scene.toScreen(pp.x, pp.y)); addXp(10);
  if (def.food) { S.fridge[def.food] = (S.fridge[def.food] || 0) + def.yield; toast(`+${def.yield} ${nm(FOOD[def.food].name)}`); }
  scene.emit('sparkle', pp.x, pp.y, 12, { spread: 50, size: 26 }); scene.emit('heart', pp.x, pp.y, 4, { size: 24 }); pet.play('celebrate');
  S.plots[i] = { kind: null, stage: -1 }; plotSync(i); scene.setPlots(S.plots); save(); updateMeters(); sound.play('gift');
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
function closeSheet() { const sh = $('#sheet'); sh.classList.remove('on'); if (!chat?.open) backBtn(!!hub && !hub.open && !onbOpen); const c = sh._close; sh._close = null; c && c(); sound.play('click'); house?.render(); if (hub?.open) hub.render(); }
const GEM = '<img class="gem" alt="" src="assets/fx/gem.webp">', gemTag = n => `<span class="price gm">${GEM}${n}</span>`;
const coinTag = n => n ? `<span class="price"><span class="coin"></span>${n}</span>` : `<span class="price own">${t('free')}</span>`;
const favMark = id => pet?.cfg.fav?.includes(id) ? `<img class="favm" alt="" src="${FX('heart')}">` : '';
const foodPic = id => `<img alt="" src="${foodImg(id)}" ${FOOD[id].filter ? `style="filter:${FOOD[id].filter}"` : ''}>`;

let shopCat = 'fruit', shopPage = 0;
function openFoodShop() {
  const cat = FOOD_CATS.find(c => c.id === shopCat); const items = FOODS.filter(f => f.cat === shopCat); const pages = Math.ceil(items.length / 9); shopPage = clamp(shopPage, 0, pages - 1);
  const page = items.slice(shopPage * 9, shopPage * 9 + 9);
  const rows = [0, 1, 2].map(r => `<div class="row">${page.slice(r * 3, r * 3 + 3).map(f => `<button class="item" data-f="${f.id}">${S.fridge[f.id] ? `<span class="cnt">${S.fridge[f.id]}</span>` : ''}${favMark(f.id)}${foodPic(f.id)}<span class="nm">${esc(nm(f.name))}</span>${coinTag(f.price)}</button>`).join('')}</div>`).join('');
  const favs = (pet.cfg.fav || []).map(id => foodPic(id)).join('');
  const card = sheet(`${icon('cart', 'style="width:26px;height:26px;color:var(--orange2)"')} ${t('shop')}`,
    `<div class="favbar">${favs}<span>${t('favNote')}</span></div>
     <div class="tabs">${FOOD_CATS.map(c => `<button data-c="${c.id}" class="${c.id === shopCat ? 'on' : ''}" style="--c:${c.color}">${nm(c.name)}</button>`).join('')}</div>
     <div class="scroll"><div class="shelf" style="--c:${cat.color}">${rows}</div></div>
     <div class="pager"><button data-p="-1" aria-label="prev">${icon('l')}</button><span>${shopPage + 1} / ${pages}</span><button data-p="1" aria-label="next">${icon('r')}</button></div>`, () => { if (room === 'kitchen') setupPlates(); renderTools(); });
  card.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { shopCat = b.dataset.c; shopPage = 0; sound.play('tab'); openFoodShop(); });
  card.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { shopPage = (shopPage + +b.dataset.p + pages) % pages; sound.play('tab'); openFoodShop(); });
  card.querySelectorAll('[data-f]').forEach(b => b.onclick = () => buyFood(b.dataset.f, b));
}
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
    list.length ? `<div class="scroll"><div class="grid">${list.map(id => `<button class="item ${S.plates.includes(id) ? 'sel' : ''}" data-f="${id}"><span class="cnt">${S.fridge[id]}</span>${favMark(id)}${foodPic(id)}<span class="nm">${esc(nm(FOOD[id].name))}</span></button>`).join('')}</div></div>` : `<p style="font-weight:900;text-align:center">${t('fridgeEmpty')}</p>`);
  card.insertAdjacentHTML('beforeend', `<div class="cta"><button class="btn" id="toshop">${icon('cart', 'style="width:22px;height:22px;color:#fff"')} ${t('shop')}</button></div>`);
  card.querySelector('#toshop').onclick = () => openFoodShop();
  card.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const id = b.dataset.f; S.plates = [id, ...S.plates.filter(x => x !== id)].slice(0, 3); save(); sound.play('pop'); closeSheet(); if (room !== 'kitchen') goRoom('kitchen'); else setupPlates(); });
}

// furniture with live preview
let decor = null;
function openFurniture() {
  if (!house?.open) return;
  decor ||= new Decor({ get S() { return S; }, app, icon, sound, toast, haptic, save, sticker, t: k => house.t(k), get first() { return first; }, get pay() { return pay; }, preview: F => house.setFurn(F), view: (r, on) => house.decor(r, on), bought: n => addXp(3 * Math.min(5, n)),
    place: (F, ch) => { S.furn = F; house.setFurn(null); save(); for (const r in ch) furnSend(r); } });
  decor.show(room);
}
// the furniture is shared: one board row per changed room, the newest wins
function furnSend(r) { const u = Date.now(); (S.furnAt ||= {})[r] = u; save(); if (net?.ready && net.pair?.b) net.send('act', JSON.stringify({ w: 'fn', r, f: S.furn[r], u })).catch(() => {}); }
function furnRow(m) {
  let e; try { e = JSON.parse(m.body); } catch { return false; } if (e.w !== 'fn' || !FURNITURE[e.r] || typeof e.f !== 'object' || !e.f || !(e.u > (S.furnAt?.[e.r] || 0)) || e.u > Date.now() + 6e5) return false;
  const F = { ...S.furn[e.r] }; for (const s of FURNITURE[e.r]) if (typeof e.f[s.slot] === 'string' && (s.kind === 'floor' ? FLOORS.some(f => f.id === e.f.floor) : furnOptions(e.r, s).some(o => o.id === e.f[s.slot]) || THEMES.some(t => t.wall === e.f[s.slot]))) F[s.slot] = e.f[s.slot];
  S.furn[e.r] = F; (S.furnAt ||= {})[e.r] = e.u; return true;
}

let dress = null;
function openWardrobe() {
  dress ||= new Dress({ get S() { return S; }, app, icon, sound, toast, haptic, save, get first() { return first; }, get pay() { return pay; }, wear: o => { S.outfit = o; pet.setOutfit(o, WARDROBE.find(w => w.slot === 'shirt').items); save(); sharedSet({ outfit: S.outfit }); refreshHud(); house?.render(); } });
  dress.show();
}

const OLD_GAMES = [['catch', '#ffb35c', '#ff8a2e'], ['bubble', '#8fd3ff', '#4aa8ff'], ['memory', '#ffb3c9', '#ff6f91']];
function openGames() {
  const L = us?.d.gm || {}, P = net?.pair?.b ? chat?.partnerName() : '', word = { uz: ['daraja', 'rekord', 'yangi'], ru: ['й уровень', 'рекорд', 'новая'], en: ['level', 'best', 'new'] }[S.lang] || ['daraja', 'rekord', 'yangi'];
  const tile = (id, a, b, name, pic, mine, lv, theirs) => `<button data-g="${id}" style="--a:${a};--b:${b}"><span class="gp">${pic}</span><h3>${esc(name)}</h3><p>${mine ? `${lv ? (S.lang === 'en' ? 'level ' + mine : mine + '-' + word[0]) : word[1] + ' ' + mine}` : word[2]}</p>${P && theirs ? `<small>${esc(P)}: ${theirs}</small>` : ''}</button>`;
  const CT = { uz: ['Kim tort yedi?', 'Guruhda 4–30 kishi. G‘olibga olmos!'], ru: ['Кто съел торт?', 'В группе 4–30 человек. Победителям алмазы!'], en: ['Who Ate the Cake?', 'In a group of 4–30. Winners get diamonds!'] }[S.lang] || ['Kim tort yedi?', ''], CAKE = '<svg viewBox="0 0 64 60"><path d="M8 30 Q8 24 14 24 H50 Q56 24 56 30 V50 Q56 54 52 54 H12 Q8 54 8 50z" fill="#ffd9a0" stroke="#5b3420" stroke-width="3"/><path d="M8 32 V30 Q8 24 14 24 H50 Q56 24 56 30 V32 q-4 8 -8 0 q-4 8 -8 0 q-4 8 -8 0 q-4 8 -8 0 q-4 8 -8 0 q-4 8 -8 0z" fill="#ff8fab" stroke="#5b3420" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="17" r="7" fill="#ff5470" stroke="#5b3420" stroke-width="3"/><path d="M33 10 q2 -6 7 -7" stroke="#5b3420" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="25" cy="44" r="2.6" fill="#5b3420"/><circle cx="39" cy="44" r="2.6" fill="#5b3420"/><path d="M29 47 q3 3 6 0" stroke="#5b3420" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>';
  const card = sheet(`${icon('game', 'style="width:26px;height:26px;color:var(--orange2)"')} ${t('games')}`, `<div class="scroll"><div class="dutop">${duels?.tiles() || ''}</div><div class="pzl">${PUZZLES.map(p => tile(p.id, ...p.c, nm(p.name), p.id === 'merge' ? '<svg class="mrg" viewBox="0 0 110 90"></svg>' : `<svg viewBox="0 0 110 90">${ICON[p.id]}</svg>`, p.endless ? S.best[p.id] : S.lv[p.id] || 1, !p.endless, L[p.id])).join('')}${OLD_GAMES.map(([id, a, b]) => tile(id, a, b, t('g_' + id), icon({ catch: 'garden', bubble: 'drop', memory: 'heart' }[id]), S.best[id], false, L[id])).join('')}</div>${NET_CONFIG.bot ? `<button class="gcake"><i>${CAKE}</i><span><b>${CT[0]}</b><small>${CT[1]}</small></span></button>` : ''}</div>`);
  duels?.bind(card); card.querySelector('.gcake')?.addEventListener('click', () => { const u = `https://t.me/${NET_CONFIG.bot}?startgroup=play`; sound.play('click'); if (tg?.initData && tg.openTelegramLink) tg.openTelegramLink(u); else window.open(u, '_blank'); });
  const v = card.querySelector('.mrg'); [['bear', 34, 88, 0.19, '#ffd9a8'], ['bunny', 82, 84, 0.13, '#ffc4dc'], ['chick', 66, 36, 0.09, '#fff0a8']].forEach(([a, x, y, k, c]) => { const e = document.createElementNS(NS, 'g'); e.innerHTML = `<circle cx="${x}" cy="${y - 262 * k}" r="${155 * k}" fill="${c}" stroke="#5b3420" stroke-width="3"/>`; v.appendChild(e); const p = new Pet(ANIMALS.find(q => q.id === a), v); p.x = x; p.y = y; p.s = k; p.update(0); for (const q of ['.bodyG > :not(.headG)', '.shadow']) p.root.querySelectorAll(q).forEach(n => { n.style.display = 'none'; }); });
  card.querySelectorAll('[data-g]').forEach(b => b.onclick = () => startGame(b.dataset.g));
}
// the pets' heads as pictures, smallest friend first
let faces = null;
const FRIENDS = [['chick', '#ffe27a'], ['bunny', '#ffc4dc'], ['koala', '#c3d2e8'], ['cat', '#ffc48a'], ['fox', '#ffab84'], ['puppy', '#e8d0b0'], ['panda', '#b8e8d0'], ['bear', '#d3bdf5']];
function petPic(id, view, edit) { const v = document.createElementNS(NS, 'svg'), p = new Pet(ANIMALS.find(a => a.id === id) || ANIMALS[0], v); p.x = p.y = 0; p.s = 1; edit(p); p.update(0); p.root.querySelectorAll('.shadow').forEach(n => n.remove()); v.setAttribute('xmlns', NS); v.setAttribute('width', 260); v.setAttribute('height', 260); v.setAttribute('viewBox', view); const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(v)); return im; }
const headPic = id => petPic(id, '-165 -420 330 330', p => { p.update(0); p.root.querySelectorAll('.bodyG > :not(.headG)').forEach(n => n.remove()); });
const petFaces = () => faces ||= FRIENDS.map(([id, c]) => ({ c, im: headPic(id) }));
const TILE_FOODS = ['apple', 'banana', 'strawberry', 'carrot', 'donut', 'grapes', 'watermelon', 'burger', 'cupcake', 'lemon', 'cherries', 'osh', 'pineapple', 'somsa'];
function startPuzzle(id) {
  closeSheet(); sound.play('tab'); try { tg?.BackButton.show(); } catch { /* no back button */ } const tell = v => { if (net?.pair?.b) net.send('act', JSON.stringify({ w: 'gs', g: id, v, i: Math.random().toString(36).slice(2, 9) })).catch(() => {}); }; let played = 0;
  puzzle = runPuzzle(id, app, { sound, haptic, lang: S.lang, level: S.lv[id] || 1, best: S.best[id] || 0, face: headPic(S.animal || 'cat'), pet: id === 'merge' ? petPic(S.animal || 'cat', '-245 -470 490 490', p => p.setOutfit(S.outfit, WARDROBE.find(w => w.slot === 'shirt').items)) : null, faces: id === 'merge' ? petFaces() : null, foods: id === 'tile' ? TILE_FOODS.map(f => { const i = new Image(); i.src = foodImg(f); return i; }) : null,
    coins: () => S.coins, pay: n => { S.coins -= n; save(); }, earn: n => { S.coins += n; save(); }, mute: v => { if (v === undefined) return !S.settings.sound; S.settings.sound = sound.sfx = !v; save(); },
    onLevel: lv => { S.lv[id] = lv + 1; played++; first?.did('game'); addXp(6); need('happy', 5); tell(lv + 1); }, onRecord: v => { played++; first?.did('game'); addXp(6); need('happy', 5); if (v > (S.best[id] || 0)) { S.best[id] = v; tell(v); } save(); },
    onEnd: total => { puzzle = null; if (played) need('energy', -4); if (total) toast(`<span class="coin"></span> +${total}`); refreshHud(); house?.render(); openGames(); } });
}
let puzzle = null;
async function startGame(id) {
  if (PUZZLES.some(p => p.id === id)) return startPuzzle(id);
  closeSheet(); sound.play('tab');
  const pool = ['apple', 'banana', 'strawberry', 'orange', 'grapes', 'cherries', 'pear', 'watermelon', 'pineapple', 'lemon', 'carrot', 'cupcake', 'donut', 'burger', 'osh', 'somsa'];
  const ids = id === 'memory' ? pool.sort(() => Math.random() - 0.5).slice(0, 8) : pool.slice(0, 10);
  try { tg?.BackButton.show(); } catch { /* no back button */ }
  runGame(id, app, { thumbs: ids.map(foodImg), sound, pet, lang: S.lang, onEnd: score => {
    const mult = { catch: 2, bubble: 1, memory: 2 }[id]; const coins = Math.max(2, score * mult);
    const best = score > (S.best[id] || 0); if (best) { S.best[id] = score; if (net?.pair?.b) net.send('act', JSON.stringify({ w: 'gs', g: id, v: score, i: Math.random().toString(36).slice(2, 9) })).catch(() => {}); }
    need('happy', 12); need('energy', -6); addXp(8); first?.did('game');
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
  const card = sheet(`${icon('gift', 'style="width:26px;height:26px;color:var(--pink)"')} ${t('daily')}`, `<div class="result"><img alt="" src="${FX('gift')}" style="width:96px;height:96px"><div class="big">${streak}</div><div style="font-weight:900">${t('streak')}</div><div class="price" style="justify-content:center;font-size:24px;margin:12px 0"><span class="coin" style="width:30px;height:30px"></span>+${amount}</div></div><div class="cta"><button class="btn green" id="dtake" ${ready ? '' : 'disabled'}>${ready ? t('dailyTake') : t('dailyDone')}</button></div>`);
  card.querySelector('#dtake').onclick = () => { if (!dailyReady()) return; S.daily = { last: Date.now(), streak }; sound.play('gift'); haptic('success'); closeSheet(); addCoins(amount); addXp(5); pet.play('celebrate'); say('happy'); refreshHud(); };
}
const moodFace = { happy: 'M8 14c2 3 6 3 8 0', sad: 'M8 16c2-3 6-3 8 0', tired: 'M8 15h8', angry: 'M8 16c2-2 6-2 8 0M7 8l3 1.5M17 8l-3 1.5', missing: 'M8 14c2 2 6 2 8 0', sleepy: 'M9 15h6', lonely: 'M9 15.5c1.5-1 4.5-1 6 0', excited: 'M7 13c2 4 8 4 10 0z', love: 'M8 14c2 3 6 3 8 0', bored: 'M9 15h6M14 15l2-1', shy: 'M9 14c1.5 1.5 4.5 1.5 6 0', worried: 'M8 16q2-2 4 0t4 0' };
function openMood() {
  const card = sheet(`${icon('smile', 'style="width:26px;height:26px;color:var(--orange2)"')} ${t('mood')}`, `<div class="scroll"><div class="moods">${MOODS.map(m => `<button class="mood ${m.id === S.mood ? 'sel' : ''}" style="--c:${m.c}" data-m="${m.id}"><i><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="${moodFace[m.id]}"/><path d="M9 9.5h.01M15 9.5h.01"/></svg></i>${esc(nm(m))}</button>`).join('')}</div></div>`);
  card.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { S.mood = b.dataset.m; pet.mood = S.mood; save(); refreshHud(); trackPresence(); sound.play(['sad', 'lonely', 'worried', 'tired'].includes(S.mood) ? 'sad' : S.mood === 'angry' ? 'annoyed' : 'happy'); if (S.mood === 'love') petFx('hearts'); if (S.mood === 'sad') pet.play('cry'); if (S.mood === 'sleepy' || S.mood === 'tired') pet.play('yawn'); if (S.mood === 'excited') pet.play('celebrate'); if (S.mood === 'angry') pet.play('annoyed'); if (S.mood === 'shy') pet.play('kiss'); closeSheet(); });
}
function openSettings() {
  const card = sheet(`${icon('gear', 'style="width:26px;height:26px;color:var(--orange2)"')} ${t('settings')}`, `<div class="scroll">
    <div class="row2">${t('language')}<span class="seg">${['uz', 'ru', 'en'].map(l => `<button data-l="${l}" class="${S.lang === l ? 'on' : ''}">${l.toUpperCase()}</button>`).join('')}</span></div>
    <div class="row2">${t('sound')}<span class="seg"><button data-snd="1" class="${S.settings.sound ? 'on' : ''}">ON</button><button data-snd="0" class="${!S.settings.sound ? 'on' : ''}">OFF</button></span></div>
    <div class="row2">${t('music2')}<span class="seg"><button data-mus="1" class="${S.settings.music ? 'on' : ''}">ON</button><button data-mus="0" class="${!S.settings.music ? 'on' : ''}">OFF</button></span></div>
    <button class="row2 nmrow" id="names">${(NAMES[S.lang] || NAMES.uz)[0]}<span>${esc(S.petName || '')} · ${esc(myName())} ${icon('pencil', 'style="width:18px;height:18px"')}</span></button>
    <div class="cta"><button class="btn" id="chpet">${t('changePet')}</button></div>
    <div class="cta"><button class="btn red" id="reset">${t('resetGame')}</button></div>
    <p style="font-size:11px;color:#9a7a64;font-weight:700;text-align:center;margin-top:14px"><a href="privacy.html?l=${S.lang}" id="priv" style="color:inherit">${{ uz: 'Maxfiylik', ru: 'Конфиденциальность', en: 'Privacy' }[S.lang]}</a> · Art: Microsoft Fluent Emoji (MIT) · BIRGA ${VER}</p></div>`);
  card.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { S.lang = b.dataset.l; pet.lang = S.lang; document.documentElement.lang = S.lang; save(); buildHud(); openSettings(); });
  card.querySelectorAll('[data-snd]').forEach(b => b.onclick = () => { S.settings.sound = b.dataset.snd === '1'; sound.sfx = S.settings.sound; save(); openSettings(); });
  card.querySelectorAll('[data-mus]').forEach(b => b.onclick = () => { S.settings.music = b.dataset.mus === '1'; sound.music = S.settings.music; if (!sound.music) stopMusic(); save(); openSettings(); });
  card.querySelector('#names').onclick = () => openNames(); card.querySelector('#chpet').onclick = () => { closeSheet(); onboarding(true); };
  card.querySelector('#priv').onclick = e => { const u = new URL(e.currentTarget.href).href; e.preventDefault(); if (tg?.initData && tg.openLink) tg.openLink(u); else window.open(u, '_blank'); };
  const rb = card.querySelector('#reset'); rb.onclick = () => { if (rb.dataset.sure) { try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ } restarting = true; if (CLOUD) CLOUD.removeItem('birga_n'); setTimeout(() => location.reload(), CLOUD ? 500 : 0); } else { rb.dataset.sure = 1; rb.textContent = t('confirmReset'); } };
}
async function takePhoto() { const src = house?.open ? house : scene;
  sound.play('click'); const f = $('#fade'); f.style.background = '#fff'; f.classList.add('on'); setTimeout(() => { f.classList.remove('on'); f.style.background = ''; }, 120);
  let url = ''; try { url = await scene.photo.call(src, 2); } catch (e) { console.warn('photo failed', e); }
  sheet(t('photo'), `<div class="scroll photo">${url ? `<img alt="" src="${url}">` : ''}</div><p style="text-align:center;font-weight:700;color:#8a6a54;margin:8px 0 0">${S.lang === 'ru' ? 'Нажмите и удерживайте фото, чтобы сохранить' : S.lang === 'en' ? 'Press and hold the photo to save it' : 'Saqlash uchun suratni bosib turing'}</p>`);
  pet.play('wave');
}
function openSeeds(i) {
  const empty = i ?? S.plots.findIndex((p, n) => n < S.beds && !p.kind);
  if (empty < 0) { hint(t('dragCan')); return; }
  const card = sheet(`${icon('seed', 'style="width:26px;height:26px;color:#3fb951"')} ${t('seedsShop')}`, `<div class="scroll"><div class="grid">${PLANTS.map(p => `<button class="item" data-p="${p.id}"><img alt="" src="assets/furn/${p.fx}.webp"><span class="nm">${esc(nm(p.name))}</span><small class="tm">${p.ms * 6 / 60000 < 60 ? Math.round(p.ms * 6 / 60000) + ' ' + t('min') : p.ms * 6 / 36e5 + ' ' + t('hour')}</small>${coinTag(p.price)}</button>`).join('')}</div></div>`);
  card.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { closeSheet(); plantSeed(empty, b.dataset.p); });
}

// ---------- onboarding ----------
function enterHome() { onbOpen = false; makePet(S.animal); hud.style.display = ''; buildHud(); if (QS.get('view') === 'pet') goHub(true); else goPet(); sound.play('yay'); }
function onboarding(change) {
  let idx = Math.max(0, ANIMALS.findIndex(a => a.id === (S.animal || 'cat')));
  hud.style.display = 'none';
  const el = document.createElement('div'); el.className = 'onb'; app.appendChild(el); onbOpen = true;
  const done = el.remove.bind(el); el.remove = () => { onbOpen = false; done(); };
  if (room !== 'home') { room = 'home'; scene.setRoom('home', S.furn, S.plots); }
  const render = () => {
    const a = ANIMALS[idx];
    el.innerHTML = `<div class="head"><h1>BIRGA</h1><p>${t('tagline')}</p>${change ? '' : `<span class="seg olang">${['uz', 'ru', 'en'].map(l => `<button data-l="${l}" class="${S.lang === l ? 'on' : ''}">${{ uz: 'O‘zbek', ru: 'Русский', en: 'English' }[l]}</button>`).join('')}</span>`}</div>
    <div class="foot"><div style="font-weight:900;text-align:center;margin-bottom:6px">${t('chooseAnimal')}</div>
      <div class="pickrow"><button class="round" data-d="-1" aria-label="prev">${icon('l')}</button><div class="who"><b>${esc(nm(a.label))}</b><small>${esc(nm(a.personality))}</small><div class="favrow">${(a.fav || []).map(foodPic).join('')}</div></div><button class="round" data-d="1" aria-label="next">${icon('r')}</button></div>
      <div class="dots">${ANIMALS.map((_, i) => `<i class="${i === idx ? 'on' : ''}"></i>`).join('')}</div>
      <input class="name" maxlength="16" placeholder="${t('petName')}" value="${esc(change && S.animal === a.id ? S.petName : a.name)}">
      <button class="btn" id="go" style="width:100%">${t('start')}</button></div>`;
    el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { idx = (idx + +b.dataset.d + ANIMALS.length) % ANIMALS.length; sound.play('tab'); previewPet(ANIMALS[idx]); render(); });
    el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { S.lang = b.dataset.l; pet.lang = S.lang; document.documentElement.lang = S.lang; sound.play('click'); save(); render(); });
    el.querySelector('#go').onclick = () => {
      const name = el.querySelector('input').value.trim().slice(0, 16) || a.name;
      const changed = S.animal !== a.id; S.animal = a.id; S.petName = name; S.mood = 'happy';
      if (changed) S.outfit = { hat: 'none', glasses: 'none', shirt: 'none', neck: 'none', back: 'none', ...(a.outfit || {}) };
      save(); el.remove(); const start = () => { enterHome(); net?.mark?.('pet');
      sharedSet({ animal: S.animal, petName: S.petName, outfit: S.outfit }); if (startCode) setTimeout(maybeInvite, 600); else if (!change) setTimeout(() => first.ask(), 1800); };
      if (changed && !change) hatch(a, name, start); else start();
    };
  };
  const previewPet = a => { if (pet) pet.destroy(); sound.pet(a.id); pet = new Pet(a, scene.petLayer); pet.setOutfit({ hat: 'none', glasses: 'none', shirt: 'none', neck: 'none', back: 'none', ...(a.outfit || {}) }, WARDROBE.find(w => w.slot === 'shirt').items); placePet('home'); { const low = app.clientHeight < 660; pet.y = low ? 455 : 560; pet.s = low ? 0.52 : 0.66; } pet.on('sound', n => soundFor(n)); pet.on('fx', k => petFx(k)); pet.play('wave'); };
  previewPet(ANIMALS[idx]);
  render();
}

// ---------- partner link (chat, shared pet) ----------
// net.init() runs in the background: a slow or broken backend never blocks the game.
function setupNet() {
  pay = new Pay({ get S() { return S; }, tg, sheet, toast, sound, spend: () => { closeSheet(); openWardrobe(); }, changed: () => { house?.render(); const g = $('#gemc'); if (g) g.innerHTML = GEM + pay.gems; if (dress?.open) { dress.list(); dress.foot(); } if (decor?.open) decor.draw(); } });
  hub = new Hub({
    app, tg, icon, sound, toast, haptic, save, t, myName, sheet, closeSheet, goPet, lines: LINES, net: () => net,
    partnerName: () => chat?.partnerName() || '', unread: () => unreadN, goChat: () => chat?.show(), invite: () => first?.offer(), settings: openSettings,
    who, names: openNames, goHub, garden: { def: k => PLANTS.find(p => p.id === k), ms: GROW_MS, tap: plotTap, water: waterPot },
    setMood: m => { S.mood = m; pet.mood = m; save(); refreshHud(); trackPresence(); sound.play('pop'); }, reward: () => { addXp(3); sound.play('happy'); },
    get S() { return S; },
  });
  try {
    net = createNet(ME ? { tg: { id: ME.id, initData: tg.initData }, mine: () => { try { return localStorage.getItem(OLD.claim) ? JSON.parse(localStorage.getItem(OLD.auth))?.refresh_token : ''; } catch { return ''; } }, given: () => { try { localStorage.setItem(OLD.auth + '.old', localStorage.getItem(OLD.auth)); localStorage.removeItem(OLD.claim); localStorage.removeItem(OLD.auth); } catch { /* ignore */ } } } : {});
  } catch (e) { console.warn('net', e); net = null; }
  chat = new Chat({
    app, net, tg, icon, sound, toast, haptic, save, t, myName, setMyName, nick: () => us?.d.nm, shareUrl, call: b => first.call(b), refreshBadge,
    onPairChanged, onPartnerPet, onLove, onActivity, onIncoming, afterSend, actText,
    onHide: () => { backBtn(!!hub && !hub.open && !onbOpen); if (hub?.open) hub.render(); house?.render(); },
    get S() { return S; }, get startCode() { return startCode; }, dropInvite: () => clearInvite(), get netError() { return netError; },
  });
  us = new Us({ get S() { return S; }, app, icon, sound, toast, haptic, save, sheet, closeSheet, shirts: WARDROBE.find(w => w.slot === 'shirt').items, pair: () => net?.pair, partner: () => chat?.partnerName() || '', me: myName,
    send: e => net.send('act', JSON.stringify({ ...e, i: Math.random().toString(36).slice(2, 9) })).catch(() => toast(t('e_net'))), changed: () => house?.render(), invite: () => first?.offer(), pay: n => { addCoins(n); addXp(10); }, love: () => { need('happy', 6); house?.pet?.play('reactLove'); },
    free: () => !!house?.open && !dress?.open && !decor?.open && !$('#sheet').classList.contains('on') && !house.busy,
    picture: async svg => { let url = ''; try { url = await scene.photo.call({ svg }, 2); } catch (e) { console.warn('picture', e); } $('.oath')?.remove(); sheet(t('photo'), `<div class="scroll photo">${url ? `<img alt="" src="${url}">` : ''}</div><p class="rsub">${S.lang === 'ru' ? 'Нажмите и удерживайте картинку, чтобы сохранить или отправить' : S.lang === 'en' ? 'Press and hold the picture to save or share it' : 'Saqlash yoki yuborish uchun rasmni bosib turing'}</p>`); } });
  first = new First({ get S() { return S; }, app, sound, haptic, toast, save, t, tg, myName, setMyName, shareUrl, shirts: WARDROBE.find(w => w.slot === 'shirt').items, net: () => net, snapshot: petSnapshot, partner: () => chat?.partnerName() || '', drop: () => clearInvite(), changed: () => { house?.render(); if (chat?.open && !net?.pair?.b) chat.render(); }, coins: n => { S.coins += n; save(); refreshHud(); house?.render(); },
    free: () => !!house?.open && !$('#sheet').classList.contains('on') && !chat?.open, netText: e => { const k = 'e_' + e.message; return esc(t(k) === k ? t('e_net') : t(k)); } });
  house = new House({
    app, icon, sound, toast, haptic, save, t, need, line, tvInfo, hub: () => hub, chat: () => chat, pet: () => pet, hour: () => scene.hour(), tg, myName, rooms: () => rooms, gems: () => pay.gems, kgift: () => pay.gift, tell: v => net?.pair?.b && net.send('text', `🐾 ${S.petName}: ${v}`).catch(() => toast(t('e_net'))), plotTap, water: waterPot, gift: gardenGift, growMs, menu: houseMenu, furniture: r => { room = r; openFurniture(); }, sleep: () => setAsleep(true), wake: () => setAsleep(false), act: sendAct,
    partnerName: () => chat?.partnerName() || '', turns: () => duels?.waiting() || 0, online: () => !!net?.partnerPresence?.(), giftReady: dailyReady, us: () => us, first: () => first, who, names: openNames, poke: () => hub.act('poke'),
    level: () => { const n = levelOf(S.xp), a = lvlXp(n); return { n, k: (S.xp - a) / (lvlXp(n + 1) - a) }; },
    reward: (xp, coins) => { S.coins += coins; addXp(xp); }, pay: n => { if (S.coins < n) { sound.play('error'); toast(t('notEnough')); return false; } S.coins -= n; save(); refreshHud(); return true; },
    get S() { return S; },
  });
  rooms = new Rooms({
    get S() { return S; }, names: openNames, icon, sheet, closeSheet, toast, save, sound, blank: fresh, partnerName: () => chat?.partnerName() || '', uid: () => net?.uid, badge: () => house?.render(), netErr: () => t('e_net'),
    leave: async () => { if (net?.pair) await net.leavePair(); }, keepInvite: c => { QS.set('pair', c); try { history.replaceState(null, '', location.pathname + '?' + QS + location.hash); } catch { /* the code is typed by hand then */ } },
    settle: async () => { clearTimeout(shared.timer); shared.timer = 0; await Promise.race([flushPet().catch(() => {}), new Promise(r => setTimeout(r, 2500))]); },
    restart: () => { restarting = true; store.set(S); if (CLOUD) cloudSave(); $('#fade').classList.add('on'); setTimeout(() => location.reload(), CLOUD ? 500 : 180); },
  });
  duels = new Duels({
    app, icon, sound, haptic, toast, save, sheet, closeSheet, who, net: () => net, get S() { return S; }, invite: () => first?.offer(), track: trackPresence, netErr: () => t('e_net'), back: backBtn, pay: (n, xp) => { S.coins += n; addXp(xp); need('happy', 8); save(); refreshHud(); },
    closed: () => { backBtn(!!hub && !hub.open && !onbOpen); refreshHud(); house?.render(); if (hub?.open) hub.render(); },
    changed: () => { house?.render(); const top = $('#sheet').classList.contains('on') && $('#card .dutop'); if (top) { top.innerHTML = duels.tiles(); duels.bind(top); } },
    // the bot tells a partner who is away; the bot itself checks that the two share this home
    nudge: (g, id, k) => { const room = net?.pair?.id; if (!room) return; if (net.turn) return void net.turn(g, k).catch(() => { /* the row is on the server anyway */ }); if (!ME || !NET_CONFIG.auth) return; fetch(NET_CONFIG.auth + '/turn', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initData: tg.initData, room, g, k }) }).catch(() => { /* the row is on the server anyway */ }); },
  });
  pay.load(); if (!net) return; duels.listen();
  net.want = S.pairId || null; net.on('rooms', rows => { rooms.sync(rows); net.want = S.pairId || null; rooms.poll(net); });
  const daily = rows => { us.rows(rows, m => m.sender === net.uid); if (rows.filter(furnRow).length) { save(); if (!decor?.open) house?.setFurn(null); } }; net.on('widget', m => daily([m])); net.on('widgets', daily);
  const beds = rows => { if (rows.filter(plotRow).length) { save(); updateMeters(); house?.gardenDirty(); } };
  net.on('widget', m => beds([m])); net.on('widgets', beds); setInterval(() => { if (!document.hidden && net.ready && net.uid) rooms.poll(net); }, 60000);
  net.on('pair', p => { if (p?.id + '|' + p?.b !== hub._pid) { hub._pid = p?.id + '|' + p?.b; hub.onPair(); } });
  net.on('widget', m => hub.onRow(m)); net.on('widgets', rows => hub.onRows(rows));
  const link = () => net.init().then(() => { netError = ''; trackPresence(); if (chat.open) chat.render(); maybeInvite(); tellMe(); fromBot(); if (QS.has('call') && !net.pair?.b && S.animal && !onbOpen) { QS.delete('call'); setTimeout(() => first.offer(), 1200); } if (S.animal && !onbOpen) net.mark?.('pet'); })
    .catch(e => { console.warn('net init failed', e); netError = t(e.message === 'e_reopen' ? 'e_reopen' : 'e_net'); if (chat.open) chat.render(); if (e.message !== 'e_reopen') setTimeout(link, 12000); });
  net.on('pair', p => { if (p?.b) setTimeout(tellMe, 1200); }); link();
}
// the button under the bot's "your turn": ?duel=chess&room=<id> opens that game, in its own home
async function fromBot() {
  const g = QS.get('duel'), room = QS.get('room'); if (!g || onbOpen) return; if (room && net.pair?.id !== room) { const r = rooms.others().find(x => x.snap?.pairId === room); if (r) return rooms.open(r.id); }
  QS.delete('duel'); QS.delete('room'); try { history.replaceState(null, '', location.pathname + (QS.toString() ? '?' + QS : '') + location.hash); } catch { /* ignore */ }
  for (let i = 0; i < 50 && !duels.ready; i++) await new Promise(r => setTimeout(r, 200)); if (['chess', 'sea', 'jig'].includes(g) && duels.state(g) && !document.querySelector('.mg')) { closeSheet(); duels.open(g); }
}
function myName() { return S.myName || S.tgName || t('you'); }
function setMyName(n) { n = String(n || '').trim().replace(/\s+/g, ' ').slice(0, 24); if (n && n !== S.myName) { S.myName = n; save(); tellMe(); } }
const myPic = () => okPic(ME?.photo_url);
// the partner gets our name and Telegram picture; again when they change, and once a week, since the board keeps only the latest rows
function tellMe() {
  const p = net?.pair; if (!net?.ready || !p?.b || (!ME && !S.myName)) return; const sig = [myName(), myPic(), Math.floor(Date.now() / 6048e5)].join('|'); S.told ||= {}; if (S.told[p.id] === sig) return;
  S.told[p.id] = sig; save(); net.send('act', JSON.stringify({ w: 'nm', v: myName(), p: myPic(), i: Math.random().toString(36).slice(2, 9) })).catch(() => { delete S.told[p.id]; });
}
const who = () => ({ me: { name: myName(), pic: myPic() }, pt: { name: chat?.partnerName() || '', pic: us?.d.ph || '' } });
// a new version is taken by itself: at once when the app comes back to the screen, else within minutes, never in the middle of something
const VER = +(/v=(\d+)/.exec(import.meta.url)?.[1] || 0); let newer = 0, asked = 0;
async function lookForNew() {
  if (Date.now() - asked > 60e3) { asked = Date.now(); try { const v = +(/main\.js\?v=(\d+)/.exec(await (await fetch(location.pathname + '?t=' + asked, { cache: 'no-store' })).text())?.[1] || 0); if (v > VER && !(+QS.get('u') >= v)) newer = v; /* once for each version: a slow cache must not make a circle */ } catch { /* offline */ } }
  if (!newer || !VER || document.hidden || restarting || puzzle || onbOpen || chat?.open || dress?.open || decor?.open || $('#sheet')?.classList.contains('on') || document.querySelector('.mg')) return;
  save(); restarting = true; if (CLOUD) cloudSave(); QS.set('u', newer); setTimeout(() => location.replace(location.pathname + '?' + QS + location.hash), CLOUD ? 500 : 50);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) lookForNew(); }); setInterval(lookForNew, 120e3);
// names: the pet's is shared, yours is what the partner sees, the home's is only for you
const NAMES = { uz: ['Ismlar', 'Jonivor ismi', 'Ikkalangizda ham o‘zgaradi', 'Sizning ismingiz', 'Sherigingiz shu ismni ko‘radi', 'Uy nomi', 'Faqat sizda ko‘rinadi', 'Saqlash', 'Yangi ism saqlandi'], ru: ['Имена', 'Имя питомца', 'Изменится у вас обоих', 'Ваше имя', 'Так вас видит партнёр', 'Название дома', 'Видно только вам', 'Сохранить', 'Имя сохранено'], en: ['Names', 'Pet’s name', 'Changes for both of you', 'Your name', 'This is what your partner sees', 'Home name', 'Only you see it', 'Save', 'Name saved'] };
function openNames(focus = 'pet') {
  const T = NAMES[S.lang] || NAMES.uz, room = S.rooms?.list.find(r => r.id === S.rooms.cur), f = (id, a, b, v, n) => `<label class="nmf"><b>${a}</b><input class="name" id="nm-${id}" maxlength="${n}" autocomplete="off" value="${esc(v || '')}"><small>${b}</small></label>`;
  const card = sheet(`${icon('pencil', 'style="width:24px;height:24px;color:var(--orange2)"')} ${T[0]}`, `<div class="scroll">${f('pet', T[1], T[2], S.petName, 16)}${f('me', T[3], T[4], S.myName || S.tgName, 24)}${room ? f('home', T[5], T[6], rooms.title(room), 18) : ''}</div><div class="cta"><button class="btn green" id="nmgo">${T[7]}</button></div>`), val = id => (card.querySelector('#nm-' + id)?.value || '').trim().replace(/\s+/g, ' ');
  card.querySelector('#nmgo').onclick = () => {
    const p = val('pet').slice(0, 16), h = val('home').slice(0, 18); if (p && p !== S.petName) { S.petName = p; sharedSet({ petName: p }); } setMyName(val('me')); if (room && h && h !== rooms.title(room)) room.title = h;
    save(); closeSheet(); sound.play('yay'); haptic('success'); toast(T[8]); refreshHud(); house?.render(); if (hub?.open) hub.render?.();
  };
  const i = card.querySelector('#nm-' + focus); i?.select?.();
}
function shareUrl(code) {
  if (/^https:\/\/t\.me\/\w+\/\w+$/.test(NET_CONFIG.tgApp || '')) return `${NET_CONFIG.tgApp}?startapp=pair_${code}`;
  if (NET_CONFIG.bot) return `https://t.me/${NET_CONFIG.bot}?start=pair_${code}`;
  return location.origin + location.pathname + '?pair=' + encodeURIComponent(code);
}
// invite: ?pair=CODE on the web, startapp=pair_CODE inside Telegram (start_param)
function readStartCode() {
  const raw = QS.get('pair') || tg?.initDataUnsafe?.start_param || QS.get('tgWebAppStartParam') || '';
  const m = String(raw).trim().match(/^(?:pair_?)?([0-9a-f]{6})$/i);
  return m ? m[1].toUpperCase() : null;
}
function clearInvite() {
  startCode = null;
  if (QS.has('pair')) { QS.delete('pair'); try { history.replaceState(null, '', location.pathname + (QS.toString() ? '?' + QS : '') + location.hash); } catch { /* ignore */ } }
}
function maybeInvite() {
  if (!startCode || !net?.ready || onbOpen || !chat) return;
  if (net.all?.some(p => p.code === startCode) || S.skipInv === startCode) { clearInvite(); return; } // already in that room
  if (net.pair?.b) { const c = startCode; startCode = null; if (rooms.invited(c)) $('#sheet')._close = () => { S.skipInv = c; save(); clearInvite(); }; return; }
  if (document.querySelector('.fcard.acc')) return; document.querySelector('.fcard')?.remove();
  if (net.peek) { const c = startCode, was = S.animal, go = S.autoJoin === c; delete S.autoJoin; return void first.accept(c, ok => { if (!ok) return; if (S.animal !== was || !house?.open) enterHome(); else house?.render(); }, go); }
  chat.show();
}
function refreshBadge(n) {
  unreadN = n || 0; if (hub?.open) hub.render(); house?.render(); const b = $('#chatbtn'); if (!b) return;
  b.querySelector('.badge')?.remove(); if (unreadN) b.insertAdjacentHTML('beforeend', `<span class="badge">${unreadN > 99 ? '99+' : unreadN}</span>`);
}
function trackPresence() { if (!net?.ready || !net.pair?.b) return; const m = MOODS.find(x => x.id === S.mood); net.track({ room, mood: S.mood, moodName: nm(m), sleeping: !!S.sleeping, ...(duels?.view ? { du: duels.view.id } : {}) }); }
// ---- shared pet ----
function petSnapshot() { return { animal: S.animal || 'cat', petName: S.petName || ANIMALS.find(a => a.id === (S.animal || 'cat')).name, outfit: S.outfit, sleeping: S.sleeping || null, lampOn: S.lampOn, needs: { ...S.needs } }; }
function sharedNeeds() {
  const p = shared.pet, n = decayNeeds(p.needs, (Date.now() + shared.skew - shared.at) / 3600000, p.sleeping, p.lampOn);
  for (const k of NEED_KEYS) n[k] = clamp(n[k] + (shared.pending[k] || 0) + (shared.inflight?.[k] || 0), 0, 100);
  return n;
}
function schedulePush(now) {
  if (now) { clearTimeout(shared.timer); shared.timer = setTimeout(flushPet, 0); }
  else if (!shared.timer) shared.timer = setTimeout(flushPet, 3000);
}
async function flushPet() {
  shared.timer = 0;
  if (!shared.on || !net?.ready) return;
  if (shared.inflight) return schedulePush();
  if (!shared.pet && !shared.init) return; // waiting for the pair's pet: keep deltas
  const delta = {}; let any = false;
  for (const k of NEED_KEYS) if (Math.abs(shared.pending[k] || 0) >= 0.01) { delta[k] = Math.round(shared.pending[k] * 100) / 100; any = true; }
  const set = shared.set, init = shared.init;
  if (!any && !set && !init) return;
  shared.inflight = delta; shared.pending = {}; shared.set = null; shared.init = null;
  try {
    const row = await net.applyPet({ needs: delta }, set || {}, init);
    shared.inflight = null;
    if (row?.pet_at) shared.skew = Date.parse(row.pet_at) - Date.now();
    adoptPet(row.pet, row.pet_at);
  } catch (e) {
    console.warn('pet sync', e.message);
    for (const k in delta) shared.pending[k] = (shared.pending[k] || 0) + delta[k];
    shared.set = set ? { ...set, ...(shared.set || {}) } : shared.set; shared.init = init; shared.inflight = null;
    if (!shared.timer) shared.timer = setTimeout(flushPet, 5000);
  }
}
function sharedSet(o) { if (!shared.on) return; shared.set = { ...(shared.set || {}), ...o }; schedulePush(true); }
function sendAct(k, extra) { if (k === 'feed' || k === 'wash') first?.did(k); if (!net?.ready || !net.pair?.b) return; net.send('act', JSON.stringify({ k, ...extra })).catch(e => console.warn('act', e.message)); }
// take the pair row's pet as the truth, keep our unconfirmed changes on top
function adoptPet(p, at) {
  if (!p?.needs || !shared.on) return;
  if (shared.pet && (p.v || 0) < (shared.pet.v || 0)) return; // older than what we have
  const fresh1 = !shared.pet;
  shared.pet = p; shared.at = Date.parse(at) || Date.now();
  const f = { ...p, ...(shared.set || {}) };
  const animalChanged = f.animal && f.animal !== S.animal;
  if (f.outfit) { const o = { hat: 'none', glasses: 'none', shirt: 'none', neck: 'none' }; for (const k of ['back', 'skin', 'hand']) o[k] = animalChanged ? 'none' : S.outfit[k] || 'none'; f.outfit = { ...o, ...f.outfit }; } // an older server does not know the newer slots: keep ours
  const outfitChanged = f.outfit && JSON.stringify(f.outfit) !== JSON.stringify(S.outfit);
  const wasSleeping = !!S.sleeping, lampWas = S.lampOn;
  if (f.animal) S.animal = f.animal;
  if (f.petName) S.petName = f.petName;
  if (f.outfit) S.outfit = f.outfit;
  S.sleeping = f.sleeping || null; if (typeof f.lampOn === 'boolean') S.lampOn = f.lampOn;
  S.needs = sharedNeeds(); save();
  if (!pet || !scene || onbOpen) return;
  if (animalChanged) makePet(S.animal); else if (outfitChanged) pet.setOutfit(S.outfit, WARDROBE.find(w => w.slot === 'shirt').items);
  if (lampWas !== S.lampOn) scene.setLamp(S.lampOn);
  if (wasSleeping !== !!S.sleeping && !animalChanged) {
    if (S.sleeping) { if (room === 'bed') layInBed(); else { pet.visible = false; } }
    else { scene.setBlanket(false); pet.stop('sleep'); placePet(room); pet.play('yawn'); }
  }
  if (fresh1 && !document.querySelector('.fcard') && !window.BIRGA.first?.fresh) toast(esc(t('sharedPet')), 2600);
  refreshHud(); updateMeters(); renderTools();
}
function onPairChanged(p) {
  if (p) { if (S.pairId !== p.id) { S.pairId = p.id; save(); } } else if (net.verified && S.pairId) { S.pairId = null; save(); }
  clearTimeout(shared.initTimer);
  if (p?.b) {
    if (startCode && p.code === startCode) clearInvite();
    if (!shared.on) Object.assign(shared, { on: true, pet: null, pending: {}, inflight: null, set: null, init: null });
    first?.paired(p); if (p.pet?.needs) adoptPet(p.pet, p.pet_at);
    else if (!shared.pet) {
      // the inviter's pet becomes the shared one; the joiner starts it only if the inviter stays away
      const start = () => { if (shared.on && !shared.pet && !shared.init) { shared.init = petSnapshot(); schedulePush(true); } };
      if (p.a === net.uid) start(); else shared.initTimer = setTimeout(start, 15000);
    }
  } else if (shared.on) { Object.assign(shared, { on: false, pet: null, pending: {}, inflight: null, set: null, init: null }); save(); }
  trackPresence();
}
function onPartnerPet(p, at) { adoptPet(p, at); house?.render(); }
function onLove(kind, who) {
  const img = { hug: 'hugface', kiss: 'kiss', heart: 'heart' }[kind] || 'heart';
  if (!chat?.open) toast(`<img src="${FX(img)}" alt="" style="width:34px;height:34px;vertical-align:middle"> ${esc(t('lovemsg_' + ({ hug: 1, kiss: 1, heart: 1 }[kind] ? kind : 'heart')).replace('{n}', who))}`, 2600);
  haptic('medium'); sound.play('love'); need('happy', 3);
  if (!S.sleeping && pet) { pet.play(kind === 'hug' ? 'hug' : kind === 'kiss' ? 'kiss' : 'reactLove'); petFx('hearts'); }
}
function actText(a, who) {
  const k = ['feed', 'wash', 'sleep', 'wake'].includes(a?.k) ? a.k : 'other';
  return t('act_' + k).replace('{n}', who).replace('{f}', a?.f && FOOD[a.f] ? nm(FOOD[a.f].name) : '');
}
function onActivity(body, who) {
  let a = {}; try { a = JSON.parse(body); } catch { /* bad row */ }
  const img = /^assets\/[\w/.-]+\.webp$/.test(a.img || '') ? `<img src="${a.img}" alt="" style="width:30px;height:30px;vertical-align:middle"> ` : '';
  const text = img + esc(actText(a, who));
  if (house?.open) return house.remote(a, chat?.open ? '' : text);
  if (!chat?.open) toast(text, 2600);
  if (!pet || S.sleeping || onbOpen) return;
  if (a.k === 'feed') { pet.play('chew'); setTimeout(() => pet.play(pet.cfg.fav?.includes(a.f) ? 'reactLove' : 'reactYum'), 1300); }
  if (a.k === 'wash') { pet.play('shake'); setTimeout(() => pet.play('celebrate'), 1100); }
}
function onIncoming(m, who) {
  const body = m.kind === 'sticker' ? `<img src="${FX(/^e[0-9a-f]+$/.test(m.body) ? m.body : 'heart')}" alt="" style="width:34px;height:34px;vertical-align:middle">` : t('m_' + m.kind) !== 'm_' + m.kind ? esc(t('m_' + m.kind)) : esc(String(m.body).slice(0, 60));
  toast(`<b>${esc(who)}</b>: ${body}`, 3000); sound.play('pop'); haptic('light');
  if (!S.sleeping && pet && !pet.busy()) pet.play('mail');
}
function afterSend() { need('happy', 1); }

// a new pet comes out of an egg: tap it until it cracks open
// before the egg: the nest is dusty, sweep it with a finger (a tap sweeps a little too)
const NEST = { uz: ['Uyani birga tayyorlaymiz', 'Supurgi bilan changni tozalang'], ru: ['Готовим гнёздышко', 'Сметите пыль метлой'], en: ['Let’s get the nest ready', 'Sweep the dust away'] };
const nestArt = `<ellipse cy="26" rx="150" ry="24" fill="rgba(70,40,30,.16)"/><path d="M-138 -34 q138 -48 276 0 q4 62 -48 70 q-90 14 -180 0 q-52 -8 -48 -70z" fill="#d99a55" stroke="#4a2c22" stroke-width="7" stroke-linejoin="round"/><ellipse cy="-34" rx="130" ry="30" fill="#f6cf8f" stroke="#4a2c22" stroke-width="6"/><path d="M-110 6 q60 24 120 6 M-60 26 q70 8 140 -14 M20 0 q50 6 92 -14 M-126 -10 q40 16 84 12" stroke="#a8682f" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-90 -36 q40 -16 84 -4 M6 -30 q44 -14 80 2" stroke="#fff0cc" stroke-width="7" fill="none" stroke-linecap="round"/>`;
function hatch(a, name, done) {
  onbOpen = true; const el = document.createElement('div'), T = NEST[S.lang] || NEST.uz; el.className = 'egg'; app.appendChild(el); let k = 0, last = null, over = false;
  const bits = [[-84, -52, 0], [66, -58, 1], [-20, -40, 2], [104, -26, 0], [-112, -20, 1], [24, -20, 0], [-54, 10, 2], [70, 12, 1], [2, -66, 0], [-100, -76, 3], [96, -80, 3]];
  el.innerHTML = `<h2>${T[0]}</h2><svg viewBox="-170 -190 340 260">${nestArt}${bits.map(([x, y, t]) => `<g class="bit" transform="translate(${x} ${y})">${['<path d="M-15 7 a11 11 0 0 1 3 -21 a13 13 0 0 1 23 2 a10 10 0 0 1 3 19 q-14 8 -29 0z" fill="#b9ada0" stroke="#8a7d70" stroke-width="3"/>', '<path d="M-12 8 q-4 -22 18 -22 q4 22 -18 22z M-12 8 L6 -14" fill="#a8b05a" stroke="#6d7434" stroke-width="3"/>', '<path d="M-8 6 l5 -13 l13 3 l-3 12z" fill="#e8c08a" stroke="#8a5a30" stroke-width="3"/>', '<g stroke="#fff" stroke-width="3" fill="none"><path d="M-26 -22 L26 26 M26 -22 L-26 26 M0 -30 V30 M-32 0 H32"/><path d="M-14 -12 L0 -17 L14 -12 L18 0 L14 13 L0 17 L-14 13 L-18 0z"/></g>'][t]}</g>`).join('')}</svg><p>${T[1]}</p><div class="nestb"><i></i></div><svg class="broom" viewBox="0 0 110 110"><path d="M100 8 L56 52" stroke="#4a2c22" stroke-width="13" stroke-linecap="round"/><path d="M100 8 L56 52" stroke="#c98f5e" stroke-width="6" stroke-linecap="round"/><path d="M44 42 L68 66 Q58 98 22 104 Q4 98 8 84 Q14 52 44 42z" fill="#ffcf5c" stroke="#4a2c22" stroke-width="5" stroke-linejoin="round"/><path d="M46 58 Q30 70 22 90 M56 68 Q46 80 38 94" stroke="#c98a24" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M40 44 L66 70" stroke="#ef5d57" stroke-width="8"/></svg>`;
  const br = el.querySelector('.broom'), B = [...el.querySelectorAll('.bit')], put = (x, y) => { br.style.transform = `translate(${x}px,${y}px) rotate(${Math.sin(x / 12) * 14}deg)`; };
  requestAnimationFrame(() => { if (!last) put(el.clientWidth * 0.72, el.clientHeight * 0.66); });
  const add = d => { if (over) return; const was = k; k = Math.min(1, k + d); el.querySelector('.nestb i').style.width = k * 100 + '%'; B.forEach((b, i) => { b.style.opacity = i < k * B.length ? 0 : 1; b.style.transition = 'opacity .25s'; }); if (Math.floor(was * 12) !== Math.floor(k * 12)) { sound.play('scrub'); haptic('light'); } if (k >= 1) { over = true; sound.play('levelup'); haptic('success'); setTimeout(() => { el.remove(); crack(a, name, done); }, 650); } };
  const at = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; let moved = 0;
  el.style.touchAction = 'none'; el.onpointerdown = e => { sound.unlock(); last = at(e); moved = 0; put(...last); };
  el.onpointermove = e => { if (!last || !(e.buttons || e.pointerType === 'touch')) return; const q = at(e), d = Math.hypot(q[0] - last[0], q[1] - last[1]); moved += d; last = q; put(...q); add(d / 1500); };
  el.onclick = () => { if (moved < 8) add(0.2); };
}
function crack(a, name, done) {
  onbOpen = true; const cfg = ANIMALS.find(x => x.id === a.id), dot = a.stripe || a.earColor || a.limbs || a.inner;
  const el = document.createElement('div'); el.className = 'egg'; app.appendChild(el); let n = 0, over = false;
  const cracks = ['M0 -150 l-14 22 l20 14 l-12 20', 'M-12 -94 l-26 16 l8 20 l-24 10', 'M-12 -94 l30 12 l-4 22 l28 12', 'M-54 -48 l-30 6 M42 -48 l34 -4'];
  el.innerHTML = `<h2>${t('eggTitle')}</h2><svg viewBox="-170 -300 340 340"><g transform="translate(0 -4) scale(1.08)">${nestArt}</g><g class="eg"><path d="M0 -240 C78 -240 112 -122 112 -76 C112 -12 62 8 0 8 C-62 8 -112 -12 -112 -76 C-112 -122 -78 -240 0 -240 Z" fill="${a.fur}" stroke="#4a2c22" stroke-width="8"/><g fill="${dot}" opacity=".75"><ellipse cx="-52" cy="-130" rx="20" ry="24"/><ellipse cx="46" cy="-172" rx="15" ry="18"/><ellipse cx="58" cy="-58" rx="23" ry="19"/><ellipse cx="-44" cy="-32" rx="16" ry="13"/></g><path d="M-58 -178 q14 -30 34 -38" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".85"/><g class="cr" stroke="#4a2c22" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"></g></g><g class="hp"></g></svg><p>${t('eggTap')}</p>`;
  const g = el.querySelector('.eg');
  el.onclick = () => {
    sound.unlock(); if (over) return; n++; sound.play(n < 5 ? 'pop' : 'levelup'); haptic('medium');
    g.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${n * 3}deg)` }, { transform: `rotate(-${n * 3}deg)` }, { transform: 'rotate(0)' }], { duration: 320 });
    if (n < 5) { el.querySelector('.cr').innerHTML = cracks.slice(0, n).map(d => `<path d="${d}"/>`).join(''); return; }
    over = true; g.style.display = 'none'; const p = new Pet(cfg, el.querySelector('.hp')); p.x = 0; p.y = 6; p.s = 0.5; p.setOutfit({ neck: a.outfit?.neck || 'none' }); p.play('celebrate');
    el.querySelector('h2').textContent = t('eggHi').replace('{n}', name); el.querySelector('p').textContent = '';
    let last = performance.now(); const step = now => { if (!el.isConnected) return; p.update(Math.min(0.05, (now - last) / 1000)); last = now; requestAnimationFrame(step); }; requestAnimationFrame(step);
    setTimeout(() => { p.destroy(); el.remove(); onbOpen = false; done(); }, 2600);
  };
}

// ---------- frame ----------
function frame(dt) {
  idleT += dt;
  if (house?.open) { house.update(dt); return; }
  if (hub?.open) { hub.update(dt); return; } // the board covers the room: nothing to draw there
  pet.update(dt); scene.update(dt);
  if (bigTv) bigTv.update(dt);
  showerTick(dt); waterTick(); fallTick(dt); brain?.update(dt);
  if (S.sleeping && room === 'bed' && !S.lampOn) { if (Math.random() < dt * 0.8) { const h = pet.point('top'); scene.emit('z', h.x + 40, h.y + 20, 1, { vx: 30, vy: -40, jitter: 6, size: 34, life: 2.2, grow: 0.5, spin: 0 }); } need('energy', dt * 0.5, true); }
  if (musicOn && Math.random() < dt * 2) { const h = pet.point('top'); scene.emit('note', h.x, h.y, 1, { spread: 90, size: 28, life: 1.6 }); }
  if (tvOn) { need('happy', dt * 0.05); if (Math.random() < dt * 0.05 && !pet.busy()) { pet.play(pick(['laugh', 'happyTap', 'reactLove'])); say('tv'); } }
  if (pet.dirty > 0.5 && Math.random() < dt * 0.6) { const h = pet.point('head'); scene.emit('fly', h.x, h.y - 40, 1, { spread: 80, vx: 0, vy: -20, jitter: 60, size: 22, life: 1.8, spin: 0 }); }
  if (pet.mood === 'love' && Math.random() < dt * 0.6) { const h = pet.point('top'); scene.emit('heart', h.x, h.y, 1, { spread: 60, size: 22 }); }
  positionOverlays();
}

window.BIRGA = { get puzzle() { return puzzle; }, get pet() { return pet; }, get scene() { return scene; }, get S() { return S; }, get net() { return net; }, get chat() { return chat; }, get shared() { return shared; }, get startCode() { return startCode; }, get brain() { return brain; }, get hub() { return hub; }, get house() { return house; }, get rooms() { return rooms; }, get first() { return first; }, get pay() { return pay; }, get duels() { return duels; }, save, goHub, goPet, get falling() { return falling; }, need, flushPet, goRoom, startSleep, wakeUp };
boot().catch(e => { console.error(e); const l = $('#loading'); if (l) l.querySelector('p').textContent = 'Xatolik: ' + e.message; });
