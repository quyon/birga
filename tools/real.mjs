// The real Supabase project from src/config.js, three separate browsers: A and B pair up, chat and share a
// pet; C is a stranger who must see and change nothing. Makes 3 anonymous accounts per run (limit: 30 an hour).
// node real.mjs http://localhost:8765/index.html /tmp/real
import puppeteer from 'puppeteer-core';
import { chromePath } from './chrome.mjs';
import { NET_CONFIG } from '../src/config.js';
const [base, out = 'real'] = process.argv.slice(2);
const W = ms => new Promise(r => setTimeout(r, ms)), errs = [], fails = [], open = [];
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) fails.push(what); };
async function player(name, animal) {
  const b = await puppeteer.launch({ executablePath: chromePath(), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion,IntensiveWakeUpThrottling'], protocolTimeout: 40000 }); open.push(b);
  const p = await b.newPage(); await p.setViewport({ width: 390, height: 844 });
  p.on('pageerror', e => errs.push(name + ' PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(name + ' ' + m.text()); });
  await p.evaluateOnNewDocument((name, animal) => { if (!localStorage.getItem('birga.save.v1')) localStorage.setItem('birga.save.v1', JSON.stringify({ animal, petName: 'Pet' + name, myName: name, last: Date.now(), needs: { hunger: 30, happy: 50, hygiene: 60, energy: 70 }, daily: { last: Date.now(), streak: 1 } })); }, name, animal);
  await p.goto(`${base}?view=pet&hour=13`, { waitUntil: 'networkidle2' }); await p.waitForFunction(() => window.BIRGA?.net?.ready, { timeout: 15000 }); await W(500);
  return p;
}
// a real connection loss: no network, and the open socket dies
const drop = async p => { await p.setOfflineMode(true); await p.evaluate(() => window.BIRGA.net.sb.realtime.conn?.close()); await W(500); };
const until = (p, f, ...a) => p.waitForFunction(f, { timeout: 12000, polling: 100 }, ...a).then(() => true, () => false);
const has = (p, sel, text) => until(p, (s, t) => [...document.querySelectorAll(s)].some(e => e.textContent.includes(t)), sel, text);
try {
  const [A, B, C] = await Promise.all([player('Bunyod', 'fox'), player('Malika', 'bunny'), player('Eve', 'cat')]);
  check(await A.evaluate(() => !window.BIRGA.net.uid && !localStorage.getItem('birga.auth')), 'opening the game makes no account');
  await Promise.all([A, B, C].map(p => p.click('#chatbtn'))); await W(500);
  await A.click('#mkcode'); await A.waitForSelector('.bigcode', { timeout: 12000 });
  const code = await A.$eval('.bigcode', e => e.textContent.trim()); check(/^[0-9A-F]{6}$/.test(code), 'A got a code');
  await B.type('#jcode', 'ZZZZZZ'); await B.click('#join');
  check(await until(B, () => document.querySelector('#perr')?.textContent.length > 3), 'B: unknown code -> ' + await B.$eval('#perr', e => e.textContent).catch(() => ''));
  await B.$eval('#jcode', e => { e.value = ''; }); await B.type('#jcode', code); await B.click('#join');
  check(await until(B, () => !!document.querySelector('#msgs')), 'B joined');
  check(await until(A, () => !!document.querySelector('#msgs')), 'A switched to the chat by itself (realtime)');
  check(await until(A, () => window.BIRGA.net.partnerPresence()) && await until(B, () => window.BIRGA.net.partnerPresence()), 'both see each other online');

  // chat
  await A.type('#txt', 'Salom, <b>qalaysan</b>?'); await A.keyboard.press('Enter');
  check(await has(B, '.msg p', 'Salom, <b>qalaysan</b>?'), 'message arrives live, HTML stays text');
  await B.type('#txt', 'Yaxshi'); await B.keyboard.press('Enter'); check(await has(A, '.msg p', 'Yaxshi'), 'and back');
  await A.click('[data-love="hug"]'); check(await until(B, () => !!document.querySelector('.sys.love')), 'hug arrives');
  await A.screenshot({ path: out + '-a-chat.png' });
  await B.reload({ waitUntil: 'networkidle2' }); await until(B, () => window.BIRGA?.net?.pair?.b); await W(500); await B.click('#chatbtn');
  check(await has(B, '.msg p', 'Yaxshi'), 'after a reload B is still paired and has the history');

  // B's connection drops, A writes, B comes back: nothing is lost, the half-typed text stays
  await B.type('#txt', 'yarim gap'); await drop(B);
  await A.type('#txt', 'Eshityapsanmi?'); await A.keyboard.press('Enter'); await has(A, '.msg p', 'Eshityapsanmi?'); await W(700);
  const missed = !(await B.$$eval('.msg p', es => es.some(e => e.textContent.includes('Eshityapsanmi'))));
  await B.setOfflineMode(false);
  check(missed && await has(B, '.msg p', 'Eshityapsanmi?') && await B.$eval('#txt', e => e.value) === 'yarim gap', 'a message missed while offline appears on return, the draft is kept');
  await B.$eval('#txt', e => { e.value = ''; }); 
  check(await until(A, () => window.BIRGA.net.partnerPresence()) && await until(B, () => window.BIRGA.net.live()), 'B is live again after reconnecting');

  // board widgets: live, after a reload, and never in the chat
  await A.evaluate(() => { const h = window.BIRGA.hub; h.add({ w: 'st', s: 'study' }); h.add({ w: 'mood', m: 'love' }); h.add({ w: 'note', t: 'Xatcha "1" & <i>' , c: 1 }); });
  check(await until(B, () => { const p = window.BIRGA.hub.pt; return p.st?.s === 'study' && p.moods.length === 1 && p.notes[0]?.t === 'Xatcha "1" & <i>'; }), 'widgets arrive live');
  await B.reload({ waitUntil: 'networkidle2' }); check(await until(B, () => window.BIRGA?.hub?.pt.st?.s === 'study' && window.BIRGA.hub.pt.notes.length === 1), 'widgets are back after a reload');
  check(await until(B, () => window.BIRGA.chat.msgs.length > 2) && await B.evaluate(() => !window.BIRGA.chat.msgs.some(m => m.body.startsWith('{"w"'))), 'widgets stay out of the chat history');
  await B.click('#chatbtn'); await W(400);

  // shared pet
  check(await until(B, () => window.BIRGA.S.animal === 'fox' && window.BIRGA.shared.pet), "B adopted A's fox");
  const rpc = (p, delta, n) => p.evaluate((d, n) => Promise.all(Array.from({ length: n }, () => window.BIRGA.net.sb.rpc('pet_apply', { p_delta: { needs: d }, p_set: {}, p_init: null }))).then(r => r.map(x => x.error?.message || 'ok')), delta, n);
  const row = p => p.evaluate(async () => (await window.BIRGA.net.sb.from('pairs').select('*')).data);
  const before = (await row(A))[0].pet.needs.hunger;
  const rs = (await Promise.all([rpc(A, { hunger: 1 }, 10), rpc(B, { hunger: 2 }, 10)])).flat(), after = (await row(A))[0].pet.needs.hunger;
  check(rs.every(r => r === 'ok') && Math.abs(after - before - 30) < 0.5, `20 changes at the same moment all counted: ${before} -> ${after}`);
  await A.evaluate(() => window.BIRGA.startSleep()); check(await until(B, () => !!window.BIRGA.S.sleeping), 'B sees the pet fall asleep');
  await B.evaluate(() => window.BIRGA.wakeUp()); check(await until(A, () => !window.BIRGA.S.sleeping), 'A sees it wake up');

  // names: the pet's and one's own reach the partner, also after a reload
  await A.evaluate(() => { document.querySelector('.chat .x, .chat .back')?.click(); window.BIRGA.house.c.names(); document.querySelector('#nm-pet').value = 'Paxmoq'; document.querySelector('#nm-me').value = 'Bunyod aka'; document.querySelector('#nm-home').value = 'Baxt uyi'; document.querySelector('#nmgo').click(); });
  const named = () => window.BIRGA?.S?.petName === 'Paxmoq' && window.BIRGA.house?.c.partnerName() === 'Bunyod aka';
  check(await until(B, named), 'B sees the new names'); await B.reload({ waitUntil: 'networkidle2' }); check(await until(B, named), 'and after a reload');
  for (const p of [A, B]) { if (!(await p.evaluate(() => !!document.querySelector('#msgs')))) await p.click('#chatbtn'); await W(500); }

  // C, a signed-in stranger
  await C.click('#mkcode'); await C.waitForSelector('.bigcode', { timeout: 12000 });
  const pair = (await row(A))[0];
  const c = await C.evaluate(async (id, code) => {
    const { sb, uid } = window.BIRGA.net, o = {}, bad = r => !!r.error || !r.data?.length;
    o.pairs = (await sb.from('pairs').select('*')).data?.map(p => p.a === uid);
    o.pairById = bad(await sb.from('pairs').select('*').eq('id', id)); o.messages = bad(await sb.from('messages').select('*'));
    o.tries = bad(await sb.from('join_tries').select('*'));
    o.insert = !!(await sb.from('messages').insert({ pair_id: id, kind: 'text', body: 'hi' })).error;
    o.update = bad(await sb.from('pairs').update({ a_name: 'hacked' }).eq('id', id).select()); o.remove = bad(await sb.from('pairs').delete().eq('id', id).select());
    o.pet = (await sb.rpc('pet_apply', { p_delta: { needs: { hunger: -50 } }, p_set: {}, p_init: null })).error?.message;
    o.full = (await sb.rpc('join_pair', { p_code: code, p_name: 'Eve' })).data?.error;
    o.channel = await new Promise(r => { sb.channel('pair:' + id, { config: { private: true } }).subscribe(s => { if (s !== 'CLOSED') r(s); }); setTimeout(() => r('timeout'), 8000); });
    window.leak = []; o.listen = await new Promise(r => { sb.channel('spy').on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, e => window.leak.push(e)).on('postgres_changes', { event: '*', schema: 'public', table: 'pairs' }, e => window.leak.push(e)).subscribe(s => r(s)); setTimeout(() => r('timeout'), 8000); });
    return o;
  }, pair.id, code);
  check(c.pairs?.length === 1 && c.pairs[0] && c.pairById, 'C sees only her own pair'); check(c.messages, 'C reads no messages');
  check(c.tries, 'C cannot read the try counter'); check(c.insert && c.update && c.remove, 'C cannot post, rename or delete');
  check(c.pet?.includes('not_found'), 'C cannot touch the pet'); check(c.full === 'full', 'C cannot join a full pair');
  check(c.channel === 'CHANNEL_ERROR', 'C cannot enter the private channel: ' + c.channel);
  await W(2500); await A.type('#txt', 'Sir'); await A.keyboard.press('Enter'); await has(B, '.msg p', 'Sir'); await W(2000);
  const leak = await C.evaluate(() => window.leak.map(e => JSON.stringify(e.new || {})));
  check(c.listen === 'SUBSCRIBED' && !leak.some(x => x.includes('Sir') || x.includes(pair.id)), `C listens to database changes and hears nothing of A+B (${leak.length} events)`);
  const own = await A.evaluate(async id => { const { sb } = window.BIRGA.net; return [await sb.from('pairs').update({ b_name: 'x' }).eq('id', id).select(), await sb.from('pairs').update({ pet: {} }).eq('id', id).select()].map(r => !!r.error || !r.data?.length); }, pair.id);
  check(own.every(Boolean), 'A cannot rename B or overwrite the pet');

  // guessing: 15 requests at once, with faked addresses (Node may set headers a browser would not)
  const token = await C.evaluate(async () => (await window.BIRGA.net.sb.auth.getSession()).data.session.access_token);
  const guess = i => fetch(NET_CONFIG.url + '/rest/v1/rpc/join_pair', { method: 'POST', headers: { apikey: NET_CONFIG.key, authorization: 'Bearer ' + token, 'content-type': 'application/json', 'x-forwarded-for': '198.51.100.' + i }, body: JSON.stringify({ p_code: 'ZZZZZZ', p_name: 'x' }) }).then(r => r.json()).then(j => j.error || j.message);
  const g = await Promise.all(Array.from({ length: 15 }, (_, i) => guess(i)));
  // C already used one try on the full pair
  check(g.filter(x => x === 'not_found').length === 7 && g.filter(x => x === 'rate_limit').length === 8, 'parallel guessing stops at 8 tries: ' + g.join());

  // leaving
  await C.evaluate(() => window.BIRGA.net.leavePair());
  await B.click('.cmenu'); await W(300); await B.click('#lyes');
  check(await until(B, () => !!document.querySelector('#mkcode')) && await until(A, () => !!document.querySelector('#mkcode')), 'leaving returns both to the pairing screen');
  check((await row(A)).length === 0 && await A.evaluate(async () => (await window.BIRGA.net.sb.from('messages').select('id')).data.length === 0), 'the pair and all messages are deleted');
  // the inviter has no live connection at all: the waiting screen still notices the partner
  await B.click('#mkcode'); await B.waitForSelector('.bigcode', { timeout: 12000 }); const code2 = await B.$eval('.bigcode', e => e.textContent.trim());
  await W(1500); await drop(B);
  await A.type('#jcode', code2); await A.click('#join'); await until(A, () => !!document.querySelector('#msgs')); await W(500);
  check(!(await B.$('#msgs')), 'B is offline while A joins'); await B.setOfflineMode(false);
  check(await until(B, () => !!document.querySelector('#msgs')), 'back online, the waiting screen finds the partner');
  await A.evaluate(() => window.BIRGA.net.leavePair());
  check(await until(B, () => !!document.querySelector('#mkcode')), 'and notices that the partner left');
} catch (e) { check(false, 'stopped: ' + e.message); }
console.log(errs.filter(e => !/favicon|404/.test(e) && !/status of 40[03]|ERR_INTERNET_DISCONNECTED/.test(e)).join('\n') || 'no page errors'); console.log(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
await Promise.all(open.map(b => b.close())); process.exit(fails.length ? 1 : 0);
