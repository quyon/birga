// Every puzzle at a high level on small, long and wide screens: node tools/small10.mjs http://localhost:8765/ /tmp/o/sm
import { twoPlayers, W } from './two.mjs'; const [base, out] = process.argv.slice(2), lv = Object.fromEntries(['lamb', 'tile', 'water', 'button'].map(k => [k, 25]));
const { A, check, done } = await twoPlayers(base, { a: { animal: 'cat', petName: 'Momiq', lv, best: { block: 900, merge: 800 } }, b: {} });
for (const [w, h] of [[320, 568], [360, 640], [430, 932], [820, 700]]) {
  await A.setViewport({ width: w, height: h }); await W(400);
  for (const id of ['lamb', 'block', 'button', 'tile', 'merge', 'water']) {
    await A.evaluate(() => BIRGA.house.menu('games')); await W(350); await A.evaluate(id => document.querySelector(`#card [data-g="${id}"]`).click(), id); await W(1100); await A.screenshot({ path: `${out}-${w}-${id}.png` });
    check(await A.evaluate(id => { const g = BIRGA.puzzle.game, W = innerWidth, top = 95, bot = innerHeight - 78, P = id === 'lamb' ? g.list.map(s => g.pos(s)) : id === 'tile' ? g.left.map(t => g.pos(t)) : id === 'water' ? g.J.map((_, i) => g.pos(i)) : id === 'button' ? g.left.map(s => [g.geo.X + s.x * g.geo.k, g.geo.Y + s.y * g.geo.k]) : [[g.geo.X, g.geo.Y]]; return P.every(([x, y]) => x > 5 && x < W - 5 && y > top && y < bot); }, id), `${id} fits ${w}×${h}`);
    await A.click('.mg-x'); await W(300); await A.evaluate(() => document.querySelector('#card .x')?.click()); await W(300);
  }
}
await done();
