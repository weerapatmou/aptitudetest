// Pictures for Picture Vocab from いらすとや (irasutoya.com).
//
// The site is free with no ads or payments. That is what lets it use いらすとや without the 20-picture
// limit, which applies to commercial use. Read https://www.irasutoya.com/p/faq.html before running this,
// and again if the site ever adds ads or payments.
//
// Step 1  node scripts/vocab-images.mjs search [packId]
//         For every card without a picture, search いらすとや with the card's `jp` words (its public
//         Blogger feed, one request a second) and write scripts/out/vocab-candidates.html.
//         Open that page, click the best picture for each card (or "None: make with AI"), and
//         press "Save choices" to download vocab-picks.json.
// Step 2  node scripts/vocab-images.mjs apply path/to/vocab-picks.json
//         Download each chosen picture once (480px), save it as public/vocab/<id>.<ext>, and write
//         img / by / src into the card's JSON. Cards marked for AI go to scripts/out/vocab-ai-todo.json
//         with a ready-made prompt.
// Run from the repo root. Pictures are served from the site, never hotlinked.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const vocabDir = path.join(root, 'src', 'english', 'vocab');
const outDir = path.join(root, 'scripts', 'out');
const pubDir = path.join(root, 'public', 'vocab');
const FEED = 'https://www.irasutoya.com/feeds/posts/summary';
const UA = 'Mozilla/5.0 (vocab picture picker; personal study site)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const packFiles = () => fs.readdirSync(vocabDir).filter((f) => f.endsWith('.json') && f !== 'catalog.json');
const readPack = (f) => JSON.parse(fs.readFileSync(path.join(vocabDir, f), 'utf8'));
const writePack = (f, data) => fs.writeFileSync(path.join(vocabDir, f), JSON.stringify(data, null, 1) + '\n');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Blogger image URLs carry their size in the path (/s72-c/, /s400/ or =s400); ask for `size` px. */
const sized = (url, size) => url.replace(/\/s\d+(-c)?\//, `/s${size}/`).replace(/=s\d+(-c)?$/, `=s${size}`);

async function search(words) {
  const url = `${FEED}?alt=json&max-results=8&q=${encodeURIComponent(words)}`;
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${res.status} for ${words}`);
  const data = await res.json();
  return (data.feed?.entry ?? [])
    .map((e) => ({
      title: e.title?.$t ?? '',
      post: (e.link ?? []).find((l) => l.rel === 'alternate')?.href ?? '',
      thumb: e.media$thumbnail?.url ?? '',
    }))
    .filter((x) => x.thumb && x.post);
}

async function cmdSearch(only) {
  const cards = [];
  for (const f of packFiles()) {
    const p = readPack(f);
    if (only && p.id !== only) continue;
    for (const c of p.cards) if (!c.img) cards.push({ pack: p.id, ...c });
  }
  console.log(`searching いらすとや for ${cards.length} cards…`);
  const rows = [];
  for (const [i, c] of cards.entries()) {
    let found = [];
    try {
      found = await search(c.jp);
      // fall back to the first search word alone if the full phrase finds nothing
      if (!found.length && c.jp.includes(' ')) {
        await sleep(1000);
        found = await search(c.jp.split(' ')[0]);
      }
    } catch (err) {
      console.warn(`  ${c.id}: ${err.message}`);
    }
    rows.push({ c, found });
    process.stdout.write(`\r  ${i + 1}/${cards.length}`);
    await sleep(1000);
  }
  console.log();
  fs.mkdirSync(outDir, { recursive: true });
  const html = `<!doctype html><meta charset="utf-8"><title>Pick vocab pictures</title>
<style>
body{font:15px system-ui,sans-serif;margin:24px;color:#1b2433;background:#f6f8fb}
section{background:#fff;border:1px solid #dde3ec;border-radius:14px;padding:14px 16px;margin:0 0 14px}
h2{font-size:17px;margin:0}.en{color:#4a5878;margin:2px 0 10px}.grid{display:flex;flex-wrap:wrap;gap:8px}
label{display:flex;flex-direction:column;align-items:center;width:150px;font-size:11px;color:#4a5878;cursor:pointer;border:2px solid transparent;border-radius:10px;padding:4px}
label:has(input:checked){border-color:#1667d9;background:#eef4fb}label img{width:140px;height:140px;object-fit:contain;background:#fff}
input{margin:4px}.none{justify-content:center;height:150px}
#bar{position:sticky;bottom:0;background:#fff;border-top:1px solid #dde3ec;padding:12px;display:flex;gap:12px;align-items:center}
button{font:inherit;padding:8px 16px;border-radius:10px;border:0;background:#1667d9;color:#fff;cursor:pointer}
</style>
<h1>Pick a picture for each word</h1>
<p>Click the picture that shows the sentence best. Skip a card to decide later. "None" sends it to the AI list.</p>
${rows
  .map(
    ({ c, found }) => `<section data-id="${esc(c.id)}"><h2>${esc(c.word)} <small>(${esc(c.pack)} · ${esc(c.jp)})</small></h2>
<p class="en">${esc(c.en.replace(/[[\]]/g, ''))}</p><div class="grid">
${found
  .map(
    (x) => `<label title="${esc(x.title)}"><img loading="lazy" src="${esc(sized(x.thumb, 200))}" alt=""><span>${esc(x.title)}</span>
<input type="radio" name="${esc(c.id)}" value="${esc(JSON.stringify({ img: sized(x.thumb, 480), src: x.post }))}"></label>`,
  )
  .join('')}
<label class="none"><span>None: make with AI</span><input type="radio" name="${esc(c.id)}" value="${esc(JSON.stringify({ ai: true }))}"></label>
</div></section>`,
  )
  .join('\n')}
<div id="bar"><button id="save">Save choices</button><span id="count"></span></div>
<script>
const count = () => document.getElementById('count').textContent = document.querySelectorAll('input:checked').length + ' chosen';
document.addEventListener('change', count); count();
document.getElementById('save').onclick = () => {
  const picks = {};
  document.querySelectorAll('input:checked').forEach((i) => picks[i.name] = JSON.parse(i.value));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(picks, null, 1)], { type: 'application/json' }));
  a.download = 'vocab-picks.json';
  a.click();
};
</script>`;
  const file = path.join(outDir, 'vocab-candidates.html');
  fs.writeFileSync(file, html);
  const empty = rows.filter((r) => !r.found.length).length;
  console.log(`wrote ${path.relative(root, file)} (${empty} cards found nothing: pick "None" for those)`);
}

const aiPrompt = (c) =>
  `Simple Japanese free-clipart style illustration, thick soft outline, flat pastel colours, plain white background, ` +
  `one or two cute characters, no text, no letters. Scene: ${c.en.replace(/[[\]]/g, '')} (the word "${c.word}": ${c.def}).`;

async function cmdApply(file) {
  if (!file) throw new Error('usage: node scripts/vocab-images.mjs apply vocab-picks.json');
  const picks = JSON.parse(fs.readFileSync(file, 'utf8'));
  fs.mkdirSync(pubDir, { recursive: true });
  const aiTodo = [];
  let saved = 0;
  for (const f of packFiles()) {
    const p = readPack(f);
    let changed = false;
    for (const c of p.cards) {
      const pick = picks[c.id];
      if (!pick) continue;
      if (pick.ai) {
        aiTodo.push({ id: c.id, pack: p.id, word: c.word, prompt: aiPrompt(c), save: `public/vocab/${c.id}.png` });
        continue;
      }
      const url = String(pick.img);
      if (!/^https:\/\/[a-z0-9.-]*(googleusercontent\.com|blogger\.com|bp\.blogspot\.com)\//.test(url)) {
        console.warn(`  ${c.id}: skipped, not a いらすとや/Blogger image URL`);
        continue;
      }
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!res.ok) {
        console.warn(`  ${c.id}: ${res.status}`);
        continue;
      }
      const type = res.headers.get('content-type') ?? '';
      const ext = type.includes('jpeg') ? 'jpg' : type.includes('webp') ? 'webp' : 'png';
      fs.writeFileSync(path.join(pubDir, `${c.id}.${ext}`), Buffer.from(await res.arrayBuffer()));
      c.img = `vocab/${c.id}.${ext}`;
      c.by = 'irasutoya';
      c.src = String(pick.src);
      changed = true;
      saved++;
      process.stdout.write(`\r  saved ${saved}`);
      await sleep(500);
    }
    if (changed) writePack(f, p);
  }
  console.log();
  if (aiTodo.length) {
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'vocab-ai-todo.json'), JSON.stringify(aiTodo, null, 1) + '\n');
    console.log(`${aiTodo.length} cards for AI pictures: scripts/out/vocab-ai-todo.json`);
  }
  console.log(`done: ${saved} pictures saved to public/vocab. Run the vocab content test next.`);
}

/** After an AI picture is saved as public/vocab/<id>.png, mark the card. */
function cmdMarkAi() {
  let n = 0;
  for (const f of packFiles()) {
    const p = readPack(f);
    let changed = false;
    for (const c of p.cards) {
      if (c.img) continue;
      for (const ext of ['png', 'webp', 'jpg']) {
        if (fs.existsSync(path.join(pubDir, `${c.id}.${ext}`))) {
          c.img = `vocab/${c.id}.${ext}`;
          c.by = 'ai';
          changed = true;
          n++;
          break;
        }
      }
    }
    if (changed) writePack(f, p);
  }
  console.log(`marked ${n} AI pictures`);
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === 'search') await cmdSearch(arg);
else if (cmd === 'apply') await cmdApply(arg);
else if (cmd === 'mark-ai') cmdMarkAi();
else console.log('usage: node scripts/vocab-images.mjs search [packId] | apply vocab-picks.json | mark-ai');
