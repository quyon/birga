// Shared pet over ?net=local: the inviter's pet is adopted, simultaneous feeding adds up,
// sleep/outfit/name follow, feeding shows an "act" line in the chat.
// node pet2.mjs http://localhost:8765/index.html /tmp/p
import { twoPlayers, W } from './two.mjs';
const [base, out = 'pet'] = process.argv.slice(2);
const needs = { hunger: 40, happy: 50, hygiene: 60, energy: 70 };
const { A, B, check, pair, done } = await twoPlayers(base, {
  a: { animal: 'fox', petName: 'Tulki', myName: 'Bunyod', coins: 900, needs, outfit: { hat: 'crown', glasses: 'none', shirt: 'none', neck: 'scarf' }, fridge: { osh: 3, apple: 3 } },
  b: { animal: 'bunny', petName: 'Oppoq', myName: 'Malika', coins: 900, needs: { hunger: 90, happy: 90, hygiene: 90, energy: 90 }, fridge: { apple: 3 } },
});
const st = p => p.evaluate(() => { const S = window.BIRGA.S; return { animal: S.animal, name: S.petName, needs: S.needs, sleeping: S.sleeping, outfit: S.outfit, shared: !!window.BIRGA.shared.pet, pet: window.BIRGA.pet.cfg.id }; });
await pair(); { const t0 = Date.now(); for (let i = 0; i < 40 && !((await st(A)).shared && (await st(B)).shared); i++) await W(250); console.log('shared after', Date.now() - t0, 'ms'); await W(400); }
let a = await st(A), b = await st(B);
check(a.shared && b.shared, 'both players are in shared-pet mode');
check(b.animal === 'fox' && b.name === 'Tulki' && b.pet === 'fox', 'B adopted the inviter\'s fox Tulki');
check(b.outfit.hat === 'crown', 'B sees the crown');
check(Math.abs(b.needs.hunger - a.needs.hunger) < 0.5, `hunger equal on both (${a.needs.hunger.toFixed(1)} / ${b.needs.hunger.toFixed(1)})`);
await B.screenshot({ path: out + '-b-adopted.png' });

// both feed at the same moment
const h0 = a.needs.hunger;
await Promise.all([A.evaluate(() => { window.BIRGA.need('hunger', 10); window.BIRGA.flushPet(); }), B.evaluate(() => { window.BIRGA.need('hunger', 12); window.BIRGA.flushPet(); })]);
await W(4500);
a = await st(A); b = await st(B);
check(Math.abs(a.needs.hunger - (h0 + 22)) < 0.5 && Math.abs(b.needs.hunger - (h0 + 22)) < 0.5, `simultaneous +10 and +12 both counted: ${h0.toFixed(1)} -> ${a.needs.hunger.toFixed(1)} / ${b.needs.hunger.toFixed(1)}`);

// A feeds osh in the kitchen through the real UI
await A.evaluate(() => window.BIRGA.goRoom('kitchen')); await W(900);
const food = await A.$eval('[data-food="osh"]', e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
await A.mouse.click(food.x, food.y); await W(3500);
a = await st(A); await W(3500); b = await st(B);
check(Math.abs(a.needs.hunger - b.needs.hunger) < 0.5 && a.needs.hunger > h0 + 30, `osh raised hunger for both (${a.needs.hunger.toFixed(1)} / ${b.needs.hunger.toFixed(1)})`);
await B.click('#chatbtn'); await W(500);
const act = await B.$$eval('.sys.act', es => es.map(e => e.textContent));
check(act.some(x => x.includes('Bunyod') && /osh/i.test(x)), 'B chat shows: ' + (act[act.length - 1] || 'nothing'));
await B.screenshot({ path: out + '-b-act.png' }); await B.click('.chead .cx');

// sleep and outfit set by A reach B
await A.evaluate(() => window.BIRGA.startSleep()); await W(4500);
b = await st(B);
check(!!b.sleeping, 'B sees the pet asleep');
await B.evaluate(() => window.BIRGA.goRoom('bed')); await W(900); await B.screenshot({ path: out + '-b-sleep.png' });
await B.evaluate(() => window.BIRGA.wakeUp()); await W(2500);
a = await st(A);
check(!a.sleeping, 'B woke the pet; A sees it awake');
await A.click('.side.r [data-a="wear"]'); await W(400); await A.click('#dress [data-t="hat"]'); await W(300); await A.click('#dress [data-o="doppi"]'); await W(300); if (await A.$('#dress [data-pay="coin"]')) await A.click('#dress [data-pay="coin"]'); await W(400); await A.click('#dress [data-x="close"]'); await W(2500);
b = await st(B);
check(b.outfit.hat === 'doppi', 'B sees the new doppi hat');

// leaving keeps a local copy of the pet
await B.click('#chatbtn'); await W(400); await B.click('.cmenu'); await W(300); await B.click('#lyes'); await W(1200);
b = await st(B);
check(!b.shared && b.animal === 'fox' && b.outfit.hat === 'doppi', 'after leaving B keeps the fox as a solo pet');
await done();
