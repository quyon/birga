// Invite links: ?pair=CODE on the web and Telegram start_param=pair_CODE open the join screen.
// node invite2.mjs http://localhost:8765/index.html /tmp/i
import { twoPlayers, W } from './two.mjs';
const [base, out = 'invite'] = process.argv.slice(2);
const { browser, A, B, check, done } = await twoPlayers(base, {
  a: { animal: 'panda', petName: 'Pandi', myName: 'Bunyod' },
  b: { animal: 'cat', petName: 'Momiq', myName: 'Malika' },
});
await A.click('#chatbtn'); await W(400); await A.click('#mkcode'); await W(500);
const code = await A.$eval('.bigcode', e => e.textContent.trim());
// the share button builds a Telegram share link that carries the invite URL
const share = await A.evaluate(c => window.BIRGA.chat.c.shareUrl(c), code);
check(share === 'https://t.me/BirgaPlaybot?start=pair_' + code, 'share URL: ' + share);

// A opening her own link changes nothing
await A.goto(`${base}?view=pet&net=local&profile=a&hour=13&pair=${code}`, { waitUntil: 'networkidle0' }); await W(1300);
check(!(await A.evaluate(() => window.BIRGA.chat.open)) && !(await A.evaluate(() => location.search.includes('pair='))), 'own invite link is ignored and removed from the URL');

// B opens the web invite link
await B.goto(`${base}?view=pet&net=local&profile=b&hour=13&pair=${code.toLowerCase()}`, { waitUntil: 'networkidle0' }); await W(1300);
check(await B.evaluate(() => /Bunyod/.test(document.querySelector('.fcard.acc h2')?.textContent || '')), 'the invitation names the inviter');
check(await B.evaluate(() => /Momiq/.test(document.querySelector('.fcard.acc small')?.textContent || '')), 'and tells whose place the shared pet takes');
await B.screenshot({ path: out + '-b-invited.png' });
await B.click('.fcard.acc [data-y]'); await W(1500);
check(await B.evaluate(() => !!window.BIRGA.net.pair?.b), 'one tap pairs B');
check(!(await B.evaluate(() => location.search.includes('pair='))), 'invite removed from the URL after joining');
await B.reload({ waitUntil: 'networkidle0' }); await W(1300);
check(!(await B.evaluate(() => window.BIRGA.chat.open)), 'reload does not reopen the invite');

// Telegram: start_param=pair_CODE (fake Telegram SDK) for a brand-new player C
await A.click('#chatbtn'); await W(300); await A.click('.cmenu'); await W(300); await A.click('#lyes'); await W(800);
await A.click('#mkcode'); await W(500);
const code2 = await A.$eval('.bigcode', e => e.textContent.trim());
const C = await browser.newPage(); await C.setViewport({ width: 390, height: 844 });
const errs = []; C.on('pageerror', e => errs.push(e.message));
await C.setRequestInterception(true);
C.on('request', r => { if (r.url().includes('telegram-web-app.js')) r.respond({ status: 200, contentType: 'application/javascript', body: `window.Telegram={WebApp:{platform:'android',initDataUnsafe:{user:{first_name:'Aziz',language_code:'uz'},start_param:'pair_${code2}'},ready(){},expand(){},requestFullscreen(){},disableVerticalSwipes(){},isVersionAtLeast(){return true},HapticFeedback:{impactOccurred(){},notificationOccurred(){}},BackButton:{onClick(){},show(){},hide(){}},CloudStorage:{setItem(){},getItem(k,cb){cb(null,'')},getItems(ks,cb){cb(null,{})}}}};` }); else r.continue(); });
await C.goto(`${base}?view=pet&net=local&profile=c&hour=13`, { waitUntil: 'networkidle0' }); await W(1300);
check(await C.evaluate(() => window.BIRGA.startCode) === code2, 'start_param read as ' + code2);
check(await C.evaluate(() => !document.querySelector('.onb') && /Bunyod/.test(document.querySelector('.fcard.acc h2')?.textContent || '')), 'a new player sees the invitation, no egg');
await C.click('.fcard.acc [data-y]'); const t0 = Date.now(); await C.waitForFunction(() => window.BIRGA.S.animal === 'panda', { timeout: 14000, polling: 100 }).catch(() => {}); console.log('shared after', Date.now() - t0, 'ms'); // the inviter's hidden tab runs on slow timers
check(await C.evaluate(() => window.BIRGA.S.animal) === 'panda', 'C now shares Bunyod\'s panda');
check(errs.length === 0, 'no errors on C ' + errs.join(';'));
await done();
