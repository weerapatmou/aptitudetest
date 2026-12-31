// Passage Recall: read one flight passage for 3 minutes, do 3 sums, then write
// short answers from memory. Two patterns, as in the TG Pro practice format:
//   1. a single flight told as a story (21 questions, drawn from a larger pool)
//   2. a multi-leg flight in capitals, where some answers need simple arithmetic
//      (11 questions, drawn from a larger pool).
// Every passage is written from our own templates with random values.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';

export const READ_SEC = 180;
export const MATH_COUNT = 3;
export type PatternId = 1 | 2;
export const QUESTION_COUNT: Record<PatternId, number> = { 1: 21, 2: 11 };

/** How a typed answer is checked. Free text, so every check is lenient. */
export type Match =
  | { kind: 'exact'; alts: string[] }
  | { kind: 'nums'; nums: number[] }
  | { kind: 'kw'; any: string[]; all?: string[] }
  | { kind: 'time'; h: number; m: number; clock: boolean }
  | { kind: 'date'; d: number; m: number; y: number };

export type Question = { text: string; answer: string; match: Match };
export type Passage = { pattern: PatternId; title: string; paragraphs: string[]; caps: boolean; questions: Question[] };
export type MathQ = { text: string; answer: number };

// ── Pools (our own lists) ─────────────────────────────────────────────────────

const AIRPORTS: [string, string][] = [
  ['BKK', 'Bangkok'], ['HKT', 'Phuket'], ['CNX', 'Chiang Mai'], ['SIN', 'Singapore'], ['HND', 'Tokyo'],
  ['ICN', 'Seoul'], ['HKG', 'Hong Kong'], ['SYD', 'Sydney'], ['MEL', 'Melbourne'], ['DXB', 'Dubai'],
  ['DOH', 'Doha'], ['CDG', 'Paris'], ['FRA', 'Frankfurt'], ['MUC', 'Munich'], ['ZRH', 'Zurich'],
  ['LHR', 'London'], ['AMS', 'Amsterdam'], ['CPH', 'Copenhagen'], ['DEL', 'Delhi'], ['KUL', 'Kuala Lumpur'],
  ['MNL', 'Manila'], ['TPE', 'Taipei'], ['PVG', 'Shanghai'], ['LAX', 'Los Angeles'], ['ORD', 'Chicago'],
  ['YVR', 'Vancouver'], ['IST', 'Istanbul'], ['VIE', 'Vienna'], ['OSL', 'Oslo'], ['AKL', 'Auckland'],
];
const AIRLINES = ['TG', 'WE', 'FD', 'SL', 'PG', 'KX', 'ZT', 'NV', 'QR', 'EK'];
const AIRCRAFT: [string, string][] = [
  ['Boeing 777-300ER', '777300er'], ['Boeing 787-9', '7879'], ['Airbus A350-900', '350900'], ['Airbus A330-300', '330300'],
  ['Boeing 747-400', '747400'], ['Airbus A380-800', '380800'], ['Boeing 737-800', '737800'], ['Airbus A321neo', '321neo'],
];
const SYMPTOMS: [string, string[]][] = [
  ['fainted', ['faint', 'pass out', 'passed out', 'unconscious']],
  ['complained of chest pain', ['chest']],
  ['had a seizure', ['seizure', 'fit']],
  ['struggled to breathe', ['breath']],
  ['had a high fever', ['fever']],
  ['had an allergic reaction', ['allerg']],
  ['vomited', ['vomit', 'sick', 'threw up']],
  ['had a nosebleed', ['nose', 'bleed']],
];
const SYMPTOM_TEXT: Record<string, string> = {
  fainted: 'fainted',
  'complained of chest pain': 'chest pain',
  'had a seizure': 'a seizure',
  'struggled to breathe': 'trouble breathing',
  'had a high fever': 'a high fever',
  'had an allergic reaction': 'an allergic reaction',
  vomited: 'vomiting',
  'had a nosebleed': 'a nosebleed',
};
const HELPERS: [string, string, string[]][] = [
  ['doctor', 'gave the passenger oxygen', ['oxygen']],
  ['nurse', 'checked the passenger’s blood pressure', ['blood pressure', 'pressure']],
  ['paramedic', 'gave first aid', ['first aid']],
  ['pharmacist', 'gave medicine from the medical kit', ['medicine', 'medication', 'pill']],
  ['midwife', 'kept the passenger calm and checked the pulse', ['pulse', 'calm']],
  ['firefighter', 'put the passenger in the recovery position', ['recovery']],
];
const NATIONALITIES = ['Japanese', 'Korean', 'German', 'French', 'Australian', 'Canadian', 'Indian', 'Italian', 'Brazilian', 'Swedish', 'Thai', 'Dutch'];
const COUNTRIES = ['Myanmar', 'India', 'Oman', 'Turkey', 'Poland', 'Kazakhstan', 'Mongolia', 'Vietnam', 'Pakistan', 'Romania', 'Iran', 'Laos'];
const REASONS: [string, string[]][] = [
  ['keep clear of thunderstorms', ['thunder', 'storm']],
  ['keep clear of other traffic', ['traffic']],
  ['get out of turbulence', ['turbulen']],
  ['avoid strong headwinds', ['headwind', 'wind']],
  ['avoid icing', ['ice', 'icing']],
  ['avoid a military area', ['military']],
];
const CARGO = ['flowers', 'medical supplies', 'fresh fruit', 'books', 'electronics', 'live fish', 'car parts', 'mail', 'toys', 'textiles', 'coffee beans', 'paintings'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// ── Small helpers ─────────────────────────────────────────────────────────────

const pad2 = (n: number) => String(n).padStart(2, '0');
const clock = (h: number, m: number) => `${pad2(h)}:${pad2(m)}`;
const duration = (h: number, m: number) => `${h}:${pad2(m)}`;

function runway(rng: Rng): string {
  return `${pad2(rng.int(1, 37))}${rng.pick(['', 'L', 'R', 'C', 'L', 'R'])}`;
}
function seat(rng: Rng): string {
  return `${rng.int(1, 50)}${rng.pick('ABCDEFGHJK'.split(''))}`;
}
function taxiRoute(rng: Rng): string {
  return Array.from({ length: 3 }, () => `${rng.pick('ABCDEFGHKLMNPRSTWZ'.split(''))}${rng.int(1, 20)}`).join('-');
}
const pickN = <T,>(rng: Rng, list: readonly T[], n: number): T[] => rng.shuffle([...list]).slice(0, n);

const exact = (...alts: string[]): Match => ({ kind: 'exact', alts });
const nums = (...n: number[]): Match => ({ kind: 'nums', nums: n });
const kw = (any: string[], all?: string[]): Match => ({ kind: 'kw', any, all });

// ── Pattern 1: one flight, told as a story ────────────────────────────────────

function pattern1(rng: Rng): Passage {
  const [o, d] = pickN(rng, AIRPORTS, 2) as [[string, string], [string, string]];
  const fn = `${rng.pick(AIRLINES)}${rng.int(100, 1000)}`;
  const bay = `${rng.pick('ABCDEFGKRT'.split(''))}${rng.int(1, 40)}`;
  const taxi = taxiRoute(rng);
  const rwyT = runway(rng);
  let rwyL = runway(rng);
  while (rwyL === rwyT) rwyL = runway(rng);
  const [aircraft, model] = rng.pick(AIRCRAFT);
  const bus = rng.int(8, 49);
  const eco = rng.int(120, 330);
  const crew = rng.int(10, 21);
  const tow = Math.round(rng.range(180, 380) * 10) / 10;
  const depH = rng.int(0, 24);
  const depM = rng.int(0, 12) * 5;
  const flightMin = rng.int(5, 15) * 30 + rng.int(0, 6) * 5;
  const landH = Math.floor((depH * 60 + depM + flightMin) / 60) % 24;
  const landM = (depM + flightMin) % 60;
  const day = rng.int(1, 29);
  const month = rng.int(1, 13);
  const year = rng.int(2001, 2026);
  const vec = rng.int(1, 37) * 10;
  const fl1 = rng.int(30, 42) * 10;
  const fl2 = fl1 - rng.int(4, 12) * 10;
  const [pSeat, cSeat, hSeat] = (() => {
    const s = new Set<string>();
    while (s.size < 3) s.add(seat(rng));
    return [...s] as [string, string, string];
  })();
  const [symptom, symptomKw] = rng.pick(SYMPTOMS);
  const [helper, action, actionKw] = rng.pick(HELPERS);
  const nationality = rng.pick(NATIONALITIES);
  const gender = rng.pick(['man', 'woman']);
  const age = rng.int(19, 80);
  const country = rng.pick(COUNTRIES);
  const [reason, reasonKw] = rng.pick(REASONS);
  const windDir = rng.int(1, 37) * 10;
  const windKt = rng.int(4, 31);
  const gate = `${rng.pick('ABCDEFG'.split(''))}${rng.int(1, 60)}`;
  const temp = rng.int(-5, 38);
  const [cargo1, cargo2] = pickN(rng, CARGO, 2) as [string, string];
  const binTemp = rng.int(2, 15);
  const monthName = MONTHS[month - 1]!;

  const paragraphs = [
    `Flight ${fn} is parked at bay ${bay} at ${o[0]} (${o[1]}), bound for ${d[0]} (${d[1]}). It taxis via ${taxi} and takes off from runway ${rwyT}. The aircraft is a ${aircraft} carrying ${bus} business-class and ${eco} economy-class passengers with ${crew} crew, at a take-off weight of ${tow} tons.`,
    `The flight departs at ${clock(depH, depM)} on ${day} ${monthName} ${year}. After take-off ATC gives a vector of ${vec} and the aircraft climbs to FL${fl1}. In the cruise, the passenger in seat ${pSeat} ${symptom}. The crew member in seat ${cSeat} sees this and asks for help, and a ${helper} from seat ${hSeat} ${action}. The passenger is a ${age}-year-old ${nationality} ${gender}.`,
    `Over ${country}, ATC asks the crew to descend to FL${fl2} to ${reason}. The aircraft lands at ${clock(landH, landM)} on runway ${rwyL} with a wind of ${windDir}° at ${windKt} knots, then parks at gate ${gate}. The outside temperature is ${temp}°C. When the cargo door opens, bin #1 holds ${cargo1} and bin #2 holds ${cargo2}; the temperature in bin #1 is ${binTemp}°C.`,
  ];

  const pool: Question[] = [
    { text: 'What is the flight number?', answer: fn, match: exact(fn) },
    { text: 'What is the parking bay number?', answer: bay, match: exact(bay) },
    { text: 'Which airport did the flight leave from?', answer: `${o[0]} (${o[1]})`, match: kw([o[0], o[1]]) },
    { text: 'What was the destination?', answer: `${d[0]} (${d[1]})`, match: kw([d[0], d[1]]) },
    { text: 'Which taxi route was used?', answer: taxi, match: exact(taxi) },
    { text: 'Which runway was used for take-off?', answer: rwyT, match: exact(rwyT) },
    { text: 'What type of aircraft was it?', answer: aircraft, match: kw([model]) },
    { text: 'How many business-class passengers were on board?', answer: String(bus), match: nums(bus) },
    { text: 'How many economy-class passengers were on board?', answer: String(eco), match: nums(eco) },
    { text: 'How many people were on board in total (passengers and crew)?', answer: String(bus + eco + crew), match: nums(bus + eco + crew) },
    { text: 'What was the take-off weight?', answer: `${tow} tons`, match: nums(tow) },
    { text: 'What time did the flight depart?', answer: clock(depH, depM), match: { kind: 'time', h: depH, m: depM, clock: true } },
    { text: 'What was the date of departure?', answer: `${day} ${monthName} ${year}`, match: { kind: 'date', d: day, m: month, y: year } },
    { text: 'What vector did ATC give after take-off?', answer: String(vec), match: nums(vec) },
    { text: 'To which flight level did the aircraft first climb?', answer: `FL${fl1}`, match: nums(fl1) },
    { text: 'Which seat was the unwell passenger in?', answer: pSeat, match: exact(pSeat) },
    { text: 'What was wrong with the passenger?', answer: SYMPTOM_TEXT[symptom]!, match: kw(symptomKw) },
    { text: 'Which seat was the crew member who noticed in?', answer: cSeat, match: exact(cSeat) },
    { text: 'What was the helper’s job?', answer: helper, match: kw([helper]) },
    { text: 'Which seat was the helper in?', answer: hSeat, match: exact(hSeat) },
    { text: 'What did the helper do?', answer: action, match: kw(actionKw) },
    { text: 'What was the nationality of the unwell passenger?', answer: nationality, match: kw([nationality]) },
    { text: 'How old was the unwell passenger?', answer: String(age), match: nums(age) },
    { text: 'Over which country did ATC ask for a descent?', answer: country, match: kw([country]) },
    { text: 'To which flight level did ATC ask the crew to descend?', answer: `FL${fl2}`, match: nums(fl2) },
    { text: 'Why did ATC ask for the descent?', answer: reason, match: kw(reasonKw) },
    { text: 'What time did the aircraft land?', answer: clock(landH, landM), match: { kind: 'time', h: landH, m: landM, clock: true } },
    { text: 'Which runway was used for landing?', answer: rwyL, match: exact(rwyL) },
    { text: 'What were the wind direction and speed on landing?', answer: `${windDir}° at ${windKt} knots`, match: nums(windDir, windKt) },
    { text: 'At which gate did the aircraft park?', answer: gate, match: exact(gate) },
    { text: 'What was the outside temperature at the destination?', answer: `${temp}°C`, match: nums(temp) },
    { text: 'What was in cargo bin #1?', answer: cargo1, match: kw([cargo1]) },
    { text: 'What was in cargo bin #2?', answer: cargo2, match: kw([cargo2]) },
    { text: 'What was the temperature in cargo bin #1?', answer: `${binTemp}°C`, match: nums(binTemp) },
  ];
  return { pattern: 1, title: 'Flight report', paragraphs, caps: false, questions: rng.shuffle(pool).slice(0, QUESTION_COUNT[1]) };
}

// ── Pattern 2: a multi-leg flight, in capitals ────────────────────────────────

function pattern2(rng: Rng): Passage {
  const [o, s1, s2, d] = pickN(rng, AIRPORTS, 4) as [string, string][];
  const fn = `${rng.pick(AIRLINES)} ${rng.int(100, 1000)}`;
  const [aircraft, model] = rng.pick(AIRCRAFT.filter(([, m]) => m !== '737800' && m !== '321neo'));
  const legs = Array.from({ length: 3 }, () => [rng.int(1, 15), rng.int(0, 12) * 5] as [number, number]);
  const first = rng.int(6, 20);
  const bus = rng.int(20, 50);
  const eco = rng.int(150, 320);
  const crew = rng.int(10, 19);
  const b1off = rng.int(3, Math.min(15, bus - 5));
  const b1on = rng.int(3, 30);
  const e1off = rng.int(20, Math.min(110, eco - 20));
  const e1on = rng.int(20, 150);
  const f2on = rng.int(1, 6);
  const b2off = rng.int(1, Math.min(10, bus - b1off + b1on - 1));
  const rwy = runway(rng);
  const alt = rng.int(3, 11) * 1000;
  const hdg = rng.int(1, 37) * 10;
  const fl = rng.int(26, 42) * 10;
  const busEnd = bus - b1off + b1on - b2off;
  const ecoEnd = eco - e1off + e1on;
  const T = (i: number) => duration(legs[i]![0], legs[i]![1]);

  const paragraphs = [
    `Flight ${fn} is operated by a ${aircraft}, flying from ${o![0]} (${o![1]}) to ${d![0]} (${d![1]}) with stopovers at ${s1![1]} and ${s2![1]} for fuel, crew changes and passengers. The legs take ${T(0)} to ${s1![1]}, ${T(1)} on to ${s2![1]}, and ${T(2)} to ${d![1]}.`,
    `At departure there are ${first} first-class, ${bus} business-class and ${eco} economy-class passengers, looked after by ${crew} cabin crew until ${s1![1]}, where a fresh crew takes over. At ${s1![1]}, ${b1off} business-class passengers leave and ${b1on} join, while ${e1off} economy-class passengers leave and ${e1on} join. At ${s2![1]}, ${f2on} first-class passengers join and ${b2off} business-class passengers leave.`,
    `The flight takes off from runway ${rwy}. Passing ${alt} feet, the crew are turned right onto heading ${hdg} to join the airway and are cleared to climb to FL${fl}, their cruising level.`,
  ];

  const leg = (i: number): Match => ({ kind: 'time', h: legs[i]![0], m: legs[i]![1], clock: false });
  const pool: Question[] = [
    { text: 'What is the flight number?', answer: fn, match: exact(fn) },
    { text: 'What type of aircraft is it?', answer: aircraft, match: kw([model]) },
    { text: 'Where does the flight depart from, and what is its final destination?', answer: `${o![0]} (${o![1]}) to ${d![0]} (${d![1]})`, match: kw([], [o![1], d![1]]) },
    { text: 'What is the first stopover?', answer: s1![1], match: kw([s1![1]]) },
    { text: 'What is the second stopover?', answer: s2![1], match: kw([s2![1]]) },
    { text: 'What is the flight time of the first leg?', answer: T(0), match: leg(0) },
    { text: 'What is the flight time from the first stopover to the second?', answer: T(1), match: leg(1) },
    { text: 'What is the flight time of the leg leaving the second stopover?', answer: T(2), match: leg(2) },
    { text: 'How many first-class passengers are there at the start?', answer: String(first), match: nums(first) },
    { text: 'How many first-class passengers arrive at the final destination?', answer: String(first + f2on), match: nums(first + f2on) },
    { text: 'How many business-class passengers are there at the start?', answer: String(bus), match: nums(bus) },
    { text: 'How many business-class passengers arrive at the final destination?', answer: String(busEnd), match: nums(busEnd) },
    { text: 'How many economy-class passengers are there at the start?', answer: String(eco), match: nums(eco) },
    { text: 'How many economy-class passengers arrive at the final destination?', answer: String(ecoEnd), match: nums(ecoEnd) },
    { text: 'How many cabin crew work the first leg?', answer: String(crew), match: nums(crew) },
    { text: 'Which runway is used for take-off?', answer: rwy, match: exact(rwy) },
    { text: 'At what altitude are the crew turned onto the airway heading?', answer: `${alt} feet`, match: nums(alt) },
    { text: 'What heading does ATC give to join the airway?', answer: String(hdg), match: nums(hdg) },
    { text: 'What is the cruising flight level?', answer: `FL${fl}`, match: nums(fl) },
  ];
  return { pattern: 2, title: 'Multi-leg flight', paragraphs, caps: true, questions: rng.shuffle(pool).slice(0, QUESTION_COUNT[2]) };
}

export function generatePassage(seed: number, pattern: PatternId): Passage {
  const rng = makeRng(seed);
  return pattern === 1 ? pattern1(rng) : pattern2(rng);
}

/** Three sums for the gap between reading and answering. */
export function generateMath(seed: number): MathQ[] {
  const rng = makeRng(seed ^ 0x3c3c3c);
  const a = rng.int(12, 99);
  const b = rng.int(3, 10);
  const c = rng.int(120, 900);
  const e = rng.int(120, 900);
  const f = rng.int(300, 999);
  const g = rng.int(100, f);
  return [
    { text: `${a} × ${b}`, answer: a * b },
    { text: `${c} + ${e}`, answer: c + e },
    { text: `${f} − ${g}`, answer: f - g },
  ];
}

// ── Checking a typed answer ───────────────────────────────────────────────────

/** Lower case, numbers without leading zeros, nothing but letters and digits. */
export function norm(s: string): string {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\d+/g, (x) => String(Number(x)))
    .replace(/[^a-z0-9]/g, '');
}

const numbersIn = (s: string) => (s.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
const PREFIX = /^(runway|rwy|bay|gate|seat|flight|no)+/;

export function checkAnswer(q: Question, input: string): boolean {
  const raw = input.trim();
  if (!raw) return false;
  const m = q.match;
  switch (m.kind) {
    case 'exact': {
      const got = norm(raw).replace(PREFIX, '');
      return m.alts.some((a) => norm(a) === got);
    }
    case 'nums': {
      const got = numbersIn(raw.replace(/(\d),(\d{3})/g, '$1$2'));
      return got.length === m.nums.length && got.every((n, i) => n === m.nums[i]);
    }
    case 'kw': {
      const got = norm(raw);
      const anyOk = m.any.length === 0 || m.any.some((k) => got.includes(norm(k)));
      const allOk = (m.all ?? []).every((k) => got.includes(norm(k)));
      return anyOk && allOk;
    }
    case 'time': {
      const n = numbersIn(raw.replace(/[.:h]/gi, ' ').replace(/(\d)\s+(?=\d)/g, '$1 '));
      let h: number;
      let min: number;
      if (n.length === 1 && n[0]! >= 100) [h, min] = [Math.floor(n[0]! / 100), n[0]! % 100];
      else if (n.length === 1) [h, min] = [n[0]!, 0];
      else if (n.length === 2) [h, min] = [n[0]!, n[1]!];
      else return false;
      if (m.clock) {
        const s = raw.toLowerCase();
        if (/p\.?m/.test(s) && h < 12) h += 12;
        if (/a\.?m/.test(s) && h === 12) h = 0;
      }
      return h === m.h && min === m.m;
    }
    case 'date': {
      const s = raw.toLowerCase();
      const n = numbersIn(s);
      if (!n.includes(m.y) || !n.includes(m.d)) return false;
      const monthWord = MONTHS[m.m - 1]!.slice(0, 3).toLowerCase();
      const rest = [...n];
      rest.splice(rest.indexOf(m.y), 1);
      rest.splice(rest.indexOf(m.d), 1);
      return s.includes(monthWord) || rest.includes(m.m);
    }
  }
}
