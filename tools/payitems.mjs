// Copies diamond prices from the game into the bot, which keeps the wallets: node tools/payitems.mjs
import { writeFileSync } from 'node:fs'; import { WARDROBE, THEMES, SETS, gemOf, setGem, FURNITURE, furnOptions, furnGem } from '../src/data.js';
export const items = Object.fromEntries([...WARDROBE.flatMap(w => w.items.filter(gemOf).map(i => [`${w.slot}:${i.id}`, gemOf(i)])), ...THEMES.map(t => ['theme:' + t.id, t.gem]), ...Object.keys(FURNITURE).flatMap(r => FURNITURE[r].flatMap(s => furnOptions(r, s).filter(o => o.price).map(o => [`furn:${r}:${o.id}`, furnGem(o.price)]))), ...SETS.map(s => ['set:' + s.id, setGem(s)])]);
writeFileSync(new URL('../bot/src/items.js', import.meta.url), `// made by tools/payitems.mjs\nexport const ITEMS = ${JSON.stringify(items)};\n`);
