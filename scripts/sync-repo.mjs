// Henter de nyeste filer fra Bilabonnement-repoet ind i træningen.
//
//   npm run sync -- ../Projekt3_gruppe_4
//
// 1. Kopierer createDB.sql og initData.sql til src/data/sql/.
// 2. Bygger kodeudsnittene til quizzen (src/data/generated/code-snippets.json) ud fra
//    ankrene i src/data/quiz/code-refs.json. Linjenumre følger automatisk med.
// 3. Skriver hvilke kodeudsnit der har ændret indhold, så spørgsmålene kan gennemgås.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const repo = process.argv[2];
if (!repo || !fs.existsSync(path.join(repo, 'src'))) {
  console.error('Brug: npm run sync -- <sti til Bilabonnement-repoet>');
  process.exit(1);
}
const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const sqlDir = path.join(repo, 'src/main/resources/templates/SQLQueries');
for (const f of ['createDB.sql', 'initData.sql']) {
  fs.copyFileSync(path.join(sqlDir, f), path.join(root, 'src/data/sql', f));
  console.log(`Kopieret ${f}`);
}

const files = walk(path.join(repo, 'src'));
const refs = JSON.parse(fs.readFileSync(path.join(root, 'src/data/quiz/code-refs.json'), 'utf8'));
const outFile = path.join(root, 'src/data/generated/code-snippets.json');
const before = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : {};
const out = {};
const problems = [];
const changed = [];

for (const [id, ref] of Object.entries(refs)) {
  try {
    out[id] = { caption: ref.caption, parts: ref.parts.map(extract) };
    const hash = h => crypto.createHash('sha1').update(JSON.stringify(h?.parts?.map(p => p.code) ?? null)).digest('hex');
    if (before[id] && hash(before[id]) !== hash(out[id])) changed.push(id);
  } catch (e) {
    problems.push(`${id}: ${e.message}`);
  }
}

fs.writeFileSync(outFile, JSON.stringify(out, null, 1) + '\n');
console.log(`Kodeudsnit: ${Object.keys(out).length} skrevet til src/data/generated/code-snippets.json`);
if (changed.length) console.log(`Ændret indhold (gennemgå spørgsmålene): ${changed.join(', ')}`);
if (problems.length) {
  console.error('Kunne ikke finde:\n  ' + problems.join('\n  '));
  process.exit(1);
}

// ---------- hjælpere ----------
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}

function findFile(name) {
  const hits = files.filter(f => f.replaceAll('\\', '/').endsWith('/' + name));
  if (hits.length !== 1) throw new Error(`${name} findes ${hits.length} gange i repoet`);
  return hits[0];
}

// Et kodeudsnit: fra linjen med `start`, enten `lines` linjer, til linjen med `end`,
// eller (Java) til metodens afsluttende krølleparentes. `before` tager linjer over ankeret med.
function extract(part) {
  const file = findFile(part.file);
  const src = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const at = src.findIndex(l => norm(l).startsWith(norm(part.start)));
  if (at < 0) throw new Error(`"${part.start}" ikke fundet i ${part.file}`);
  const from = at - (part.before ?? 0);   // fx en @Test-linje over metoden
  let to;
  if (part.lines) to = from + part.lines - 1;
  else if (part.end) {
    to = src.findIndex((l, i) => i > at && norm(l).startsWith(norm(part.end)));
    if (to < 0) throw new Error(`slut "${part.end}" ikke fundet i ${part.file}`);
  } else to = closingBrace(src, at);
  const lines = src.slice(from, to + 1);
  const indent = Math.min(...lines.filter(l => l.trim()).map(l => l.match(/^\s*/)[0].length));
  const lang = file.endsWith('.java') ? 'java' : file.endsWith('.sql') ? 'sql' : file.endsWith('.css') ? 'css' : 'html';
  return {
    lang,
    code: lines.map(l => l.slice(indent)).join('\n').replace(/\s+$/, ''),
    start: from + 1,
    fields: lang === 'java' ? javaFields(src) : [],
  };
}

function closingBrace(src, from) {
  let depth = 0, seen = false;
  for (let i = from; i < src.length; i++) {
    const line = src[i].replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])'|\/\/.*$/g, '');
    for (const ch of line) {
      if (ch === '{') { depth++; seen = true; }
      if (ch === '}') depth--;
    }
    if (seen && depth === 0) return i;
    if (!seen && /;\s*$/.test(line)) return i;   // en enkelt erklæring, fx et felt
  }
  throw new Error('ingen afsluttende }');
}

function javaFields(src) {
  const names = new Set();
  for (const l of src) {
    const m = l.match(/^\s*(?:private|protected|public)\s+(?:static\s+)?(?:final\s+)?[\w<>\[\], .?]+\s+(\w+)\s*(?:=[^(]*)?;/);
    if (m) names.add(m[1]);
  }
  return [...names];
}
