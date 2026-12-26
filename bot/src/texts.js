// Every word the bot says. HTML: names go through n(). Popups (POP) are plain text, at most 200 characters.
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const cut = (s, k) => ([...String(s)].length > k ? [...String(s)].slice(0, k - 1).join('') + '…' : String(s));
export const n = p => `<a href="tg://user?id=${p.id}">${esc(p.name)}</a>`;
export const ROLE = { ogri: '😈 O‘g‘ri', izquvar: '🔍 Izquvar', qoriqchi: '💊 Tabib', uyqusiz: '👀 Uyqusiz', mehmon: '🧁 Mehmon' };
export const RANKS = [[0, 'Shogird'], [5, 'Sinchkov'], [20, 'Izquvar'], [50, 'Bosh izquvar'], [100, 'Tort afsonasi']];
export const rank = w => RANKS.filter(([k]) => w >= k).pop()[1];
const cake = g => '🍰'.repeat(Math.max(0, g.slices)) + '▫️'.repeat(Math.max(0, g.total - g.slices)), role = p => `<b>${ROLE[p.role]}</b>`;
const living = g => g.players.map((p, i) => (p.dead ? '' : `${i + 1}. ${n(p)}`)).filter(Boolean).join('\n');
const left = g => { const A = g.players.filter(p => !p.dead); return Object.keys(ROLE).map(r => [r, A.filter(p => p.role === r).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(([r, k]) => ROLE[r] + (k > 1 ? ` – ${k}` : '')).join(', ') + `\nJami: ${A.length} kishi`; };
const some = (a, seed) => a[seed % a.length];

export const T = {
  hello: '🐾 <b>BIRGA</b> – birga jonivor boqamiz!\n\n🏠 <b>Ikki kishi:</b> sherigingiz bilan bitta jonivorni boqing, kiyintiring, gaplashing.\n\n🍰 <b>Guruh:</b> «Tortni kim yedi?» o‘yini. Meni guruhga admin qilib qo‘shing va u yerda /tort deb yozing.',
  invited: '🐾 <b>Sizni birga jonivor boqishga taklif qilishdi!</b>\n\nTugmani bosing, uyingiz tayyor.', open: '🐾 Jonivoringiz sizni kutyapti:',
  about: 'BIRGA – sherigingiz bilan bitta jonivorni boqasiz. Guruhda esa «Tortni kim yedi?» o‘yini: o‘g‘rini toping! Guruhga admin qilib qo‘shing va /tort deb yozing.', short: 'Birga jonivor boqamiz 🐾 Guruhda: «Tortni kim yedi?» 🍰',
  added: ok => `🍰 <b>Salom! Bu yerda «Tortni kim yedi?» o‘ynaymiz.</b>\n\nOrangizda o‘g‘ri bor: kechasi tortning bir bo‘lagini zaharlab, kimgadir eltadi. Kunduzi uni birga topasiz.\n\n${ok ? 'Hammasi tayyor. Boshlash uchun /tort' : '⚠️ Meni <b>admin</b> qiling va «Xabarlarni o‘chirish» huquqini bering: kechasi yozilgan xabarlarni o‘chiraman. Keyin /tort deb yozing.'}`,
  ready: '✅ Rahmat, admin huquqi bor. Boshlash uchun /tort',
  rules: '🍰 <b>«Tortni kim yedi?» qoidalari</b>\n\n🌙 <b>Kecha.</b> Guruhda jimlik, yozilgan xabarlar o‘chadi. Rollar botning shaxsiy chatida tanlov qiladi.\n☀️ <b>Kunduz.</b> Kim o‘lgani aytiladi. Faqat shu payt gaplashasiz. O‘lganlar yoza olmaydi.\n🗳 <b>Ovoz.</b> Gumondorni tanlaysiz, keyin 👍 yoki 👎. Ko‘pchilik rozi bo‘lsa, u o‘yindan chiqadi va roli ochiladi.\n\n😈 <b>O‘g‘ri</b> tortning bir bo‘lagini zaharlab, bir kishiga eltadi. Yegan odam tongga yetmaydi\n🔍 <b>Izquvar</b> bir kishining qo‘lida zahar izi borligini tekshiradi\n💊 <b>Tabib</b> bir kishiga dori beradi, zahar unga ta’sir qilmaydi\n👀 <b>Uyqusiz</b> bir uyni kuzatadi va kim kelganini ko‘radi (7 kishidan boshlab)\n🧁 <b>Mehmon</b> kechasi uxlaydi, kunduzi o‘g‘rini topadi\n\n🏆 Hamma o‘g‘ri topilsa, mehmonlar yutadi. O‘g‘rilar qolganlarga teng bo‘lsa yoki tort tugasa, o‘g‘rilar yutadi.\n\n<b>Buyruqlar</b>\n/tort – yangi o‘yin\n/boshla – kutmasdan boshlash\n/uzaytir – yozilishga vaqt qo‘shish\n/toxta – o‘yinni bekor qilish\n/chiqaman – o‘yindan chiqish\n/keyingi – yangi o‘yin ochilsa, chaqirish\n/top – hafta jadvali\n/men – natijalarim\n/sozla – guruh sozlamalari\n/birga – o‘z jonivoringiz',
  lobby: (g, sec, call) => `🍰 <b>«Tortni kim yedi?» – yozilish ochildi!</b>\n\n${g.players.length ? g.players.map((p, i) => `${i + 1}. ${n(p)}`).join('\n') : 'Hali hech kim yo‘q'}\n\n${g.players.length < 4 ? `Yana <b>${4 - g.players.length}</b> kishi kerak` : `<b>${g.players.length}</b> kishi tayyor`} · ${sec} soniya qoldi${call ? `\n\n🔔 ${call}` : ''}`,
  closed: g => `🍰 <b>Yozilish tugadi.</b> O‘yinchilar: ${g.players.length}`, cancelled: '🍰 O‘yin bekor qilindi. Yangisi uchun /tort',
  few: k => `🍰 <b>Odam yetmadi:</b> ${k}/4. Yana urinib ko‘ramizmi?`,
  running: '🍰 O‘yin allaqachon ketyapti. Tugagach /tort deb yozing yoki /keyingi bilan navbatga turing.', none: 'Hozir o‘yin yo‘q. Boshlash uchun /tort',
  onlyOpener: 'Buni faqat o‘yinni ochgan odam yoki admin qila oladi.', onlyAdmin: 'Bu guruhda buni faqat admin qila oladi.', toostart: 'Boshlash uchun kamida 4 kishi kerak.',
  begin: g => `🎭 <b>O‘yin boshlandi!</b>\n\nO‘yinchilar: ${g.players.length}, o‘g‘rilar: ${g.players.filter(p => p.role === 'ogri').length}.\nRolingiz botning shaxsiy chatiga yuborildi.`,
  noadmin: '⚠️ Men admin emasman, shuning uchun kechasi yozilgan xabarlarni o‘chira olmayman. Guruh sozlamalarida meni admin qiling.',
  night: g => `🌙 <b>${g.round}-kecha</b>\n${some(['Hamma uxlayapti. Oshxonada esa kimdir tortga yashil tomchi tomizyapti…', 'Chiroqlar o‘chdi. Kimdir bir bo‘lak tortni likopchaga solib, yo‘lga chiqdi…', 'Tun jim. Kimningdir eshigi oldida shirin hid…'], g.round - 1)}`,
  sleep: (g, sec) => `<b>Tirik o‘yinchilar:</b>\n${living(g)}\n\n${cake(g)}\nTong otishiga <b>${sec} soniya</b>. 🤫 Yozilgan xabarlar o‘chadi.`,
  moves: { izquvar: '🔍 <b>Izquvar</b> zahar izini qidirib chiqdi…', qoriqchi: '💊 <b>Tabib</b> dorisini olib, yo‘lga tushdi…', uyqusiz: '👀 <b>Uyqusiz</b> derazadan mo‘ralayapti…', ogri: '☠️ <b>O‘g‘ri</b> zaharli bo‘lakni kimgadir eltyapti…' },
  day: (g, v, sl) => `☀️ <b>${g.round}-kun</b>\n\n${v ? some([`☠️ Eshik oldida bir bo‘lak tort turgan ekan. ${role(v)} ${n(v)} uni yeb qo‘ydi va tongga yetmadi…`, `☠️ ${role(v)} ${n(v)} «bir tishlam xolos» degandi. Tort zaharli ekan…`, `☠️ Likopchada chala yeyilgan tort yotibdi. ${role(v)} ${n(v)} endi uyg‘onmaydi…`], g.round - 1) : g.saved ? '💊 Kimdir zaharli tortni yeb qo‘yibdi, lekin <b>Tabibning dorisi yordam berdi!</b> Hamma tirik.' : '🍰 Bu kecha hech kimga zaharli tort eltilmadi. Lekin tortdan yana bir bo‘lak yo‘q…'}${sl.length ? `\n\n💤 ${sl.map(p => `${role(p)} ${n(p)}`).join(', ')} uxlab qoldi va o‘yindan chiqdi.` : ''}`,
  talk: (g, sec) => `<b>Tirik o‘yinchilar:</b>\n${living(g)}\n\n<b>Orangizda:</b>\n${left(g)}\n\n${cake(g)}\n💬 Muhokama <b>${sec} soniya</b>. Kim o‘g‘ri?`,
  talked: '💬 Muhokama tugadi.',
  vote: (g, done, all, sec) => `🗳 <b>O‘g‘rini topish vaqti keldi!</b>\nIsmni bosing. Ovoz berish ${sec} soniya.\n\nOvoz berdi: ${done}/${all}`,
  votes: g => { const m = new Map(); for (const p of g.players) if (p.vote) m.set(p.vote, [...(m.get(p.vote) || []), p]); const L = [...m].sort((a, b) => b[1].length - a[1].length).map(([id, ps]) => `<b>${esc(g.players.find(q => q.id === id).name)}</b> – ${ps.length}: ${ps.map(p => esc(p.name)).join(', ')}`); return `🗳 <b>Ovoz berish tugadi</b>\n${L.join('\n') || 'Hech kim ovoz bermadi.'}`; },
  noone: '\n\n🤷 Bir fikrga kelinmadi. Bugun hech kim chiqarilmaydi.',
  confirm: (p, y, no, sec) => `✋ Rostdan ham ${n(p)}ni chiqaramizmi?\n${sec} soniya\n\n👍 ${y}   👎 ${no}`,
  caught: p => `🎉 ${n(p)} chiqarildi. U ${role(p)} ekan!`, innocent: p => `😿 ${n(p)} chiqarildi. U ${role(p)} ekan, aybsiz edi…`, spared: p => `🙏 ${n(p)} qutulib qoldi.`,
  last: (p, s) => `📜 ${n(p)}ning so‘nggi so‘zi:\n<i>${esc(cut(s, 300))}</i>`,
  left: p => `🚪 ${n(p)} o‘yindan chiqdi.${p.role ? ` U ${role(p)} edi.` : ''}`,
  win: side => (side === 'mehmon' ? '🏆 <b>O‘yin tugadi. Mehmonlar yutdi!</b>' : '😈 <b>O‘yin tugadi. O‘g‘rilar yutdi!</b>'),
  end: (g, side, W, extra, ms) => { const L = f => g.players.filter(f).map(p => `   ${n(p)} – ${ROLE[p.role]}`).join('\n'); return `${side === 'ogri' && g.slices <= 0 ? 'Tortdan ushoq ham qolmadi.\n\n' : ''}<b>G‘oliblar:</b>\n${L(p => W.has(p.id)) || '   –'}\n\n<b>Qolganlar:</b>\n${L(p => !W.has(p.id)) || '   –'}\n\nO‘yin ${Math.floor(ms / 60000)} daqiqa ${Math.round(ms / 1000) % 60} soniya davom etdi.${extra ? '\n\n' + extra : ''}`; },
  streak: (p, k) => `🔥 ${n(p)} ketma-ket ${k} marta yutdi!`, coins: (w, l) => `🪙 G‘oliblarga +${w}, qolganlarga +${l} tanga`,
  men: u => `👤 <b>${esc(u.name)}</b>\n🎖 ${rank(u.wins)}\n\n🎮 O‘yinlar: ${u.games}\n🏆 G‘alabalar: ${u.wins}${u.games ? ` (${Math.round(u.wins / u.games * 100)}%)` : ''}\n😈 O‘g‘ri bo‘lib yutgani: ${u.sly}\n🔥 Eng uzun seriya: ${u.best}\n🪙 Tanga: ${u.coins}`, menNone: 'Siz hali o‘ynamagansiz. Guruhda /tort deb yozing!',
  top: L => `🏆 <b>Hafta jadvali</b>\n\n${L.map((u, i) => `${['🥇', '🥈', '🥉'][i] || `${i + 1}.`} <b>${esc(u.name)}</b> – ${u.w} g‘alaba, ${u.g} o‘yin`).join('\n')}`, topNone: 'Bu hafta hali o‘yin bo‘lmadi. Birinchi bo‘ling: /tort',
  gemsHelp: '💎 <b>Olmos boshqaruvi</b> (faqat sizda ishlaydi)\n\n<code>/olmos ID</code> – nechta borligini ko‘rish\n<code>/olmos ID 500</code> – 500 ta qo‘shish\n<code>/olmos ID -500</code> – 500 ta olib tashlash\n<code>/olmos ID =500</code> – aniq 500 ta qilish',
  gems: (id, name, now, was) => `💎 ${name && name !== '?' ? `<b>${esc(name)}</b> · ` : ''}<code>${id}</code>\n${was === undefined ? `Olmosi: <b>${now}</b>` : `${was} → <b>${now}</b>`}${name ? '' : '\n\n⚠️ Bu odam botni hali ochmagan. ID to‘g‘riligini tekshiring.'}`,
  groupOnly: '🍰 «Tortni kim yedi?» guruhda o‘ynaladi. Meni guruhingizga admin qilib qo‘shing va u yerda /tort deb yozing.',
  next: '🔔 Bu guruhda yangi o‘yin ochilganda sizni bir marta chaqiraman.', nextOff: '🔕 Endi chaqirmayman.',
  settings: c => `⚙️ <b>Guruh sozlamalari</b>\n\nTezlik: <b>${c.tempo}</b>\nO‘yinni ochadi: <b>${c.admin ? 'faqat admin' : 'hamma'}</b>\nKechasi xabarlarni o‘chirish: <b>${c.del ? 'ishlayapti ✅' : 'meni admin qiling ⚠️'}</b>`,
};
// the private chat
export const D = {
  joined: g => `✅ <b>${esc(g.title || 'Guruh')}</b>dagi o‘yinga qo‘shildingiz!\nO‘yin boshlanganda rolingizni shu yerga yuboraman.`,
  ogri: (g, p) => { const f = g.players.filter(q => q.role === 'ogri' && q !== p); return `😈 <b>Siz O‘G‘RISIZ!</b>\n\nHar kecha tortning bir bo‘lagini zaharlab, bir kishiga eltasiz. Yegan odam tongga yetmaydi. Kunduzi o‘zingizni aybsizdek tuting.${f.length ? `\n\nSheriklaringiz: ${f.map(n).join(', ')}\nKechasi shu yerga yozganingizni faqat ular ko‘radi.` : ''}`; },
  izquvar: () => '🔍 <b>Siz IZQUVARSIZ!</b>\n\nHar kecha bir kishining qo‘lini tekshirasiz: zahar izi bo‘lsa, u o‘g‘ri. O‘zingizni erta oshkor qilmang, keyingi bo‘lak sizga kelishi mumkin.', qoriqchi: () => '💊 <b>Siz TABIBSIZ!</b>\n\nHar kecha bir kishiga dori berasiz: zaharli tort yesa ham, u tirik qoladi. Bir odamga ketma-ket ikki kecha berib bo‘lmaydi, o‘zingizga esa o‘yinda bir marta.',
  uyqusiz: () => '👀 <b>Siz UYQUSIZSIZ!</b>\n\nHar kecha bir kishining uyini kuzatasiz. Ertalab o‘sha uyga kimlar kelganini bilasiz.', mehmon: () => '🧁 <b>Siz MEHMONSIZ!</b>\n\nKechasi uxlaysiz. Kunduzi gaplashib o‘g‘rini toping va ovoz bering.',
  ask: { ogri: '☠️ Zaharli bo‘lakni kimga eltamiz?', izquvar: '🔍 Kimning qo‘lini tekshiramiz?', qoriqchi: '💊 Dorini kimga beramiz?', uyqusiz: '👀 Kimning uyini kuzatamiz?' },
  done: { kill: t => `☠️ Zaharli bo‘lak ${n(t)}ga boradi.`, dirty: t => `🔍 ${n(t)}ning qo‘lida <b>ZAHAR IZI bor!</b> U o‘g‘ri.`, washed: t => `🔍 ${n(t)}ning qo‘li toza.`, guard: t => `💊 Bu kecha ${n(t)}ga dori berasiz.`, watch: t => `👀 ${n(t)}ning uyini kuzatyapsiz. Ertalab aytaman.`, rest: () => '😴 Bu kecha dam olasiz.' },
  over: '⌛️ Tong otdi, tanlashga ulgurmadingiz. Yana bir marta tanlamasangiz, o‘yindan chiqasiz.',
  seen: (at, L) => `👀 Kecha ${n(at)}ning uyiga ${L.length ? `keldi: ${L.map(n).join(', ')}` : 'hech kim kelmadi.'}`,
  mate: (p, t) => `😈 ${n(p)} bo‘lakni ${n(t)}ga eltmoqchi.`, whisper: (p, s) => `😈 <b>${esc(p.name)}:</b> ${esc(cut(s, 500))}`,
  killed: '☠️ <b>Eshigingizdagi tortni yedingiz… u zaharli ekan.</b>\n\nSo‘nggi so‘zingizni shu yerga yozing, guruhga yetkazaman. Faqat bitta xabar.', lastSent: '📜 Yetkazdim. O‘yinni kuzatib turing!', noGame: 'Bu o‘yin tugagan yoki boshlanib bo‘lgan. Guruhda /tort deb yozing.',
};
export const POP = {
  role: p => `${ROLE[p.role]}\n${{ ogri: 'Kechasi bir bo‘lak tortni zaharlab, kimgadir eltasiz.', izquvar: 'Kechasi bir kishining qo‘lida zahar izi borligini tekshirasiz.', qoriqchi: 'Kechasi bir kishiga dori berasiz, zahar unga ta’sir qilmaydi.', uyqusiz: 'Kechasi bir uyni kuzatasiz.', mehmon: 'Kechasi uxlaysiz, kunduzi o‘g‘rini topasiz.' }[p.role]}`,
  late: 'Bu bosqich tugadi.', notin: 'Siz bu o‘yinda yo‘qsiz.', dead: 'Siz o‘yindan chiqqansiz.', sleep: 'Siz mehmonsiz, kechasi uxlaysiz 😴', self: 'O‘zingizni tanlab bo‘lmaydi.', selfed: 'O‘zingizga dorini faqat bir marta bera olasiz.', gone: 'U o‘yindan chiqqan.', checked: 'Bu kecha tekshirib bo‘ldingiz.', again: 'Kecha ham shu odamga dori bergansiz. Boshqasini tanlang.', friend: 'Bu sizning sherigingiz-ku!',
  voted: t => `Ovozingiz: ${cut(t.name, 40)}`, nobody: 'Ovozingiz: hech kim', yes: '👍', no: '👎', you: 'O‘zingiz uchun ovoz bera olmaysiz.', skipped: 'Belgilandi. Ko‘pchilik bossa, ovozga o‘tamiz.',
  joined: 'Qo‘shildingiz! Rolingiz shaxsiy chatga keladi.', already: 'Siz ro‘yxatdasiz.', full: 'Joy qolmadi, 20 kishi bo‘ldi.', quit: 'Ro‘yxatdan chiqdingiz.', notyet: 'Siz ro‘yxatda yo‘qsiz.', closed: 'Yozilish tugagan. Keyingi o‘yinda kutamiz!', busy: 'Siz hozir boshqa guruhda o‘ynayapsiz.',
  banned: m => `O‘yin o‘rtasida chiqib ketgansiz. ${m} daqiqadan keyin qo‘shila olasiz.`, old: 'Bu tugma eskirgan. Yangi o‘yin: /tort', saved: 'Saqlandi',
};
export const B = { join: '➕ Qo‘shilaman', quit: '➖ Chiqaman', go: '▶️ Boshlash', more: '⏱ +30 soniya', role: '🎭 Rolimni ko‘rish', bot: '🌙 Botga o‘tish', skip: (a, b) => `🗳 Ovozga o‘tamiz ${a}/${b}`, none: '🤷 Hech kim', rest: '😴 Hech kimni', again: '🔁 Yana o‘ynaymiz', next: '🔔 Keyingisiga chaqir', add: '➕ Guruhga qo‘shish', rules: '📖 Qoidalar', start: '🍰 O‘yinni boshlash', app: '🐾 Jonivorimni ochish', own: '🐾 O‘z jonivoringizni oching', back: '↩️ Guruhga qaytish', admin: '🛡 Admin qilib qo‘shish' };
export const COMMANDS = [['tort', '«Tortni kim yedi?» o‘yini'], ['birga', 'Jonivorimni ochish'], ['boshla', 'Kutmasdan boshlash'], ['uzaytir', 'Yozilishga vaqt qo‘shish'], ['toxta', 'O‘yinni bekor qilish'], ['chiqaman', 'O‘yindan chiqish'], ['keyingi', 'Yangi o‘yin ochilsa chaqirish'], ['top', 'Hafta jadvali'], ['men', 'Natijalarim'], ['qoida', 'Qoidalar'], ['sozla', 'Guruh sozlamalari']];
