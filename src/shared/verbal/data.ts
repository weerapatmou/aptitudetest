// Curated data for the verbal bank. Every list is chosen so a heard question has
// exactly one correct answer.

/**
 * Spell-backward words by load. A word is spoken, so its spelling must follow from
 * its sound: no homophones (bear/bare, hangar/hanger), no silent letters (island,
 * knife), no doubled letters (you cannot hear "pp" in apple), no ph/gh spellings,
 * and no palindromes (RADAR backward is RADAR).
 * City names are well-known ones whose spelling is unambiguous (SIAP's own example
 * is "Spell Stockholm backward").
 */
export const SPELL_WORDS_BY_LOAD: Record<1 | 2 | 3, readonly string[]> = {
  1: [
    'Lamp', 'Nest', 'Frog', 'Milk', 'Gold', 'Sand', 'Wolf', 'Hand', 'Ship', 'Desk',
    'Fork', 'Drum', 'Crab', 'Tent', 'Belt', 'Mask', 'Farm', 'Fish', 'Bird', 'Star',
    'Kite', 'Lake', 'Gate', 'Cake', 'Duck', 'Coin', 'Wing', 'Gift', 'Jump', 'Flag',
  ],
  2: [
    'Plant', 'Stone', 'Truck', 'Music', 'River', 'Train', 'Tiger', 'Lemon', 'Snake', 'Pilot',
    'Magnet', 'Tower', 'Cabin', 'Clock', 'Brick', 'Glove', 'Cloud', 'Table', 'Grape', 'Planet',
    'Rocket', 'Basket', 'Window', 'Garden', 'Pencil', 'Runway', 'Ticket', 'Jacket', 'Candle', 'Silver',
    'Forest', 'Market', 'Banana', 'Spider', 'London', 'Berlin', 'Madrid', 'Dublin', 'Lisbon',
  ],
  3: [
    'Stockholm', 'Bangkok', 'Helsinki', 'Toronto', 'Hamster', 'Cockpit', 'Landing', 'Thunder',
    'Blanket', 'Tornado', 'Lantern', 'Diamond', 'Rainbow', 'Chicken', 'Volcano', 'Printer',
    'Hospital', 'Kingdom', 'Monster', 'Elastic', 'Lobster', 'Triangle', 'Painting', 'Platform',
  ],
};

/**
 * Words that must never enter the spell list: homophones, silent letters,
 * doubled letters, ph/gh. Kept here so the invariant test can check them.
 */
export const SPELL_BANNED = [
  'Bear', 'Pear', 'Rose', 'Sun', 'Rain', 'Road', 'Hangar', 'Hanger', 'Plane', 'Knife', 'Island',
  'Night', 'Light', 'Phone', 'Apple', 'Hill', 'Moon', 'Tree', 'Book', 'Door', 'Green', 'Spoon',
  'Seoul', 'Rome', 'Sydney', 'Delhi', 'Phuket', 'Captain', 'Dolphin', 'Elephant', 'Weight', 'Write',
  'Compass', 'Umbrella', 'Calendar', 'Pumpkin', 'Radar', 'Level',
];

/** Weekday names, index 0 = Sunday (Date.getDay()). */
export const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
export const WEEKDAYS_TH = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'] as const;
/** Extra typed spellings accepted per weekday (lower-case, normalised). */
export const WEEKDAY_ALIASES: readonly string[][] = [
  ['sun', 'อา'],
  ['mon', 'จ'],
  ['tue', 'tues', 'อ'],
  ['wed', 'พ'],
  ['thu', 'thur', 'thurs', 'พฤหัส', 'พฤ'],
  ['fri', 'ศ'],
  ['sat', 'ส'],
];

export type Capital = {
  countryEn: string;
  countryTh: string;
  capitalEn: string;
  capitalTh: string;
  /** Other accepted spellings of the capital. */
  aliases?: string[];
};

/**
 * Well-known countries with one undisputed capital. Left out on purpose:
 * Netherlands (Amsterdam / The Hague), Switzerland (no de jure capital),
 * Indonesia (moving to Nusantara), Myanmar (Naypyidaw / Yangon), Bolivia,
 * South Africa and Sri Lanka (several capitals), Israel (disputed).
 */
export const CAPITALS: readonly Capital[] = [
  { countryEn: 'Germany', countryTh: 'เยอรมนี', capitalEn: 'Berlin', capitalTh: 'เบอร์ลิน' },
  { countryEn: 'France', countryTh: 'ฝรั่งเศส', capitalEn: 'Paris', capitalTh: 'ปารีส' },
  { countryEn: 'Japan', countryTh: 'ญี่ปุ่น', capitalEn: 'Tokyo', capitalTh: 'โตเกียว' },
  { countryEn: 'Italy', countryTh: 'อิตาลี', capitalEn: 'Rome', capitalTh: 'โรม', aliases: ['roma'] },
  { countryEn: 'Spain', countryTh: 'สเปน', capitalEn: 'Madrid', capitalTh: 'มาดริด' },
  { countryEn: 'the United Kingdom', countryTh: 'สหราชอาณาจักร', capitalEn: 'London', capitalTh: 'ลอนดอน' },
  { countryEn: 'Sweden', countryTh: 'สวีเดน', capitalEn: 'Stockholm', capitalTh: 'สตอกโฮล์ม' },
  { countryEn: 'Norway', countryTh: 'นอร์เวย์', capitalEn: 'Oslo', capitalTh: 'ออสโล' },
  { countryEn: 'Denmark', countryTh: 'เดนมาร์ก', capitalEn: 'Copenhagen', capitalTh: 'โคเปนเฮเกน' },
  { countryEn: 'Finland', countryTh: 'ฟินแลนด์', capitalEn: 'Helsinki', capitalTh: 'เฮลซิงกิ' },
  { countryEn: 'Russia', countryTh: 'รัสเซีย', capitalEn: 'Moscow', capitalTh: 'มอสโก', aliases: ['moskva', 'มอสโคว์'] },
  { countryEn: 'China', countryTh: 'จีน', capitalEn: 'Beijing', capitalTh: 'ปักกิ่ง', aliases: ['peking'] },
  { countryEn: 'South Korea', countryTh: 'เกาหลีใต้', capitalEn: 'Seoul', capitalTh: 'โซล' },
  { countryEn: 'Vietnam', countryTh: 'เวียดนาม', capitalEn: 'Hanoi', capitalTh: 'ฮานอย' },
  { countryEn: 'Malaysia', countryTh: 'มาเลเซีย', capitalEn: 'Kuala Lumpur', capitalTh: 'กัวลาลัมเปอร์', aliases: ['kl'] },
  { countryEn: 'the Philippines', countryTh: 'ฟิลิปปินส์', capitalEn: 'Manila', capitalTh: 'มะนิลา' },
  { countryEn: 'Laos', countryTh: 'ลาว', capitalEn: 'Vientiane', capitalTh: 'เวียงจันทน์', aliases: ['เวียงจันท์'] },
  { countryEn: 'Cambodia', countryTh: 'กัมพูชา', capitalEn: 'Phnom Penh', capitalTh: 'พนมเปญ' },
  { countryEn: 'India', countryTh: 'อินเดีย', capitalEn: 'New Delhi', capitalTh: 'นิวเดลี', aliases: ['delhi', 'เดลี'] },
  { countryEn: 'Egypt', countryTh: 'อียิปต์', capitalEn: 'Cairo', capitalTh: 'ไคโร' },
  { countryEn: 'Greece', countryTh: 'กรีซ', capitalEn: 'Athens', capitalTh: 'เอเธนส์' },
  { countryEn: 'Portugal', countryTh: 'โปรตุเกส', capitalEn: 'Lisbon', capitalTh: 'ลิสบอน' },
  { countryEn: 'Australia', countryTh: 'ออสเตรเลีย', capitalEn: 'Canberra', capitalTh: 'แคนเบอร์รา' },
  { countryEn: 'Canada', countryTh: 'แคนาดา', capitalEn: 'Ottawa', capitalTh: 'ออตตาวา' },
  {
    countryEn: 'the United States',
    countryTh: 'สหรัฐอเมริกา',
    capitalEn: 'Washington, D.C.',
    capitalTh: 'วอชิงตัน ดี.ซี.',
    aliases: ['washington', 'วอชิงตัน'],
  },
  { countryEn: 'Austria', countryTh: 'ออสเตรีย', capitalEn: 'Vienna', capitalTh: 'เวียนนา', aliases: ['wien'] },
  { countryEn: 'Ireland', countryTh: 'ไอร์แลนด์', capitalEn: 'Dublin', capitalTh: 'ดับลิน' },
  { countryEn: 'Poland', countryTh: 'โปแลนด์', capitalEn: 'Warsaw', capitalTh: 'วอร์ซอ' },
  { countryEn: 'Belgium', countryTh: 'เบลเยียม', capitalEn: 'Brussels', capitalTh: 'บรัสเซลส์' },
  { countryEn: 'Argentina', countryTh: 'อาร์เจนตินา', capitalEn: 'Buenos Aires', capitalTh: 'บัวโนสไอเรส' },
  { countryEn: 'Brazil', countryTh: 'บราซิล', capitalEn: 'Brasília', capitalTh: 'บราซิเลีย', aliases: ['brasilia'] },
  { countryEn: 'Turkey', countryTh: 'ตุรกี', capitalEn: 'Ankara', capitalTh: 'อังการา' },
  { countryEn: 'Kenya', countryTh: 'เคนยา', capitalEn: 'Nairobi', capitalTh: 'ไนโรบี' },
  { countryEn: 'New Zealand', countryTh: 'นิวซีแลนด์', capitalEn: 'Wellington', capitalTh: 'เวลลิงตัน' },
  { countryEn: 'Hungary', countryTh: 'ฮังการี', capitalEn: 'Budapest', capitalTh: 'บูดาเปสต์' },
  { countryEn: 'the Czech Republic', countryTh: 'สาธารณรัฐเช็ก', capitalEn: 'Prague', capitalTh: 'ปราก', aliases: ['praha'] },
  { countryEn: 'Thailand', countryTh: 'ไทย', capitalEn: 'Bangkok', capitalTh: 'กรุงเทพมหานคร', aliases: ['กรุงเทพ', 'กรุงเทพฯ'] },
  { countryEn: 'Mexico', countryTh: 'เม็กซิโก', capitalEn: 'Mexico City', capitalTh: 'เม็กซิโกซิตี' },
  { countryEn: 'Peru', countryTh: 'เปรู', capitalEn: 'Lima', capitalTh: 'ลิมา' },
  { countryEn: 'Saudi Arabia', countryTh: 'ซาอุดีอาระเบีย', capitalEn: 'Riyadh', capitalTh: 'ริยาด' },
];

/** Countries deliberately left out of CAPITALS (more than one or a disputed capital). */
export const CAPITALS_EXCLUDED = [
  'Netherlands', 'Switzerland', 'Indonesia', 'Myanmar', 'Bolivia', 'South Africa', 'Sri Lanka', 'Israel',
];
