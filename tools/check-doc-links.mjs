// Checks that every relative markdown link in docs/**/*.md points to a file/folder that exists.
// Usage: node tools/check-doc-links.mjs   (exit 1 on broken links). Skips fenced code and inline code.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

let bad = 0;
let total = 0;
for (const file of walk(DOCS)) {
  const text = fs.readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  for (const m of text.matchAll(/\]\(((?:[^()\s]|\([^()\s]*\))+)(?:\s+"[^"]*")?\)/g)) {
    let href = m[1];
    if (/^(https?:|mailto:|tel:|#|data:)/i.test(href)) continue;
    href = decodeURIComponent(href.split('#')[0].split('?')[0]);
    if (!href) continue;
    const target = path.resolve(path.dirname(file), href);
    if (target.startsWith(path.join(ROOT, 'wip') + path.sep)) continue; // old wip notes may mention removed demos
    total++;
    if (!fs.existsSync(target)) {
      bad++;
      console.log(`${path.relative(ROOT, file)}: broken link -> ${m[1]}`);
    }
  }
}
console.log(bad ? `check-doc-links: ${bad} broken of ${total}` : `check-doc-links: OK (${total} links)`);
process.exit(bad ? 1 : 0);
