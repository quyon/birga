// "Biz" board with two players: every widget must reach the other phone.
import { twoPlayers, W } from './two.mjs';
const [base, out] = process.argv.slice(2);
const { A, B, check, pair, done } = await twoPlayers(base, { a: { animal: 'cat', petName: 'Momiq', myName: 'Ali' }, b: { animal: 'cat', petName: 'Momiq', myName: 'Dilnoza' } });
await pair();
const hub = p => p.click('.side.l [data-a="hub"]'); await hub(A); await hub(B); await W(500);
const h = (p, a) => p.evaluate(a => document.querySelector(`#hub [data-h="${a}"]`).click(), a);
const txt = p => p.evaluate(() => document.querySelector('#hscroll').innerText);
await h(A, 'status'); await W(400); await A.screenshot({ path: out + '-status.png' }); await A.click('[data-s="study"]'); await W(300);
await h(B, 'status'); await W(400); await B.click('[data-s="music"]'); await W(300);
check((await txt(B)).includes('O‘qiyapman'), 'status reaches partner');
for (const m of ['happy', 'love', 'tired', 'excited', 'missing', 'happy']) { await h(A, 'mood'); await W(300); await A.click(`#card [data-m="${m}"]`); await W(120); }
for (const m of ['sad', 'love', 'happy']) { await h(B, 'mood'); await W(300); await B.click(`#card [data-m="${m}"]`); await W(120); }
check(await B.evaluate(() => BIRGA.hub.pt.moods.length === 6), 'mood jar synced');
await h(A, 'note'); await W(400); await A.type('.ntext', 'Bugun kechqurun ko‘rishamizmi? "7 da" <b>'); await A.click('#nsend'); await W(300);
check((await txt(B)).includes('ko‘rishamizmi? "7 da" <b>'), 'note synced and escaped');
await h(B, 'draw'); await W(400); const r = await B.$eval('.dpad', e => { const q = e.getBoundingClientRect(); return [q.x, q.y, q.width]; });
await B.mouse.move(r[0] + r[2] / 2, r[1] + r[2] * .8); await B.mouse.down(); for (let i = 0; i <= 40; i++) { const a = Math.PI + i / 40 * Math.PI * 2, s = r[2] / 45; await B.mouse.move(r[0] + r[2] / 2 + 16 * Math.sin(a) ** 3 * s, r[1] + r[2] / 2 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s); } await B.mouse.up(); await B.screenshot({ path: out + '-draw.png' }); await B.click('#dsend'); await W(400);
check(await A.evaluate(() => document.querySelectorAll('.note .doodle path').length === 1), 'drawing synced');
for (let i = 0; i < 5; i++) await A.evaluate(() => document.querySelector('[data-c="water"][data-n="1"]').click());
await B.evaluate(() => { for (let i = 0; i < 3; i++) document.querySelector('[data-c="water"][data-n="1"]').click(); }); await W(1900);
check(await B.evaluate(() => Object.values(BIRGA.hub.pt.ct)[0].water === 5), 'counter total synced');
check(await A.evaluate(() => JSON.parse(localStorage.getItem('birga.net.db')).msgs.filter(m => m.body.includes('water')).length <= 3), 'counter taps are batched');
await h(A, 'sleepm'); await W(400); await A.click('#slok'); await h(B, 'sleepm'); await W(400); for (let i = 0; i < 9; i++) await B.click('#card [data-d="-15"]'); await B.click('#slok'); await W(300);
check(await A.evaluate(() => Object.values(BIRGA.hub.pt.sleep)[0] === 345), 'sleep synced');
await A.evaluate(() => BIRGA.hub.add({ w: 'loc', a: 41.31, o: 69.24 })); await B.evaluate(() => BIRGA.hub.add({ w: 'loc', a: 39.65, o: 66.96 })); await W(300);
check(/26\d|27\d/.test((await txt(A)).match(/(\d+)\s*km/)?.[1] || ''), 'distance Tashkent-Samarkand');
await h(A, 'cd'); await W(400); await A.type('#cdn', 'Yubiley'); await A.$eval('#cdd', e => { e.value = '2030-01-01'; }); await A.click('#cdok'); await W(300);
check((await txt(B)).includes('Yubiley'), 'countdown synced');
await A.evaluate(() => document.querySelector('.toast').classList.remove('on')); await W(300);
await A.screenshot({ path: out + '-1.png' }); await A.evaluate(() => { document.querySelector('#hscroll').scrollTop = 560; }); await W(200); await A.screenshot({ path: out + '-2.png' }); await A.evaluate(() => { document.querySelector('#hscroll').scrollTop = 5000; }); await W(200); await A.screenshot({ path: out + '-3.png' });
await A.click('[data-tab="chat"]'); await W(400); check(!(await A.$eval('#chatv', e => e.innerText)).includes('undefined') && await A.evaluate(() => !BIRGA.chat.msgs.some(m => m.body.startsWith('{"w"'))), 'widget events stay out of the chat'); await A.click('.chead .cx'); await W(300);
await A.click('[data-tab="pet"]'); await W(900); await A.screenshot({ path: out + '-pet.png' }); check(await A.evaluate(() => !BIRGA.hub.open), 'pet tab opens the room');
await done();
