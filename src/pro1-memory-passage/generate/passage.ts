// Fill a prose template with generated slot values and render it to
// segments (text + fact references), so the review can highlight each fact.

import type { Rng } from '@/rotation-puzzle/generate/rng';
import type { Pro1Level } from '@/pro1';
import type { Fact, FactValue, Passage, Segment, SlotSpec, Template } from '../types';
import { clash, drawValue, formatValue } from './groups';

type Token = { t: 'text'; text: string } | { t: 'fact'; id: string } | { t: 'art'; id: string; cap: boolean };

export function parseTemplate(text: string): Token[] {
  const out: Token[] = [];
  const re = /\{(?:(a|A):)?([a-z0-9_]+)\}/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ t: 'text', text: text.slice(last, m.index) });
    if (m[1]) out.push({ t: 'art', id: m[2]!, cap: m[1] === 'A' });
    else out.push({ t: 'fact', id: m[2]! });
    last = re.lastIndex;
  }
  if (last < text.length) out.push({ t: 'text', text: text.slice(last) });
  return out;
}

/** Slot ids a paragraph uses (facts only, in order). */
export function paraSlots(text: string): string[] {
  return parseTemplate(text).flatMap((t) => (t.t === 'text' ? [] : [t.id]));
}

/** "a" or "an" for the word that follows, by sound. */
export function article(word: string): 'a' | 'an' {
  const w = word.trim();
  const lw = w.toLowerCase();
  if (/^\d/.test(w)) {
    const int = w.replace(/,/g, '').match(/^\d+/)![0];
    if (int.startsWith('8')) return 'an';
    if ((int.startsWith('11') || int.startsWith('18')) && int.length % 3 === 2) return 'an';
    return 'a';
  }
  if (/^[A-Z]{1,3}(\d|\b)/.test(w) && w.length <= 6 && w === w.toUpperCase()) return /^[AEFHILMNORSX]/.test(w) ? 'an' : 'a';
  if (/^(uni|use|usu|uti|eu|one|once)/.test(lw)) return 'a';
  if (/^(hour|honest|honou?r|heir)/.test(lw)) return 'an';
  return /^[aeiou]/.test(lw) ? 'an' : 'a';
}

export function includedParas(tpl: Template, level: Pro1Level): number[] {
  const maxTier = level === 'easy' ? 0 : level === 'normal' ? 1 : 2;
  return tpl.paras.map((p, i) => (p.tier <= maxTier ? i : -1)).filter((i) => i >= 0);
}

function satisfies(slot: SlotSpec, v: FactValue, values: Map<string, FactValue>): boolean {
  if (slot.gt) {
    const other = values.get(slot.gt);
    if (other !== undefined && !(Number(v) > Number(other))) return false;
  }
  return true;
}

/** Draw every used slot so that values of one group never clash. Null if it gets stuck. */
export function drawSlots(slots: SlotSpec[], rng: Rng): Map<string, FactValue> | null {
  const values = new Map<string, FactValue>();
  for (const slot of slots) {
    let ok = false;
    for (let k = 0; k < 80 && !ok; k++) {
      const v = drawValue(slot, rng);
      const clashes = slots.some((o) => o.g === slot.g && values.has(o.id) && clash(slot.g, v, values.get(o.id)!));
      if (clashes) continue;
      // `gt` may point either way: check this slot and any slot pointing at it.
      if (!satisfies(slot, v, values)) continue;
      const back = slots.find((o) => o.gt === slot.id && values.has(o.id));
      if (back && !(Number(values.get(back.id)) > Number(v))) continue;
      values.set(slot.id, v);
      ok = true;
    }
    if (!ok) return null;
  }
  return values;
}

/** Render a passage for a level, or null when values could not be drawn. */
export function buildPassage(tpl: Template, level: Pro1Level, rng: Rng): Passage | null {
  const paras = includedParas(tpl, level);
  const used = new Set(paras.flatMap((i) => paraSlots(tpl.paras[i]!.text)));
  const slots = tpl.slots.filter((s) => used.has(s.id));
  const values = drawSlots(slots, rng);
  if (!values) return null;
  const slotById = new Map(tpl.slots.map((s) => [s.id, s]));
  const facts: Fact[] = [];
  const paragraphs: Segment[][] = [];
  let words = 0;
  paras.forEach((pi, outIdx) => {
    const segs: Segment[] = [];
    let sentence = 0;
    const pushText = (text: string) => {
      const prev = segs[segs.length - 1];
      if (prev && prev.t === 'text') prev.text += text;
      else segs.push({ t: 'text', text });
    };
    for (const tok of parseTemplate(tpl.paras[pi]!.text)) {
      if (tok.t === 'text') {
        pushText(tok.text);
        sentence += (tok.text.match(/[.!?](\s|$)/g) ?? []).length;
        continue;
      }
      const slot = slotById.get(tok.id);
      if (!slot) throw new Error(`template ${tpl.id}: unknown slot ${tok.id}`);
      const text = formatValue(slot.g, values.get(tok.id)!);
      if (tok.t === 'art') {
        // {a:id} renders "a"/"an" + space + the fact itself.
        const a = article(text);
        pushText((tok.cap ? a[0]!.toUpperCase() + a.slice(1) : a) + ' ');
      }
      segs.push({ t: 'fact', id: tok.id });
      facts.push({ id: tok.id, group: slot.g, value: values.get(tok.id)!, text, para: outIdx, sentence, question: slot.q });
    }
    paragraphs.push(segs);
    words += renderParagraph(segs, facts).split(/\s+/).filter(Boolean).length;
  });
  return { templateId: tpl.id, title: tpl.title, kind: tpl.kind, paragraphs, facts, words };
}

export function renderParagraph(segs: Segment[], facts: Fact[]): string {
  return segs.map((s) => (s.t === 'text' ? s.text : (facts.find((f) => f.id === s.id)?.text ?? ''))).join('');
}

export function passageText(p: Passage): string {
  return p.paragraphs.map((s) => renderParagraph(s, p.facts)).join('\n\n');
}

/** The sentences of a paragraph, as plain text. */
export function sentencesOf(p: Passage, para: number): string[] {
  const text = renderParagraph(p.paragraphs[para]!, p.facts);
  return text.split(/(?<=[.!?])\s+/).filter(Boolean);
}

/** The sentence a fact sits in. */
export function factSentence(p: Passage, factId: string): string {
  const f = p.facts.find((x) => x.id === factId);
  if (!f) return '';
  return sentencesOf(p, f.para)[f.sentence] ?? '';
}
