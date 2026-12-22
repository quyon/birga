// The shared house: care with items, both characters at home, the partner sees every action.
import { twoPlayers, W } from './two.mjs';
const [base, out] = process.argv.slice(2);
const sv = n => ({ animal: 'cat', petName: 'Momiq', myName: n, coins: 300, bladder: 50, needs: { hunger: 40, happy: 50, hygiene: 25, energy: 50 }, fridge: { shrimp: 2, apple: 3, osh: 1, milk: 2, banana: 2 }, outfit: { hat: 'none', glasses: 'none', shirt: 'none', neck: 'bell' } });
const { A, B, check, pair, done } = await twoPlayers(base, { a: sv('Ali'), b: sv('Dilnoza') });
await pair();
for (const p of [A, B]) { await p.evaluate(() => BIRGA.goHub()); await W(400); await p.evaluate(() => BIRGA.goPet()); await W(900); }
await A.screenshot({ path: out + '-home.png' });
check(await A.evaluate(() => Object.keys(BIRGA.house.pets).join()) === 'pet,me,pt', 'pet and both players are at home');
const need = (p, k) => p.evaluate(k => BIRGA.S.needs[k], k), idle = p => p.waitForFunction(() => !BIRGA.house.busy, { timeout: 25000 });
const tap = (p, q) => p.evaluate(q => document.querySelector(q).click(), q);
const use = async (p, cat, item, shot, at) => { await tap(p, `#house [data-k="${cat}"]`); await W(150); await tap(p, `#house [data-i="${item}"]`); if (shot) { await W(at); await p.screenshot({ path: out + shot }); } await idle(p); };
let v = await need(A, 'hunger'); await use(A, 'feed', 'f:shrimp', '-feed.png', 1300); check(await need(A, 'hunger') > v + 5, 'feeding fills hunger'); check(await A.evaluate(() => BIRGA.S.fridge.shrimp === 1), 'one shrimp used');
await W(800); check(await B.evaluate(() => BIRGA.house.careToday().pt) === 1, 'partner sees who fed');
v = await need(B, 'hygiene'); await use(B, 'bath', 'b:soap', '-bath.png', 5200); check(await need(B, 'hygiene') > v + 25, 'bath cleans');
await use(A, 'wc', 'wc'); check(await A.evaluate(() => BIRGA.S.bladder < 8), 'potty');
v = await need(A, 'happy'); await use(A, 'play', 'hug', '-hug.png', 2600); check(await need(A, 'happy') > v + 5, 'hug');
await use(A, 'play', 'ball', '-ball.png', 3500); await use(A, 'play', 'tickle');
await tap(A, '#house [data-i="tv"]'); await W(600); await A.screenshot({ path: out + '-tv.png' });
await use(A, 'sleep', 'bed'); await W(3800); await A.screenshot({ path: out + '-sleep.png' }); check(await B.evaluate(() => !!BIRGA.S.sleeping && !!BIRGA.house.pets.pet.inBed), 'partner sees the pet go to bed');
await tap(B, '#house [data-k="sleep"]'); await W(200); await tap(B, '#house [data-i="wake"]'); await W(3800); check(await A.evaluate(() => !BIRGA.S.sleeping && !BIRGA.house.pets.pet.inBed), 'partner wakes it');
await tap(A, '#house [data-x="wear"]'); await W(400); await tap(A, '#card [data-o="doppi"]'); await W(500); await A.screenshot({ path: out + '-wear.png' }); check(await A.evaluate(() => BIRGA.house.pets.pet.outfit.hat === 'doppi'), 'live outfit preview'); await tap(A, '#card .x'); await W(300); check(await A.evaluate(() => BIRGA.house.pets.pet.outfit.hat === 'none'), 'preview undone');
await tap(A, '#house [data-x="furn"]'); await W(400); await tap(A, '#card [data-o="sofa-orange"]'); await W(400); await A.screenshot({ path: out + '-furn.png' }); await tap(A, '#card .x'); await W(300);
await tap(A, '#house [data-x="photo"]'); await W(2500); check(await A.evaluate(() => document.querySelector('.photo img')?.naturalWidth > 300), 'photo of the house'); await A.screenshot({ path: out + '-photo.png' }); await tap(A, '#card .x'); await W(300);
await tap(A, '#house [data-tab="us"]'); await W(400); await A.evaluate(() => document.querySelector('.gdw').scrollIntoView()); await tap(A, '[data-pot="0"]'); await W(400); await tap(A, '#card [data-p="rose"]'); await W(400); await tap(A, '[data-pot="0"]'); await W(300); check(await A.evaluate(() => BIRGA.S.plots[0].kind === 'rose' && !BIRGA.S.plots[0].needsWater), 'garden pot planted and watered');
await A.evaluate(() => { Object.assign(BIRGA.S.plots[1], { kind: 'sunflower', stage: 6 }); Object.assign(BIRGA.S.plots[2], { kind: 'tulip', stage: 3, needsWater: true }); BIRGA.hub.render(); document.querySelector('.gdw').scrollIntoView(); }); await A.screenshot({ path: out + '-garden.png' });
await done();
