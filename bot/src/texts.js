// Every word the bot says. HTML: names must come in already escaped (n()). Popups (POP) are plain text, at most 200 characters.
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const n = p => (p.ai ? p.ai + ' ' : '') + '<b>' + esc(p.name) + '</b>';
const nn = p => (p.ai ? p.ai + ' ' : '') + p.name;
const cake = g => '🍰'.repeat(Math.max(0, g.slices)) + '▫️'.repeat(Math.max(0, g.total - g.slices));
export const ROLE = { ogri: '😈 O‘g‘ri', izquvar: '🔍 Izquvar', qoriqchi: '🛡 Qo‘riqchi', mehmon: '🧁 Mehmon' };
export const RANKS = [[0, 'Shogird'], [5, 'Sinchkov'], [20, 'Izquvar'], [50, 'Bosh izquvar'], [100, 'Tort afsonasi']];
export const rank = w => RANKS.filter(([k]) => w >= k).pop()[1];

export const T = {
  hello: `🐾 <b>BIRGA</b> – birga jonivor boqamiz!\n\n🏠 <b>Ikki kishi</b>: sherigingiz bilan bitta jonivorni boqing, kiyintiring, gaplashing.\n\n🍰 <b>Guruh</b>: «Tortni kim yedi?» o‘yini. Meni guruhga qo‘shing va <b>/tort</b> deb yozing. Admin huquqi kerak emas.`,
  invited: '🐾 <b>Sizni birga jonivor boqishga taklif qilishdi!</b>\n\nTugmani bosing, uyingiz tayyor.',
  open: '🐾 Jonivoringiz sizni kutyapti:', about: 'BIRGA – sherigingiz bilan bitta jonivorni boqasiz. Guruhda esa «Tortni kim yedi?» o‘yini: o‘g‘rini toping! Guruhga qo‘shib, /tort deb yozing.', short: 'Birga jonivor boqamiz 🐾 Guruhda: «Tortni kim yedi?» 🍰',
  added: `🍰 <b>Salom! Men BIRGA botiman.</b> Guruhda «Tortni kim yedi?» o‘ynaymiz.\n\nOrangizda o‘g‘ri bor, tort tugaguncha uni topasiz. 5–20 kishi o‘ynaydi, hech kim o‘yindan chiqib ketmaydi.\n\nBoshlash uchun <b>/tort</b> deb yozing yoki tugmani bosing.`,
  rules: `🍰 <b>«Tortni kim yedi?» qoidalari</b>\n\n🌙 <b>Kecha.</b> O‘g‘ri tortdan bir bo‘lak yeydi. Hamma bitta ismni bosadi, kim nima bosgani ko‘rinmaydi.\n☀️ <b>Kunduz.</b> Gaplashasiz: kim o‘g‘ri? Aldash mumkin!\n🗳 <b>Ovoz.</b> Gumondorni tanlaysiz, keyin 👍 yoki 👎 bilan tasdiqlaysiz. O‘g‘ri bo‘lsa, tutiladi. Aybsiz bo‘lsa, yana bir bo‘lak ketadi.\n\n😈 <b>O‘g‘ri</b> kechasi kimga shubha tashlashni tanlaydi\n🔍 <b>Izquvar</b> kechasi bir kishining qo‘lini tekshiradi\n🛡 <b>Qo‘riqchi</b> o‘g‘rini poylasa, tort butun qoladi\n🧁 <b>Mehmon</b> ikkinchi kechadan boshlab maslahat olishi mumkin\n\n🏆 Hamma o‘g‘ri tutilsa, mehmonlar yutadi. Tort tugasa, o‘g‘rilar yutadi.\n\n<b>Buyruqlar</b>\n/tort – yangi o‘yin\n/boshla – kutmasdan boshlash\n/uzaytir – yozilishga vaqt qo‘shish\n/toxta – o‘yinni bekor qilish\n/chiqaman – o‘yindan chiqish\n/keyingi – yangi o‘yin ochilsa, chaqirish\n/top – hafta jadvali\n/men – natijalarim\n/sozla – guruh sozlamalari\n/birga – o‘z jonivoringiz`,
  lobby: (g, sec, by, call) => `🍰 <b>Tortni kim yedi?</b>\n${esc(by)} o‘yin ochdi. ${sec} soniyada boshlanadi.\n\n${g.players.length ? g.players.map((p, i) => `${i + 1}. ${n(p)}`).join('\n') : 'Hali hech kim yo‘q'}\n\n${g.players.length < 5 ? `Yana <b>${5 - g.players.length}</b> kishi kerak` : `${g.players.length} kishi tayyor`}${call ? `\n\n🔔 ${call}` : ''}`,
  few: g => `🍰 <b>Odam yetmadi</b>\n\n${g.players.map((p, i) => `${i + 1}. ${n(p)}`).join('\n')}\n\nBo‘sh joylarga hayvonlarni chaqiramizmi yoki yana kutamizmi?`,
  cancelled: '🍰 O‘yin bekor qilindi. Yangisi uchun /tort',
  stale: '🍰 Yozilish yopildi: odam yig‘ilmadi. Yangisi uchun /tort',
  running: '🍰 O‘yin allaqachon ketyapti. Tugagach /tort deb yozing yoki /keyingi bilan navbatga turing.',
  none: 'Hozir o‘yin yo‘q. Boshlash uchun /tort',
  onlyOpener: 'Buni faqat o‘yinni ochgan odam yoki admin qila oladi.', onlyAdmin: 'Bu guruhda buni faqat admin qila oladi.',
  toostart: 'Boshlash uchun kamida 5 kishi kerak.',
  begin: g => { const c = g.players.filter(p => p.role === 'ogri').length; return `🎭 <b>Rollar tarqatildi!</b>\nO‘yinchilar: ${g.players.length}, o‘g‘rilar: ${c}.\n«Rolim»ni bosing, uni faqat o‘zingiz ko‘rasiz.\n\n`; },
  night: (g, done, all, sec) => `🌙 <b>${g.round}-kecha</b>\n${cake(g)}\n\nHamma bitta ismni bossin, kim nima bosgani ko‘rinmaydi.\n\n⏳ ${sec} soniya · bosdi: ${done}/${all}`,
  nightEnd: g => `🌙 <b>${g.round}-kecha</b> tugadi`,
  day: (g, saved, sec, train) => `☀️ <b>Tong otdi</b>\n${cake(g)}\n\n${saved ? '🛡 Qo‘riqchi o‘g‘rini poylab turgan ekan, <b>tort butun!</b>' : `😱 Yana bir bo‘lak yo‘q! <b>${g.slices} ta</b> qoldi.`}\n\n💬 ${train ? 'Hayvonlarni tinglang va o‘ylang:' : 'Gaplashing:'} kim o‘g‘ri? ${sec} soniya.${g.hints.length ? '\n🔎 Kimgadir maslahat tushdi, tugmani tekshiring.' : ''}`,
  dayEnd: g => `☀️ <b>${g.round}-kun</b>: ${g.slices} bo‘lak qoldi`,
  vote: (g, done, all, sec) => `🗳 <b>Kim o‘g‘ri?</b>\n${cake(g)}\n\n⏳ ${sec} soniya · ovoz berdi: ${done}/${all}`,
  votes: (g, by) => { const m = new Map(); for (const p of g.players) if (p.vote) m.set(p.vote, [...(m.get(p.vote) || []), p]); const L = [...m].sort((a, b) => b[1].length - a[1].length).map(([id, ps]) => `${n(by(id))} – ${ps.length}: ${ps.map(p => esc(nn(p))).join(', ')}`); return `🗳 <b>Ovozlar</b>\n${L.length ? L.join('\n') : 'Hech kim ayblanmadi'}`; },
  noone: '\n\n🤷 Bir fikrga kelinmadi, bugun hech kim tekshirilmaydi.',
  confirm: (p, y, no, sec) => `✋ ${n(p)} o‘g‘rimi? Qo‘lini tekshiramizmi?\n⏳ ${sec} soniya\n\n👍 ${y}   👎 ${no}`,
  caught: (p, g) => `😈 ${n(p)}ning qo‘li <b>kremli!</b> O‘g‘ri tutildi.${left(g)}`,
  innocent: (p, g) => `😿 ${n(p)}ning qo‘li <b>toza!</b> Jonivor xafa bo‘ldi, yana bir bo‘lak ketdi.\n${cake(g)}`,
  spared: p => `🙏 ${n(p)} qutulib qoldi, tekshirmadik.`,
  slept: ps => `💤 ${ps.map(n).join(', ')} uxlab qoldi va o‘yindan chiqdi.`,
  say: { found: ['Men izquvarman! {0}ning qo‘li kremli ekan!', 'Tekshirdim: {0} o‘g‘ri!'], guarded: ['Kecha {0}ni poylagandim, o‘shanda tort butun qoldi!'], hint: ['Menga maslahat keldi: {*}', 'Bittasi o‘g‘ri: {*}'], maybe: ['{0} juda jim, shubhali…', 'Menimcha {0}', '{0}, og‘zingdagi nima?'], joke: ['Men tort yemayman, parhezdaman 😇', 'Qornim och…', 'Kim shivirlayapti?'] },
  end: (g, side, extra) => `${side === 'mehmon' ? '🏆 <b>Mehmonlar yutdi!</b> Hamma o‘g‘ri tutildi.' : '😈 <b>O‘g‘rilar yutdi!</b> ' + (g.slices <= 0 ? 'Tortdan ushoq ham qolmadi.' : 'Ularni to‘xtatadigan odam qolmadi.')}\n\n${g.players.map(p => `${ROLE[p.role]} – ${n(p)}${p.caught ? ' (tutildi)' : p.left ? ' (chiqib ketdi)' : ''}`).join('\n')}${extra ? '\n\n' + extra : ''}`,
  gains: L => `🪙 ${L.map(([p, c]) => `${n(p)} +${c}`).join(', ')}`,
  streak: (p, k) => `🔥 ${n(p)} ketma-ket ${k} marta yutdi!`,
  wrong: p => `😅 ${n(p)} bekorga ayblandi.`,
  train: '🐾 Hayvonlar bilan o‘yinda tanga berilmaydi.',
  men: u => `👤 <b>${esc(u.name)}</b>\n🎖 ${rank(u.wins)}\n\n🎮 O‘yinlar: ${u.games}\n🏆 G‘alabalar: ${u.wins}${u.games ? ` (${Math.round(u.wins / u.games * 100)}%)` : ''}\n😈 O‘g‘ri bo‘lib yutgani: ${u.sly}\n🔥 Eng uzun seriya: ${u.best}\n🪙 Tanga: ${u.coins}`,
  menNone: 'Siz hali o‘ynamagansiz. Guruhda /tort deb yozing!',
  top: L => `🏆 <b>Hafta jadvali</b>\n\n${L.map((u, i) => `${['🥇', '🥈', '🥉'][i] || `${i + 1}.`} <b>${esc(u.name)}</b> – ${u.w} g‘alaba, ${u.g} o‘yin`).join('\n')}`,
  topNone: 'Bu hafta hali o‘yin bo‘lmadi. Birinchi bo‘ling: /tort',
  groupOnly: 'Bu buyruq guruhda ishlaydi.',
  next: '🔔 Bu guruhda yangi o‘yin ochilganda sizni bir marta chaqiraman.', nextOff: '🔕 Endi chaqirmayman.',
  settings: c => `⚙️ <b>Guruh sozlamalari</b>\n\nTezlik: <b>${{ tez: 'tez', oddiy: 'oddiy', sekin: 'sekin' }[c.tempo]}</b>\nO‘yinni ochadi: <b>${c.admin ? 'faqat admin' : 'hamma'}</b>`,
  left: name => `🚪 ${n(name)} o‘yindan chiqdi.`,
};
const left = g => { const k = g.players.filter(p => p.role === 'ogri' && !p.caught && !p.left).length; return k ? `\nYana <b>${k}</b> o‘g‘ri yuribdi!` : ''; };

export const POP = {
  ogri: (g, p) => { const f = g.players.filter(q => q.role === 'ogri' && q !== p); return `😈 Siz O‘G‘RISIZ!\nKechasi tortni o‘zingiz yeysiz. Bosgan ismingizga shubha tushadi.${f.length ? `\nSherik: ${f.map(q => cut(nn(q), 16)).join(', ')}` : ''}`; },
  izquvar: () => '🔍 Siz IZQUVARSIZ!\nKechasi bitta ismni bosing: qo‘li kremlimi yoki tozami, darrov bilasiz.',
  qoriqchi: () => '🛡 Siz QO‘RIQCHISIZ!\nKechasi bitta ismni bosing. U o‘g‘ri bo‘lsa, tort butun qoladi. Ketma-ket bir odamni poylab bo‘lmaydi.',
  mehmon: () => '🧁 Siz MEHMONSIZ!\nKechasi o‘g‘ri deb o‘ylaganingizni bosing: topsangiz, tanga. Ertalab maslahatni tekshiring.',
  norole: 'Siz bu o‘yinda yo‘qsiz. Keyingisiga qo‘shiling!', caughtRole: '😈 Siz tutildingiz. Ovozingiz hisoblanmaydi, lekin gaplashib chalg‘itishingiz mumkin!',
  late: 'Bu bosqich tugadi.', notin: 'Siz bu o‘yinda yo‘qsiz.', caught: 'Siz tutilgansiz, endi tanlay olmaysiz.', self: 'O‘zingizni tanlab bo‘lmaydi.', gone: 'Uni tanlab bo‘lmaydi.',
  checked: 'Bu kecha bittasini tekshirib bo‘ldingiz.', again: 'Kecha ham shu odamni poylagansiz. Boshqasini tanlang.', friend: 'Bu sizning sherigingiz-ku! Boshqasini tanlang.',
  dirty: t => `🔍 ${cut(nn(t), 40)}: qo‘li KREMLI! U o‘g‘ri.`, washed: t => `🔍 ${cut(nn(t), 40)}: qo‘li toza.`,
  guard: t => `🛡 Bu kecha ${cut(nn(t), 40)}ni poylaysiz.`, frame: t => `😈 Shubha ${cut(nn(t), 40)}ga tushadi.`, guess: t => `🧁 Gumoningiz: ${cut(nn(t), 40)}`,
  voted: t => `Ovozingiz: ${cut(nn(t), 40)}`, nobody: 'Ovozingiz: hech kim', yes: '👍', no: '👎', you: 'O‘zingiz uchun ovoz bera olmaysiz.',
  hint: L => `🔎 Maslahat: ${L.map(p => cut(nn(p), 24)).join(' yoki ')}. Bittasi aniq o‘g‘ri!`, nohint: '🔎 Bugun maslahat boshqa mehmonga tushdi.', hintEarly: '🔎 Maslahatlar ikkinchi kechadan keyin keladi.', skipped: 'Belgilandi. Yetarli odam bossa, ovozga o‘tamiz.',
  joined: 'Qo‘shildingiz! O‘yin boshlanganda «Rolim»ni bosing.', already: 'Siz ro‘yxatdasiz.', full: 'Joy qolmadi, 20 kishi bo‘ldi.', quit: 'Ro‘yxatdan chiqdingiz.', notyet: 'Siz ro‘yxatda yo‘qsiz.', closed: 'Yozilish tugagan. Keyingi o‘yinda kutamiz!',
  banned: m => `O‘yin o‘rtasida chiqib ketgansiz. ${m} daqiqadan keyin qo‘shila olasiz.`, old: 'Bu tugma eskirgan. Yangi o‘yin: /tort', saved: 'Saqlandi',
};
export const cut = (s, k) => ([...s].length > k ? [...s].slice(0, k - 1).join('') + '…' : s);
export const B = { join: '➕ Qo‘shilaman', quit: '➖ Chiqaman', go: '▶️ Boshlash', more: '⏱ +30 soniya', pets: '🐾 Hayvonlarni chaqirish', wait: '⏱ Yana kutamiz', role: '🎭 Rolim', hint: '🔎 Maslahat bormi?', skip: (a, b) => `🗳 Ovozga o‘tamiz ${a}/${b}`, none: '🤷 Hech kim', again: '🔁 Yana o‘ynaymiz', next: '🔔 Keyingisiga chaqir', add: '➕ Guruhga qo‘shish', train: '🍰 Hayvonlar bilan mashq', app: '🐾 Jonivorimni ochish', own: '🐾 O‘z jonivoringizni oching', rules: '📖 Qoidalar', start: '🍰 O‘yinni boshlash' };
export const COMMANDS = [['tort', '«Tortni kim yedi?» o‘yini'], ['birga', 'Jonivorimni ochish'], ['boshla', 'Kutmasdan boshlash'], ['uzaytir', 'Yozilishga vaqt qo‘shish'], ['toxta', 'O‘yinni bekor qilish'], ['chiqaman', 'O‘yindan chiqish'], ['keyingi', 'Yangi o‘yin ochilsa chaqirish'], ['top', 'Hafta jadvali'], ['men', 'Natijalarim'], ['qoida', 'Qoidalar'], ['sozla', 'Guruh sozlamalari']];
