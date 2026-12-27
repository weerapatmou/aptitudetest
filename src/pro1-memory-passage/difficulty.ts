import type { Pro1Level } from '@/pro1';
import type { Closeness } from './generate/groups';

/**
 * Per-level spec for Memory Passage. The skill is retaining many specific
 * facts (who, when, how many, how much) from one reading, across a filled
 * delay, and telling them apart from the passage's *other* facts.
 *
 * | Level  | Words | Paragraphs | Facts | Questions | Distractors                                   | Order    |
 * |--------|-------|------------|-------|-----------|-----------------------------------------------|----------|
 * | Easy   | ≈ 250 | 9          | ≈ 28  | 15        | 1 swap from the passage + 2 far values        | passage  |
 * | Normal | ≈ 300 | 11         | ≈ 34  | 20        | mixed: swaps, intrusions, near values (Pro 1) | passage  |
 * | Hard   | ≈ 350 | 13         | ≈ 40  | 20        | swaps, intrusions, close values (±5 min, ±1)  | shuffled |
 *
 * Every level: read 3:30 once, no notes; at most 2 questions per paragraph;
 * exactly one option matches the passage; answer positions balanced.
 */
export type MemoryLevelSpec = {
  targetWords: number;
  questions: number;
  closeness: Closeness;
  order: 'passage' | 'shuffled';
  hint: string;
};

export const MEMORY_LEVELS: Record<Pro1Level, MemoryLevelSpec> = {
  easy: {
    targetWords: 250,
    questions: 15,
    closeness: 'far',
    order: 'passage',
    hint: 'บทความสั้นกว่า 15 คำถาม ตัวเลือกผิดส่วนใหญ่ต่างจากคำตอบชัดเจน',
  },
  normal: {
    targetWords: 300,
    questions: 20,
    closeness: 'near',
    order: 'passage',
    hint: 'ระดับใกล้ข้อสอบจริง: 300 คำ 20 คำถาม ตัวหลอกเป็นค่าจากเหตุการณ์อื่นในบทความ หรือค่าใกล้เคียง',
  },
  hard: {
    targetWords: 350,
    questions: 20,
    closeness: 'close',
    order: 'shuffled',
    hint: 'บทความยาวขึ้น ตัวเลือกใกล้กันมาก (เวลาห่าง 5 นาที ตัวเลขต่างกัน 1) และคำถามสลับลำดับ',
  },
};

export const WORD_TOLERANCE = 0.12;
