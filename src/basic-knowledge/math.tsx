import { Fragment, type ReactNode } from 'react';

/*
 * Formula typesetting for lesson text, following the usual textbook rules
 * (ISO 80000-2, as in Schaum's): quantity symbols italic; numbers, units,
 * function names, abbreviations and descriptive subscripts upright.
 *
 * Content is written in plain-text notation:
 *   v_av  F_T,max  x_{max}   subscript (one run of letters/digits, or {…})
 *   x^2  e^(−t/τ)  10^{-3}   superscript
 *   {N = kg × m/s²}          force upright (a formula made only of units)
 * A unit after a number and a space is upright: 9.8 m/s², 60 km / 1.5 h.
 */

export type MNode = { t: 'txt'; s: string } | { t: 'var'; s: string } | { t: 'sub'; c: MNode[] } | { t: 'sup'; c: MNode[] };

// Not max/min: in a formula "max" is usually m·a·x (ΣF_x = ma_x); write F_max for a maximum.
const FUNCS = ['arcsin', 'arccos', 'arctan', 'sinh', 'cosh', 'tanh', 'sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'log', 'exp', 'lim', 'ln'];

/**
 * Multi-letter symbols that are names, not products of variables. Not IR, AC,
 * ft: in formulas those are I·R (V = IR), a segment AC, and f·t (cos 2πft).
 */
export const ABBR = new Set([
  'PE', 'KE', 'ME', 'GPE', 'EPE', 'EMF', 'emf', 'CG', 'MAC', 'IAS', 'TAS', 'CAS', 'GS', 'ISA', 'STP', 'NTP', 'SI', 'rpm', 'RPM', 'rms', 'COP',
  'SHM', 'QF', 'pH', 'LED', 'GPS', 'MSL', 'AGL', 'QNH', 'QFE', 'OAT', 'IMA', 'AMA', 'opp', 'hyp', 'adj', 'SD', 'RH', 'Vol', 'IQR',
  // aviation and airline terms in the lessons and figures
  'cw', 'ccw', 'FO', 'RWY', 'HW', 'XW', 'TUC', 'SpO', 'NOW', 'AOT', 'DOA', 'TG', 'UTC', 'USD', 'TOD', 'ROD', 'ASK', 'RPK', 'VMC', 'IMC', 'ATC', 'MTOW',
]);
/** Short English words that may appear inside a formula. */
const WORDS3 = new Set(['and', 'the', 'for', 'two', 'per', 'net', 'sum', 'all', 'any', 'one', 'new', 'old', 'top', 'end', 'not', 'set', 'off', 'out', 'use', 'via', 'low', 'mid', 'avg', 'tot', 'arm', 'arc', 'far']);

/** Unit symbols (SI and the aviation ones in the lessons). A unit is upright. */
const UNITS = new Set(
  (
    'm cm mm km μm nm Å s ms μs ns min h hr g kg mg N kN mN J kJ MJ W kW MW mW Pa kPa MPa hPa bar mb mbar atm Hz kHz MHz GHz ' +
    'A mA μA kA V mV kV μV Ω kΩ MΩ C μC nC pC mC F μF nF pF mF H mH μH T mT μT G Wb K mol L mL cal kcal eV keV MeV GeV u rad rev sr ' +
    'dB lm lx cd Bq Ci Gy Sv hp lb lbs ft in mi kt kts knot knots NM nmi rpm gal psi inHg mmHg cmHg D ° °C °F % kWh Wh mAh Ah day days yr Btu Cal cP Pl'
  ).split(' '),
);
/** Units that are never a product of variables, so they stay upright even without a number. */
const UNITS_ANYWHERE = new Set('kg mol Wb Hz kHz MHz GHz Pa kPa MPa hPa rad rev kW MW kWh keV MeV GeV kcal atm kΩ MΩ μF nF pF μC nC μA mH μT dB lb psi mmHg inHg'.split(' '));

/** "m/s²", "kW·h", "J/(kg·K)": every piece is a unit. */
function isUnit(run: string): boolean {
  const pieces = run.replace(/[()]/g, '').split(/[·/]/);
  return pieces.length > 0 && pieces.every((p) => UNITS.has(p.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+$/, '')));
}
// Not 'at' or 'as': in a formula those are products (v = u + at, v² = u² + 2as).
const WORDS2 = new Set(['or', 'of', 'to', 'is', 'if', 'in', 'on', 'by']);
/** English words that start or end with a function name and must not be split. */
const NOT_SPLIT = new Set([
  'tank', 'tanks', 'cost', 'costs', 'sine', 'sines', 'cosine', 'basin', 'logs', 'login', 'minus', 'mint', 'second', 'seconds', 'secs',
  'limit', 'limits', 'lime', 'limb', 'mink', 'tang', 'tango', 'expo', 'maxi', 'mini', 'sink', 'sinks', 'cosy', 'detail',
]);

const UPRIGHT_GREEK = new Set(['π', 'Δ', 'Σ', 'Ω', '∑', '∏']);
const isGreek = (c: string) => /[\u0391-\u03C9]/.test(c);
const isLatin = (c: string) => /[A-Za-z]/.test(c);
const isThai = (c: string) => /[\u0E00-\u0E7F]/.test(c);

const txt = (s: string): MNode => ({ t: 'txt', s });
const vars = (s: string): MNode[] => [...s].map((c) => ({ t: 'var', s: c }) as MNode);

/** A run of Latin letters inside a formula: a word, a name, or a product of variables. */
function classifyRun(w: string, prev: string, next: string): MNode[] {
  if (!w) return [];
  if (ABBR.has(w) || FUNCS.includes(w) || UNITS_ANYWHERE.has(w)) return [txt(w)];
  // Euler's number before a power: e^(…)
  if (next === '^' && w.endsWith('e')) return [...classifyRun(w.slice(0, -1), prev, 'e'), txt('e')];
  if (!NOT_SPLIT.has(w.toLowerCase()))
    for (const f of FUNCS) {
      // mgsin, BILsin: a short product before a function name
      if (w.length > f.length && w.length - f.length <= 3 && w.endsWith(f)) return [...classifyRun(w.slice(0, -f.length), prev, f[0]!), txt(f)];
      // sinx, lnx: a function name before one variable
      if (w.startsWith(f) && w.length === f.length + 1) return [txt(f), ...vars(w.slice(f.length))];
    }
  if (w.length >= 4 && /^[A-Z]?[a-z]+$/.test(w)) return [txt(w)];
  if (/^[a-z]{3}$/.test(w) && WORDS3.has(w)) return [txt(w)];
  if (WORDS2.has(w) && (prev === ' ' || prev === '') && (next === ' ' || next === '')) return [txt(w)];
  return vars(w);
}

/** Index after the group that starts at s[i] (a "(" or "{"), matching nesting. */
function closing(s: string, i: number): number {
  const open = s[i]!;
  const close = open === '(' ? ')' : '}';
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === open) depth++;
    else if (s[j] === close && --depth === 0) return j;
  }
  return -1;
}

const UNIT_RE = /^[A-Za-zμΩ°Å%][A-Za-zμΩ°Å%·/()⁰¹²³⁴⁵⁶⁷⁸⁹⁻]*/;
const NUM_RE = /^[0-9][0-9.,]*[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]*(?:°[CFK]?|%)?/;

/** Parse a subscript at s[i] (just after "_"): {…} or letters/digits with optional ",more". */
function subAt(s: string, i: number): [string, number] | undefined {
  if (s[i] === '{') {
    const end = closing(s, i);
    if (end > i) return [s.slice(i + 1, end), end + 1];
  }
  // Letters/digits, or one Greek letter: in c_vΔT the subscript is "v", and ΔT follows.
  const m = /^(?:[A-Za-z0-9]+(?:,[A-Za-z0-9]+)*|[\u0391-\u03C9]|[\u0E00-\u0E7F]+)/.exec(s.slice(i));
  return m ? [m[0], i + m[0].length] : undefined;
}

/** Parse a superscript at s[i] (just after "^"): (…), {…} or a signed run. */
function supAt(s: string, i: number): [string, number] | undefined {
  if (s[i] === '(' || s[i] === '{') {
    const end = closing(s, i);
    if (end > i) return [s.slice(i + 1, end), end + 1];
  }
  const m = /^[−+-]?[A-Za-z0-9.½\u0391-\u03C9]+/.exec(s.slice(i));
  return m ? [m[0], i + m[0].length] : undefined;
}

function subNodes(s: string): MNode[] {
  // Descriptive subscripts are upright; a lone coordinate or index letter is italic.
  if (/^[xyzn]$/.test(s)) return vars(s);
  return [txt(s)];
}

const upright = (ns: MNode[]): MNode[] =>
  ns.map((n) => (n.t === 'var' ? txt(n.s) : n.t === 'sub' || n.t === 'sup' ? { ...n, c: upright(n.c) } : n));

/** Tokenize a formula into italic variables, upright text, subscripts and superscripts. */
/** Unicode superscript letters (2ⁿ, aᵐ⁺ⁿ, P(1 + r)ᵗ) and what they stand for. */
const SUP_CHARS: Record<string, string> = Object.fromEntries(
  [...'ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᴬᴮᴰᴱᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᴿᵀᵁⱽᵂ⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾'].map((c, i) => [c, [...'abcdefghijklmnoprstuvwxyzABDEGHIJKLMNOPRTUVW0123456789+−=()'][i]!]),
);
const SUP_RUN = /^[ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᴬᴮᴰᴱᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᴿᵀᵁⱽᵂ⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾]+/;

export function parseMath(s: string): MNode[] {
  const out: MNode[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i]!;
    const rest = s.slice(i);
    if (c === '_') {
      const g = subAt(s, i + 1);
      if (g) {
        out.push({ t: 'sub', c: subNodes(g[0]) });
        i = g[1];
        continue;
      }
    }
    if (c === '^') {
      const g = supAt(s, i + 1);
      if (g) {
        out.push({ t: 'sup', c: parseMath(g[0]) });
        i = g[1];
        continue;
      }
    }
    if (c === '{') {
      const end = closing(s, i);
      if (end > i) {
        out.push(...upright(parseMath(s.slice(i + 1, end))));
        i = end + 1;
        continue;
      }
    }
    // A superscript written with Unicode letters is set as a real superscript, so its letters are italic.
    const sup = SUP_RUN.exec(rest)?.[0];
    if (sup && /[A-Za-z]/.test([...sup].map((ch) => SUP_CHARS[ch]).join(''))) {
      out.push({ t: 'sup', c: parseMath([...sup].map((ch) => SUP_CHARS[ch]).join('')) });
      i += sup.length;
      continue;
    }
    const num = NUM_RE.exec(rest);
    if (num && !isLatin(s[i - 1] ?? '')) {
      let j = i + num[0].length;
      let lit = num[0];
      // "9.8 m/s²": a unit after a number and one space stays upright.
      if (s[j] === ' ') {
        const u = UNIT_RE.exec(s.slice(j + 1));
        const after = s[j + 1 + (u?.[0].length ?? 0)] ?? '';
        if (u && isUnit(u[0]) && after !== '_' && after !== '^' && after !== '(') {
          lit += ' ' + u[0];
          j += 1 + u[0].length;
        }
      }
      out.push(txt(lit));
      i = j;
      continue;
    }
    if (c === '°' && /[CFK]/.test(s[i + 1] ?? '') && !isLatin(s[i + 2] ?? '')) {
      out.push(txt(s.slice(i, i + 2)));
      i += 2;
      continue;
    }
    if (isThai(c)) {
      const m = /^[\u0E00-\u0E7F]+/.exec(rest)!;
      out.push(txt(m[0]));
      i += m[0].length;
      continue;
    }
    if (isLatin(c)) {
      // A compound unit with no number before it, led by an unmistakable unit: kg/m³, J/(kg·K) is caught after its number.
      const u = UNIT_RE.exec(rest)?.[0].replace(/\)+$/, '');
      const head = u?.split(/[·/(]/)[0] ?? '';
      if (u && u !== head && UNITS_ANYWHERE.has(head.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+$/, '')) && isUnit(u) && !isLatin(s[i - 1] ?? '')) {
        out.push(txt(u));
        i += u.length;
        continue;
      }
      const m = /^[A-Za-z]+/.exec(rest)!;
      const after = s[i + m[0].length] ?? '';
      out.push(...classifyRun(m[0], s[i - 1] ?? '', /[A-Za-z]/.test(SUP_CHARS[after] ?? '') ? '^' : after));
      i += m[0].length;
      continue;
    }
    if (isGreek(c) || c === 'ħ' || c === 'ℓ') {
      out.push(UPRIGHT_GREEK.has(c) ? txt(c) : { t: 'var', s: c });
      i++;
      continue;
    }
    out.push(txt(c));
    i++;
  }
  return merge(out);
}

function merge(ns: MNode[]): MNode[] {
  const out: MNode[] = [];
  for (const n of ns) {
    const last = out[out.length - 1];
    if (last && n.t === last.t && (n.t === 'txt' || n.t === 'var')) (last as { s: string }).s += (n as { s: string }).s;
    else out.push(n);
  }
  return out;
}

/** True when the text holds notation that needs typesetting outside a formula span. */
export const hasNotation = (s: string) => /[A-Za-z0-9)\u0391-\u03C9]_[A-Za-z0-9{\u0391-\u03C9\u0E00-\u0E7F]|[A-Za-z0-9)]\^[({A-Za-z0-9−+-]/.test(s);

function html(ns: MNode[], key: string): ReactNode[] {
  return ns.map((n, i) => {
    const k = `${key}.${i}`;
    if (n.t === 'txt') return <Fragment key={k}>{n.s}</Fragment>;
    if (n.t === 'var') return <i key={k}>{n.s}</i>;
    if (n.t === 'sub') return <sub key={k}>{html(n.c, k)}</sub>;
    return <sup key={k}>{html(n.c, k)}</sup>;
  });
}

/** A formula, set in the math font. */
export function MathText({ text, className }: { text: string; className?: string }) {
  return <span className={className ? `bk-math ${className}` : 'bk-math'}>{html(parseMath(text), 'm')}</span>;
}

const count = (s: string, c: string) => s.split(c).length - 1;

/** A "word" in prose: a run without spaces or Thai, where a {…} group (R_{ขด}) stays whole. */
const WORD_RE = () => /(?:[^\s\u0E00-\u0E7F{]|\{[^}]*\}|(?<=_)[\u0E00-\u0E7F]+)+/g;

/**
 * Leading and trailing punctuation around a symbol in prose, e.g. "(R_eq)." →
 * "(", "R_eq", ")." A bracket that belongs to the symbol, as in x^(5/3), stays.
 */
export function splitPunct(w: string): [string, string, string] {
  let lead = /^["'“‘[]*/.exec(w)![0];
  let trail = /[\]"'”’,.;:!?]*$/.exec(w.slice(lead.length))![0];
  let core = w.slice(lead.length, w.length - trail.length);
  // A stray bracket whose partner is outside this word.
  while (core.startsWith('(') && count(core, '(') > count(core, ')')) [lead, core] = [lead + '(', core.slice(1)];
  while (core.endsWith(')') && count(core, ')') > count(core, '(')) [core, trail] = [core.slice(0, -1), ')' + trail];
  // Brackets around the whole symbol, "(R_eq)", stay outside the math.
  if (core.startsWith('(') && core.endsWith(')') && nested(core.slice(1, -1))) [lead, core, trail] = [lead + '(', core.slice(1, -1), ')' + trail];
  return [lead, core, trail];
}

/** Brackets open and close in order (never more closes than opens so far). */
function nested(s: string): boolean {
  let depth = 0;
  for (const c of s) {
    if (c === '(') depth++;
    else if (c === ')' && --depth < 0) return false;
  }
  return depth === 0;
}

const RELATIONS = new Set(['=', '≈', '≠', '≤', '≥', '<', '>', '∝']);
const OPERATORS = new Set(['+', '−', '-', '×', '·', '/', '÷', '±', ...RELATIONS]);
/** Short English words that end an equation in prose ("x = 5 or more"). */
const PROSE_WORDS = new Set([
  ...WORDS2, ...WORDS3, 'an', 'at', 'as', 'be', 'do', 'go', 'he', 'it', 'me', 'my', 'no', 'so', 'up', 'us', 'we', 'am', 'are', 'but', 'can',
  'has', 'was', 'yes', 'see', 'who', 'why', 'how', 'its', 'now', 'our', 'own', 'say', 'she', 'too', 'yet', 'may', 'get', 'red', 'big', 'add',
]);
const SYMBOL_LHS =
  /^[ΣΔ]?(?:[A-Za-z\u0391-\u03C9ℓħ]{1,2}|[A-Z]{2,4}|emf|rms)(?:_(?:\{[^}]*\}|[A-Za-z0-9]+(?:,[A-Za-z0-9]+)*|[\u0391-\u03C9]))?[₀-₉ₐ-ₜᵢ-ᵥⱼ]*(?:\^[^\s]+|[²³ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ⁺⁻]+)?['′]?$/;
const RHS_CHARS = /^[A-Za-z0-9\u0391-\u03C9ℓħ_{}₀-₉ₐ-ₜᵢ-ᵥⱼᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᴬᴺ⁺⁰-⁹⁻²³½√()/×·−+±.,'′%°=≈≠≤≥<>∝|^]+$/;

/** The left side of a prose equation: one symbol (ΣF, F_W, v², KE, PV), not a word. */
function symbolLHS(w: string): boolean {
  if (!SYMBOL_LHS.test(w)) return false;
  const letters = w.replace(/^[ΣΔ]/, '').replace(/[_^₀-₉²³'′].*$/, '');
  if (letters.length >= 3) return ABBR.has(letters);
  return letters.length === 1 || !(PROSE_WORDS.has(letters.toLowerCase()) || /^[A-Z][a-z]$/.test(letters));
}

/** A token on the right side of a prose equation: numbers, symbols and units, no English words. */
function symbolRHS(w: string, prev: string): boolean {
  if (OPERATORS.has(w)) return true;
  if (!RHS_CHARS.test(w)) return false;
  const afterNumber = /[0-9]$/.test(prev);
  for (const [i, run] of [...w.matchAll(/[A-Za-z]+/g)].map((m) => [m.index, m[0]] as const)) {
    if (run.length === 1 || ABBR.has(run) || FUNCS.includes(run) || UNITS_ANYWHERE.has(run)) continue;
    if (w[i - 1] === '_' || w[i - 1] === '{') continue; // a subscript
    // u + at, 2as: a product of variables after an operator
    if ((run === 'at' || run === 'as') && OPERATORS.has(prev)) continue;
    if (PROSE_WORDS.has(run.toLowerCase())) return false;
    if (UNITS.has(run) && (afterNumber || /[0-9]/.test(w.slice(0, i)))) continue;
    // "you", "row": a lowercase three-letter run with a vowel is a word, not a product (mgh, nRT)
    if (/^[a-z]{3}$/.test(run) && /[aeiou]/.test(run)) return false;
    if (run.length <= 3 && !/^[A-Z][a-z]+$/.test(run)) continue;
    return false;
  }
  return true;
}

/**
 * Equations written in running text, "ΣF = ma" or "(F_W = mg)": [start, end)
 * of each. The left side is one symbol not after a number (1 N = 1 kg·m/s² is
 * a unit identity), and the right side runs to the first word, Thai text or
 * sentence punctuation.
 */
export function proseEquations(s: string): [number, number][] {
  const words = [...s.matchAll(/\S+/g)].map((m) => ({ w: m[0], at: m.index }));
  const spans: [number, number][] = [];
  for (let i = 1; i < words.length; i++) {
    if (!RELATIONS.has(words[i]!.w) || (spans.length && words[i]!.at < spans[spans.length - 1]![1])) continue;
    const left = words[i - 1]!;
    const [lead, core, trail] = splitPunct(left.w);
    if (trail || !symbolLHS(core) || (i >= 2 && /^[0-9.,×⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+$/.test(words[i - 2]!.w))) continue;
    let end = -1;
    let prev = words[i]!.w;
    let depth = count(core, '(') - count(core, ')');
    for (let j = i + 1; j < words.length; j++) {
      const { w, at } = words[j]!;
      const thai = w.search(/[\u0E00-\u0E7F]/);
      let tok = thai >= 0 ? w.slice(0, thai) : w;
      let stop = thai >= 0;
      // A ")" with no "(" in the equation closes the sentence's bracket: "(v₂ = 2v₁) …".
      for (let k = 0; k < tok.length; k++) {
        if (tok[k] === '(') depth++;
        else if (tok[k] === ')' && --depth < 0) [tok, stop] = [tok.slice(0, k), true];
      }
      if (/[,.;:!?]$/.test(tok)) [tok, stop] = [tok.replace(/[,.;:!?]+$/, ''), true];
      if (!tok || !symbolRHS(tok, prev)) break;
      // "x = −5 y มีได้…": in Thai a lone letter after a number starts the next clause.
      if (/^[A-Za-z]$/.test(tok) && /[0-9]$/.test(prev) && /^[\u0E00-\u0E7F]/.test(words[j + 1]?.w ?? '')) break;
      end = at + tok.length;
      prev = tok;
      if (stop) break;
    }
    if (end < 0) continue;
    let text = s.slice(left.at + lead.length, end);
    // A closing bracket that belongs to the sentence: "(F_W = mg)".
    while (text.endsWith(')') && count(text, ')') > count(text, '(')) text = text.slice(0, -1);
    // An aside that opens and runs on: "KE ≈ pc (the particle …)".
    while (count(text, '(') > count(text, ')')) text = text.slice(0, text.lastIndexOf('(')).trimEnd();
    text = text.replace(/[,.;:]+$/, '');
    if (!text.includes(' ') || OPERATORS.has(text.slice(-1)) || RELATIONS.has(text.split(' ').pop()!)) continue;
    spans.push([left.at + lead.length, left.at + lead.length + text.length]);
  }
  return spans;
}

/** Words in plain text that hold "_" or "^" (u_A, 3^x), each typeset alone. */
function symbolWords(s: string, key: string): ReactNode[] {
  if (!hasNotation(s)) return [s];
  const out: ReactNode[] = [];
  // A "word" here is a run without spaces or Thai; leading/trailing punctuation stays outside.
  const re = WORD_RE();
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(s))) {
    if (!hasNotation(m[0])) continue;
    const [lead, core, trail] = splitPunct(m[0]);
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(lead, <MathText key={`${key}~${n++}`} text={core} />, trail);
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

/**
 * Plain text that may mention symbols: equations between symbols ("ΣF = ma")
 * and words that hold "_" or "^" (u_A, 3^x) are typeset; everything else is
 * left as it is (in English "a" may be the article, so a bare letter on its
 * own stays upright).
 */
export function proseNodes(s: string, key: string): ReactNode[] {
  const spans = proseEquations(s);
  if (!spans.length) return symbolWords(s, key);
  const out: ReactNode[] = [];
  let last = 0;
  spans.forEach(([a, b], n) => {
    if (a > last) out.push(...symbolWords(s.slice(last, a), `${key}w${n}`));
    out.push(<MathText key={`${key}=${n}`} text={s.slice(a, b)} />);
    last = b;
  });
  if (last < s.length) out.push(...symbolWords(s.slice(last), `${key}w$`));
  return out;
}

/** SVG text with subscripts, superscripts and italic variables (for figure labels). */
export function svgMath(text: string, size: number): ReactNode[] {
  const out: ReactNode[] = [];
  let dy = 0; // a shift waiting for the next glyph (an empty tspan's dy is not reliable)
  const put = (key: string, s: string, scale: number, italic: boolean) => {
    out.push(
      <tspan
        key={key}
        dy={dy || undefined}
        fontSize={scale === 1 ? undefined : `${Math.round(size * scale)}px`}
        fontStyle={italic ? 'italic' : undefined}
        fontFamily={italic ? MATH_FONT : undefined}
      >
        {s}
      </tspan>,
    );
    dy = 0;
  };
  const walk = (ns: MNode[], scale: number, key: string) => {
    ns.forEach((n, i) => {
      const k = `${key}.${i}`;
      if (n.t === 'txt' || n.t === 'var') put(k, n.s, scale, n.t === 'var');
      else {
        const shift = (n.t === 'sub' ? 0.3 : -0.42) * size * scale;
        dy += shift;
        walk(n.c, scale * 0.72, k);
        dy -= shift;
      }
    });
  };
  walk(parseMath(text), 1, 's');
  if (dy) put('s.end', '\u200B', 1, false);
  return out;
}

/**
 * A short label that is a symbol or a formula as a whole ("F", "mg", "F₁",
 * "m = −s_i/s_o"), not a phrase: figures typeset these entirely.
 */
export const looksMath = (s: string) => {
  if (isUnit(s) || /^[A-Z][a-z]{2}$/.test(s)) return false; // a unit ("ft") or a word ("Now", "Yaw")
  const thai = /[\u0E00-\u0E7F]/.test(s);
  return (
    (!thai && /^[A-Za-z\u0391-\u03C9]{1,3}[′'₀-₉²³]*$/.test(s)) || (/ = |[=<>]/.test(s) && s.length <= 60) || (!thai && hasNotation(s) && !/\s/.test(s))
  );
};

/** Figure text (SVG): a whole formula, or a phrase with a few symbols in it. */
export function svgText(s: string, size: number): ReactNode[] {
  if (looksMath(s)) return svgMath(s, size);
  if (!hasNotation(s)) return [s];
  const out: ReactNode[] = [];
  const re = WORD_RE();
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(s))) {
    if (!hasNotation(m[0])) continue;
    if (m.index > last) out.push(<tspan key={`p${n}`}>{s.slice(last, m.index)}</tspan>);
    out.push(<tspan key={`m${n++}`}>{svgMath(m[0], size)}</tspan>);
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(<tspan key="end">{s.slice(last)}</tspan>);
  return out;
}

/** Figure text (HTML): a whole formula in the math font, or a phrase with symbols typeset. */
export function htmlText(s: string, key = 'h'): ReactNode {
  return looksMath(s) ? <MathText text={s} /> : <>{proseNodes(s, key)}</>;
}

export const MATH_FONT = "'STIX Two Text', 'Anuphan', 'Times New Roman', serif";
