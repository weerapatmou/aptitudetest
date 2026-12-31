// Builds Picture Vocab from its source text.
//
//   node scripts/vocab-build.mjs          write src/english/vocab/<pack>.json + catalog.json
//   node scripts/vocab-build.mjs --check  only report whether they are up to date
//
// Source: src/english/vocab/src/*.txt, read in file-name order. In a file
// (a section header seen again in a later file continues that section):
//   # section-id | Title | Thai title
//   ## pack-id | Title | Thai title | emoji | #background
//   id|word|pos|sentence with [the word] marked|meaning|Thai hint|partner;partner|your-turn prompt|emoji|picture search words|scene
// The scene is the rest of the line (it contains "|" itself); see parseScene in
// src/english/vocab/art.tsx. Blank lines and lines starting with // are skipped.
// A picture chosen with scripts/vocab-images.mjs (img, by, src) is kept.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'src/english/vocab');
const srcDir = path.join(dir, 'src');
const check = process.argv.includes('--check');

const SLUG = /^[a-z0-9-]{1,40}$/;
const problems = [];
const sections = [];
const packs = [];
const ids = new Map();

for (const file of fs.readdirSync(srcDir).filter((f) => f.endsWith('.txt')).sort()) {
  const lines = fs.readFileSync(path.join(srcDir, file), 'utf8').split(/\r?\n/);
  let section = null;
  let pack = null;
  lines.forEach((raw, n) => {
    const line = raw.trim();
    const at = `${file}:${n + 1}`;
    if (!line || line.startsWith('//')) return;
    if (line.startsWith('## ')) {
      const [id, title, th, emoji, bg] = line.slice(3).split('|').map((s) => s.trim());
      if (!section) problems.push(`${at}: pack before any section`);
      if (!SLUG.test(id ?? '')) problems.push(`${at}: bad pack id ${id}`);
      if (packs.some((p) => p.id === id)) problems.push(`${at}: pack ${id} twice`);
      if (!/^#[0-9a-f]{6}$/i.test(bg ?? '')) problems.push(`${at}: pack ${id} needs a #background`);
      pack = { id, title, th, emoji, bg, section: section?.id, cards: [] };
      packs.push(pack);
      section?.packs.push(pack);
      return;
    }
    if (line.startsWith('# ')) {
      const [id, title, th] = line.slice(2).split('|').map((s) => s.trim());
      if (!SLUG.test(id ?? '')) problems.push(`${at}: bad section id ${id}`);
      // A section may go on in a later file: repeat its header line there.
      section = sections.find((s) => s.id === id);
      if (!section) {
        section = { id, title, th, packs: [] };
        sections.push(section);
      }
      pack = null;
      return;
    }
    const f = line.split('|');
    if (f.length < 11) return problems.push(`${at}: ${f.length} fields, need 11`);
    const [id, word, pos, en, def, th, col, you, emoji, jp] = f.map((s) => s.trim());
    const art = f.slice(10).join('|').trim();
    if (!pack) return problems.push(`${at}: card before any pack`);
    if (!SLUG.test(id)) problems.push(`${at}: bad card id ${id}`);
    if (ids.has(id)) problems.push(`${at}: card ${id} also at ${ids.get(id)}`);
    ids.set(id, at);
    if ((en.match(/\[/g) ?? []).length !== 1 || !/\[[^\]]+\]/.test(en)) problems.push(`${at}: ${id} needs exactly one [marked] word`);
    for (const [k, v] of Object.entries({ word, pos, def, th, you, emoji, art })) if (!v) problems.push(`${at}: ${id} has no ${k}`);
    const partners = col.split(';').map((s) => s.trim()).filter(Boolean);
    if (partners.length < 2) problems.push(`${at}: ${id} needs 2+ partners`);
    const card = { id, word, pos, en, def, th, col: partners, you, emoji, art };
    if (jp) card.jp = jp;
    pack.cards.push(card);
  });
}
for (const p of packs) if (!p.cards.length) problems.push(`pack ${p.id} has no cards`);

// Packs of one section written in different files can share a title: show
// them side by side, numbered ("People and family 2").
for (const sec of sections) {
  const order = [...new Set(sec.packs.map((p) => p.title))];
  sec.packs.sort((a, b) => order.indexOf(a.title) - order.indexOf(b.title));
  for (const title of order) {
    const same = sec.packs.filter((p) => p.title === title);
    if (same.length > 1) same.forEach((p, i) => ((p.title = `${title} ${i + 1}`), (p.th = `${p.th} ${i + 1}`)));
  }
}

// Keep pictures chosen with scripts/vocab-images.mjs.
const KEEP = ['img', 'by', 'src'];
const outputs = new Map();
for (const p of packs) {
  const file = path.join(dir, `${p.id}.json`);
  if (fs.existsSync(file)) {
    const old = JSON.parse(fs.readFileSync(file, 'utf8'));
    const byId = new Map((old.cards ?? []).map((c) => [c.id, c]));
    for (const c of p.cards) for (const k of KEEP) if (byId.get(c.id)?.[k]) c[k] = byId.get(c.id)[k];
  }
  outputs.set(file, JSON.stringify(p, null, 1) + '\n');
}
const catalog = {
  sections: sections.map((s) => ({
    id: s.id,
    title: s.title,
    th: s.th,
    packs: s.packs.map((p) => ({ id: p.id, title: p.title, th: p.th, emoji: p.emoji, bg: p.bg, n: p.cards.length, cover: p.cards[0]?.art ?? '' })),
  })),
  where: Object.fromEntries(packs.flatMap((p) => p.cards.map((c) => [c.id, p.id]))),
};
outputs.set(path.join(dir, 'catalog.json'), JSON.stringify(catalog) + '\n');

if (problems.length) {
  console.error(problems.slice(0, 60).join('\n'));
  console.error(`${problems.length} problem(s); nothing written.`);
  process.exit(1);
}
const stale = [...outputs].filter(([file, text]) => !fs.existsSync(file) || fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') !== text).map(([f]) => path.relative(root, f));
const strays = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !outputs.has(path.join(dir, f)));
if (check) {
  if (stale.length || strays.length) {
    console.error(`out of date: ${[...stale, ...strays.map((s) => `${s} (no source)`)].join(', ')}\nrun: node scripts/vocab-build.mjs`);
    process.exit(1);
  }
  console.log(`up to date: ${packs.length} packs, ${ids.size} cards`);
} else {
  for (const [file, text] of outputs) if (stale.includes(path.relative(root, file))) fs.writeFileSync(file, text);
  if (strays.length) console.warn(`no source for: ${strays.join(', ')} (delete them by hand)`);
  console.log(`${sections.length} sections, ${packs.length} packs, ${ids.size} cards; wrote ${stale.length} file(s)`);
}
