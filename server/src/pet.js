// The shared pet, the same rules as src/net.js in the app (test/rules.mjs compares the two).
export const NEEDS = ['hunger', 'happy', 'hygiene', 'energy'];
const FLOOR = { hunger: 12, happy: 15, hygiene: 12, energy: 10 }, RATE = { hunger: 6, happy: 4, hygiene: 3.5, energy: 4 }, START = { hunger: 72, happy: 80, hygiene: 70, energy: 85 }, ANIMALS = ['cat', 'bunny', 'panda', 'puppy', 'bear', 'fox', 'koala', 'chick'], SLOTS = ['hat', 'glasses', 'shirt', 'neck', 'back', 'skin', 'hand'];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function decay(n, hours, sleeping, lampOn) { const o = {}, h = clamp(hours || 0, 0, 72); for (const k of NEEDS) { let v = Number(n?.[k]); if (!Number.isFinite(v)) v = START[k]; v = clamp(v, 0, 100); if (k === 'energy' && sleeping) v = Math.min(100, v + (lampOn ? 8 : 30) * h); else if (v > FLOOR[k]) v = Math.max(FLOOR[k], v - RATE[k] * h); o[k] = v; } return o; }
export function fields(src) {
  const o = {}; if (!src || typeof src !== 'object') return o; if (ANIMALS.includes(src.animal)) o.animal = src.animal; if (typeof src.petName === 'string' && src.petName.trim()) o.petName = src.petName.trim().slice(0, 16);
  if (src.outfit && typeof src.outfit === 'object') { o.outfit = {}; for (const k of SLOTS) o.outfit[k] = typeof src.outfit[k] === 'string' ? src.outfit[k].slice(0, 24) : 'none'; } if ('sleeping' in src) o.sleeping = Number.isFinite(src.sleeping) && src.sleeping > 0 ? src.sleeping : null; if (typeof src.lampOn === 'boolean') o.lampOn = src.lampOn; return o;
}
export function merge(pet, at, delta, set, init, uid, now) {
  let p, needs; if (pet && pet.needs) { p = { ...pet }; needs = decay(pet.needs, (now - Date.parse(at)) / 3600000, pet.sleeping, pet.lampOn); } else { if (!init || typeof init !== 'object') throw Object.assign(new Error('no_pet'), { plain: true }); p = fields(init); needs = decay(init.needs, 0); }
  for (const k of NEEDS) { const d = Number(delta?.needs?.[k]); if (Number.isFinite(d)) needs[k] = clamp(needs[k] + clamp(d, -100, 100), 0, 100); needs[k] = Math.round(needs[k] * 100) / 100; }
  return { pet: { ...p, ...fields(set), needs, by: uid, v: (p.v || 0) + 1 }, pet_at: new Date(now).toISOString() };
}
