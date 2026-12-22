// Two players in one browser over the local transport (?net=local): pair, chat, love taps, leave.
// node chat2.mjs http://localhost:8765/index.html /tmp/c
import puppeteer from 'puppeteer-core';
import { chromePath } from './chrome.mjs';
const [base, out = 'chat'] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: chromePath(), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'], protocolTimeout: 30000 });
const W = ms => new Promise(r => setTimeout(r, ms));
const errs = [];
let front = null;
const fails = [];
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) fails.push(what); };
async function player(profile, name) {
  const p = await b.newPage(); await p.setViewport({ width: 390, height: 844 });
  p.on('pageerror', e => errs.push(profile + ' PAGEERR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(profile + ' ' + m.text()); });
  await p.evaluateOnNewDocument((profile, name) => {
    const k = 'birga.save.v1.' + profile;
    if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ animal: 'cat', petName: 'Momiq', myName: name, last: Date.now(), daily: { last: Date.now(), streak: 1 } }));
  }, profile, name);
  await p.goto(`${base}?view=pet&net=local&profile=${profile}&hour=13`, { waitUntil: 'networkidle0' }); await W(1200);
  // headless Chrome freezes background tabs: bring a page to the front before touching it
  for (const m of ['click', 'type', '$eval', '$$eval', '$', 'evaluate', 'screenshot', 'reload']) {
    const f = p[m].bind(p); p[m] = async (...a) => { if (front !== p) { await p.bringToFront(); front = p; await W(150); } return f(...a); };
  }
  const press = p.keyboard.press.bind(p.keyboard); p.keyboard.press = async (...a) => { if (front !== p) { await p.bringToFront(); front = p; } return press(...a); };
  front = p;
  return p;
}
// fresh shared storage for the local "server"
const A = await player('a', 'Bunyod');
await A.evaluate(() => { localStorage.removeItem('birga.net.db'); });
const B = await player('b', 'Malika');
const shot = (p, n) => p.screenshot({ path: `${out}-${n}.png` });

// A creates a code
await A.click('#chatbtn'); await W(500); await shot(A, 'a-pair');
await A.click('#mkcode'); await W(500);
const code = await A.$eval('.bigcode', e => e.textContent.trim());
check(/^[0-9A-F]{6}$/.test(code), 'A got a 6-char code ' + code); await shot(A, 'a-code');

// B: wrong code, then own-code style errors, then the right code
await B.click('#chatbtn'); await W(500);
await B.type('#jcode', 'ZZZZZZ'); await B.click('#join'); await W(400);
check((await B.$eval('#perr', e => e.textContent)).length > 3, 'B sees an error for an unknown code');
await B.$eval('#jcode', e => { e.value = ''; }); await B.type('#jcode', code.toLowerCase()); await B.click('#join'); await W(900);
check(!!(await B.$('#msgs')), 'B is in the chat after joining');
check(!!(await A.$('#msgs')), 'A switched to the chat when B joined');
check((await A.$eval('.cwho b', e => e.textContent)) === 'Malika', 'A sees partner name Malika');

// B closes the chat; A writes; B gets a badge and a toast
await B.click('.chead .cx'); await W(400);
await A.type('#txt', 'Salom, qalaysan?'); await A.keyboard.press('Enter'); await W(700);
check((await B.$eval('#chatbtn .badge', e => e.textContent).catch(() => '')) === '1', 'B has unread badge 1');
check((await B.$eval('#toast', e => e.textContent)).includes('Salom'), 'B got a toast with the message');
await shot(B, 'b-badge');
await B.click('#chatbtn'); await W(500);
check((await B.$$eval('.msg p', es => es.map(e => e.textContent))).includes('Salom, qalaysan?'), 'B sees the message');
check(!(await B.$('#chatbtn .badge')), 'badge cleared after opening');

// HTML in a message must stay text
await B.type('#txt', '<img src=x onerror=alert(1)>'); await B.keyboard.press('Enter'); await W(600);
check(await A.$$eval('.msg p', es => es.some(e => e.textContent.includes('<img'))) && !(await A.$('.msg img[src="x"]')), 'HTML is shown as text');

// typing indicator
await A.type('#txt', 'ha'); await W(300);
check((await B.$eval('#cstat', e => e.textContent)).length > 0, 'B header shows status: ' + await B.$eval('#cstat', e => e.textContent));
await A.$eval('#txt', e => { e.value = ''; });

// love tap and sticker
await A.click('[data-love="hug"]'); await W(600);
check(await B.$$eval('.sys.love', es => es.length) >= 1, 'B sees the hug line');
const hugs = [await A.$eval('.sys.love', e => e.textContent), await B.$eval('.sys.love', e => e.textContent)];
check(hugs[0].includes('Siz Malikani') && hugs[1].includes('Bunyod sizni'), 'hug worded for each side: ' + hugs.join(' | '));
check((await B.$eval('#toast', e => e.textContent)).includes('Bunyod'), 'B toast names Bunyod: ' + await B.$eval('#toast', e => e.textContent));
await A.click('[data-stk]'); await W(200); await A.click('[data-s="e1f970"]'); await W(600);
check(await B.$$eval('.msg.st img', es => es.length) >= 1, 'B sees the sticker');
await shot(A, 'a-chat'); await shot(B, 'b-chat');

// reload keeps history
await B.reload({ waitUntil: 'networkidle0' }); await W(1200); await B.click('#chatbtn'); await W(600);
check(await B.$$eval('.msg', es => es.length) >= 3, 'history survives reload');

// leave: confirm box mentions messages; cancel keeps the pair; confirm ends it
await B.click('.cmenu'); await W(300); await shot(B, 'b-confirm');
check(!!(await B.$('.cconfirm')), 'confirmation box shown');
await B.click('#lno'); await W(200);
check(!!(await B.$('#msgs')), 'cancel keeps the chat');
await B.click('.cmenu'); await W(300); await B.click('#lyes'); await W(900);
check(!!(await B.$('#mkcode')), 'B is back on the pairing screen');
check(!!(await A.$('#mkcode')), 'A is back on the pairing screen');
check((await A.$eval('#toast', e => e.textContent)).length > 0, 'A was told: ' + await A.$eval('#toast', e => e.textContent));
const left = await A.evaluate(() => JSON.parse(localStorage.getItem('birga.net.db')));
check(left.pairs.length === 0, 'pair removed from the local store');

console.log(errs.filter(e => !/favicon|404/.test(e)).join('\n') || 'no page errors');
console.log(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
await b.close();
process.exit(fails.length ? 1 : 0);
