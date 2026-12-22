// Living behaviour: the brain picks need-based actions by itself, stops on touch,
// and the pet can be picked up, shaken and dropped.
// node life.mjs http://localhost:8765/index.html /tmp/l
import puppeteer from 'puppeteer-core';
import { chromePath } from './chrome.mjs';
// three independent parts run at the same time, each in its own browser
const [base, out = 'life'] = process.argv.slice(2);
const W = ms => new Promise(r => setTimeout(r, ms));
const fails = [], errs = [];
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) fails.push(what); };
async function start() {
const b = await puppeteer.launch({ executablePath: chromePath(), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion,IntensiveWakeUpThrottling'], protocolTimeout: 60000 });
const p = await b.newPage(); await p.setViewport({ width: 390, height: 844 });
p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.evaluateOnNewDocument(() => { if (!localStorage.getItem('birga.save.v1')) localStorage.setItem('birga.save.v1', JSON.stringify({ animal: 'puppy', petName: 'Kuchuk', last: Date.now(), daily: { last: Date.now(), streak: 1 }, needs: { hunger: 80, happy: 80, hygiene: 80, energy: 80 } })); });
await p.goto(base + '?view=pet&hour=13', { waitUntil: 'networkidle0' }); await W(1000);
const scr = (x, y) => p.evaluate((x, y) => { const s = window.BIRGA.scene.toScreen(x, y); const r = document.querySelector('#app').getBoundingClientRect(); return { x: s.x + r.left, y: s.y + r.top }; }, x, y);
const petPt = n => p.evaluate(n => { const q = window.BIRGA.pet.point(n); const s = window.BIRGA.scene.toScreen(q.x, q.y); const r = document.querySelector('#app').getBoundingClientRect(); return { x: s.x + r.left, y: s.y + r.top }; }, n);
return { b, p, scr, petPt };
}
const part = f => async () => { const c = await start(); try { await f(c); } finally { await c.b.close(); } };

const alone = part(async ({ p }) => {
// 1. left alone, the pet does things by itself
const xs = new Set();
for (let i = 0; i < 26; i++) { await W(1000); xs.add(Math.round(await p.evaluate(() => window.BIRGA.pet.x) / 10)); }
const log = await p.evaluate(() => window.BIRGA.brain.log);
check(log.length >= 4 && new Set(log).size >= 3, `brain chose ${log.length} behaviours by itself: ${log.join(', ')}`);
check(xs.size >= 3, `pet walked around (${xs.size} positions)`);

});

const choices = part(async ({ p, scr }) => {
// 2. a touch stops it at once: a plain walk, and a run to the ball
const e = await scr(200, 200); await p.mouse.move(e.x, e.y);
for (const [what, step] of [['walk', 'walk'], ['run to the ball', 'ball']]) {
  await p.evaluate(step => { const { brain: B, pet } = window.BIRGA; B.interrupt(0); B.cool = 0; B.q = step === 'ball' ? [{ fn: () => B.c.playBall() }] : [{ walk: pet.x > 200 ? 90 : 300 }]; }, step);
  const walking = await p.waitForFunction(() => !!window.BIRGA.pet.walk, { timeout: 3000, polling: 20 }).then(() => true, () => false);
  await p.mouse.down(); const stopped = await p.evaluate(() => !window.BIRGA.pet.walk && !window.BIRGA.brain.active); await p.mouse.up();
  check(walking && stopped, `a touch stops the ${what} immediately`); await W(400);
}

// 3. needs drive the choice (1000 simulated decisions each)
const dist = (needs, animal) => p.evaluate((needs, animal) => {
  const { brain, S, pet } = window.BIRGA; const keep = { ...S.needs }, id = pet.cfg.id; Object.assign(S.needs, needs); pet.cfg.id = animal;
  const n = {}; for (let i = 0; i < 1000; i++) { brain.last = null; brain.decide(); n[brain.last] = (n[brain.last] || 0) + 1; }
  brain.q = []; Object.assign(S.needs, keep); pet.cfg.id = id; return n; }, needs, animal);
const fine = { hunger: 80, happy: 80, hygiene: 80, energy: 80 };
let d = await dist({ ...fine, energy: 8 }, 'koala'); check(d.nap > 600, 'tired koala mostly naps: ' + JSON.stringify(d));
d = await dist({ ...fine, hunger: 10 }, 'puppy'); check(d.sniff > 400, 'hungry puppy sniffs around for food: ' + JSON.stringify(d));
d = await dist({ ...fine, happy: 10 }, 'cat'); check(d.attention > 400, 'lonely cat comes to you and waves: ' + JSON.stringify(d));
d = await dist({ ...fine, hygiene: 10 }, 'cat'); check(d.groom > 300, 'dirty cat grooms: ' + JSON.stringify(d));
d = await dist(fine, 'fox'); check(Object.keys(d).length >= 6 && Math.max(...Object.values(d)) < 450, 'content fox does a varied mix: ' + JSON.stringify(d));
const verbs = await p.evaluate(() => { const { brain, pet } = window.BIRGA; const id = pet.cfg.id, out = {}; for (const a of ['cat', 'bunny', 'panda', 'puppy', 'bear', 'fox', 'koala', 'chick']) { pet.cfg.id = a; out[a] = brain.options().find(o => o.id === 'verb').plan().map(s => s.act || (s.walk != null ? 'walk' : 'wait')).join('>'); } pet.cfg.id = id; return out; });
check(new Set(Object.values(verbs)).size >= 7, 'each species has its own habit: ' + JSON.stringify(verbs));

});

const touch = part(async ({ p, petPt }) => {
// 4. pick up by the belly, carry, drop gently -> lands happy (brain held still so the pet stays where we aim)
await p.evaluate(() => window.BIRGA.brain.interrupt(1000)); await W(2500);
const floorY = await p.evaluate(() => window.BIRGA.pet.y);
let bel = await petPt('neck'); bel = { x: bel.x, y: bel.y + 40 };
await p.mouse.move(bel.x, bel.y); await p.mouse.down();
for (let i = 1; i <= 15; i++) { await p.mouse.move(bel.x + i * 3, bel.y - i * 8); await W(30); }
const held = await p.evaluate(() => ({ dangle: window.BIRGA.pet.has('dangle'), y: window.BIRGA.pet.y }));
check(held.dangle && held.y < floorY - 60, `pet dangles in the air (${Math.round(floorY - held.y)} up)`);
await p.screenshot({ path: out + '-dangle.png' });
await p.mouse.up(); await W(120);
const fell = await p.evaluate(() => !!window.BIRGA.falling);
await W(900);
const landed = await p.evaluate(() => ({ y: window.BIRGA.pet.y, f: !!window.BIRGA.falling, acts: window.BIRGA.pet.actions.map(a => a.name) }));
check(fell && !landed.f && Math.abs(landed.y - floorY) < 1, 'it falls back to the floor');
check(!landed.acts.includes('dizzy'), 'a short gentle drop is not dizzy: ' + landed.acts.join(','));

// 5. shake hard and drop from high -> dizzy
await W(1500);
bel = await petPt('neck'); bel = { x: bel.x, y: bel.y + 40 };
await p.mouse.move(bel.x, bel.y); await p.mouse.down();
for (let i = 1; i <= 10; i++) { await p.mouse.move(bel.x, bel.y - i * 30); await W(20); }
for (let i = 0; i < 12; i++) { await p.mouse.move(bel.x + (i % 2 ? -90 : 90), bel.y - 300); await W(30); }
await p.mouse.up(); await W(1400);
const dz = await p.evaluate(() => window.BIRGA.pet.actions.map(a => a.name));
check(dz.includes('dizzy'), 'shaken and dropped from high -> dizzy: ' + dz.join(','));
await p.screenshot({ path: out + '-dizzy.png' });

// 6. taps and long press still work (brain held still so the pet stays where we aim)
await W(2500); await p.evaluate(() => { window.BIRGA.brain.interrupt(1000); }); await W(300);
const hd = await petPt('head'); await p.mouse.click(hd.x, hd.y); await W(150);
const tap = await p.evaluate(() => window.BIRGA.pet.actions.map(a => a.name));
check(tap.some(a => ['happyTap', 'jump'].includes(a)) && !tap.includes('dangle'), 'tap on the head still reacts: ' + tap.join(','));
await W(1500);
await p.mouse.move(hd.x - 30, hd.y - 20); await p.mouse.down(); for (let i = 0; i < 12; i++) { await p.mouse.move(hd.x - 30 + i * 5, hd.y - 20); await W(20); }
const rub = await p.evaluate(() => window.BIRGA.pet.actions.map(a => a.name)); await p.mouse.up();
check(rub.includes('rub') && !rub.includes('dangle'), 'stroking the head purrs and does not pick up: ' + rub.join(','));
await W(1500);
bel = await petPt('neck'); await p.mouse.move(bel.x, bel.y + 40); await p.mouse.down(); await W(900);
const hug = await p.evaluate(() => window.BIRGA.pet.actions.map(a => a.name)); await p.mouse.up();
check(hug.includes('hug'), 'long press still hugs: ' + hug.join(','));

// 7. the brain rests while the wardrobe is open and while asleep
await W(500); await p.click('.side.r [data-a="wear"]'); await W(300);
await p.evaluate(() => { window.BIRGA.brain.cool = 0; window.BIRGA.brain.gap = 0; }); await W(1500);
check(await p.evaluate(() => !window.BIRGA.brain.active && !window.BIRGA.pet.walk), 'no wandering while the wardrobe is open');
});

await Promise.all([alone(), choices(), touch()]);
console.log(errs.filter(e => !/favicon|404/.test(e)).join('\n') || 'no page errors');
console.log(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
process.exit(fails.length ? 1 : 0);
