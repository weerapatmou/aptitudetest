// Convert the Picture Grammar site (English-Grammar/site, plain JS that calls GG.add) into data the
// React port reads: src/english/content/{th,en}/<file>.json, catalog.json and staging.json.
// Usage: node scripts/english-import.mjs   (run from the repo root)
// Reads only English-Grammar/site. Book page numbers are dropped from the catalog.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const site = path.join(root, 'English-Grammar', 'site');
const out = path.join(root, 'src', 'english', 'content');
const FILES = ['s1', 's2', 's3', 's4', 's5', 's6', 's7a', 's7b', 's8'];

function run(file, ctx) {
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
}

function write(rel, data) {
  const p = path.join(out, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 1) + '\n');
}

// catalog + staging
const winCtx = vm.createContext({ window: {} });
run(path.join(site, 'assets', 'catalog.js'), winCtx);
run(path.join(site, 'assets', 'staging-a.js'), winCtx);
run(path.join(site, 'assets', 'staging-b.js'), winCtx);
const catalog = winCtx.window.GG_CATALOG.map((s) => ({
  ...s,
  lessons: s.lessons.map(({ id, title }) => ({ id, title })),
}));
write('catalog.json', catalog);
write('staging.json', winCtx.window.GG_STAGING);

// lessons
let total = 0;
for (const lang of ['th', 'en']) {
  for (const f of FILES) {
    const lessons = [];
    const ctx = vm.createContext({ GG: { add: (l) => lessons.push(l) }, window: {} });
    run(path.join(site, 'lessons', lang === 'en' ? 'en' : '', f + '.js'), ctx);
    write(path.join(lang, f + '.json'), JSON.parse(JSON.stringify(lessons)));
    total += lessons.length;
  }
}
console.log(`catalog: ${catalog.length} stages · lessons written: ${total}`);
