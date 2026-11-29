#!/usr/bin/env node
// Builds docs/specs/design/demo/data/<name>.js from content/ (never hand-written).
// Usage: node tools/build-demo-data.mjs vocab
// vocab → window.REAL.vocab = { parts, roots, collocations, phrasal } (manifest) + window.REAL['vocab-N'] = { groups, entries } (each file <= 3 MB,
//         groups in level order; the demo loads the manifest, then every part, and merges them); entry id = "lemma:pos".
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'docs/specs/design/demo/data');
const MAX = 3 * 1024 * 1024;
const jsonl = (f) => fs.readFileSync(f, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
const dirLines = (d) => fs.readdirSync(d).filter((f) => f.endsWith('.jsonl')).sort().flatMap((f) => jsonl(path.join(d, f)).map((r) => ({ ...r, _batch: f.replace('.jsonl', '') })));
const LEVEL = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 };

function vocab() {
  const dir = path.join(ROOT, 'content/seed/vocab');
  const groupsAll = dirLines(path.join(dir, 'groups'));
  const entriesAll = dirLines(path.join(dir, 'entries'));
  // pilot-* batches are the early drafts that the a2/b1a/b1b/b2 batches replace: drop a pilot line when the same slug/word exists elsewhere
  const entries = {};
  for (const e of entriesAll) {
    const id = `${e.lemma}:${e.pos}`;
    if (entries[id] && !entries[id]._batch.startsWith('pilot') && e._batch.startsWith('pilot')) continue;
    const { _batch, ...rest } = e; entries[id] = { ...rest, _batch };
  }
  for (const e of Object.values(entries)) delete e._batch;
  const seen = new Set(), groups = [];
  for (const g of groupsAll) {
    if (seen.has(g.slug)) { const i = groups.findIndex((x) => x.slug === g.slug); if (!g._batch.startsWith('pilot')) groups[i] = g; continue; }
    seen.add(g.slug); groups.push(g);
  }
  groups.sort((a, b) => (LEVEL[a.cefr] ?? 9) - (LEVEL[b.cefr] ?? 9));   // stable: keeps batch order inside a level
  const wordsUsed = new Set();
  for (const g of groups) { delete g._batch; g.words.forEach((w) => wordsUsed.add(w)); }
  const rootsAll = dirLines(path.join(dir, 'roots')), roots = {};
  for (const r of rootsAll) { const { _batch, ...rest } = r; if (!roots[r.id] || !_batch.startsWith('plan')) roots[r.id] = rest; }
  const used = Object.values(roots).filter((r) => groups.some((g) => g.root === r.id));
  // keep only entries that some group uses (the words table is bigger than the groups)
  const keep = {}; for (const w of wordsUsed) if (entries[w]) keep[w] = entries[w];
  const collocations = JSON.parse(fs.readFileSync(path.join(dir, 'collocations.json'), 'utf8'));
  const phrasal = JSON.parse(fs.readFileSync(path.join(dir, 'phrasal-verbs.json'), 'utf8'));

  const problems = [];
  for (const g of groups) {
    if (!g.passage_en || !g.passage_vi) problems.push(`${g.slug}: no passage`);
    for (const w of g.words) {
      const e = keep[w];
      if (!e) { problems.push(`${g.slug}: no entry ${w}`); continue; }
      if (!e.senses?.some((s) => s.meaning_vi)) problems.push(`${g.slug}: ${w} has no meaning_vi`);
    }
  }
  if (problems.length) { console.error(problems.slice(0, 30).join('\n')); console.error(`${problems.length} problems`); process.exit(1); }
  return { data: { groups, entries: keep, roots: used, collocations, phrasal }, stats: { groups: groups.length, words: Object.keys(keep).length, roots: used.length, collocations: collocations.length, phrasal: phrasal.length } };
}

/** Splits the vocab build into parts of at most PART_BYTES (groups stay in level order; entries go with the first group that uses them). */
function splitVocab({ groups, entries, roots, collocations, phrasal }) {
  const PART_BYTES = 2.5 * 1024 * 1024;
  const parts = [{ groups: [], entries: {} }];
  let size = 0;
  for (const g of groups) {
    const fresh = g.words.filter((w) => !parts.some((p) => w in p.entries));
    const bytes = JSON.stringify(g).length + fresh.reduce((n, w) => n + JSON.stringify(entries[w]).length, 0);
    if (size + bytes > PART_BYTES && parts.at(-1).groups.length) { parts.push({ groups: [], entries: {} }); size = 0; }
    const part = parts.at(-1);
    part.groups.push(g);
    for (const w of g.words) if (!parts.some((p) => w in p.entries)) part.entries[w] = entries[w];
    size += bytes;
  }
  return { manifest: { parts: parts.map((_, i) => `vocab-${i + 1}`), roots, collocations, phrasal }, parts };
}

/** road → window.REAL.road = the 0→7.0 curriculum without the per-item vocab group lists (the demo only shows titles and minutes). */
function road() {
  const cur = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/road/curriculum.json'), 'utf8'));
  const days = cur.days.map((d) => ({
    day: d.day, tier: d.tier, unit: d.unit, step: d.step, title_vi: d.title_vi, goal_vi: d.goal_vi,
    items: d.items.map((i) => ({ kind: i.kind, ref: Array.isArray(i.ref) ? undefined : i.ref, minutes: i.minutes, required: i.required, title_vi: i.title_vi })),
  }));
  const units = cur.units.map(({ unit, tier, topic_vi, focus_vi, first_day, last_day }) => ({ unit, tier, topic_vi, focus_vi, first_day, last_day }));
  return { data: { minutes_per_day: cur.minutes_per_day, days_total: cur.days_total, tiers: cur.tiers, milestones: cur.milestones, units, days }, stats: { days: days.length, units: units.length } };
}

function writeData(name, data) {
  const js = `/* Generated by tools/build-demo-data.mjs from content/. Do not edit by hand. */\nwindow.REAL = window.REAL || {};\nwindow.REAL[${JSON.stringify(name)}] = ${JSON.stringify(data)};\n`;
  if (Buffer.byteLength(js) > MAX) { console.error(`${name}.js is ${(Buffer.byteLength(js) / 1048576).toFixed(2)} MB > 3 MB`); process.exit(1); }
  fs.writeFileSync(path.join(OUT, `${name}.js`), js);
  console.log(`data/${name}.js ${(Buffer.byteLength(js) / 1024).toFixed(0)} KB`);
}

const BUILDERS = { vocab, road };
const name = process.argv[2];
if (!BUILDERS[name]) { console.error(`usage: build-demo-data.mjs <${Object.keys(BUILDERS).join('|')}>`); process.exit(2); }
const { data, stats } = BUILDERS[name]();
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (new RegExp(`^${name}(-\\d+)?\\.js$`).test(f)) fs.rmSync(path.join(OUT, f));
if (name === 'vocab') {
  const { manifest, parts } = splitVocab(data);
  parts.forEach((p, i) => writeData(`vocab-${i + 1}`, p));
  writeData('vocab', manifest);
} else writeData(name, data);
console.log(JSON.stringify(stats));
