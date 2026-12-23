// Builds the mockup data for "Hằng ngày" v4: all 54 topics from docs/specs/daily-topics-list.md,
// plus full lessons for the 3 sample topics in content/seed/daily-topics-v4-samples/.
// Run: node tools/build-demo-topics-v4.mjs  ->  docs/specs/design/demo/data/daily-topics-v4.js
import { readFileSync, writeFileSync } from 'node:fs';

const md = readFileSync('docs/specs/daily-topics-list.md', 'utf8').split('\n');
const topics = [];
let group = '';
for (const line of md) {
  const h = line.match(/^## \d+\. (.+?) \(\d+\)\s*$/);
  if (h) { group = h[1]; continue; }
  const r = line.match(/^\| \d+ \| ([a-z0-9-]+)( ★)? \| (.+?) \| (.+?) \| (.+?) \|\s*$/);
  if (!r) continue;
  const [, slug, , titleVi, , goal] = r;
  const title = slug.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
  topics.push({ slug, title, title_vi: titleVi, group, cefr: 'A2', goal });
}
if (topics.length !== 54) throw new Error('expected 54 topics, got ' + topics.length);

for (const t of topics) {
  let s;
  try { s = JSON.parse(readFileSync(`content/seed/daily-topics-v4-samples/${t.slug}.json`, 'utf8')); } catch { continue; }
  t.title = s.title; t.cefr = s.cefr; t.goals = s.goals; t.lessons = s.lessons;
}
const out = '/* Built by tools/build-demo-topics-v4.mjs from docs/specs/daily-topics-list.md + content/seed/daily-topics-v4-samples/. Do not edit by hand. */\n' +
  "window.REAL = window.REAL || {};\nwindow.REAL['daily-topics-v4'] = " + JSON.stringify(topics) + ';\n';
writeFileSync('docs/specs/design/demo/data/daily-topics-v4.js', out);
console.log(topics.length + ' topics, ' + topics.filter((t) => t.lessons).length + ' with lessons, ' + out.length + ' bytes');
