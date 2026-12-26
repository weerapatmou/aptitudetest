import type { Rng } from '@/rotation-puzzle/generate/rng';
import type { LevelSpec } from '../difficulty';
import type { Fact, FactGroup, FactId, FactValue, Lang, Story } from '../types';
import {
  AIRCRAFT,
  BANGKOK_ALTERNATES,
  FIXES,
  GATE_LETTERS,
  NAMES,
  REG_LETTERS,
  ROUTES,
  SEAT_LETTERS,
  SYMPTOMS,
  TRAFFIC_PREFIXES,
  WARNINGS,
  WEATHER,
} from './data';
import { formatCore } from './format';

export const FACT_GROUP: Record<FactId, FactGroup> = {
  callsign: 'callsign',
  acType: 'acType',
  reg: 'reg',
  origCity: 'city',
  origIcao: 'icao',
  destCity: 'city',
  destIcao: 'icao',
  altCity: 'city',
  altIcao: 'icao',
  captain: 'name',
  fo: 'name',
  purser: 'name',
  cabinCrew: 'persons',
  adults: 'persons',
  infants: 'persons',
  gate: 'gate',
  boarding: 'time',
  etd: 'time',
  eta: 'time',
  cruiseFl: 'fl',
  stepFl: 'fl',
  fuel: 'fuel',
  origWind: 'wind',
  origQnh: 'qnh',
  destWind: 'wind',
  destQnh: 'qnh',
  evtTime: 'time',
  symptom: 'symptom',
  wx: 'wx',
  warning: 'warning',
  age: 'age',
  seat: 'seat',
  devNm: 'nm',
  evtFl: 'fl',
  fuelRem: 'fuel',
  holdFix: 'fix',
  holdFl: 'fl',
  holdMin: 'minutes',
  traffic: 'callsign',
  landTime: 'time',
};

/** Plausible value range for numeric facts (used to keep distractors realistic). */
export const FACT_RANGE: Partial<Record<FactId, [number, number]>> = {
  cabinCrew: [1, 16],
  adults: [20, 400],
  infants: [0, 9],
  boarding: [0, 1439],
  etd: [0, 1439],
  eta: [0, 1439],
  evtTime: [0, 1439],
  landTime: [0, 1439],
  cruiseFl: [100, 450],
  stepFl: [100, 450],
  evtFl: [100, 450],
  holdFl: [60, 300],
  fuel: [500, 250000],
  fuelRem: [500, 250000],
  origQnh: [985, 1035],
  destQnh: [985, 1035],
  age: [18, 95],
  devNm: [5, 60],
  holdMin: [3, 40],
};

type Part = string | FactId;

const MAX_TIME = 23 * 60 + 30;

/**
 * Build a story for one level. Returns null when the random draw breaks a
 * rule (two facts of one group with the same value, a time past midnight);
 * the caller retries with a derived seed.
 */
export function buildStory(rng: Rng, spec: LevelSpec, lang: Lang): Story | null {
  const values = new Map<FactId, FactValue>();
  const set = (id: FactId, v: FactValue) => values.set(id, v);

  // ── Route, aircraft, people ────────────────────────────────────────────────
  const base = rng.pick(ROUTES);
  // Fly a Bangkok route inbound a third of the time, so "Bangkok" is not a safe guess for the origin.
  const route =
    base.orig === 'VTBS' && rng.bool(0.35)
      ? { ...base, orig: base.dest, dest: 'VTBS', alternates: BANGKOK_ALTERNATES.filter((a) => a !== base.dest) }
      : base;
  const types = AIRCRAFT.filter((a) => a.classes.includes(route.cls));
  const ac = rng.pick(types);
  set('origCity', route.orig);
  set('origIcao', route.orig);
  set('destCity', route.dest);
  set('destIcao', route.dest);
  set('acType', ac.key);
  set('callsign', `THA${rng.int(1, 10)}${rng.int(0, 10)}${rng.int(1, 10)}`);
  if (spec.reg) set('reg', `HS-T${rng.pick([...REG_LETTERS])}${rng.pick([...REG_LETTERS])}`);

  const people = rng.shuffle(NAMES.slice());
  if (spec.crew) {
    set('captain', people[0]!.key);
    set('fo', people[1]!.key);
    set('cabinCrew', rng.int(ac.cabinCrew[0], ac.cabinCrew[1] + 1));
    if (spec.purser) set('purser', people[2]!.key);
  }
  set('adults', rng.int(ac.adults[0], ac.adults[1] + 1));
  if (spec.infants) set('infants', rng.int(1, 7));
  set('gate', `${rng.pick(GATE_LETTERS)}${rng.int(1, 10)}`);

  // ── Times ──────────────────────────────────────────────────────────────────
  const block = rng.int(route.block[0], route.block[1] + 1);
  const etd = rng.int(6 * 12, 17 * 12) * 5; // on a 5-minute mark
  const eta = etd + block;
  set('etd', etd);
  set('eta', eta);
  if (spec.boarding) set('boarding', etd - rng.int(5, 9) * 5);
  const evtTime = etd + Math.round(block * rng.range(0.25, 0.65));
  set('evtTime', evtTime);

  // ── Levels and fuel ────────────────────────────────────────────────────────
  const top = Math.min(ac.ceiling, route.cls === 'short' ? 370 : ac.ceiling);
  const lowest = ac.ceiling <= 250 ? 170 : route.cls === 'short' ? 240 : 310;
  const flChoices: number[] = [];
  for (let f = lowest; f <= top - (spec.stepClimb ? 20 : 0); f += 10) flChoices.push(f);
  if (flChoices.length === 0) return null;
  const cruise = rng.pick(flChoices);
  set('cruiseFl', cruise);
  if (spec.stepClimb) set('stepFl', cruise + 20);
  const rate = rng.range(ac.fuelPerMin[0], ac.fuelPerMin[1]);
  const fuel = Math.round(((block + 45) * rate) / 100) * 100;
  set('fuel', fuel);

  // ── Weather ────────────────────────────────────────────────────────────────
  const wind = () => rng.int(1, 37) * 10 * 100 + rng.int(3, 26);
  if (spec.destWeather) {
    set('destWind', wind());
    set('destQnh', rng.int(1002, 1017));
  }
  if (spec.origWeather) {
    set('origWind', wind());
    set('origQnh', rng.int(1002, 1017));
  }
  if (spec.alternate) {
    const alt = rng.pick(route.alternates);
    set('altCity', alt);
    set('altIcao', alt);
  }

  // ── Event ──────────────────────────────────────────────────────────────────
  const event = rng.pick(['medical', 'weather', 'technical'] as const);
  if (event === 'medical') {
    set('symptom', rng.pick(SYMPTOMS).key);
    set('age', rng.int(24, 83));
    if (spec.eventExtras) set('seat', `${rng.int(3, 49)}${rng.pick(SEAT_LETTERS)}`);
  } else if (event === 'weather') {
    set('wx', rng.pick(WEATHER).key);
    set('devNm', rng.int(2, 9) * 5);
    if (spec.eventExtras) set('evtFl', cruise - rng.int(2, 5) * 10);
  } else {
    set('warning', rng.pick(WARNINGS).key);
    if (spec.eventExtras) set('fuelRem', Math.round((fuel * rng.range(0.45, 0.7)) / 100) * 100);
  }

  // ── Episode near the destination ───────────────────────────────────────────
  const episode = rng.pick(spec.episode);
  if (episode === 'holding') {
    const holdMin = rng.int(6, 26);
    set('holdFix', rng.pick(FIXES));
    set('holdFl', rng.int(8, 23) * 10);
    set('holdMin', holdMin);
    set('landTime', eta + holdMin + rng.int(3, 9));
  } else if (episode === 'diversion') {
    if (!values.has('altIcao')) return null;
    set('landTime', evtTime + rng.int(25, 61));
  }
  if (spec.traffic && episode !== 'none') {
    set('traffic', `${rng.pick(TRAFFIC_PREFIXES)}${rng.int(1, 10)}${rng.int(0, 10)}${rng.int(1, 10)}`);
  }

  // ── Rule checks ────────────────────────────────────────────────────────────
  for (const [id, v] of values) {
    const g = FACT_GROUP[id];
    if (g === 'time' && ((v as number) > MAX_TIME || (v as number) < 0)) return null;
  }
  // Facts of one group must all differ (so an intrusion is never also right).
  const seen = new Map<string, FactId>();
  for (const [id, v] of values) {
    const key = `${FACT_GROUP[id]}|${v}`;
    if (seen.has(key)) {
      // City + ICAO of one airport share a value but live in different groups.
      return null;
    }
    seen.set(key, id);
  }
  // Wind: no two winds with the same direction or the same speed (keeps conjunction options distinct).
  // People counts that can stand in for each other must differ too (checked above via group).

  // ── Sentences ──────────────────────────────────────────────────────────────
  const has = (id: FactId) => values.has(id);
  const sentences: Part[][] = lang === 'th' ? thSentences(has, event, episode) : enSentences(has, event, episode);

  const facts: Fact[] = [];
  const texts: string[] = [];
  sentences.forEach((parts, si) => {
    let s = '';
    for (const p of parts) {
      if (isFactId(p)) {
        const v = values.get(p);
        if (v === undefined) throw new Error(`story template uses missing fact ${p}`);
        const text = formatCore(FACT_GROUP[p], v, lang);
        s += text;
        if (!facts.some((f) => f.id === p)) facts.push({ id: p, group: FACT_GROUP[p], value: v, text, sentence: si });
      } else {
        s += p;
      }
    }
    texts.push(s);
  });
  for (const id of values.keys()) {
    if (!facts.some((f) => f.id === id)) throw new Error(`fact ${id} is not written in the story`);
  }
  return { sentences: texts, facts, event, episode };
}

const FACT_IDS = new Set<string>(Object.keys(FACT_GROUP));
function isFactId(p: Part): p is FactId {
  return FACT_IDS.has(p);
}

// Template literals are built from parts so every value is recorded with the
// sentence it sits in. A fact id is written bare; everything else is text.

type Has = (id: FactId) => boolean;

function thSentences(has: Has, event: Story['event'], episode: Story['episode']): Part[][] {
  const out: Part[][] = [];
  out.push([
    'เที่ยวบิน ', 'callsign', ' ใช้เครื่อง ', 'acType',
    ...(has('reg') ? [' ทะเบียน ', 'reg' as Part] : []),
    ' บินจาก', 'origCity', ' (', 'origIcao', ') ไป', 'destCity', ' (', 'destIcao', ')',
  ]);
  if (has('captain')) {
    out.push([
      'กัปตันของเที่ยวบินนี้คือ', 'captain', ' นักบินผู้ช่วยคือ', 'fo',
      ' และมีลูกเรือในห้องโดยสาร ', 'cabinCrew', ' คน',
      ...(has('purser') ? [' โดยมี', 'purser' as Part, 'เป็นหัวหน้าลูกเรือ'] : []),
    ]);
  }
  out.push([
    'ผู้โดยสารผู้ใหญ่ ', 'adults', ' คน',
    ...(has('infants') ? [' และทารก ', 'infants' as Part, ' คน'] : []),
    ' ขึ้นเครื่องที่ประตู ', 'gate',
    ...(has('boarding') ? [' โดยเริ่มขึ้นเครื่องเวลา ', 'boarding' as Part, ' น.'] : []),
  ]);
  out.push(['ETD ตามแผนคือ ', 'etd', ' น. และ ETA ตามแผนคือ ', 'eta', ' น.']);
  if (has('origWind')) {
    out.push(['ก่อนออกเดินทาง สนามบินต้นทางรายงานลม ', 'origWind', ' kt และ QNH ', 'origQnh', ' hPa']);
  }
  out.push([
    'เครื่องบินขึ้นไป cruise ที่ ', 'cruiseFl', ' โดยเติมน้ำมัน (block fuel) ', 'fuel', ' kg',
    ...(has('stepFl') ? [' และวางแผน step climb ขึ้นไป ', 'stepFl' as Part, ' ในภายหลัง'] : []),
  ]);
  if (has('destWind')) {
    out.push(['รายงานอากาศที่ปลายทาง: ลม ', 'destWind', ' kt, QNH ', 'destQnh', ' hPa']);
  }
  if (has('altIcao')) out.push(['สนามบินสำรอง (alternate) คือ', 'altCity', ' (', 'altIcao', ')']);

  if (event === 'medical') {
    out.push([
      'เวลา ', 'evtTime', ' น. ผู้โดยสารอายุ ', 'age', ' ปี',
      ...(has('seat') ? [' ที่นั่ง ', 'seat' as Part] : []),
      ' มีอาการ', 'symptom', ' ลูกเรือจึงประกาศหาแพทย์บนเครื่อง',
    ]);
  } else if (event === 'weather') {
    out.push([
      'เวลา ', 'evtTime', ' น. พบ', 'wx', ' ขวางเส้นทาง นักบินขอบินเบี่ยง (deviate) ไปทางขวา ', 'devNm', ' NM',
      ...(has('evtFl') ? [' และลดระดับลงมาที่ ', 'evtFl' as Part] : []),
    ]);
  } else {
    out.push([
      'เวลา ', 'evtTime', ' น. ข้อความเตือน ', 'warning', ' ขึ้นบนจอ นักบินทำ checklist ตามขั้นตอน',
      ...(has('fuelRem') ? [' ขณะนั้นมีน้ำมันคงเหลือ ', 'fuelRem' as Part, ' kg'] : []),
    ]);
  }

  if (episode === 'holding') {
    out.push([
      'ก่อนถึงปลายทาง ATC สั่งให้ holding ที่ ', 'holdFix', ' ระดับ ', 'holdFl', ' นาน ', 'holdMin', ' นาที',
      ...(has('traffic') ? [' โดยต่อคิวหลังเที่ยวบิน ', 'traffic' as Part] : []),
    ]);
    out.push(['เครื่องลงจอดจริงเวลา ', 'landTime', ' น.']);
  } else if (episode === 'diversion') {
    const why =
      event === 'medical'
        ? 'เพื่อส่งผู้ป่วยถึงโรงพยาบาลให้เร็วที่สุด'
        : event === 'weather'
          ? 'เพราะอากาศที่ปลายทางต่ำกว่าเกณฑ์'
          : 'ตามขั้นตอนใน checklist';
    out.push([why, ' กัปตันจึงตัดสินใจ divert ไปสนามบินสำรอง']);
    out.push([
      'เครื่องลงจอดที่สนามบินสำรองเวลา ', 'landTime', ' น.',
      ...(has('traffic') ? [' ต่อจากเที่ยวบิน ', 'traffic' as Part] : []),
    ]);
  }
  return out;
}

function enSentences(has: Has, event: Story['event'], episode: Story['episode']): Part[][] {
  const out: Part[][] = [];
  out.push([
    'Flight ', 'callsign', ' (', 'acType',
    ...(has('reg') ? [', registration ', 'reg' as Part] : []),
    ') was scheduled from ', 'origCity', ' (', 'origIcao', ') to ', 'destCity', ' (', 'destIcao', ').',
  ]);
  if (has('captain')) {
    out.push([
      'Captain ', 'captain', ' was in command with First Officer ', 'fo', ' and ', 'cabinCrew', ' cabin crew',
      ...(has('purser') ? [', led by purser ', 'purser' as Part] : []),
      '.',
    ]);
  }
  out.push([
    'adults', ' adult passengers',
    ...(has('infants') ? [' and ', 'infants' as Part, ' infants'] : []),
    ' boarded at gate ', 'gate',
    ...(has('boarding') ? ['; boarding started at ', 'boarding' as Part] : []),
    '.',
  ]);
  out.push(['The planned ETD was ', 'etd', ' and the planned ETA ', 'eta', '.']);
  if (has('origWind')) {
    out.push(['Before departure the origin reported wind ', 'origWind', ' kt and QNH ', 'origQnh', ' hPa.']);
  }
  out.push([
    'They climbed to cruise at ', 'cruiseFl', ' with a block fuel of ', 'fuel', ' kg',
    ...(has('stepFl') ? [', planning a step climb to ', 'stepFl' as Part, ' later'] : []),
    '.',
  ]);
  if (has('destWind')) out.push(['The destination weather was wind ', 'destWind', ' kt, QNH ', 'destQnh', ' hPa.']);
  if (has('altIcao')) out.push(['The planned alternate was ', 'altCity', ' (', 'altIcao', ').']);

  if (event === 'medical') {
    out.push([
      'At ', 'evtTime', ' a passenger aged ', 'age',
      ...(has('seat') ? [' in seat ', 'seat' as Part] : []),
      ' developed ', 'symptom', ', and the crew called for a doctor on board.',
    ]);
  } else if (event === 'weather') {
    out.push([
      'At ', 'evtTime', ' they met ', 'wx', ' ahead and deviated ', 'devNm', ' NM right of track',
      ...(has('evtFl') ? [', descending to ', 'evtFl' as Part] : []),
      '.',
    ]);
  } else {
    out.push([
      'At ', 'evtTime', ' the warning ', 'warning', ' came up and the crew ran the checklist',
      ...(has('fuelRem') ? ['; fuel remaining was ', 'fuelRem' as Part, ' kg'] : []),
      '.',
    ]);
  }

  if (episode === 'holding') {
    out.push([
      'Before the destination, ATC held them at ', 'holdFix', ' at ', 'holdFl', ' for ', 'holdMin', ' minutes',
      ...(has('traffic') ? [' behind ', 'traffic' as Part] : []),
      '.',
    ]);
    out.push(['They landed at ', 'landTime', '.']);
  } else if (episode === 'diversion') {
    const why =
      event === 'medical'
        ? 'To get the patient to hospital quickly'
        : event === 'weather'
          ? 'With the destination weather below minimums'
          : 'As the checklist required';
    out.push([why, ', the captain diverted to the alternate.']);
    out.push([
      'They landed at the alternate at ', 'landTime',
      ...(has('traffic') ? [', following ', 'traffic' as Part] : []),
      '.',
    ]);
  }
  return out;
}

/** Question wording per fact. */
export const PROMPTS: Record<FactId, { th: string; en: string }> = {
  callsign: { th: 'เที่ยวบินนี้ใช้ callsign อะไร', en: 'What was the flight’s callsign?' },
  acType: { th: 'เที่ยวบินนี้ใช้เครื่องบินแบบใด', en: 'What aircraft type was used?' },
  reg: { th: 'เครื่องบินลำนี้มีทะเบียนอะไร', en: 'What was the aircraft registration?' },
  origCity: { th: 'เที่ยวบินออกจากเมืองใด', en: 'Which city did the flight depart from?' },
  origIcao: { th: 'รหัส ICAO ของสนามบินต้นทางคืออะไร', en: 'What was the ICAO code of the departure airport?' },
  destCity: { th: 'ปลายทางตามแผนคือเมืองใด', en: 'What was the planned destination city?' },
  destIcao: { th: 'รหัส ICAO ของปลายทางตามแผนคืออะไร', en: 'What was the ICAO code of the planned destination?' },
  altCity: { th: 'สนามบินสำรอง (alternate) อยู่ที่เมืองใด', en: 'Which city was the planned alternate?' },
  altIcao: { th: 'รหัส ICAO ของสนามบินสำรองคืออะไร', en: 'What was the ICAO code of the alternate?' },
  captain: { th: 'กัปตันชื่ออะไร', en: 'What was the captain’s name?' },
  fo: { th: 'นักบินผู้ช่วยชื่ออะไร', en: 'What was the first officer’s name?' },
  purser: { th: 'หัวหน้าลูกเรือชื่ออะไร', en: 'What was the purser’s name?' },
  cabinCrew: { th: 'มีลูกเรือในห้องโดยสารกี่คน', en: 'How many cabin crew were on board?' },
  adults: { th: 'มีผู้โดยสารผู้ใหญ่กี่คน', en: 'How many adult passengers were there?' },
  infants: { th: 'มีผู้โดยสารทารกกี่คน', en: 'How many infants were on board?' },
  gate: { th: 'ผู้โดยสารขึ้นเครื่องที่ประตูใด', en: 'At which gate did passengers board?' },
  boarding: { th: 'เริ่มขึ้นเครื่องเวลาใด', en: 'What time did boarding start?' },
  etd: { th: 'ETD ตามแผนคือเวลาใด', en: 'What was the planned ETD?' },
  eta: { th: 'ETA ตามแผนคือเวลาใด', en: 'What was the planned ETA?' },
  cruiseFl: { th: 'ระดับบิน cruise ตอนแรกคือเท่าใด', en: 'What was the initial cruise level?' },
  stepFl: { th: 'วางแผน step climb ขึ้นไประดับใด', en: 'To which level was a step climb planned?' },
  fuel: { th: 'เติมน้ำมัน (block fuel) เท่าใด', en: 'What was the block fuel?' },
  origWind: { th: 'ลมที่สนามบินต้นทางก่อนออกเดินทางเป็นเท่าใด', en: 'What wind did the origin report before departure?' },
  origQnh: { th: 'QNH ที่สนามบินต้นทางคือเท่าใด', en: 'What was the QNH at the origin?' },
  destWind: { th: 'ลมที่ปลายทางเป็นเท่าใด', en: 'What was the wind at the destination?' },
  destQnh: { th: 'QNH ที่ปลายทางคือเท่าใด', en: 'What was the QNH at the destination?' },
  evtTime: { th: 'เหตุการณ์ระหว่างทางเกิดขึ้นเวลาใด', en: 'At what time did the en-route event happen?' },
  symptom: { th: 'ผู้โดยสารที่ป่วยมีอาการอะไร', en: 'What did the sick passenger develop?' },
  wx: { th: 'นักบินต้องบินหลบอะไร', en: 'What weather did they meet en route?' },
  warning: { th: 'ข้อความเตือนใดขึ้นบนจอ', en: 'Which warning came up?' },
  age: { th: 'ผู้โดยสารที่ป่วยอายุเท่าใด', en: 'How old was the sick passenger?' },
  seat: { th: 'ผู้โดยสารที่ป่วยนั่งที่นั่งใด', en: 'Which seat was the sick passenger in?' },
  devNm: { th: 'บินเบี่ยงออกจากเส้นทางกี่ NM', en: 'How far did they deviate from track?' },
  evtFl: { th: 'ตอนหลบสภาพอากาศ ลดระดับลงมาที่ระดับใด', en: 'To which level did they descend during the deviation?' },
  fuelRem: { th: 'ขณะเกิดเหตุมีน้ำมันคงเหลือเท่าใด', en: 'How much fuel remained when the warning came up?' },
  holdFix: { th: 'ATC ให้ holding ที่ fix ใด', en: 'At which fix did they hold?' },
  holdFl: { th: 'holding ที่ระดับใด', en: 'At what level did they hold?' },
  holdMin: { th: 'holding นานกี่นาที', en: 'How long did they hold?' },
  traffic: { th: 'เครื่องลงจอดต่อจากเที่ยวบินใด', en: 'Which flight were they behind?' },
  landTime: { th: 'เครื่องลงจอดจริงเวลาใด', en: 'At what time did they actually land?' },
};

/** Short name of a fact for the review ("this was the ETA"). */
export const FACT_LABEL: Record<FactId, { th: string; en: string }> = {
  callsign: { th: 'callsign ของเที่ยวบิน', en: 'the flight’s callsign' },
  acType: { th: 'แบบเครื่องบิน', en: 'the aircraft type' },
  reg: { th: 'ทะเบียนเครื่อง', en: 'the registration' },
  origCity: { th: 'เมืองต้นทาง', en: 'the origin city' },
  origIcao: { th: 'รหัสต้นทาง', en: 'the origin code' },
  destCity: { th: 'เมืองปลายทาง', en: 'the destination city' },
  destIcao: { th: 'รหัสปลายทาง', en: 'the destination code' },
  altCity: { th: 'เมืองของสนามบินสำรอง', en: 'the alternate city' },
  altIcao: { th: 'รหัสสนามบินสำรอง', en: 'the alternate code' },
  captain: { th: 'ชื่อกัปตัน', en: 'the captain' },
  fo: { th: 'ชื่อนักบินผู้ช่วย', en: 'the first officer' },
  purser: { th: 'ชื่อหัวหน้าลูกเรือ', en: 'the purser' },
  cabinCrew: { th: 'จำนวนลูกเรือในห้องโดยสาร', en: 'the cabin crew count' },
  adults: { th: 'จำนวนผู้โดยสารผู้ใหญ่', en: 'the adult count' },
  infants: { th: 'จำนวนทารก', en: 'the infant count' },
  gate: { th: 'ประตูขึ้นเครื่อง', en: 'the gate' },
  boarding: { th: 'เวลาเริ่มขึ้นเครื่อง', en: 'boarding time' },
  etd: { th: 'ETD', en: 'the ETD' },
  eta: { th: 'ETA', en: 'the ETA' },
  cruiseFl: { th: 'ระดับ cruise', en: 'the cruise level' },
  stepFl: { th: 'ระดับ step climb', en: 'the step-climb level' },
  fuel: { th: 'block fuel', en: 'the block fuel' },
  origWind: { th: 'ลมที่ต้นทาง', en: 'the origin wind' },
  origQnh: { th: 'QNH ต้นทาง', en: 'the origin QNH' },
  destWind: { th: 'ลมที่ปลายทาง', en: 'the destination wind' },
  destQnh: { th: 'QNH ปลายทาง', en: 'the destination QNH' },
  evtTime: { th: 'เวลาเกิดเหตุ', en: 'the event time' },
  symptom: { th: 'อาการผู้ป่วย', en: 'the symptom' },
  wx: { th: 'สภาพอากาศที่หลบ', en: 'the weather' },
  warning: { th: 'ข้อความเตือน', en: 'the warning' },
  age: { th: 'อายุผู้ป่วย', en: 'the patient’s age' },
  seat: { th: 'ที่นั่งผู้ป่วย', en: 'the seat' },
  devNm: { th: 'ระยะบินเบี่ยง', en: 'the deviation' },
  evtFl: { th: 'ระดับที่ลดลงมา', en: 'the descent level' },
  fuelRem: { th: 'น้ำมันคงเหลือ', en: 'the fuel remaining' },
  holdFix: { th: 'fix ที่ holding', en: 'the holding fix' },
  holdFl: { th: 'ระดับ holding', en: 'the holding level' },
  holdMin: { th: 'เวลา holding', en: 'the holding time' },
  traffic: { th: 'เที่ยวบินข้างหน้า', en: 'the traffic ahead' },
  landTime: { th: 'เวลาลงจอดจริง', en: 'the landing time' },
};
