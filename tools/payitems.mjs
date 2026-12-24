// Copies diamond prices from the game into the payment server: node tools/payitems.mjs
import { readFileSync, writeFileSync } from 'node:fs'; import { WARDROBE, THEMES } from '../src/data.js';
export const items = Object.fromEntries([...WARDROBE.flatMap(w => w.items.filter(i => i.gem).map(i => [`${w.slot}:${i.id}`, i.gem])), ...THEMES.map(t => ['theme:' + t.id, t.gem])]);
const f = new URL('../supabase/functions/pay/core.js', import.meta.url), s = readFileSync(f, 'utf8'); writeFileSync(f, s.replace(/\/\*ITEMS\*\/[\s\S]*?\/\*END\*\//, `/*ITEMS*/${JSON.stringify(items)}/*END*/`));
