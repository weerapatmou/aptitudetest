// Checks Picture Vocab source rows quickly, without the app: field count, one
// [marked] word, and that every scene names known figures, poses, points and
// props. (The vitest suite renders every scene too; this is the fast check
// while writing.)
//
//   node scripts/vocab-lint.mjs                   all files in src/english/vocab/src
//   node scripts/vocab-lint.mjs 10-a1-01.txt …    only these files
//   node scripts/vocab-lint.mjs --props           list every prop name
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vdir = path.join(root, 'src/english/vocab');
const srcDir = path.join(vdir, 'src');

/** The keys of `export const NAME … = {` blocks in a props file. */
function keysOf(file, names) {
  const text = fs.readFileSync(path.join(vdir, file), 'utf8');
  const out = new Set();
  for (const name of names) {
    const start = text.indexOf(`export const ${name}`);
    if (start < 0) continue;
    const next = text.indexOf('\nexport ', start + 10);
    const block = text.slice(start, next < 0 ? undefined : next);
    for (const m of block.matchAll(/^ {2}([a-z_0-9]+): /gm)) out.add(m[1]);
  }
  return out;
}
const PROPS = new Set([...keysOf('props.tsx', ['PROPS', 'FX']), ...keysOf('props2.tsx', ['MORE'])]);
const COLORED = keysOf('props2.tsx', ['COLORED']);
if (process.argv.includes('--props')) {
  console.log([...PROPS].sort().join(' '));
  console.log(`\ncoloured (name-rrggbb): ${[...COLORED].join(' ')}`);
  process.exit(0);
}
const isProp = (n) => PROPS.has(n) || (/^([a-z]+)-[0-9a-f]{6}$/.test(n) && COLORED.has(n.split('-')[0]));

const DESIGNS = new Set(['f1', 'f2', 'f3', 'f4', 'f5', 'm1', 'm2', 'm3', 'm4', 'm5', 'om', 'od']);
const MOODS = new Set(['neutral', 'happy', 'laugh', 'surprised', 'curious', 'thinking', 'sorry', 'annoyed', 'worried', 'excited']);
const FACES = new Set(['sleep', 'dizzy', 'cry', 'wink', 'gloom']);
const ARMS = new Set(['down', 'up', 'wave', 'point', 'out', 'shrug', 'hold', 'holdR', 'chest', 'face', 'phone']);
const PRESETS = new Set(['c', 'l', 'r', 'sc', 'sl', 'sr']);
const POINTS = new Set(['hR', 'hL', 'hC', 'top', 'side', 'eyes', 'mouth', 'head', 'belly', 'knee', 'feet']);
const NUM = /^-?\d+(\.\d+)?$/;

function sceneErrors(line) {
  const err = [];
  const bar = line.indexOf('|');
  const figs = (bar < 0 ? line : line.slice(0, bar)).trim();
  const items = bar < 0 ? '' : line.slice(bar + 1).trim();
  const nf = figs ? figs.split(',').length : 0;
  if (figs)
    for (const raw of figs.split(',')) {
      const t = raw.trim().replace(/!$/, '');
      const [head, turn] = t.split('~');
      if (turn !== undefined && !NUM.test(turn)) err.push(`bad turn in ${raw}`);
      const [kinds, at] = head.split('@');
      const [d, ...rest] = kinds.split(':');
      if (!DESIGNS.has(d)) err.push(`unknown figure ${d}`);
      for (const k of rest) if (!MOODS.has(k) && !FACES.has(k) && !ARMS.has(k)) err.push(`unknown figure part ${k}`);
      if (at !== undefined && !PRESETS.has(at) && !(at.split('/').length === 3 && at.split('/').every((x) => NUM.test(x)))) err.push(`bad place ${at}`);
    }
  for (let tok of items.split(/\s+/).filter(Boolean)) {
    if (/^#[0-9a-fA-F]{6}$/.test(tok)) continue;
    if (tok.startsWith('^')) tok = tok.slice(1);
    const m = /^([^@]+)@([^*~]+)(?:\*(-?[\d.]+))?(?:~(-?[\d.]+))?$/.exec(tok);
    if (!m) {
      err.push(`bad item ${tok}`);
      continue;
    }
    const [, name, where] = m;
    if (!name.startsWith('t:') && !isProp(name)) err.push(`unknown prop ${name}`);
    const parts = where.split('/');
    if (NUM.test(parts[0])) {
      if (parts.length !== 2 || !NUM.test(parts[1])) err.push(`bad point ${where}`);
      else {
        const [x, y] = parts.map(Number);
        if (x < -30 || x > 230 || y < -30 || y > 230) err.push(`off canvas ${tok}`);
      }
    } else {
      const pm = /^([a-zA-Z]+)(\d?)$/.exec(parts[0]);
      if (!pm || !POINTS.has(pm[1])) err.push(`unknown point ${parts[0]}`);
      else if (Number(pm[2] || 0) >= nf) err.push(`point ${parts[0]} names a figure that is not there`);
      if (parts.length !== 1 && !(parts.length === 3 && NUM.test(parts[1]) && NUM.test(parts[2]))) err.push(`bad offset ${where}`);
    }
  }
  return err;
}

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const files = args.length ? args.map((a) => path.basename(a)) : fs.readdirSync(srcDir).filter((f) => f.endsWith('.txt')).sort();
let n = 0;
const problems = [];
const words = new Map();
for (const file of files) {
  fs.readFileSync(path.join(srcDir, file), 'utf8')
    .split(/\r?\n/)
    .forEach((raw, i) => {
      const line = raw.trim();
      if (!line || line.startsWith('//') || line.startsWith('#')) return;
      const at = `${file}:${i + 1}`;
      const f = line.split('|');
      if (f.length < 11) return problems.push(`${at}: ${f.length} fields, need 11`);
      n++;
      const [id, word, , en] = f;
      if ((en.match(/\[/g) ?? []).length !== 1 || !/\[[^\]]+\]/.test(en)) problems.push(`${at}: ${id} needs exactly one [marked] word`);
      if (!/^[a-z0-9-]{1,40}$/.test(id)) problems.push(`${at}: id ${id} must be lower-case a-z, 0-9 and -`);
      if (words.has(id)) problems.push(`${at}: id ${id} also at ${words.get(id)}`);
      words.set(id, at);
      for (const e of sceneErrors(f.slice(10).join('|').trim())) problems.push(`${at}: ${id}: ${e}`);
      if (!word.trim()) problems.push(`${at}: ${id} has no word`);
    });
}
console.log(problems.slice(0, 80).join('\n'));
console.log(`${n} rows, ${problems.length} problem(s)`);
process.exit(problems.length ? 1 : 0);
