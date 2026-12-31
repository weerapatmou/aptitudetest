// How much of the word list in vocab-source/ (gitignored) Picture Vocab covers.
//
//   node scripts/vocab-coverage.mjs             totals by level
//   node scripts/vocab-coverage.mjs --missing   also list the words still missing
//   node scripts/vocab-coverage.mjs --missing A1 --limit 300
//
// A card covers an entry when its `word` is the entry's word (case ignored). A
// word listed more than once (different meanings) needs that many cards.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const listFile = path.join(root, 'vocab-source', 'oxford5000.json');
if (!fs.existsSync(listFile)) {
  console.error('No word list at vocab-source/oxford5000.json (it is kept out of git).');
  process.exit(1);
}
const list = JSON.parse(fs.readFileSync(listFile, 'utf8'));
const dir = path.join(root, 'src/english/vocab');
const cards = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith('.json') && f !== 'catalog.json')
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).cards);

// The list came from a PDF: odd spaces and curly quotes are not differences.
const norm = (w) => w.toLowerCase().replace(/[\u00a0\u202f]/g, ' ').replace(/[\u2018\u2019]/g, "'").trim();
const have = new Map();
for (const c of cards) {
  const k = norm(c.word);
  have.set(k, (have.get(k) ?? 0) + 1);
}
const used = new Map();
const rows = list.map((e) => {
  const k = norm(e.word);
  const n = (used.get(k) ?? 0) + 1;
  used.set(k, n);
  return { ...e, covered: (have.get(k) ?? 0) >= n };
});

const args = process.argv.slice(2);
const showMissing = args.includes('--missing');
const level = args.find((a) => /^(A1|A2|B1|B2|C1)$/.test(a));
const limit = Number(args[args.indexOf('--limit') + 1]) || Infinity;

let total = 0;
let done = 0;
for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1']) {
  const r = rows.filter((x) => x.level === lv);
  const d = r.filter((x) => x.covered).length;
  total += r.length;
  done += d;
  console.log(`${lv}: ${d} / ${r.length}`);
}
console.log(`all: ${done} / ${total} (${((done / total) * 100).toFixed(1)}%), ${cards.length} cards`);
if (showMissing) {
  const miss = rows.filter((x) => !x.covered && (!level || x.level === level)).slice(0, limit);
  console.log(miss.map((x) => `${x.level} ${x.word}${x.sense ? ` (${x.sense})` : ''} — ${x.pos}`).join('\n'));
}
