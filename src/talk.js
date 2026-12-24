// BIRGA — talking with the pet. Everything runs on the phone: patterns + the pet's real state + what it was told.
// brain(text, x) is pure, so tools/talktest.mjs can check it: x = {lang, S, M (memory), pet, me, partner, care, hour, food(name)}
// returns {say, act?, go?, tell?, chips?}
const pick = a => a[Math.floor(Math.random() * a.length)];
export const norm = s => String(s).toLowerCase().replace(/[ʻʼ‘’`´']/g, "'").replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();

const uz = {
  hello: ['Salom, {me}! Seni kutib o‘tirgandim 🐾', 'Assalomu alaykum! Kayfiyating qanday?', 'Oo, {me} keldi! Zerikib ketgandim.'],
  night: ['Xayrli tun! Tushingda men bilan quvlashmachoq o‘yna 🌙', 'Yaxshi dam ol, {me}. Ertaga yana gaplashamiz.'], morning: ['Xayrli tong! Nonushta qildingmi? Men hali yo‘q… 👀', 'Tong muborak, {me}! Bugun zo‘r kun bo‘ladi.'],
  bye: ['Xayr! Tez qaytgin, xo‘pmi?', 'Ketyapsanmi? Mayli, eshik oldida kutaman 🐾'], thanks: ['Arzimaydi! Buning evaziga bitta quchoq 🤗', 'Senga doim yordam beraman, {me}!'],
  love: ['Men ham seni yaxshi ko‘raman! Juda-juda! 💗', 'Voy, qizarib ketdim… Men ham seni!', 'Rostanmi? Yana bir marta ayt 🥺'],
  fine: ['Zo‘rman! Seni ko‘rib yana ham yaxshi bo‘ldim.', 'A’lo! Bugun ikki marta sakradim, bir marta yiqildim.'], how_hungry: ['Qornim ochgina… Osh bo‘lsa ham mayli 🥺', 'Ochiqmisan deb so‘rama, ochman!'], how_dirty: ['Yaxshiman, lekin qichishyapman. Cho‘miltirasanmi?'], how_tired: ['Ko‘zim yumilib ketyapti… 😴 Uxlatib qo‘ygin.'], how_sad: ['Sal zerikdim. O‘ynaymizmi?'],
  name: ['Men {pet}man! Sen qo‘ygan ismim-ku 😄'], whoami: ['Sen {me}san! Eng sevimli odamim.'], noname: ['Hali ismingni bilmayman. «Ismim …» deb yoz, eslab qolaman.'], gotname: ['{x}! Chiroyli ism. Eslab qoldim 🐾'],
  age: ['Men endi {age} kunlikman! Tishlarim o‘sib bo‘ldi 😁'], fav: ['Eng yaxshi ko‘rgan taomim — {fav}! Muzlatkichda bormi?'],
  like: ['Vay, {x}! Eslab qoldim. Menga ham yoqib qoldi.', '{x} yoqadimi? Yozib qo‘ydim, panjam bilan 🐾'], recall: ['Bilaman! Senga {x} yoqadi. To‘g‘rimi?'], remember: ['Bo‘ldi, eslab qoldim: «{x}».'], memo: ['Sen menga aytgansan: {x}.'], nomemo: ['Hali hech narsa aytmagansan. «Eslab qol: …» deb yoz.'],
  sad: ['Kel, yonimga o‘tir. Nima bo‘ldi? Men eshitaman 🤍', 'Xafa bo‘lma… Yig‘lagim keldi. Aytib bersang, yengil tortasan.', 'Ba’zan yomon kunlar bo‘ladi. Men yoningdaman, {me}.'], tired: ['Bugun ko‘p mehnat qilding. Suv ichib, biroz dam ol 🤍', 'Charchagan bo‘lsang, birga yotamiz. Men tez uxlayman!'], angry: ['Voy, kim jahlingni chiqardi? Chuqur nafas ol: bir, ikki, uch…'],
  bored: ['Zerikdingmi? Topishmoq aytaymi yoki hazilmi?', 'Unda koptok o‘ynaymiz! Yoki son topish o‘yini?'], miss: ['Men ham sog‘indim! Kun bo‘yi eshikka qarab o‘tirdim.'], pretty: ['Rahmat! Sen esa mendan ham chiroylisan ✨', 'Bilaman 😌 Lekin yana aytaver.'], bad: ['Bu so‘z menga yoqmadi 🥺 Yaxshiroq gaplashaylik.'], sorry: ['Mayli, kechirdim! Quchoqlashamizmi?'],
  joke: ['Mushuk do‘konga kirib so‘rabdi: «Sichqon bormi?» Sotuvchi: «Simlimi, simsizmi?» 😹', 'Nega jonivor telefon ishlatmaydi? Chunki panjasi hamma tugmani birga bosadi!', '— Nega uyga vazifangni qilmading? — Itim yeb qo‘ydi. — Iting yo‘q-ku! — Shuning uchun aybdorni topolmayapman 🐶', 'Ayiq asal yeyapti. Asalari: «Pulini kim to‘laydi?» Ayiq: «Chaqib ol, hisob-kitob qilamiz!» 🐻', 'Menga «parhez» deyishdi. Men «par» bilan «hez»ni alohida yedim.'],
  story: ['Bir bor ekan, bir yo‘q ekan, {pet} degan jonivor oyga chiqmoqchi bo‘libdi. Stol ustiga stul, stul ustiga yostiq qo‘yibdi. Eng tepasiga chiqib qarasa… oyni emas, muzlatkich ustidagi pechenyeni topibdi 🍪 Shundan beri u har kecha «oyga» uchar ekan.', 'O‘rmonda kichkina yulduz yo‘qolib qolibdi. Uni hamma qo‘rqitibdi, faqat {pet} yoniga o‘tirib: «Men ham adashganman, kel birga adashamiz», debdi. Ertalab qarashsa, ikkalasi uy oldida ekan ⭐', 'Bir kuni yomg‘ir yig‘layotgan ekan. {pet} unga soyabon tutibdi. Yomg‘ir hayron bo‘lib kulib yuboribdi, shundan kamalak chiqibdi 🌈'],
  riddle: 'Topishmoq: {x}', right: ['To‘g‘ri! Sen dahosan! 🎉', 'Topding! Panjamni ber, tabriklayman 🐾'], wrong: ['Yo‘q, yana o‘yla 😼 Taslim bo‘lsang «bilmayman» de.', 'Yaqin… lekin yo‘q!'], giveup: ['Javobi: {x}. Yana aytaymi?'],
  num0: ['1 dan 50 gacha son o‘yladim. Top-chi!'], low: ['Kattaroq! ⬆️'], high: ['Kichikroq! ⬇️'], numok: ['Topding! {n} ta urinishda. Zo‘rsan 🎉'],
  told: ['Bo‘ldi, {partner}ga yetkazdim 📮', 'Yugurib borib aytdim! 🐾'], nopartner: ['Bu xonada hali sheriging yo‘q. Avval uni taklif qil 💌'], care: ['Bugun {partner} menga {n} marta qaradi 💕'], care0: ['{partner} bugun hali kelmadi. Unga yozib qo‘yaymi?'], eat: ['Ura! Oshxonaga yugurdik!'], wash: ['Vannaga? Mayli, lekin o‘rdakcham bilan 🦆'], sleep: ['Uxlaymiz… Menga ertak aytib berasanmi?'], play: ['O‘ynaymiz! Koptok qani?'], dance: ['Qara, qanday raqsga tushaman! 💃'], time: ['Hozir soat {x}. Vaqt tez o‘tadi-ya!'], can: ['Men gaplashaman, hazil, ertak va topishmoq aytaman, aytganlaringni eslab qolaman. «Sherigimga ayt: …» desang, yetkazib boraman.'],
  help: ['Buni aytganing yaxshi bo‘ldi. Menga juda muhimsan, {me} 🤍 Men kichkina o‘yin jonivoriman, bunday paytda yoningda haqiqiy odam bo‘lishi kerak. Hozir ishongan odamingga qo‘ng‘iroq qil yoki yoniga bor. Xavf bo‘lsa, 103 yoki 112 ga qo‘ng‘iroq qil. Hozir yoningda kimdir bormi?'],
  yes: ['Zo‘r! 😺', 'Ana shu gap!'], no: ['Mayli, sen aytgancha bo‘lsin.'], ask: ['Buni hali bilmayman, lekin qiziq. Batafsil aytib ber-chi?', 'Hmm… panjam bilan o‘ylab ko‘ray 🐾 Sen-chi, nima deb o‘ylaysan?'], other: ['Rostdanmi? Yana aytib ber!', 'Voy, qiziq ekan. Keyin nima bo‘ldi?', 'Men eshityapman… quloqlarim tik 👂', 'Shunaqami? Bugun yana nima qilding?'],
  chips: ['Hazil ayt', 'Topishmoq', 'Ertak ayt', 'Qalaysan?', 'Son topish'],
  R: [['Qanoti yo‘q, uchadi, oyog‘i yo‘q, qochadi. Bu nima?', 'shamol', 'shamol|bulut'], ['Kunduzi yo‘qoladi, kechasi chiroq yoqadi. Bu nima?', 'yulduz', 'yulduz|oy'], ['Yeganing sari ko‘payadi, suv ichsa o‘ladi. Bu nima?', 'olov', 'olov|o\'t|alanga'], ['Bir qozonda ikki xil osh. Bu nima?', 'tuxum', 'tuxum'], ['Tishi bor, og‘zi yo‘q. Bu nima?', 'taroq', 'taroq|arra'], ['Hamma uni bosadi, u esa indamaydi. Bu nima?', 'yo‘l', 'yo\'l|gilam|ostona']],
};
const ru = {
  hello: ['Привет, {me}! Я тебя ждал 🐾', 'О, {me} пришёл в гости! Как дела?'], night: ['Спокойной ночи! Пусть приснится что-нибудь вкусное 🌙'], morning: ['Доброе утро! Ты уже завтракал? А я нет… 👀'], bye: ['Пока! Возвращайся скорее 🐾'], thanks: ['Всегда пожалуйста! С тебя обнимашки 🤗'], love: ['И я тебя люблю! Очень-очень! 💗', 'Ой, я покраснел…'],
  fine: ['Отлично! А теперь ещё лучше, потому что ты здесь.', 'Супер! Сегодня прыгнул два раза и один раз упал.'], how_hungry: ['Немножко голодный… можно плов? 🥺'], how_dirty: ['Хорошо, но чешусь. Искупаешь меня?'], how_tired: ['Глаза сами закрываются… 😴'], how_sad: ['Скучновато. Поиграем?'],
  name: ['Я {pet}! Ты же сам меня так назвал 😄'], whoami: ['Ты {me}! Мой любимый человек.'], noname: ['Я ещё не знаю твоего имени. Напиши «Меня зовут …».'], gotname: ['{x}! Красивое имя. Запомнил 🐾'], age: ['Мне уже {age} дн.! Совсем большой 😁'], fav: ['Больше всего я люблю {fav}! Есть в холодильнике?'],
  like: ['{x}? Запомнил! Мне тоже нравится.'], recall: ['Знаю! Тебе нравится {x}. Верно?'], remember: ['Запомнил: «{x}».'], memo: ['Ты мне говорил: {x}.'], nomemo: ['Пока ничего. Напиши «Запомни: …».'], sad: ['Иди сюда, садись рядом. Что случилось? Я слушаю 🤍', 'Бывают плохие дни. Я рядом, {me}.'], tired: ['Ты сегодня много сделал. Попей воды и отдохни 🤍'], angry: ['Кто тебя рассердил? Вдох… выдох…'],
  bored: ['Скучно? Рассказать шутку или загадку?'], miss: ['Я тоже скучал! Весь день смотрел на дверь.'], pretty: ['Спасибо! А ты ещё красивее ✨'], bad: ['Мне это слово не нравится 🥺 Давай по-доброму.'], sorry: ['Ладно, прощаю! Обнимемся?'],
  joke: ['Кот заходит в магазин: «Мышь есть?» — «Проводная или беспроводная?» 😹', 'Почему я не пользуюсь телефоном? Лапа нажимает сразу все кнопки!', 'Мне сказали «сядь на диету». Я сел. Подушка мягче.'], story: ['Жил-был {pet}, и захотел он на Луну. Поставил стул на стол, подушку на стул, залез… и нашёл печенье на холодильнике 🍪 С тех пор летает «на Луну» каждую ночь.', 'Однажды плакал дождь. {pet} подержал над ним зонтик. Дождь так удивился, что засмеялся — и появилась радуга 🌈'],
  riddle: 'Загадка: {x}', right: ['Верно! Ты гений! 🎉'], wrong: ['Нет, думай ещё 😼 Сдаёшься — напиши «не знаю».'], giveup: ['Ответ: {x}. Ещё одну?'], num0: ['Я загадал число от 1 до 50. Угадай!'], low: ['Больше! ⬆️'], high: ['Меньше! ⬇️'], numok: ['Угадал! Попыток: {n} 🎉'],
  told: ['Передал! {partner} уже знает 📮'], nopartner: ['В этой комнате пока никого. Сначала пригласи 💌'], care: ['Сегодня {partner} заботился обо мне: {n} 💕'], care0: ['{partner} сегодня ещё не заходил. Написать ему?'], eat: ['Ура! Бежим на кухню!'], wash: ['Купаться? Только с уточкой 🦆'], sleep: ['Спим… Расскажешь сказку?'], play: ['Играем! Где мяч?'], dance: ['Смотри, как я танцую! 💃'], time: ['Сейчас {x}. Как летит время!'], can: ['Я болтаю, шучу, загадываю загадки и запоминаю, что ты говоришь. Напиши «Передай: …», и я отнесу.'],
  help: ['Хорошо, что ты это сказал. Ты мне очень важен, {me} 🤍 Но я всего лишь маленький питомец из игры, а сейчас рядом нужен живой человек. Позвони тому, кому доверяешь, или иди к нему. Если есть опасность — звони 103 или 112. Рядом с тобой сейчас кто-нибудь есть?'],
  yes: ['Отлично! 😺'], no: ['Ладно, как скажешь.'], ask: ['Не знаю, но интересно! Расскажи подробнее?', 'Хм… подумаю лапой 🐾 А ты как думаешь?'], other: ['Правда? Расскажи ещё!', 'Ого, и что было дальше?', 'Слушаю… ушки торчком 👂'], chips: ['Шутка', 'Загадка', 'Сказка', 'Как дела?', 'Угадай число'],
  R: [['Без крыльев летит, без ног бежит. Что это?', 'ветер', 'ветер|облако'], ['Зубов много, а рта нет. Что это?', 'расчёска', 'расческа|пила|гребень'], ['Чем больше ест, тем больше растёт, а попьёт — умрёт. Что это?', 'огонь', 'огонь|пожар']],
};
const en = {
  hello: ['Hi {me}! I was waiting for you 🐾'], night: ['Good night! Dream of something tasty 🌙'], morning: ['Good morning! Had breakfast? I haven’t… 👀'], bye: ['Bye! Come back soon 🐾'], thanks: ['Any time! That’ll be one hug 🤗'], love: ['I love you too! So much! 💗'], fine: ['Great! Even better now that you’re here.'], how_hungry: ['A bit hungry… plov, maybe? 🥺'], how_dirty: ['Good, but itchy. Bath time?'], how_tired: ['My eyes keep closing… 😴'], how_sad: ['A little bored. Shall we play?'],
  name: ['I’m {pet}! You named me 😄'], whoami: ['You’re {me}! My favourite person.'], noname: ['I don’t know your name yet. Write “My name is …”.'], gotname: ['{x}! Lovely name. Got it 🐾'], age: ['I’m {age} days old! All grown up 😁'], fav: ['I love {fav} most! Is there any in the fridge?'], like: ['{x}? Noted! I like it too.'], recall: ['I know! You like {x}. Right?'], remember: ['Remembered: “{x}”.'], memo: ['You told me: {x}.'], nomemo: ['Nothing yet. Write “Remember: …”.'],
  sad: ['Come, sit next to me. What happened? I’m listening 🤍'], tired: ['You did a lot today. Drink some water and rest 🤍'], angry: ['Who made you angry? Breathe in… and out…'], bored: ['Bored? A joke or a riddle?'], miss: ['I missed you too! I watched the door all day.'], pretty: ['Thanks! You’re even prettier ✨'], bad: ['I don’t like that word 🥺 Let’s be kind.'], sorry: ['Okay, forgiven! Hug?'], joke: ['A cat walks into a shop: “Any mice?” — “Wired or wireless?” 😹', 'Why don’t I use a phone? My paw presses every button at once!'], story: ['Once {pet} wanted to reach the moon. A chair on the table, a pillow on the chair, up… and there were cookies on top of the fridge 🍪 Now it flies “to the moon” every night.'],
  riddle: 'Riddle: {x}', right: ['Correct! You’re a genius! 🎉'], wrong: ['Nope, think again 😼 Give up? Say “I don’t know”.'], giveup: ['The answer: {x}. Another one?'], num0: ['I thought of a number from 1 to 50. Guess!'], low: ['Higher! ⬆️'], high: ['Lower! ⬇️'], numok: ['Yes! {n} tries 🎉'], told: ['Delivered to {partner} 📮'], nopartner: ['Nobody else is in this room yet. Invite someone first 💌'], care: ['{partner} looked after me {n} times today 💕'], care0: ['{partner} hasn’t come today. Shall I write?'], eat: ['Yay! To the kitchen!'], wash: ['Bath? Only with my duck 🦆'], sleep: ['Sleepy time… Tell me a story?'], play: ['Let’s play! Where’s the ball?'], dance: ['Watch me dance! 💃'], time: ['It’s {x}. Time flies!'], can: ['I chat, joke, tell riddles and remember things. Write “Tell my partner: …” and I’ll deliver it.'],
  help: ['I’m glad you told me. You matter to me a lot, {me} 🤍 I’m only a little game pet, and right now you need a real person near you. Please call or go to someone you trust. If you’re in danger, call your emergency number now. Is anyone with you?'],
  yes: ['Great! 😺'], no: ['Okay, as you say.'], ask: ['I don’t know, but it’s interesting! Tell me more?'], other: ['Really? Tell me more!', 'Oh, and then?', 'I’m listening… ears up 👂'], chips: ['Joke', 'Riddle', 'Story', 'How are you?', 'Guess a number'], R: [['No wings, yet it flies; no legs, yet it runs. What is it?', 'wind', 'wind|cloud'], ['Many teeth, but no mouth. What is it?', 'comb', 'comb|saw']],
};
export const LANG = { uz, ru, en };
// order matters: the first match answers
const I = [
  ['help', /o'zimni o'ldir|o'lgim kel|o'lmoqchi|yashagim kelma|jonimga qasd|o'zimga zarar|покончить с собой|не хочу жить|хочу умереть|убить себя|суицид|kill myself|want to die|suicide|hurt myself/],
  ['tellp', /^(?:iltimos,? )?(?:sherigim|sevgilim|do'stim|unga|yorim|jonim)(?:ga)? (?:ayt|yetkaz|yoz)[a-z']*[:, -]+(.+)|^(.+) deb (?:sherigimga|sevgilimga|do'stimga|unga) (?:ayt|yoz|yetkaz)|^(?:передай|скажи ему|скажи ей|скажи партнеру)[:, -]+(.+)|^tell (?:my partner|him|her|them)[:, -]+(.+)/],
  ['remember', /^(?:eslab qol|esingda tut|запомни|remember)(?:gin|ing)?[:, -]+(.+)/],
  ['memo', /nimani eslay|nima eslab|esingdami|men haqimda nima|что ты (?:помнишь|знаешь)|what do you (?:remember|know)/],
  ['whoami', /men kimman|ismim nima|mening ismim nima|kto ya|кто я|как меня зовут|who am i|what'?s my name/],
  ['gotname', /(?:mening )?(?:ismim|otim)[: -]+([a-zа-яўқғҳ' -]{2,20}?)(?: bo'ladi)?[.! ]*$|меня зовут ([а-яa-z' -]{2,20})|my name is ([a-zа-я' -]{2,20})/],
  ['age', /necha yosh|yoshing|necha kun|сколько тебе|how old/], ['name', /isming|oting nima|kimsan|как тебя зовут|кто ты|your name|who are you/],
  ['recall', /menga nima yoqadi|nimani yaxshi ko'raman|что я люблю|what do i like/],
  ['fav', /(?:nima|qaysi|qanaqa).{0,20}(?:yaxshi ko'rasan|yoqadi)|sevimli taom|что ты любишь|любимая еда|favou?rite|what do you like/],
  ['love', /sevaman|seni yaxshi ko'r|yaxshi ko'raman seni|люблю тебя|тебя люблю|love you/], ['like', /(?:menga|men) ([a-zа-яўқғҳ' -]{2,24}?)(?:ni|lar)? (?:yoqadi|yaxshi ko'raman|sevaman)|я (?:очень )?люблю ([а-яa-z' -]{2,24})|мне нравится ([а-яa-z' -]{2,24})|i (?:like|love) ([a-z' -]{2,24})/],
  ['morning', /xayrli tong|доброе утро|good morning/], ['night', /xayrli tun|tuning(?:iz)? xayrli|спокойной ночи|good night/], ['hello', /^assalom|^(?:salom|hey|hayr?li kun|privet|привет|здравствуй|hello|hi)\b|^(?:привет|здравствуй|салом)/], ['bye', /^(?:xayr|ko'rishguncha|пока|до свидания|bye)/], ['thanks', /rahmat|raxmat|спасибо|thank/], ['sorry', /kechir|uzr|прости|извини|sorry/],
  ['care', /(?:sherigim|sevgilim|do'stim|u) (?:keldimi|nima qildi|qaradimi|boqdimi)|кто тебя кормил|что делал|did (?:he|she|they)/],
  ['eat', /(?:qorning|ovqat|och qol|ovqatlan|yeysan|osh ye)|еда|кушать|голод|хочешь есть|hungry|eat|food/], ['wash', /cho'mil|vanna|yuvin|купа|bath|wash/], ['sleep', /uxla|yotamiz|uyqu|спать|sleep/], ['dance', /raqs|o'yinga tush|танц|dance/],
  ['num', /son top|son o'yin|угадай число|число|number/], ['riddle', /topishmoq|jumboq|загадк|riddle/], ['joke', /hazil|kuldir|latifa|анекдот|шутк|пошути|joke/], ['story', /ertak|hikoya|сказк|истори|story/], ['play', /o'ynay|o'yin|koptok|играть|поигра|play|ball/],
  ['how', /qalays|qandays|yaxshimis|ahvol|nima gap|как дела|как ты|how are you/], ['miss', /sog'in|скуча|miss/], ['sad', /xafaman|yig'la|yomonman|yolg'iz|kayfiyatim yo'q|kayfiyat yomon|ajrash|грустн|плач|одинок|плохо мне|sad|lonely|crying/], ['tired', /charcha|toliq|устал|tired/], ['angry', /jahlim|asabiy|злюсь|бесит|angry/], ['bored', /zerik|скучно|bored/],
  ['pretty', /chiroyli|shirin|yoqimli|zo'rsan|aqlli|красив|милый|умный|cute|pretty|smart/], ['bad', /ahmoq|jinni|tentak|yomonsan|дурак|глупый|тупой|stupid|idiot/], ['time', /soat necha|сколько времени|который час|what time/], ['can', /nima qila olasan|nimalar? qilasan|что ты умеешь|what can you do/],
  ['yes', /^(?:ha|xo'p|mayli|albatta|да|ок|yes|ok|sure)[.! ]*$/], ['no', /^(?:yo'q|нет|no)[.! ]*$/],
];
const GIVE = /bilmayman|taslim|javobi|не знаю|сдаюсь|don'?t know|give up/;

export function brain(text, x) {
  const L = LANG[x.lang] || uz, M = x.M, s = norm(text), N = x.S.needs || {}, me = M.name || x.me || '', fill = (t, o = {}) => t.replace(/\{(\w+)\}/g, (_, k) => ({ me, pet: x.pet, partner: x.partner, ...o })[k] ?? '').replace(/, !/g, '!').replace(/^, |, (?=[.!?]|$)/g, '').replace(/\s+([.!?,])/g, '$1').trim();
  // avoid saying the same line twice in a row
  const line = (k, o) => { const a = Array.isArray(L[k]) ? L[k] : [L[k]], free = a.filter(v => v !== M.lastLine), v = pick(free.length ? free : a); M.lastLine = v; return fill(v, o); };
  const hit = I.find(([, re]) => re.test(s)), k = hit?.[0], arg = hit ? (s.match(hit[1]) || []).slice(1).find(v => v) : '';
  if (k === 'help') { M.game = null; return { say: line('help'), act: 'hug', calm: true }; }
  if (M.game?.k === 'num') { const n = parseInt(s.match(/\d+/)?.[0]); if (n) { M.game.n++; if (n === M.game.x) { const c = M.game.n; M.game = null; return { say: line('numok', { n: c }), act: 'celebrate', chips: L.chips, win: 1 }; } return { say: line(n < M.game.x ? 'low' : 'high'), act: 'think' }; } if (GIVE.test(s)) { const v = M.game.x; M.game = null; return { say: line('giveup', { x: v }), chips: L.chips }; } }
  if (M.game?.k === 'riddle') { const r = L.R[M.game.i]; if (r && new RegExp(r[2]).test(s)) { M.game = null; return { say: line('right'), act: 'celebrate', chips: L.chips, win: 1 }; } if (GIVE.test(s) || !r) { M.game = null; return { say: line('giveup', { x: r?.[1] }), chips: L.chips }; } if (!hit || ['yes', 'no', 'wash', 'eat', 'play'].includes(k)) return { say: line('wrong'), act: 'think' }; M.game = null; }
  const cap = v => v.trim().replace(/^./, c => c.toUpperCase()), raw = String(text).trim();
  switch (k) {
    case 'tellp': { if (!x.partner) return { say: line('nopartner'), go: 'invite' }; const at = norm(raw).indexOf(arg); return { say: line('told'), tell: raw.slice(at, at + arg.length).slice(0, 200), act: 'mail' }; }
    case 'remember': (M.facts ||= []).push(raw.slice(raw.search(/[:, -]/) + 1).trim().replace(/^qol\w*[:, -]*/i, '').slice(0, 80)); M.facts = M.facts.slice(-12); return { say: line('remember', { x: M.facts.at(-1) }), act: 'happyTap' };
    case 'memo': { const f = [...(M.facts || []), ...(M.likes || []).map(v => `${v} 💛`)]; return { say: f.length ? line('memo', { x: f.slice(-4).join('; ') }) : line('nomemo') }; }
    case 'whoami': return { say: line(me ? 'whoami' : 'noname') };
    case 'gotname': M.name = cap(arg).slice(0, 20); return { say: line('gotname', { x: M.name }), act: 'celebrate' };
    case 'age': return { say: line('age', { age: Math.max(1, Math.ceil((Date.now() - (x.S.created || Date.now())) / 864e5)) }) };
    case 'fav': return { say: line('fav', { fav: x.fav }), act: 'happyTap' };
    case 'like': M.likes = [...new Set([...(M.likes || []), cap(arg)])].slice(-8); return { say: line('like', { x: cap(arg) }), act: 'happyTap' };
    case 'recall': return { say: M.likes?.length ? line('recall', { x: pick(M.likes) }) : line('nomemo') };
    case 'how': return { say: line(N.hunger < 40 ? 'how_hungry' : N.energy < 30 ? 'how_tired' : N.hygiene < 35 ? 'how_dirty' : N.happy < 35 ? 'how_sad' : 'fine'), act: 'happyTap' };
    case 'care': return { say: !x.partner ? line('nopartner') : x.care ? line('care', { n: x.care }) : line('care0') };
    case 'eat': return { say: line('eat'), go: 'kitchen' }; case 'wash': return { say: line('wash'), go: 'bath' }; case 'sleep': return { say: line('sleep'), go: 'bed' };
    case 'dance': return { say: line('dance'), act: 'dance' }; case 'play': return { say: line('play'), act: 'jump', chips: [L.chips[4], L.chips[1]] };
    case 'num': M.game = { k: 'num', x: 1 + Math.floor(Math.random() * 50), n: 0 }; return { say: line('num0'), act: 'think' };
    case 'riddle': { let i = Math.floor(Math.random() * L.R.length); if (i === M.lastR) i = (i + 1) % L.R.length; M.lastR = i; M.game = { k: 'riddle', i }; return { say: fill(L.riddle, { x: L.R[i][0] }), act: 'think' }; }
    case 'joke': return { say: line('joke'), act: 'laugh', chips: L.chips }; case 'story': return { say: line('story'), act: 'wave', chips: L.chips };
    case 'time': return { say: line('time', { x: new Date().toTimeString().slice(0, 5) }) };
    case 'love': return { say: line('love'), act: 'reactLove' }; case 'sad': return { say: line('sad'), act: 'hug' }; case 'bored': return { say: line('bored'), chips: L.chips }; case 'bad': return { say: line('bad'), act: 'cry' }; case 'sorry': return { say: line('sorry'), act: 'hug' };
    case 'hello': return { say: line('hello'), act: 'wave', chips: L.chips }; case 'bye': case 'night': return { say: line(k), act: 'wave' }; case 'can': return { say: line('can'), chips: L.chips };
  }
  if (k) return { say: line(k), act: 'happyTap' };
  return { say: line(/\?|\b(?:nega|nima|qachon|qayer|kim|qanday|почему|когда|где|что|why|when|where|what)\b/.test(s) ? 'ask' : 'other'), act: pick(['lookAround', 'think', 'happyTap']) };
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export class Talk { // a panel under the pet; the pet itself stays in the room and acts
  constructor(ctx) { this.c = ctx; this.open = false; }
  get M() { return (this.c.S.talk ||= { log: [] }); }
  L() { return LANG[this.c.S.lang] || uz; }
  show() {
    this.open = true; const el = document.createElement('div'); el.className = 'talk'; this.el = el; this.c.root.appendChild(el);
    el.innerHTML = `<div class="tlog"></div><div class="tchips"></div><form><input maxlength="200" autocomplete="off" placeholder="${esc(this.c.t('talkTo').replace('{n}', this.c.S.petName || ''))}"><button aria-label="send">${this.c.icon('r')}</button></form><button class="tx" aria-label="close">${this.c.icon('x')}</button>`;
    this.box = el.querySelector('.tlog'); this.M.log.slice(-20).forEach(m => this.row(m)); const inp = el.querySelector('input'); el.querySelector('form').onsubmit = e => { e.preventDefault(); const v = inp.value.trim(); inp.value = ''; if (v) this.send(v); }; el.querySelector('.tx').onclick = () => { this.c.sound.play('click'); this.hide(); };
    this.chips(this.L().chips); if (Date.now() - (this.M.at || 0) > 36e5) this.answer(brain(this.c.hour() < 11 && this.c.hour() > 4 ? 'xayrli tong' : 'salom', this.x()));
  }
  hide() { if (!this.open) return; this.open = false; clearTimeout(this.to); this.el.remove(); this.c.onHide(); }
  x() { const c = this.c, S = c.S; return { lang: S.lang, S, M: this.M, pet: S.petName, me: c.me(), partner: c.partner(), care: c.care(), fav: c.fav() }; }
  row(m) { this.box.insertAdjacentHTML('beforeend', `<div class="${m.me ? 'me' : ''}">${esc(m.t)}</div>`); while (this.box.childElementCount > 40) this.box.firstChild.remove(); this.box.scrollTop = 1e6; }
  add(t, me) { const m = { t, ...(me ? { me: 1 } : {}) }; this.M.log = [...this.M.log, m].slice(-30); this.M.at = Date.now(); this.row(m); }
  chips(a) { const b = this.el.querySelector('.tchips'); b.innerHTML = a.map(t => `<button type="button">${esc(t)}</button>`).join(''); b.querySelectorAll('button').forEach(x => x.onclick = () => this.send(x.textContent)); }
  send(v) { clearTimeout(this.to); this.box.querySelector('.dots')?.remove(); this.add(v, true); this.c.sound.unlock?.(); const r = brain(v, this.x()); this.box.insertAdjacentHTML('beforeend', '<div class="dots"><i></i><i></i><i></i></div>'); this.box.scrollTop = 1e6; this.to = setTimeout(() => { this.box.querySelector('.dots')?.remove(); this.answer(r); }, 450 + Math.min(900, r.say.length * 9)); }
  answer(r) {
    this.add(r.say); this.c.speak(r.say, r.act, r.calm); if (r.chips) this.chips(r.chips); if (r.tell) this.c.tell(r.tell); if (r.win) this.c.win(); this.c.save(); if (r.go) this.to = setTimeout(() => { this.hide(); this.c.go(r.go); }, 1500);
  }
}
