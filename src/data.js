// BIRGA — game data: foods, furniture, wardrobe, animals, plants, strings.
// 3D models: Kenney Food / Furniture / Nature kits (CC0, kenney.nl).

// ---------- FOOD ----------
// [id, model, category, price, hunger, react, uz, ru, en]
// model: 'k:<kenney file>' or 'p:<procedural id>'
// react: drink | sour | spicy | cold | sweet | big | veg | yum
const F = [
  // drinks
  ['water','k:glass','drink',5,6,'drink','Suv','Вода','Water'],
  ['milk','k:carton','drink',12,10,'drink','Sut','Молоко','Milk'],
  ['juice','k:carton-small','drink',14,10,'drink','Sharbat','Сок','Juice'],
  ['lemonade','k:soda-glass','drink',15,8,'sour','Limonad','Лимонад','Lemonade'],
  ['soda','k:soda-can','drink',12,6,'drink','Gazli suv','Газировка','Soda'],
  ['cola','k:soda-bottle','drink',16,8,'drink','Kola','Кола','Cola'],
  ['tea','k:cup-tea','drink',10,6,'drink','Choy','Чай','Tea'],
  ['cocoa','k:cup-coffee','drink',18,10,'sweet','Kakao','Какао','Hot cocoa'],
  ['coconutwater','k:coconut-half','drink',20,10,'drink','Kokos suvi','Кокосовая вода','Coconut water'],
  ['ayran','p:ayran','drink',14,12,'drink','Ayron','Айран','Ayran'],
  ['kompot','p:kompot','drink',14,10,'sweet','Kompot','Компот','Compote'],
  // fast food
  ['burger','k:burger','fast',40,30,'big','Burger','Бургер','Burger'],
  ['cheeseburger','k:burger-cheese','fast',45,32,'big','Chizburger','Чизбургер','Cheeseburger'],
  ['doubleburger','k:burger-double','fast',60,45,'big','Ikki qavatli burger','Двойной бургер','Double burger'],
  ['megaburger','k:burger-cheese-double','fast',70,50,'big','Mega burger','Мега бургер','Mega burger'],
  ['fries','k:fries','fast',25,18,'yum','Kartoshka fri','Картошка фри','French fries'],
  ['pizza','k:pizza','fast',55,40,'yum','Pitsa','Пицца','Pizza'],
  ['hotdog','k:hot-dog','fast',35,25,'yum','Hot-dog','Хот-дог','Hot dog'],
  ['sandwich','k:sandwich','fast',30,22,'yum','Sendvich','Сэндвич','Sandwich'],
  ['sub','k:sub','fast',38,28,'yum','Uzun sendvich','Саб','Sub sandwich'],
  ['taco','k:taco','fast',35,24,'spicy','Tako','Тако','Taco'],
  ['corndog','k:corn-dog','fast',28,20,'yum','Korn-dog','Корн-дог','Corn dog'],
  ['sushi','k:sushi-salmon','fast',40,20,'yum','Sushi','Суши','Sushi'],
  ['sushiegg','k:sushi-egg','fast',35,18,'yum','Tuxumli sushi','Суши с яйцом','Egg sushi'],
  ['maki','k:maki-salmon','fast',38,18,'yum','Maki','Маки','Maki roll'],
  ['makiveg','k:maki-vegetable','fast',32,16,'veg','Sabzavotli maki','Овощные маки','Veggie maki'],
  ['dimsum','k:dim-sum','fast',36,20,'yum','Dim-sam','Дим-сам','Dim sum'],
  ['noodles','k:chinese','fast',42,30,'spicy','Lapsha qutisi','Лапша в коробке','Noodle box'],
  ['chicken','k:turkey','fast',80,55,'big','Qovurilgan tovuq','Жареная курица','Roast chicken'],
  ['steak','k:meat-cooked','fast',60,40,'big','Bifshteks','Стейк','Steak'],
  ['ribs','k:meat-ribs','fast',65,45,'big','Qovurg‘a','Рёбрышки','Ribs'],
  ['fish','k:fish','fast',45,30,'yum','Baliq','Рыба','Fish'],
  ['egg','k:egg-cooked','fast',15,12,'yum','Qovurilgan tuxum','Яичница','Fried egg'],
  // desserts
  ['cake','k:cake','dessert',60,25,'sweet','Tort','Торт','Cake'],
  ['cakeslice','k:cake-slicer','dessert',30,14,'sweet','Tort bo‘lagi','Кусок торта','Cake slice'],
  ['cupcake','k:cupcake','dessert',25,12,'sweet','Kapkeyk','Капкейк','Cupcake'],
  ['muffin','k:muffin','dessert',22,12,'sweet','Keks','Маффин','Muffin'],
  ['donut','k:donut','dessert',20,12,'sweet','Donat','Пончик','Donut'],
  ['donutchoco','k:donut-chocolate','dessert',24,12,'sweet','Shokoladli donat','Шоколадный пончик','Chocolate donut'],
  ['donutsprinkles','k:donut-sprinkles','dessert',26,12,'sweet','Rangli donat','Пончик с посыпкой','Sprinkle donut'],
  ['cookie','k:cookie','dessert',10,6,'sweet','Pechenye','Печенье','Cookie'],
  ['cookiechoco','k:cookie-chocolate','dessert',12,6,'sweet','Shokoladli pechenye','Шоколадное печенье','Choc cookie'],
  ['chocolate','k:chocolate','dessert',18,8,'sweet','Shokolad','Шоколад','Chocolate'],
  ['candybar','k:candy-bar','dessert',15,8,'sweet','Batonchik','Батончик','Candy bar'],
  ['lollipop','k:lollypop','dessert',8,4,'sweet','Konfet','Леденец','Lollipop'],
  ['icecream','k:ice-cream','dessert',22,10,'cold','Muzqaymoq','Мороженое','Ice cream'],
  ['icecup','k:ice-cream-cup','dessert',24,10,'cold','Stakandagi muzqaymoq','Мороженое в стаканчике','Ice cream cup'],
  ['icemint','k:ice-cream-scoop-mint','dessert',24,10,'cold','Yalpizli muzqaymoq','Мятное мороженое','Mint ice cream'],
  ['popsicle','k:popsicle','dessert',14,6,'cold','Eskimo','Эскимо','Popsicle'],
  ['popsiclechoco','k:popsicle-chocolate','dessert',16,6,'cold','Shokoladli eskimo','Шоколадное эскимо','Choc popsicle'],
  ['sundae','k:sundae','dessert',35,14,'cold','Plombir','Пломбир','Sundae'],
  ['pudding','k:pudding','dessert',25,12,'sweet','Puding','Пудинг','Pudding'],
  ['waffle','k:waffle','dessert',22,12,'sweet','Vafli','Вафли','Waffle'],
  ['croissant','k:croissant','dessert',18,12,'yum','Kruassan','Круассан','Croissant'],
  ['pie','k:pie','dessert',40,22,'sweet','Pirog','Пирог','Pie'],
  ['honey','k:honey','dessert',20,8,'sweet','Asal','Мёд','Honey'],
  ['gingerbread','k:ginger-bread','dessert',15,8,'sweet','Imbirli pechenye','Пряник','Gingerbread'],
  ['whipped','k:whipped-cream','dessert',12,4,'sweet','Qaymoq','Сливки','Whipped cream'],
  // fruits
  ['apple','k:apple','fruit',10,10,'yum','Olma','Яблоко','Apple'],
  ['applehalf','k:apple-half','fruit',6,5,'yum','Olma bo‘lagi','Половинка яблока','Apple half'],
  ['banana','k:banana','fruit',12,12,'yum','Banan','Банан','Banana'],
  ['cherries','k:cherries','fruit',14,8,'sweet','Gilos','Черешня','Cherries'],
  ['coconut','k:coconut','fruit',20,10,'yum','Kokos','Кокос','Coconut'],
  ['grapes','k:grapes','fruit',16,10,'sweet','Uzum','Виноград','Grapes'],
  ['lemon','k:lemon','fruit',8,4,'sour','Limon','Лимон','Lemon'],
  ['lemonhalf','k:lemon-half','fruit',6,3,'sour','Limon bo‘lagi','Долька лимона','Lemon half'],
  ['orange','k:orange','fruit',12,10,'yum','Apelsin','Апельсин','Orange'],
  ['pear','k:pear','fruit',12,10,'yum','Nok','Груша','Pear'],
  ['pearhalf','k:pear-half','fruit',7,5,'yum','Nok bo‘lagi','Половинка груши','Pear half'],
  ['pineapple','k:pineapple','fruit',25,14,'sour','Ananas','Ананас','Pineapple'],
  ['strawberry','k:strawberry','fruit',10,6,'sweet','Qulupnay','Клубника','Strawberry'],
  ['watermelon','k:watermelon','fruit',30,20,'yum','Tarvuz','Арбуз','Watermelon'],
  ['avocado','k:avocado','fruit',18,12,'veg','Avokado','Авокадо','Avocado'],
  // vegetables
  ['broccoli','k:broccoli','veg',10,8,'veg','Brokkoli','Брокколи','Broccoli'],
  ['cabbage','k:cabbage','veg',10,10,'veg','Karam','Капуста','Cabbage'],
  ['carrot','k:carrot','veg',8,8,'veg','Sabzi','Морковь','Carrot'],
  ['cauliflower','k:cauliflower','veg',10,8,'veg','Gulkaram','Цветная капуста','Cauliflower'],
  ['corn','k:corn','veg',10,10,'yum','Makkajo‘xori','Кукуруза','Corn'],
  ['eggplant','k:eggplant','veg',10,8,'veg','Baqlajon','Баклажан','Eggplant'],
  ['leek','k:leek','veg',8,6,'veg','Por piyoz','Лук-порей','Leek'],
  ['mushroom','k:mushroom','veg',10,6,'veg','Qo‘ziqorin','Гриб','Mushroom'],
  ['onion','k:onion','veg',6,4,'sour','Piyoz','Лук','Onion'],
  ['paprika','k:paprika','veg',10,6,'spicy','Qalampir','Перец','Pepper'],
  ['pumpkin','k:pumpkin','veg',18,14,'veg','Qovoq','Тыква','Pumpkin'],
  ['radish','k:radish','veg',6,4,'spicy','Turp','Редис','Radish'],
  ['tomato','k:tomato','veg',8,6,'yum','Pomidor','Помидор','Tomato'],
  ['tomatoslice','k:tomato-slice','veg',4,3,'yum','Pomidor bo‘lagi','Ломтик помидора','Tomato slice'],
  ['beet','k:beet','veg',8,6,'veg','Lavlagi','Свёкла','Beet'],
  ['salad','k:salad','veg',22,14,'veg','Salat','Салат','Salad'],
  ['bread','k:loaf','veg',12,14,'yum','Buханка','Хлеб','Bread'],
  // uzbek national
  ['osh','p:osh','uzbek',70,55,'big','Osh','Плов','Plov'],
  ['non','p:non','uzbek',15,18,'yum','Non','Лепёшка','Non bread'],
  ['patir','p:patir','uzbek',25,22,'yum','Patir','Патыр','Patir'],
  ['somsa','p:somsa','uzbek',20,18,'yum','Somsa','Самса','Somsa'],
  ['manti','p:manti','uzbek',50,40,'big','Manti','Манты','Manti'],
  ['lagmon','p:lagmon','uzbek',55,42,'spicy','Lag‘mon','Лагман','Lagman'],
  ['chuchvara','p:chuchvara','uzbek',45,35,'yum','Chuchvara','Чучвара','Chuchvara'],
  ['shashlik','k:skewer','uzbek',45,30,'big','Shashlik','Шашлык','Shashlik'],
  ['vegkabob','k:skewer-vegetables','uzbek',30,18,'veg','Sabzavotli kabob','Овощной шашлык','Veggie kebab'],
  ['mastava','k:bowl-soup','uzbek',40,32,'yum','Mastava','Мастава','Mastava'],
  ['shorva','k:bowl-broth','uzbek',40,32,'yum','Sho‘rva','Шурпа','Shorva'],
  ['dimlama','k:pot-stew','uzbek',60,45,'big','Dimlama','Димлама','Dimlama'],
  ['sumalak','p:sumalak','uzbek',35,20,'sweet','Sumalak','Сумаляк','Sumalak'],
  ['nisholda','p:nisholda','uzbek',25,10,'sweet','Nisholda','Нишалда','Nisholda'],
  ['qurt','p:qurt','uzbek',10,6,'sour','Qurt','Курт','Qurt'],
  // special
  ['birthdaycake','k:cake-birthday','special',200,40,'sweet','Tug‘ilgan kun torti','Праздничный торт','Birthday cake'],
  ['heartcake','p:heartcake','special',180,30,'sweet','Yurakcha tort','Торт-сердце','Heart cake'],
  ['rainbowice','p:rainbowice','special',120,20,'cold','Kamalak muzqaymoq','Радужное мороженое','Rainbow ice cream'],
  ['goldenapple','p:goldenapple','special',300,40,'yum','Oltin olma','Золотое яблоко','Golden apple'],
];
export const FOODS = F.map(([id, model, cat, price, food, react, uz, ru, en]) => ({ id, model, cat, price, food, react, name: { uz, ru, en } }));
FOODS.find(f => f.id === 'bread').name.uz = 'Buxanka';
export const FOOD = Object.fromEntries(FOODS.map(f => [f.id, f]));
export const FOOD_CATS = [
  { id: 'fruit', color: '#e8505b', name: { uz: 'Mevalar', ru: 'Фрукты', en: 'Fruits' } },
  { id: 'veg', color: '#4caf50', name: { uz: 'Sabzavotlar', ru: 'Овощи', en: 'Veggies' } },
  { id: 'uzbek', color: '#d98a1c', name: { uz: 'Milliy taomlar', ru: 'Узбекская кухня', en: 'Uzbek food' } },
  { id: 'fast', color: '#ef6c2f', name: { uz: 'Fastfud', ru: 'Фастфуд', en: 'Fast food' } },
  { id: 'dessert', color: '#e2609d', name: { uz: 'Shirinliklar', ru: 'Десерты', en: 'Desserts' } },
  { id: 'drink', color: '#2a9fd6', name: { uz: 'Ichimliklar', ru: 'Напитки', en: 'Drinks' } },
  { id: 'special', color: '#8a5cf0', name: { uz: 'Maxsus', ru: 'Особые', en: 'Special' } },
];

// ---------- ANIMALS ----------
// Procedural chibi animals. Colors: fur, belly/muzzle, ear inner, eye iris, nose
export const ANIMALS = [
  { id: 'cat', name: 'Momiq', label: { uz: 'Mushukcha', ru: 'Котёнок', en: 'Kitten' }, fur: '#f2933e', fur2: '#fff1dc', stripe: '#d96b22', inner: '#ff9fae', iris: '#1fa86e', nose: '#ff8fa3', ears: 'cat', tail: 'cat', whiskers: true, outfit: { neck: 'bell' }, voice: 1.0, personality: { uz: 'Qiziquvchan va o‘ynoqi', ru: 'Любопытный и игривый', en: 'Curious and playful' } },
  { id: 'bunny', name: 'Oppoq', label: { uz: 'Quyoncha', ru: 'Зайчик', en: 'Bunny' }, fur: '#f7f3f0', fur2: '#ffffff', inner: '#ffb3c4', iris: '#4a3fb8', nose: '#ff8fa8', ears: 'bunny', tail: 'puff', whiskers: true, outfit: { neck: 'bigbow' }, voice: 1.25, personality: { uz: 'Uyatchan va mehribon', ru: 'Застенчивый и нежный', en: 'Shy and gentle' } },
  { id: 'panda', name: 'Pandi', label: { uz: 'Panda', ru: 'Панда', en: 'Panda' }, fur: '#f8f6f2', fur2: '#ffffff', limbs: '#2e2a33', patch: '#2e2a33', inner: '#2e2a33', iris: '#8a4a22', nose: '#2e2a33', ears: 'round', earColor: '#2e2a33', tail: 'puff', outfit: { neck: 'bandana', hat: 'leaf' }, voice: 0.8, personality: { uz: 'Dangasa va yeyimli', ru: 'Ленивый обжора', en: 'Lazy foodie' } },
  { id: 'puppy', name: 'Kuchuk', label: { uz: 'Kuchukcha', ru: 'Щенок', en: 'Puppy' }, fur: '#e7b25a', fur2: '#fff3db', inner: '#c98a3a', iris: '#6b3f1f', nose: '#3a2a2a', ears: 'floppy', earColor: '#b97a33', tail: 'dog', outfit: { neck: 'bandana' }, voice: 0.95, personality: { uz: 'Sadoqatli va quvnoq', ru: 'Верный и весёлый', en: 'Loyal and cheerful' } },
  { id: 'bear', name: 'Ayiqcha', label: { uz: 'Ayiqcha', ru: 'Медвежонок', en: 'Bear cub' }, fur: '#a26a42', fur2: '#e9c9a3', inner: '#e9c9a3', iris: '#3d2415', nose: '#3a2420', ears: 'round', tail: 'puff', outfit: { neck: 'bow' }, voice: 0.75, personality: { uz: 'Quchoqlashni yaxshi ko‘radi', ru: 'Обожает обниматься', en: 'Loves hugs' } },
  { id: 'fox', name: 'Tulki', label: { uz: 'Tulkicha', ru: 'Лисёнок', en: 'Fox kit' }, fur: '#ee7a2e', fur2: '#ffffff', inner: '#3a2a2a', iris: '#e0a020', nose: '#2e2226', ears: 'fox', tail: 'fox', limbs: '#4a3330', whiskers: true, outfit: { neck: 'scarf' }, voice: 1.1, personality: { uz: 'Ayyor va hazilkash', ru: 'Хитрый шутник', en: 'Clever prankster' } },
  { id: 'koala', name: 'Koala', label: { uz: 'Koala', ru: 'Коала', en: 'Koala' }, fur: '#9aa0a8', fur2: '#eef0f2', inner: '#f2f2f2', iris: '#3b3030', nose: '#3a3438', ears: 'koala', tail: 'none', bigNose: true, outfit: { hat: 'leaf' }, voice: 0.85, personality: { uz: 'Xotirjam va uyquchi', ru: 'Спокойный соня', en: 'Calm sleepyhead' } },
  { id: 'chick', name: 'Jo‘ja', label: { uz: 'Jo‘ja', ru: 'Цыплёнок', en: 'Chick' }, fur: '#ffd84a', fur2: '#fff4b8', inner: '#ffd84a', iris: '#2e2a33', nose: '#ff9a2a', ears: 'none', tail: 'none', beak: true, tuft: true, outfit: { hat: 'flower' }, voice: 1.45, personality: { uz: 'Shovqinli va baxtli', ru: 'Шумный и счастливый', en: 'Loud and happy' } },
];

export const FUR_COLORS = ['#f2933e', '#f7f3f0', '#e7b25a', '#a26a42', '#9aa0a8', '#ffd84a', '#c9c2ff', '#ffb3c9', '#8fd3c7', '#5a5560'];

// ---------- MOODS ----------
export const MOODS = [
  { id: 'happy', uz: 'Xursand', ru: 'Радость', en: 'Happy', c: '#ffc928' },
  { id: 'sad', uz: 'Xafa', ru: 'Грусть', en: 'Sad', c: '#6aa8ff' },
  { id: 'tired', uz: 'Charchagan', ru: 'Устал', en: 'Tired', c: '#a99bc9' },
  { id: 'angry', uz: 'Jahli chiqqan', ru: 'Злюсь', en: 'Angry', c: '#ff5a4a' },
  { id: 'missing', uz: 'Sog‘ingan', ru: 'Скучаю', en: 'Missing you', c: '#ff7fb0' },
  { id: 'sleepy', uz: 'Uyqusi kelgan', ru: 'Сонный', en: 'Sleepy', c: '#7d86d9' },
  { id: 'lonely', uz: 'Yolg‘iz', ru: 'Одиноко', en: 'Lonely', c: '#8fa3b8' },
  { id: 'excited', uz: 'Hayajonlangan', ru: 'Восторг', en: 'Excited', c: '#ff9b2e' },
  { id: 'love', uz: 'Sevib qolgan', ru: 'Влюблён', en: 'In love', c: '#ff4f7b' },
  { id: 'bored', uz: 'Zerikkan', ru: 'Скучно', en: 'Bored', c: '#b3a58f' },
  { id: 'shy', uz: 'Uyalgan', ru: 'Стесняюсь', en: 'Shy', c: '#ffa3a3' },
  { id: 'worried', uz: 'Xavotirda', ru: 'Тревожно', en: 'Worried', c: '#9ac46a' },
];

// ---------- FURNITURE ----------
// slot -> options. kind: 'model' (Kenney furniture + tint for material 'carpet'),
// 'wall' (wallpaper pattern), 'floor', 'color'
const C = { red: '#ef5d57', blue: '#4f8fe8', green: '#4fbf7a', yellow: '#f5c542', pink: '#f28bb5', purple: '#9b7be6', teal: '#2fb8b0', gray: '#8b8f99', cream: '#efe2c8', orange: '#f28c3a', mint: '#8fe0c4', navy: '#3d4a7a' };
const tints = (base, list, price) => list.map((c, i) => ({ id: base + '-' + c, model: base, tint: C[c], price: i === 0 ? 0 : price, name: c }));
export const WALLPAPERS = [
  { id: 'paws', price: 0 }, { id: 'stripes', price: 120 }, { id: 'dots', price: 120 }, { id: 'hearts', price: 180 },
  { id: 'stars', price: 180 }, { id: 'atlas', price: 250 }, { id: 'clouds', price: 200 }, { id: 'checks', price: 150 },
];
export const WALL_COLORS = ['#7fd0c8', '#ffd59e', '#c6b5ff', '#ffb8c9', '#a9d8ff', '#cfe8a8', '#f5efe4', '#ffcf7a'];
export const FLOORS = [{ id: 'wood', price: 0 }, { id: 'darkwood', price: 150 }, { id: 'tiles', price: 150 }, { id: 'carpet', price: 200 }, { id: 'herring', price: 250 }];

export const FURNITURE = {
  home: [
    { slot: 'sofa', label: { uz: 'Divan', ru: 'Диван', en: 'Sofa' }, items: [...tints('loungeSofa', ['orange', 'blue', 'pink', 'green', 'purple', 'navy'], 300), ...tints('loungeDesignSofa', ['teal', 'yellow', 'red'], 450), ...tints('loungeSofaLong', ['mint', 'gray'], 550)] },
    { slot: 'chair', label: { uz: 'Kreslo', ru: 'Кресло', en: 'Armchair' }, items: [...tints('loungeChair', ['orange', 'blue', 'pink', 'green'], 200), ...tints('loungeChairRelax', ['yellow', 'purple'], 300), ...tints('loungeDesignChair', ['teal', 'red'], 350)] },
    { slot: 'tv', label: { uz: 'Televizor', ru: 'Телевизор', en: 'TV' }, items: [{ id: 'televisionModern', model: 'televisionModern', price: 0 }, { id: 'televisionVintage', model: 'televisionVintage', price: 250 }, { id: 'televisionAntenna', model: 'televisionAntenna', price: 300 }] },
    { slot: 'rug', label: { uz: 'Gilam', ru: 'Ковёр', en: 'Rug' }, items: [...tints('rugRound', ['orange', 'teal', 'pink', 'purple', 'yellow'], 150), ...tints('rugRounded', ['blue', 'red', 'green'], 200), ...tints('rugRectangle', ['cream', 'navy'], 220)] },
    { slot: 'plant', label: { uz: 'Gul', ru: 'Растение', en: 'Plant' }, items: [{ id: 'pottedPlant', model: 'pottedPlant', price: 0 }, { id: 'plantSmall1', model: 'plantSmall1', price: 80 }, { id: 'plantSmall2', model: 'plantSmall2', price: 80 }, { id: 'plantSmall3', model: 'plantSmall3', price: 80 }] },
    { slot: 'lamp', label: { uz: 'Chiroq', ru: 'Лампа', en: 'Lamp' }, items: [{ id: 'lampRoundFloor', model: 'lampRoundFloor', price: 0 }, { id: 'lampSquareFloor', model: 'lampSquareFloor', price: 150 }] },
    { slot: 'shelf', label: { uz: 'Javon', ru: 'Полка', en: 'Shelf' }, items: [{ id: 'bookcaseOpen', model: 'bookcaseOpen', price: 0 }, { id: 'bookcaseClosedDoors', model: 'bookcaseClosedDoors', price: 220 }, { id: 'bookcaseClosedWide', model: 'bookcaseClosedWide', price: 320 }] },
    { slot: 'wall', label: { uz: 'Gulqog‘oz', ru: 'Обои', en: 'Wallpaper' }, kind: 'wall' },
    { slot: 'floor', label: { uz: 'Pol', ru: 'Пол', en: 'Floor' }, kind: 'floor' },
  ],
  kitchen: [
    { slot: 'fridge', label: { uz: 'Muzlatkich', ru: 'Холодильник', en: 'Fridge' }, items: [{ id: 'fridge-mint', model: 'kitchenFridgeLarge', tintAll: '#9be3c8', price: 0 }, { id: 'fridge-pink', model: 'kitchenFridgeLarge', tintAll: '#ffb3c9', price: 250 }, { id: 'fridge-yellow', model: 'kitchenFridgeLarge', tintAll: '#ffe08a', price: 250 }, { id: 'fridge-blue', model: 'kitchenFridgeLarge', tintAll: '#a9d0ff', price: 250 }, { id: 'fridge-steel', model: 'kitchenFridgeLarge', price: 300 }] },
    { slot: 'cloth', label: { uz: 'Dasturxon', ru: 'Скатерть', en: 'Tablecloth' }, kind: 'color', colors: ['#f07a3c', '#e94f6b', '#4f8fe8', '#4fbf7a', '#9b7be6', '#f5c542'], price: 100 },
    { slot: 'wall', label: { uz: 'Gulqog‘oz', ru: 'Обои', en: 'Wallpaper' }, kind: 'wall' },
    { slot: 'floor', label: { uz: 'Pol', ru: 'Пол', en: 'Floor' }, kind: 'floor' },
  ],
  bath: [
    { slot: 'tub', label: { uz: 'Vanna', ru: 'Ванна', en: 'Bathtub' }, items: [{ id: 'bathtub', model: 'bathtub', price: 0 }, { id: 'bathtub-pink', model: 'bathtub', tintAll: '#ffc2d4', price: 250 }, { id: 'bathtub-blue', model: 'bathtub', tintAll: '#b8dcff', price: 250 }] },
    { slot: 'toilet', label: { uz: 'Unitaz', ru: 'Унитаз', en: 'Toilet' }, items: [{ id: 'toilet', model: 'toilet', price: 0 }, { id: 'toiletSquare', model: 'toiletSquare', price: 200 }] },
    { slot: 'wall', label: { uz: 'Kafel', ru: 'Плитка', en: 'Tiles' }, kind: 'wall' },
    { slot: 'floor', label: { uz: 'Pol', ru: 'Пол', en: 'Floor' }, kind: 'floor' },
  ],
  bed: [
    { slot: 'bed', label: { uz: 'Karavot', ru: 'Кровать', en: 'Bed' }, items: [...tints('bedDouble', ['orange', 'blue', 'pink', 'purple', 'green', 'yellow'], 350)] },
    { slot: 'rug', label: { uz: 'Gilam', ru: 'Ковёр', en: 'Rug' }, items: [...tints('rugRounded', ['purple', 'pink', 'teal', 'yellow'], 150), ...tints('rugSquare', ['blue', 'cream'], 180)] },
    { slot: 'lamp', label: { uz: 'Tungi chiroq', ru: 'Ночник', en: 'Night lamp' }, items: [{ id: 'lampRoundTable', model: 'lampRoundTable', price: 0 }, { id: 'lampSquareTable', model: 'lampSquareTable', price: 120 }] },
    { slot: 'wall', label: { uz: 'Gulqog‘oz', ru: 'Обои', en: 'Wallpaper' }, kind: 'wall' },
    { slot: 'floor', label: { uz: 'Pol', ru: 'Пол', en: 'Floor' }, kind: 'floor' },
  ],
  garden: [
    { slot: 'fence', label: { uz: 'Devor', ru: 'Забор', en: 'Fence' }, items: [{ id: 'fence_simple', model: 'fence_simple', price: 0 }, { id: 'fence_planks', model: 'fence_planks', price: 200 }, { id: 'fence_simpleHigh', model: 'fence_simpleHigh', price: 250 }] },
    { slot: 'tree', label: { uz: 'Daraxt', ru: 'Дерево', en: 'Tree' }, items: [{ id: 'tree_oak', model: 'tree_oak', price: 0 }, { id: 'tree_default', model: 'tree_default', price: 150 }, { id: 'tree_fat', model: 'tree_fat', price: 150 }, { id: 'tree_detailed', model: 'tree_detailed', price: 200 }, { id: 'tree_palm', model: 'tree_palm', price: 300 }] },
  ],
};
export const DEFAULT_FURN = {
  home: { sofa: 'loungeSofa-orange', chair: 'loungeChair-orange', tv: 'televisionModern', rug: 'rugRound-orange', plant: 'pottedPlant', lamp: 'lampRoundFloor', shelf: 'bookcaseOpen', wall: 'paws|#7fd0c8', floor: 'wood' },
  kitchen: { fridge: 'fridge-mint', cloth: '#f07a3c', wall: 'checks|#ffd59e', floor: 'tiles' },
  bath: { tub: 'bathtub', toilet: 'toilet', wall: 'tiles|#a9d8ff', floor: 'tiles' },
  bed: { bed: 'bedDouble-orange', rug: 'rugRounded-purple', lamp: 'lampRoundTable', wall: 'stars|#c6b5ff', floor: 'wood' },
  garden: { fence: 'fence_simple', tree: 'tree_oak' },
};

// ---------- WARDROBE ----------
export const WARDROBE = [
  { slot: 'hat', label: { uz: 'Bosh kiyim', ru: 'Головной убор', en: 'Hats' }, items: [
    { id: 'none', price: 0 }, { id: 'doppi', price: 250, name: { uz: 'Do‘ppi', ru: 'Тюбетейка', en: 'Doppi' } },
    { id: 'party', price: 120, name: { uz: 'Bayram qalpoq', ru: 'Колпак', en: 'Party hat' } }, { id: 'crown', price: 400, name: { uz: 'Toj', ru: 'Корона', en: 'Crown' } },
    { id: 'beanie', price: 150, name: { uz: 'Shapka', ru: 'Шапка', en: 'Beanie' } }, { id: 'flower', price: 100, name: { uz: 'Gul', ru: 'Цветок', en: 'Flower' } },
    { id: 'cap', price: 180, name: { uz: 'Kepka', ru: 'Кепка', en: 'Cap' } }, { id: 'leaf', price: 60, name: { uz: 'Barg', ru: 'Листик', en: 'Leaf' } } ] },
  { slot: 'glasses', label: { uz: 'Ko‘zoynak', ru: 'Очки', en: 'Glasses' }, items: [
    { id: 'none', price: 0 }, { id: 'round', price: 120, name: { uz: 'Dumaloq', ru: 'Круглые', en: 'Round' } },
    { id: 'heart', price: 200, name: { uz: 'Yurakcha', ru: 'Сердечки', en: 'Hearts' } }, { id: 'sun', price: 180, name: { uz: 'Quyosh', ru: 'Солнечные', en: 'Sunglasses' } } ] },
  { slot: 'shirt', label: { uz: 'Kiyim', ru: 'Одежда', en: 'Clothes' }, items: [
    { id: 'none', price: 0 }, { id: 'tee-red', color: '#ef5d57', price: 120, name: { uz: 'Qizil futbolka', ru: 'Красная футболка', en: 'Red tee' } },
    { id: 'tee-blue', color: '#4f8fe8', price: 120, name: { uz: 'Ko‘k futbolka', ru: 'Синяя футболка', en: 'Blue tee' } },
    { id: 'hoodie-mint', color: '#7fdcc0', hood: true, price: 260, name: { uz: 'Xudi', ru: 'Худи', en: 'Hoodie' } },
    { id: 'pajama', color: '#b9a8ff', dots: true, price: 220, name: { uz: 'Pijama', ru: 'Пижама', en: 'Pajamas' } },
    { id: 'chapan', color: '#2f4fa8', atlas: true, price: 450, name: { uz: 'Chopon', ru: 'Чапан', en: 'Chapan' } } ] },
  { slot: 'neck', label: { uz: 'Aksessuar', ru: 'Аксессуар', en: 'Accessory' }, items: [
    { id: 'none', price: 0 }, { id: 'bow', price: 90, name: { uz: 'Kapalak bog‘ich', ru: 'Бабочка', en: 'Bow tie' } },
    { id: 'scarf', price: 140, name: { uz: 'Sharf', ru: 'Шарф', en: 'Scarf' } }, { id: 'bell', price: 110, name: { uz: 'Qo‘ng‘iroqcha', ru: 'Колокольчик', en: 'Bell' } }, { id: 'bigbow', price: 120, name: { uz: 'Katta bant', ru: 'Большой бант', en: 'Big bow' } }, { id: 'bandana', price: 100, name: { uz: 'Ro‘mol', ru: 'Бандана', en: 'Bandana' } } ] },
];

// ---------- GARDEN ----------
export const PLANTS = [
  { id: 'rose', model: 'flower_redA', price: 20, reward: 30, name: { uz: 'Atirgul', ru: 'Роза', en: 'Rose' } },
  { id: 'tulip', model: 'flower_purpleA', price: 20, reward: 30, name: { uz: 'Lola', ru: 'Тюльпан', en: 'Tulip' } },
  { id: 'sunflower', model: 'flower_yellowA', price: 25, reward: 35, name: { uz: 'Kungaboqar', ru: 'Подсолнух', en: 'Sunflower' } },
  { id: 'carrot', model: 'crop_carrot', price: 15, reward: 10, food: 'carrot', yield: 3, name: { uz: 'Sabzi', ru: 'Морковь', en: 'Carrot' } },
  { id: 'pumpkin', model: 'crop_pumpkin', price: 30, reward: 15, food: 'pumpkin', yield: 2, name: { uz: 'Qovoq', ru: 'Тыква', en: 'Pumpkin' } },
  { id: 'melon', model: 'crop_melon', price: 40, reward: 20, food: 'watermelon', yield: 2, name: { uz: 'Tarvuz', ru: 'Арбуз', en: 'Melon' } },
];
export const GROW_MS = 60 * 1000; // per stage after watering

// ---------- STRINGS ----------
export const T = {
  uz: {
    home: 'Uy', kitchen: 'Oshxona', bath: 'Hammom', bed: 'Yotoqxona', garden: 'Bog‘',
    level: 'Daraja', coins: 'Tanga', shop: 'Do‘kon', fridge: 'Muzlatkich', furniture: 'Mebel', wardrobe: 'Kiyimlar', games: 'O‘yinlar', mood: 'Kayfiyat', gift: 'Sovg‘a', settings: 'Sozlamalar', photo: 'Surat',
    buy: 'Sotib olish', apply: 'Qo‘yish', owned: 'Sizda bor', equipped: 'Kiyilgan', free: 'Bepul', close: 'Yopish', back: 'Orqaga', play: 'O‘ynash', again: 'Yana', reset: 'Asliga qaytarish', undo: 'Bekor qilish',
    notEnough: 'Tanga yetmaydi — mini-o‘yin o‘ynab ishlang!', bought: 'Sotib olindi!', fridgeEmpty: 'Muzlatkich bo‘sh. Do‘kondan ovqat oling!',
    soap: 'Sovun', shower: 'Dush', towel: 'Sochiq', toilet: 'Hojatxona', sleep: 'Uxlash', wake: 'Uyg‘otish', lamp: 'Chiroq', ball: 'Koptok', music: 'Musiqa', tv: 'Televizor', water: 'Sug‘orish', seeds: 'Urug‘', harvest: 'Hosil',
    hunger: 'Ochlik', happy: 'Xursandlik', hygiene: 'Tozalik', energy: 'Energiya',
    daily: 'Kunlik sovg‘a', dailyTake: 'Olish', dailyDone: 'Ertaga yana keling!', streak: 'kun ketma-ket',
    levelUp: 'Yangi daraja!', score: 'Ochko', earned: 'Ishlandi', best: 'Rekord', time: 'Vaqt',
    g_catch: 'Meva yomg‘iri', g_catch_d: 'Savat bilan mevalarni tuting, toshlardan qoching', g_bubble: 'Pufakchalar', g_bubble_d: '30 soniyada iloji boricha ko‘p pufakcha yorasiz', g_memory: 'Xotira', g_memory_d: 'Bir xil ovqatlarni toping',
    chooseAnimal: 'Hayvoncha tanlang', petName: 'Ismi', start: 'Boshlash', welcome: 'BIRGA’ga xush kelibsiz!', tagline: 'Birga bo‘lish uchun masofa muhim emas.',
    language: 'Til', sound: 'Ovoz', music2: 'Musiqa', quality: 'Grafika', low: 'Past', medium: 'O‘rta', high: 'Yuqori', auto: 'Avto', changePet: 'Hayvonni almashtirish', resetGame: 'O‘yinni o‘chirish', confirmReset: 'Hammasi o‘chadi. Ishonchingiz komilmi?',
    seedsShop: 'Urug‘lar', plantHere: 'Ekish uchun urug‘ tanlang', needsWater: 'Suv kerak', growing: 'O‘syapti', ready: 'Tayyor!', dragCan: 'Leykani o‘simlikka suring',
    dragSponge: 'Sovunni hayvonchaga surting', dragShower: 'Dushni surib ko‘pikni yuving', dragTowel: 'Sochiq bilan quriting', clean: 'Toza!', wantsToilet: 'Hojatxonaga borishim kerak!',
    lightsOff: 'Chiroqni o‘chiring', sleeping: 'Uxlayapti…', tapFood: 'Ovqatni og‘ziga suring yoki bosing',
    profile: 'Profil', you: 'Siz',
  },
  ru: {
    home: 'Дом', kitchen: 'Кухня', bath: 'Ванная', bed: 'Спальня', garden: 'Сад',
    level: 'Уровень', coins: 'Монеты', shop: 'Магазин', fridge: 'Холодильник', furniture: 'Мебель', wardrobe: 'Гардероб', games: 'Игры', mood: 'Настроение', gift: 'Подарок', settings: 'Настройки', photo: 'Фото',
    buy: 'Купить', apply: 'Поставить', owned: 'Есть', equipped: 'Надето', free: 'Бесплатно', close: 'Закрыть', back: 'Назад', play: 'Играть', again: 'Ещё', reset: 'Сбросить', undo: 'Отменить',
    notEnough: 'Не хватает монет — сыграйте в мини-игру!', bought: 'Куплено!', fridgeEmpty: 'Холодильник пуст. Купите еду в магазине!',
    soap: 'Мыло', shower: 'Душ', towel: 'Полотенце', toilet: 'Туалет', sleep: 'Спать', wake: 'Разбудить', lamp: 'Лампа', ball: 'Мяч', music: 'Музыка', tv: 'Телевизор', water: 'Полить', seeds: 'Семена', harvest: 'Урожай',
    hunger: 'Сытость', happy: 'Радость', hygiene: 'Чистота', energy: 'Энергия',
    daily: 'Ежедневный подарок', dailyTake: 'Забрать', dailyDone: 'Приходите завтра!', streak: 'дней подряд',
    levelUp: 'Новый уровень!', score: 'Очки', earned: 'Заработано', best: 'Рекорд', time: 'Время',
    g_catch: 'Фруктовый дождь', g_catch_d: 'Ловите фрукты корзиной, избегайте камней', g_bubble: 'Пузыри', g_bubble_d: 'Лопайте пузыри 30 секунд', g_memory: 'Память', g_memory_d: 'Найдите одинаковые блюда',
    chooseAnimal: 'Выберите питомца', petName: 'Имя', start: 'Начать', welcome: 'Добро пожаловать в BIRGA!', tagline: 'Чтобы быть вместе, расстояние не важно.',
    language: 'Язык', sound: 'Звук', music2: 'Музыка', quality: 'Графика', low: 'Низкая', medium: 'Средняя', high: 'Высокая', auto: 'Авто', changePet: 'Сменить питомца', resetGame: 'Удалить игру', confirmReset: 'Всё будет удалено. Вы уверены?',
    seedsShop: 'Семена', plantHere: 'Выберите семена', needsWater: 'Нужна вода', growing: 'Растёт', ready: 'Готово!', dragCan: 'Проведите лейкой над растением',
    dragSponge: 'Потрите мылом питомца', dragShower: 'Смойте пену душем', dragTowel: 'Вытрите полотенцем', clean: 'Чисто!', wantsToilet: 'Мне нужно в туалет!',
    lightsOff: 'Выключите свет', sleeping: 'Спит…', tapFood: 'Перетащите еду ко рту или нажмите',
    profile: 'Профиль', you: 'Вы',
  },
  en: {
    home: 'Home', kitchen: 'Kitchen', bath: 'Bathroom', bed: 'Bedroom', garden: 'Garden',
    level: 'Level', coins: 'Coins', shop: 'Shop', fridge: 'Fridge', furniture: 'Furniture', wardrobe: 'Wardrobe', games: 'Games', mood: 'Mood', gift: 'Gift', settings: 'Settings', photo: 'Photo',
    buy: 'Buy', apply: 'Place', owned: 'Owned', equipped: 'Wearing', free: 'Free', close: 'Close', back: 'Back', play: 'Play', again: 'Again', reset: 'Reset', undo: 'Undo',
    notEnough: 'Not enough coins — play a mini-game!', bought: 'Bought!', fridgeEmpty: 'The fridge is empty. Buy food in the shop!',
    soap: 'Soap', shower: 'Shower', towel: 'Towel', toilet: 'Toilet', sleep: 'Sleep', wake: 'Wake up', lamp: 'Lamp', ball: 'Ball', music: 'Music', tv: 'TV', water: 'Water', seeds: 'Seeds', harvest: 'Harvest',
    hunger: 'Food', happy: 'Fun', hygiene: 'Clean', energy: 'Energy',
    daily: 'Daily gift', dailyTake: 'Collect', dailyDone: 'Come back tomorrow!', streak: 'day streak',
    levelUp: 'Level up!', score: 'Score', earned: 'Earned', best: 'Best', time: 'Time',
    g_catch: 'Fruit rain', g_catch_d: 'Catch fruit in the basket, dodge the rocks', g_bubble: 'Bubbles', g_bubble_d: 'Pop as many bubbles as you can in 30 s', g_memory: 'Memory', g_memory_d: 'Match the same dishes',
    chooseAnimal: 'Choose your pet', petName: 'Name', start: 'Start', welcome: 'Welcome to BIRGA!', tagline: 'Distance doesn’t matter when you’re together.',
    language: 'Language', sound: 'Sound', music2: 'Music', quality: 'Graphics', low: 'Low', medium: 'Medium', high: 'High', auto: 'Auto', changePet: 'Change pet', resetGame: 'Delete game', confirmReset: 'Everything will be deleted. Are you sure?',
    seedsShop: 'Seeds', plantHere: 'Pick seeds to plant', needsWater: 'Needs water', growing: 'Growing', ready: 'Ready!', dragCan: 'Drag the can over the plant',
    dragSponge: 'Rub the soap on your pet', dragShower: 'Rinse the foam with the shower', dragTowel: 'Dry with the towel', clean: 'Clean!', wantsToilet: 'I need the toilet!',
    lightsOff: 'Turn off the light', sleeping: 'Sleeping…', tapFood: 'Drag food to the mouth or tap it',
    profile: 'Profile', you: 'You',
  },
};

// Pet speech lines (several variations per situation)
export const LINES = {
  hello: { uz: ['Salom! Seni sog‘indim!', 'Kelganingdan xursandman!', 'Bugun birga nima qilamiz?'], ru: ['Привет! Я скучал!', 'Рад тебя видеть!', 'Что будем делать сегодня?'], en: ['Hi! I missed you!', 'So happy you’re here!', 'What shall we do today?'] },
  hungry: { uz: ['Qornim ochib ketdi!', 'Bir narsa yesak bo‘ladimi?', 'Oshxonaga boraylikmi?'], ru: ['Я проголодался!', 'Может, перекусим?', 'Пойдём на кухню?'], en: ['I’m so hungry!', 'Can we eat something?', 'Kitchen time?'] },
  dirty: { uz: ['Cho‘milsam bo‘ladimi?', 'Qichishyapti…'], ru: ['Можно искупаться?', 'Чешется…'], en: ['Bath time?', 'I feel itchy…'] },
  sleepy: { uz: ['Yana ozgina uxlaylik...', 'Ko‘zlarim yumilyapti…'], ru: ['Давай ещё поспим...', 'Глаза закрываются…'], en: ['Let’s sleep a little more…', 'My eyes are closing…'] },
  bored: { uz: ['Yana birga o‘ynaymizmi?', 'Zerikdim…'], ru: ['Поиграем ещё?', 'Мне скучно…'], en: ['Play with me again?', 'I’m bored…'] },
  yum: { uz: ['Voy, juda mazali ekan!', 'Mmm, yana bering!', 'Zo‘r!'], ru: ['Ого, как вкусно!', 'Ммм, ещё!', 'Супер!'], en: ['Wow, so tasty!', 'Mmm, more please!', 'Yummy!'] },
  sour: { uz: ['Voy, nordon!', 'Uff, achchiq-nordon!'], ru: ['Ой, кисло!', 'Уф, кислятина!'], en: ['Whoa, sour!', 'So sour!'] },
  spicy: { uz: ['Achchiq! Suv bering!', 'Og‘zim yonyapti!'], ru: ['Остро! Воды!', 'Рот горит!'], en: ['Spicy! Water!', 'My mouth is on fire!'] },
  cold: { uz: ['Brrr, muzdek!', 'Voy, sovuq!'], ru: ['Бррр, холодно!', 'Ой, ледяное!'], en: ['Brrr, cold!', 'Brain freeze!'] },
  full: { uz: ['To‘ydim!', 'Qornim to‘ydi, rahmat!'], ru: ['Я наелся!', 'Сыт, спасибо!'], en: ['I’m full!', 'So full, thanks!'] },
  tickle: { uz: ['Meni qitiqlama!', 'Hi-hi-hi!'], ru: ['Не щекочи!', 'Хи-хи-хи!'], en: ['Stop tickling!', 'Hee-hee!'] },
  hug: { uz: ['Meni quchoqlaysanmi?', 'Seni yaxshi ko‘raman!'], ru: ['Обнимешь меня?', 'Я тебя люблю!'], en: ['Hug me?', 'I love you!'] },
  annoyed: { uz: ['Bas qil!', 'Hmph!'], ru: ['Хватит!', 'Хмф!'], en: ['Stop it!', 'Hmph!'] },
  water: { uz: ['Voy, suv juda sovuq ekan!', 'Hi-hi, qitiq!'], ru: ['Ой, вода холодная!', 'Хи-хи, щекотно!'], en: ['Ooh, the water’s cold!', 'Hee, that tickles!'] },
  light: { uz: ['Chiroqni o‘chirib qo‘y.', 'Hoy, yorug‘!'], ru: ['Выключи свет.', 'Эй, светло!'], en: ['Turn off the light.', 'Hey, too bright!'] },
  flower: { uz: ['Gulimiz ochilibdi!'], ru: ['Наш цветок распустился!'], en: ['Our flower bloomed!'] },
  happy: { uz: ['Bugun juda xursandman!', 'Hayot go‘zal!'], ru: ['Я сегодня так счастлив!', 'Жизнь прекрасна!'], en: ['I’m so happy today!', 'Life is great!'] },
};
