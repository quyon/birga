// Copies diamond prices from the game into the payment server: node tools/payitems.mjs
import { readFileSync, writeFileSync } from 'node:fs'; import { WARDROBE, THEMES, SETS, gemOf, setGem } from '../src/data.js';
export const items = Object.fromEntries([...WARDROBE.flatMap(w => w.items.filter(gemOf).map(i => [`${w.slot}:${i.id}`, gemOf(i)])), ...THEMES.map(t => ['theme:' + t.id, t.gem]), ...SETS.map(s => ['set:' + s.id, setGem(s)])]);
const f = new URL('../supabase/functions/pay/core.js', import.meta.url), s = readFileSync(f, 'utf8'); writeFileSync(f, s.replace(/\/\*ITEMS\*\/[\s\S]*?\/\*END\*\//, `/*ITEMS*/${JSON.stringify(items)}/*END*/`));
