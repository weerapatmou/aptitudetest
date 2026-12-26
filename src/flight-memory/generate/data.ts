// Word pools for the flight stories. Every pool entry has a stable key (the
// canonical value) and its Thai / English wording.

export type Airport = { icao: string; th: string; en: string; region: 'dom' | 'intl' };

export const AIRPORTS: Airport[] = [
  { icao: 'VTBS', th: 'กรุงเทพฯ', en: 'Bangkok', region: 'dom' },
  { icao: 'VTBU', th: 'อู่ตะเภา', en: 'U-Tapao', region: 'dom' },
  { icao: 'VTCC', th: 'เชียงใหม่', en: 'Chiang Mai', region: 'dom' },
  { icao: 'VTCT', th: 'เชียงราย', en: 'Chiang Rai', region: 'dom' },
  { icao: 'VTPP', th: 'พิษณุโลก', en: 'Phitsanulok', region: 'dom' },
  { icao: 'VTCN', th: 'น่าน', en: 'Nan', region: 'dom' },
  { icao: 'VTSP', th: 'ภูเก็ต', en: 'Phuket', region: 'dom' },
  { icao: 'VTSG', th: 'กระบี่', en: 'Krabi', region: 'dom' },
  { icao: 'VTSS', th: 'หาดใหญ่', en: 'Hat Yai', region: 'dom' },
  { icao: 'VTSB', th: 'สุราษฎร์ธานี', en: 'Surat Thani', region: 'dom' },
  { icao: 'VTSM', th: 'เกาะสมุย', en: 'Ko Samui', region: 'dom' },
  { icao: 'VTUD', th: 'อุดรธานี', en: 'Udon Thani', region: 'dom' },
  { icao: 'VTUK', th: 'ขอนแก่น', en: 'Khon Kaen', region: 'dom' },
  { icao: 'VTUU', th: 'อุบลราชธานี', en: 'Ubon Ratchathani', region: 'dom' },
  { icao: 'WSSS', th: 'สิงคโปร์', en: 'Singapore', region: 'intl' },
  { icao: 'WMKK', th: 'กัวลาลัมเปอร์', en: 'Kuala Lumpur', region: 'intl' },
  { icao: 'WMKP', th: 'ปีนัง', en: 'Penang', region: 'intl' },
  { icao: 'VHHH', th: 'ฮ่องกง', en: 'Hong Kong', region: 'intl' },
  { icao: 'VMMC', th: 'มาเก๊า', en: 'Macau', region: 'intl' },
  { icao: 'VVTS', th: 'โฮจิมินห์', en: 'Ho Chi Minh City', region: 'intl' },
  { icao: 'VVNB', th: 'ฮานอย', en: 'Hanoi', region: 'intl' },
  { icao: 'VDPP', th: 'พนมเปญ', en: 'Phnom Penh', region: 'intl' },
  { icao: 'VYYY', th: 'ย่างกุ้ง', en: 'Yangon', region: 'intl' },
  { icao: 'RPLL', th: 'มะนิลา', en: 'Manila', region: 'intl' },
  { icao: 'WIII', th: 'จาการ์ตา', en: 'Jakarta', region: 'intl' },
  { icao: 'WADD', th: 'บาหลี', en: 'Bali', region: 'intl' },
  { icao: 'RCTP', th: 'ไทเป', en: 'Taipei', region: 'intl' },
  { icao: 'RKSI', th: 'โซล', en: 'Seoul', region: 'intl' },
  { icao: 'RJAA', th: 'โตเกียว', en: 'Tokyo', region: 'intl' },
  { icao: 'RJBB', th: 'โอซาก้า', en: 'Osaka', region: 'intl' },
  { icao: 'VIDP', th: 'เดลี', en: 'Delhi', region: 'intl' },
];

export const AIRPORT_BY_ICAO: Record<string, Airport> = Object.fromEntries(AIRPORTS.map((a) => [a.icao, a]));

export type Route = {
  orig: string;
  dest: string;
  alternates: string[];
  /** Block time range in minutes. */
  block: [number, number];
  cls: 'short' | 'medium' | 'long';
};

export const ROUTES: Route[] = [
  { orig: 'VTBS', dest: 'VTCC', alternates: ['VTCT', 'VTPP'], block: [65, 80], cls: 'short' },
  { orig: 'VTBS', dest: 'VTCT', alternates: ['VTCC', 'VTCN'], block: [70, 85], cls: 'short' },
  { orig: 'VTBS', dest: 'VTSP', alternates: ['VTSG', 'VTSB'], block: [75, 90], cls: 'short' },
  { orig: 'VTBS', dest: 'VTSG', alternates: ['VTSP', 'VTSB'], block: [70, 85], cls: 'short' },
  { orig: 'VTBS', dest: 'VTSS', alternates: ['VTSP', 'VTSB'], block: [80, 95], cls: 'short' },
  { orig: 'VTBS', dest: 'VTUD', alternates: ['VTUK', 'VTPP'], block: [60, 75], cls: 'short' },
  { orig: 'VTBS', dest: 'VTUU', alternates: ['VTUK', 'VTUD'], block: [60, 75], cls: 'short' },
  { orig: 'VTBS', dest: 'VTSM', alternates: ['VTSB', 'VTSP'], block: [60, 75], cls: 'short' },
  { orig: 'VTCC', dest: 'VTBS', alternates: ['VTPP', 'VTUK'], block: [65, 80], cls: 'short' },
  { orig: 'VTSP', dest: 'VTBS', alternates: ['VTSB', 'VTUK'], block: [75, 90], cls: 'short' },
  { orig: 'VTBS', dest: 'WSSS', alternates: ['WMKK', 'WMKP'], block: [130, 150], cls: 'medium' },
  { orig: 'VTBS', dest: 'WMKK', alternates: ['WSSS', 'WMKP'], block: [115, 135], cls: 'medium' },
  { orig: 'VTBS', dest: 'VHHH', alternates: ['VMMC', 'VVNB'], block: [160, 180], cls: 'medium' },
  { orig: 'VTBS', dest: 'VVTS', alternates: ['VDPP', 'VVNB'], block: [85, 100], cls: 'medium' },
  { orig: 'VTBS', dest: 'VVNB', alternates: ['VVTS', 'VHHH'], block: [105, 120], cls: 'medium' },
  { orig: 'VTBS', dest: 'VYYY', alternates: ['VTCC', 'VTCT'], block: [75, 90], cls: 'medium' },
  { orig: 'VTBS', dest: 'RPLL', alternates: ['VHHH', 'RCTP'], block: [195, 215], cls: 'medium' },
  { orig: 'VTBS', dest: 'WIII', alternates: ['WSSS', 'WADD'], block: [190, 210], cls: 'medium' },
  { orig: 'VTBS', dest: 'VIDP', alternates: ['VYYY', 'VTCC'], block: [250, 270], cls: 'medium' },
  { orig: 'VTBS', dest: 'RCTP', alternates: ['VHHH', 'RPLL'], block: [215, 235], cls: 'long' },
  { orig: 'VTBS', dest: 'RKSI', alternates: ['RJAA', 'RCTP'], block: [325, 350], cls: 'long' },
  { orig: 'VTBS', dest: 'RJAA', alternates: ['RJBB', 'RKSI'], block: [355, 380], cls: 'long' },
  { orig: 'VTBS', dest: 'RJBB', alternates: ['RJAA', 'RKSI'], block: [335, 360], cls: 'long' },
];

/** Alternates when a Bangkok route is flown the other way (inbound to VTBS). */
export const BANGKOK_ALTERNATES = ['VTBU', 'VTUK', 'VTPP', 'VTCC'];

export type AircraftType = {
  key: string;
  /** Seats → adult passenger range. */
  adults: [number, number];
  cabinCrew: [number, number];
  /** Block fuel range, kg (short sector … long sector scaled by block time). */
  fuelPerMin: [number, number];
  classes: Array<Route['cls']>;
  /** Highest usual cruise FL. */
  ceiling: number;
};

export const AIRCRAFT: AircraftType[] = [
  { key: 'ATR 72-600', adults: [38, 68], cabinCrew: [2, 2], fuelPerMin: [16, 20], classes: ['short'], ceiling: 250 },
  { key: 'Airbus A320neo', adults: [110, 172], cabinCrew: [4, 5], fuelPerMin: [45, 55], classes: ['short', 'medium'], ceiling: 390 },
  { key: 'Airbus A321neo', adults: [140, 210], cabinCrew: [5, 6], fuelPerMin: [52, 62], classes: ['short', 'medium'], ceiling: 390 },
  { key: 'Boeing 737-800', adults: [120, 180], cabinCrew: [4, 5], fuelPerMin: [48, 58], classes: ['short', 'medium'], ceiling: 410 },
  { key: 'Airbus A330-300', adults: [190, 290], cabinCrew: [9, 12], fuelPerMin: [95, 115], classes: ['short', 'medium'], ceiling: 410 },
  { key: 'Boeing 787-9', adults: [200, 290], cabinCrew: [9, 12], fuelPerMin: [90, 110], classes: ['medium', 'long'], ceiling: 430 },
  { key: 'Airbus A350-900', adults: [220, 320], cabinCrew: [10, 13], fuelPerMin: [100, 120], classes: ['medium', 'long'], ceiling: 430 },
  { key: 'Boeing 777-300ER', adults: [250, 360], cabinCrew: [12, 15], fuelPerMin: [125, 145], classes: ['medium', 'long'], ceiling: 430 },
];

export const AIRCRAFT_KEYS = AIRCRAFT.map((a) => a.key);

export type Person = { key: string; th: string; en: string };

export const NAMES: Person[] = [
  { key: 'somchai', th: 'สมชาย', en: 'Somchai' },
  { key: 'thanawat', th: 'ธนวัฒน์', en: 'Thanawat' },
  { key: 'wichai', th: 'วิชัย', en: 'Wichai' },
  { key: 'prasert', th: 'ประเสริฐ', en: 'Prasert' },
  { key: 'kittiphat', th: 'กิตติพัฒน์', en: 'Kittiphat' },
  { key: 'nattaphon', th: 'ณัฐพล', en: 'Nattaphon' },
  { key: 'anucha', th: 'อนุชา', en: 'Anucha' },
  { key: 'sakchai', th: 'ศักดิ์ชัย', en: 'Sakchai' },
  { key: 'phattra', th: 'ภัทรา', en: 'Phattra' },
  { key: 'wipawadee', th: 'วิภาวดี', en: 'Wipawadee' },
  { key: 'theeradet', th: 'ธีรเดช', en: 'Theeradet' },
  { key: 'piyaphong', th: 'ปิยะพงษ์', en: 'Piyaphong' },
  { key: 'chanida', th: 'ชนิดา', en: 'Chanida' },
  { key: 'jirayu', th: 'จิรายุ', en: 'Jirayu' },
  { key: 'kanokwan', th: 'กนกวรรณ', en: 'Kanokwan' },
  { key: 'siriporn', th: 'ศิริพร', en: 'Siriporn' },
  { key: 'pornthip', th: 'พรทิพย์', en: 'Pornthip' },
  { key: 'naruemon', th: 'นฤมล', en: 'Naruemon' },
];

export const NAME_BY_KEY: Record<string, Person> = Object.fromEntries(NAMES.map((p) => [p.key, p]));

export type Phrase = { key: string; th: string; en: string };

/** Medical symptoms (medical event). */
export const SYMPTOMS: Phrase[] = [
  { key: 'chest', th: 'เจ็บหน้าอก', en: 'chest pain' },
  { key: 'breath', th: 'หายใจลำบาก', en: 'difficulty breathing' },
  { key: 'faint', th: 'หมดสติ', en: 'fainting' },
  { key: 'seizure', th: 'ชักเกร็ง', en: 'a seizure' },
  { key: 'allergy', th: 'แพ้อาหารรุนแรง', en: 'a severe allergic reaction' },
  { key: 'stroke', th: 'แขนขาอ่อนแรงซีกหนึ่ง', en: 'weakness on one side' },
];

/** En-route weather (weather event). */
export const WEATHER: Phrase[] = [
  { key: 'cb', th: 'เมฆ CB', en: 'CB cells' },
  { key: 'turb', th: 'turbulence รุนแรง', en: 'severe turbulence' },
  { key: 'hail', th: 'ลูกเห็บ', en: 'hail' },
  { key: 'ash', th: 'เถ้าภูเขาไฟ', en: 'volcanic ash' },
  { key: 'icing', th: 'น้ำแข็งเกาะ (icing)', en: 'icing' },
  { key: 'squall', th: 'แนวพายุฝนฟ้าคะนอง', en: 'a squall line' },
];

/** Cockpit warnings (technical event). Wording is the same in both languages. */
export const WARNINGS: Phrase[] = [
  { key: 'hydb', th: 'HYD B LO PR', en: 'HYD B LO PR' },
  { key: 'hydg', th: 'HYD G LO PR', en: 'HYD G LO PR' },
  { key: 'bleed2', th: 'ENG 2 BLEED FAULT', en: 'ENG 2 BLEED FAULT' },
  { key: 'bleed1', th: 'ENG 1 BLEED FAULT', en: 'ENG 1 BLEED FAULT' },
  { key: 'gen1', th: 'GEN 1 FAULT', en: 'GEN 1 FAULT' },
  { key: 'pack2', th: 'PACK 2 FAULT', en: 'PACK 2 FAULT' },
  { key: 'fuelimb', th: 'FUEL IMBALANCE', en: 'FUEL IMBALANCE' },
  { key: 'cabpr', th: 'CAB PR EXCESS ALT', en: 'CAB PR EXCESS ALT' },
];

/** Five-letter holding fixes. */
export const FIXES = [
  'LEBIM', 'NOLAN', 'DOMIL', 'SABAI', 'ELBAN', 'PUKET', 'TIKAN', 'BIKOK',
  'ROMEN', 'KABIN', 'LAKOP', 'NIDOR', 'MONAI', 'TAVIS', 'GOLOM', 'PALEX',
];

/** Other operators' callsign prefixes (traffic). */
export const TRAFFIC_PREFIXES = ['AIQ', 'BKP', 'TLM', 'NOK', 'SIA', 'CPA', 'VJC', 'MAS'];

export const GATE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
export const SEAT_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'H', 'K'];
export const REG_LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ';
